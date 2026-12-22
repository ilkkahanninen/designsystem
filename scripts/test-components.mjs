#!/usr/bin/env node
// Runs the self-tests of the reference page, the example screens and the palette editor in headless Chrome, in real
// time, and prints the results.
//
//   node scripts/test-components.mjs              every run below
//   node scripts/test-components.mjs tools        only the pages whose name contains "tools"
//   node scripts/test-components.mjs touch        only the audit of the example screens as touch screens
//   node scripts/test-components.mjs --all        also list the checks that passed
//
// It serves the repository on a local port, opens each page with ?test=1 at each window size and
// reads the JSON the page writes to its #json element. No dependencies: Node 22 or later (for the
// WebSocket client) and Chrome. Set CHROME_PATH if Chrome is not in its usual place.
//
// Real time, not Chrome's virtual time: a dialog's close event and animation frames only arrive
// in real time, and the tooltip, validation and announcement delays are the ones users get.

import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runScreens } from "../audit/runner.mjs";
import { serveFile } from "./lib/serve.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const filter = process.argv.slice(2).find((arg) => !arg.startsWith("--")) ?? "";
const showAll = process.argv.includes("--all");

// [page and query, window width, window height]
const RUNS = [
  ["index.html?test=1", 800, 600],
  ["index.html?test=1&theme=dark&density=compact", 1300, 800],
  // An extra-large window: a split side by side, as the sheet beside a side column.
  ["index.html?test=1", 1700, 800],
  // On both sides of 1200 px, where a split of text goes side by side.
  ["index.html?test=1", 1199, 800],
  ["index.html?test=1", 1200, 800],
  ...[500, 700, 900, 1300, 1700].flatMap((width) =>
    ["page", "tool"].flatMap((shell) =>
      ["section=songs", "section=songs&song=3", "section=samples"].map((screen) => [`examples/layout.html?test=1&shell=${shell}&${screen}`, width, 800]),
    ),
  ),
  // More than five destinations, in groups: the bar or the rail with a menu below 840 px, a side list above.
  ...[500, 700, 900, 1300].map((width) => [`examples/layout.html?test=1&shell=page&nav=groups&section=samples`, width, 800]),
  ["examples/layout.html?test=1&shell=tool&nav=groups&section=samples", 700, 800],
  ...[500, 900, 1300, 1700].flatMap((width) => ["overview", "sheet", "release"].map((view) => [`examples/page.html?test=1&view=${view}`, width, 800])),
  ["examples/page.html?test=1&view=overview&theme=dark&density=compact", 1700, 800],
  ["examples/page.html?test=1&view=release&theme=dark&density=compact", 1700, 800],
  ...[500, 1300].map((width) => ["examples/page.html?test=1&view=mix", width, 700]),
  ["examples/page.html?test=1&view=mix&theme=dark&density=compact", 900, 500],
  ["examples/page.html?test=1&view=overview", 2560, 1200],
  // Plain HTML: no class of the design system's own on any component.
  ...[500, 900, 1300].map((width) => ["examples/plain.html?test=1", width, 800]),
  ["examples/plain.html?test=1&theme=dark&density=compact", 1300, 800],
  ["examples/tools.html?test=1", 1300, 800],
  ["examples/tools.html?test=1", 1300, 460],
  ["examples/tools.html?test=1", 900, 700],
  ["examples/tools.html?test=1", 700, 600],
  ["examples/tools.html?test=1", 500, 700],
  ["examples/tools.html?test=1&theme=dark&density=comfortable", 1300, 800],
  ["examples/tools.html?test=1&theme=dark&density=comfortable", 1700, 900],
  // The palette editor, read-only under this server, and its gallery of components.
  ...[500, 900, 1300, 1700].map((width) => ["../palette-editor/index.html?test=1", width, 800]),
  ...[380, 1300].map((width) => ["../palette-editor/quick.html?test=1", width, 800]),
  ["../palette-editor/index.html?test=1&theme=dark", 1300, 800],
  ...[500, 900, 1300].map((width) => ["../palette-editor/preview.html?test=1", width, 800]),
  ["../palette-editor/preview.html?test=1&theme=dark&density=compact", 1300, 800],
  // The audit itself: a page of planted faults, and a page without the design system.
  ["../audit/faults.html?test=1", 1300, 800],
  ["../audit/faults.html?test=1", 1700, 800],
  // As a phone, where the browser widens innerWidth to take in a page that overflows
  ["../audit/phone.html?test=1", 500, 800, { mobile: true }],
  ["../audit/unstyled.html?test=1", 800, 600],
].filter(([page]) => page.includes(filter));

