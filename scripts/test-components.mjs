#!/usr/bin/env node
// Runs the self-tests of the reference page and the two example screens in headless Chrome, in real
// time, and prints the results.
//
//   node scripts/test-components.mjs              every run below
//   node scripts/test-components.mjs tools        only the pages whose name contains "tools"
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
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const filter = process.argv.slice(2).find((arg) => !arg.startsWith("--")) ?? "";
const showAll = process.argv.includes("--all");

// [page and query, window width, window height]
const RUNS = [
  ["index.html?test=1", 800, 600],
  ["index.html?test=1&theme=dark&density=compact", 1300, 800],
  ...[500, 700, 900, 1300, 1700].flatMap((width) =>
    ["page", "tool"].flatMap((shell) =>
      ["section=songs", "section=songs&song=3", "section=samples"].map((screen) => [`examples/layout.html?test=1&shell=${shell}&${screen}`, width, 800]),
    ),
  ),
  ...[500, 900, 1300, 1700].flatMap((width) => ["overview", "sheet"].map((view) => [`examples/page.html?test=1&view=${view}`, width, 800])),
  ["examples/page.html?test=1&view=overview&theme=dark&density=compact", 1700, 800],
  ["examples/page.html?test=1&view=overview", 2560, 1200],
  ["examples/tools.html?test=1", 1300, 800],
  ["examples/tools.html?test=1", 1300, 460],
  ["examples/tools.html?test=1", 900, 700],
  ["examples/tools.html?test=1", 700, 600],
  ["examples/tools.html?test=1", 500, 700],
  ["examples/tools.html?test=1&theme=dark&density=comfortable", 1300, 800],
  ["examples/tools.html?test=1&theme=dark&density=comfortable", 1700, 900],
  // The audit itself: a page of planted faults, and a page without the design system.
  ["../audit/faults.html?test=1", 1300, 800],
  ["../audit/faults.html?test=1", 1700, 800],
  ["../audit/unstyled.html?test=1", 800, 600],
].filter(([page]) => page.includes(filter));

const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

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

const server = createServer((request, response) => {
  const path = normalize(join(ROOT, decodeURIComponent(new URL(request.url, "http://x").pathname)));
  if (!path.startsWith(ROOT) || !existsSync(path) || !statSync(path).isFile()) {
    response.writeHead(404).end("Not found");
    return;
  }
  response.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream", "Cache-Control": "no-store" });
  response.end(readFileSync(path));
});

let chrome = null;
let profile = null;
function stop(code) {
  chrome?.kill();
  server.close();
  if (profile) try { rmSync(profile, { recursive: true, force: true }); } catch {}
  process.exit(code);
}

process.on("SIGINT", () => stop(130));
process.on("SIGTERM", () => stop(143));

try {
  const binary = chromePath();
  if (!binary) throw new Error("Chrome was not found. Set CHROME_PATH to its executable.");
  if (typeof WebSocket === "undefined") throw new Error("This script needs Node 22 or later.");
  if (RUNS.length === 0) throw new Error(`No page matches "${filter}".`);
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
  socket.onmessage = (message) => {
    const data = JSON.parse(message.data);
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
  for (const [page, width, height] of RUNS) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: "about:blank" });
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
    const label = `${page} at ${width}×${height}`;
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
  console.log(failures ? `${failures} of ${RUNS.length} runs failed.` : `All ${RUNS.length} runs pass (${checks} checks).`);
  stop(failures ? 1 : 0);
} catch (error) {
  console.error(error.message);
  stop(1);
}