// Audited as touch screens at 500 px. One more at 900 px: a tablet.
const TOUCH = [
  // A page that asks before it is left, as one with unsaved changes does. The screens after it must still run.
  {
    name: "asks-before-leaving",
    path: "/docs/examples/page.html?view=overview",
    enforced: true,
    setup: async (page) => {
      await page.eval("addEventListener('beforeunload', (e) => e.preventDefault())");
      await page.click("h1"); // the browser asks only after the user has done something on the page
    },
  },
  // A setup that leaves the page, as a submitted form does: the runner waits out the change and audits the next page.
  {
    name: "leaves-the-page",
    path: "/docs/examples/plain.html",
    enforced: true,
    setup: async (page) => {
      // The next page arrives while the runner waits for this one to settle, as a form's answer can.
      await page.eval("setTimeout(() => { location.href = 'page.html?view=mix'; }, 0), true");
      await page.settle();
      await page.wait("location.search === '?view=mix' && document.readyState === 'complete'", 15000);
    },
  },
  { name: "page-overview", path: "/docs/examples/page.html?view=overview", enforced: true },
  { name: "page-sheet", path: "/docs/examples/page.html?view=sheet", enforced: true },
  { name: "page-release", path: "/docs/examples/page.html?view=release", enforced: true },
  { name: "page-mix", path: "/docs/examples/page.html?view=mix", enforced: true },
  ...["page", "tool"].flatMap((shell) =>
    ["section=songs", "section=songs&song=3", "section=samples"].map((screen, i) => ({ name: `layout-${shell}-${i}`, path: `/docs/examples/layout.html?shell=${shell}&${screen}`, enforced: true })),
  ),
  { name: "layout-groups", path: "/docs/examples/layout.html?shell=page&nav=groups&section=samples", enforced: true },
  { name: "tools", path: "/docs/examples/tools.html", enforced: true },
  { name: "plain", path: "/docs/examples/plain.html", enforced: true },
  // The preview pane's body gives its frames the rest of the pane, which no pane body does yet: the same
  // exception the editor's own self-test lists.
  ...[["palette-editor", ""], ["palette-editor-step", "#palette/accent/pink"]].map(([name, hash]) => ({
    name,
    path: `/palette-editor/index.html${hash}`,
    enforced: true,
    allow: [{ check: "tokens", message: ".pe-preview:", reason: "the preview's frames take the rest of the pane, which no pane body does yet" }],
  })),
  { name: "palette-preview", path: "/palette-editor/preview.html", enforced: true },
  { name: "palette-quick", path: "/palette-editor/quick.html", views: ".pe-quick__theme", enforced: true },
  { name: "tools-tablet", path: "/docs/examples/tools.html", widths: [900], touch: true, enforced: true },
  // data-theme="device" follows the device's setting (P8.4): the canvas is light, and dark when the device is.
  ...["light", "dark"].map((scheme) => ({
    name: `theme-device-${scheme}`,
    path: "/docs/examples/page.html?view=sheet&theme=device",
    scheme,
    enforced: true,
    setup: async (page) => {
      const seen = await page.eval(`(() => {
        const probe = (theme) => { const el = Object.assign(document.createElement("div"), { style: "background: var(--ds-color-bg-canvas)" }); el.dataset.theme = theme; document.body.append(el); const c = getComputedStyle(el).backgroundColor; el.remove(); return c; };
        return { page: getComputedStyle(document.documentElement).getPropertyValue("--ds-color-bg-canvas").trim() && probe("device"), light: probe("light"), dark: probe("dark"), attr: document.documentElement.dataset.theme };
      })()`);
      if (seen.attr !== "device") throw new Error(`the page did not take theme=device: ${seen.attr}`);
      if (seen.page !== seen[scheme] || seen.light === seen.dark) throw new Error(`on a ${scheme} device the canvas is ${seen.page}, light is ${seen.light}, dark is ${seen.dark}`);
    },
  })),
];

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ];
  return candidates.find((path) => path && existsSync(path));
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const server = createServer((request, response) => serveFile(ROOT, request, response));

let chrome = null;
let profile = null;
function stop(code) {
  chrome?.kill();
  server.close();
  if (profile) try { rmSync(profile, { recursive: true, force: true }); } catch {}
  process.exit(code);
}

// However the script ends, Chrome ends with it: a closed pipe, as `| head` leaves, ends the script by an error.
process.on("exit", () => chrome?.kill());
process.on("SIGINT", () => stop(130));
process.on("SIGTERM", () => stop(143));

try {
  const binary = chromePath();
  if (!binary) throw new Error("Chrome was not found. Set CHROME_PATH to its executable.");
  if (typeof WebSocket === "undefined") throw new Error("This script needs Node 22 or later.");
  if (RUNS.length === 0 && !"touch".includes(filter)) throw new Error(`No page matches "${filter}".`);
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const base = `http://127.0.0.1:${server.address().port}/docs/`;
  profile = mkdtempSync(join(tmpdir(), "ds-test-"));
  const debugPort = 9300 + Math.floor(Math.random() * 600);
  chrome = spawn(binary, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

  let target = null;
  for (let i = 0; i < 100 && !target; i++) {
    await sleep(100);
    try {
      target = (await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()).find((t) => t.type === "page");
    } catch {}
  }
  if (!target) throw new Error("Chrome did not start.");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error("No connection to Chrome.")); });
  let id = 0;
  const waiting = new Map();
  const dialogs = [];
  socket.onmessage = (message) => {
    const data = JSON.parse(message.data);
    // A page that asks before it is left is let go, and the question is reported: no self-test should
    // leave unsaved changes behind.
    if (data.method === "Page.javascriptDialogOpening") {
      dialogs.push(data.params.type);
      socket.send(JSON.stringify({ id: ++id, method: "Page.handleJavaScriptDialog", params: { accept: true } }));
    }
    if (data.id && waiting.has(data.id)) {
      waiting.get(data.id)(data.result);
      waiting.delete(data.id);
    }
  };
  // Every call has a time limit: a page that hangs must fail its run, not stall the whole script.
  const send = (method, params = {}) =>
    new Promise((done, fail) => {
      const call = ++id;
      const timer = setTimeout(() => { waiting.delete(call); fail(new Error(`Chrome did not answer ${method} in 15 s.`)); }, 15000);
      waiting.set(call, (result) => { clearTimeout(timer); done(result); });
      socket.send(JSON.stringify({ id: call, method, params }));
    });
  await send("Page.enable");
  await send("Emulation.setFocusEmulationEnabled", { enabled: true }); // focus events fire as in a focused window

  let failures = 0;
  let checks = 0;
  for (const [page, width, height, { mobile = false } = {}] of RUNS) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
    await send("Page.navigate", { url: "about:blank" });
    // A page that listens for beforeunload is left later: wait until the blank page is in, or Chrome
    // drops the next navigation.
    for (let i = 0; i < 50; i++) {
      const at = await send("Runtime.evaluate", { expression: "location.href", returnByValue: true });
      if (at?.result?.value === "about:blank") break;
      await sleep(100);
    }
    if (dialogs.length) {
      failures++;
      console.log(`FAIL the run before ${page} at ${width}×${height} asked before it was left (${dialogs.splice(0).join(", ")})`);
    }
    await send("Page.navigate", { url: base + page });
    // Wait for the page to finish. A run that reports nothing new for 20 s has stalled.
    let text = "";
    let quietSince = Date.now();
    while (Date.now() - quietSince < 20000) {
      await sleep(200);
      const result = await send("Runtime.evaluate", { expression: "document.getElementById('json')?.textContent ?? ''", returnByValue: true });
      const now = result?.result?.value ?? "";
      if (now !== text) quietSince = Date.now();
      text = now;
      if (text.includes('"all tests ran"') || text.includes('"error"')) break;
    }
    const label = `${page} at ${width}×${height}${mobile ? " as a phone" : ""}`;
    let report = null;
    try { report = JSON.parse(text); } catch {}
    if (!report || report.error) {
      failures++;
      console.log(`FAIL ${label}: ${report?.error ?? "no results"}`);
      continue;
    }
    const finished = report.results.some((r) => r.name === "all tests ran");
    const failed = report.results.filter((r) => !r.pass);
    checks += report.results.length - 1;
    if (failed.length || !finished) failures++;
    console.log(`${failed.length || !finished ? "FAIL" : "ok  "} ${label}: ${report.passed - (finished ? 1 : 0)} passed, ${report.failed} failed${finished ? "" : `, stopped after "${report.results.at(-1)?.name}"`}`);
    for (const r of report.results) if (!r.pass || showAll) console.log(`       ${r.pass ? "ok  " : "FAIL"} ${r.name}${r.detail ? ` :: ${r.detail}` : ""}`);
  }
  // The example screens as touch screens (a coarse pointer, 44 px targets), through the runner that
  // apps use. The pages' own self-tests measure the mouse sizes, so here only the audit runs.
  let touchRuns = 0;
  if ("touch".includes(filter) || TOUCH.some((screen) => screen.path.includes(filter))) {
    const out = mkdtempSync(join(tmpdir(), "ds-touch-"));
    try {
      const result = await runScreens({
        base: `http://127.0.0.1:${server.address().port}`,
        out,
        widths: [500],
        screens: TOUCH.filter((screen) => "touch".includes(filter) || screen.path.includes(filter)),
        log: (line) => { if (!line.startsWith("ok") && !line.includes(" runs, ")) console.log(line); },
      });
      touchRuns = result.runs.length;
      failures += result.failed;
      for (const run of result.runs) {
        if (run.error || run.findings.length) console.log(run.text.split("\n").map((line) => `       ${line}`).join("\n"));
        else console.log(`ok   ${run.label}, touch: the audit finds nothing`);
      }
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }
  const total = RUNS.length + touchRuns;
  console.log(failures ? `${failures} of ${total} runs failed.` : `All ${total} runs pass (${checks} checks).`);
  stop(failures ? 1 : 0);
} catch (error) {
  console.error(error.message);
  stop(1);
}
