// Opens an app's screens in headless Chrome, runs audit.js on each and writes a report.
// For apps whose tests run on Node. No dependencies: Node 22 or later (for the WebSocket client)
// and Chrome. Set CHROME_PATH if Chrome is not in its usual place.
//
//   import { runScreens } from "<design system>/audit/runner.mjs";
//
//   const result = await runScreens({
//     base: "http://127.0.0.1:8090",          // the app, already running with fixed content
//     out: "build/visual",                    // screenshots, index.html and findings.txt go here
//     widths: [500, 900, 1300, 1700],         // one in each width class the app supports
//     touchUpTo: 600,                         // the widest window that runs as a touch screen
//     only: process.argv[2],                  // run the screens whose name contains this text
//     init: "…",                              // script run in every page before the app's own
//     timezone: "Europe/Helsinki",
//     allow: [{ check: "copy", selector: ".user-text", reason: "the user's own words" }],
//     screens: [
//       { name: "setup", path: "/setup", enforced: true },
//       { name: "menu", path: "/", full: false, setup: async (page) => { await page.click("#more"); } },
//       { name: "home-dark", path: "/", scheme: "dark", widths: [500, 1300] },
//       { name: "print", path: "/report", media: "print", widths: [794] },  // as printed: A4 is 794 px wide
//       { name: "themes", path: "/themes", views: ".theme" },  // parts that each count as a view of their own
//     ],
//   });
//   process.exit(result.failed ? 1 : 0);
//
// A screen that is not enforced is reported only: its findings never fail the run. A screen is
// enforced once its page has moved to the design system. See integrations/README.md. With
// DS_SCREENS=enforced in the environment only the enforced screens run: the others can't fail it,
// and scripts/check-apps.mjs sets it.
//
// A screen's before({ base }) runs before its page opens, at every width: it puts the server in the
// state the screen shows, so the screen is the same whichever screens ran ahead of it.
//
// A screen that needs someone signed in names a session: { name: "account", path: "/account",
// session: "admin" }. sessions: { admin: async (page) => { … } } signs in once, with page.open(path)
// and the helpers below, and the runner keeps the cookies it got. Each screen starts with its own
// session's cookies, or with none.
//
// A screen's setup gets a page with these helpers, all of them real input, not scripted events:
//   page.eval(js)            the value of an expression in the page (promises are awaited)
//   page.wait(js, ms)        until the expression is truthy, or fail after ms (5000)
//   page.click(selector)     a mouse click at the element's centre, or a tap in a touch screen
//   page.type(text)          text into the focused element
//   page.fill(selector, text) a click on a text box, then the text in place of what it held
//   page.press(key, mods)    one key, such as "Enter", "Escape", "ArrowDown" or "a"
//   page.settle()            two animation frames and fonts loaded
// and for a drawing, where what is pressed is a place rather than an element:
//   page.point(selector)     the centre of the element in the window, scrolled into view: { x, y }
//   page.clickAt({ x, y })   a click, or a tap, at a point of the window
//   page.contextAt({ x, y }) a right-click, or a long press in a touch screen: the context menu
//   page.hoverAt({ x, y })   the mouse moved to a point and left there. A touch screen has no hover
//   page.dragAt(from, to)    a press at one point, a move in steps to the other and a release
//   page.open(path)          the app's page at that path, loaded and settled
//
// A click that submits a form or follows a link leaves the page. The setup then waits for something
// that only the next page has, such as page.wait("document.querySelector('[data-ds-error-summary]')"):
// a POST keeps the old page on screen until the answer comes, so a plain settle() would still see it.
// wait() and settle() carry on across the change of page. eval() runs its expression once, and fails
// if the page is replaced while the expression runs.
//
// Screens up to 600 px wide run as a touch screen (a coarse pointer, no hover) unless they say
// touch: false, so the 44 px target rule is measured where it applies. An app whose narrowest
// window is a tablet's sets touchUpTo to that width, so its narrowest screens run as touch too.
//
// A screen with media: "print" is laid out with the print stylesheets, in one long page: the
// picture shows what a print view looks like, though not where its pages break. A page that draws
// its print view only when asked to print hears beforeprint in its setup. Found in Mapmaker, whose
// printed key took the design system's line height and grew from 7 pages to 15.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const AUDIT = join(dirname(fileURLToPath(import.meta.url)), "audit.js");
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
// A long press, held longer than a browser's own wait for one (about 500 ms) and the system's.
const LONG_PRESS_MS = 800;

export function chromePath() {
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

/** Starts headless Chrome with a fresh profile and waits until it listens. Returns { port, pid, close }. */
export async function startChrome(args = []) {
  const binary = chromePath();
  if (!binary) throw new Error("Chrome was not found. Set CHROME_PATH to its executable.");
  if (typeof WebSocket === "undefined") throw new Error("This script needs Node 22 or later.");
  const profile = mkdtempSync(join(tmpdir(), "ds-audit-"));
  // Port 0: Chrome picks a free port and writes it into the profile, so two runs never meet.
  const chrome = spawn(binary, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--remote-debugging-port=0", `--user-data-dir=${profile}`, ...args, "about:blank"], { stdio: "ignore" });
  const close = () => {
    chrome.kill();
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  };
  // However the script that started it ends, Chrome ends with it: an error nobody catches, or a closed pipe.
  process.once("exit", close);
  for (let i = 0; i < 100; i++) {
    await sleep(100);
    try {
      const port = Number(readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0]);
      if (port) return { port, pid: chrome.pid, close };
    } catch {}
  }
  close();
  throw new Error("Chrome did not start.");
}

/**
 * Connects to the page of a Chrome that listens on port. onEvent(event, send) hears every event
 * Chrome sends. Returns { send, close }: send(method, params) answers with the result, or fails
 * after timeout ms.
 */
export async function connect(port, { onEvent, timeout = 15000 } = {}) {
  let target = null;
  for (let i = 0; i < 100 && !target; i++) {
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
    } catch {}
    if (!target) await sleep(100);
  }
  if (!target) throw new Error("Chrome has no page to connect to.");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error("No connection to Chrome.")); });
  let id = 0;
  const waiting = new Map();
  // Every call has a time limit: a page that hangs must fail its screen, not stall the whole run.
  const send = (method, params = {}) =>
    new Promise((done, fail) => {
      const call = ++id;
      const timer = setTimeout(() => { waiting.delete(call); fail(new Error(`Chrome did not answer ${method} in ${timeout / 1000} s.`)); }, timeout);
      waiting.set(call, { done: (r) => { clearTimeout(timer); done(r); }, fail: (e) => { clearTimeout(timer); fail(e); } });
      socket.send(JSON.stringify({ id: call, method, params }));
    });
  socket.onmessage = (message) => {
    const data = JSON.parse(message.data);
    if (data.id && waiting.has(data.id)) {
      const { done, fail } = waiting.get(data.id);
      waiting.delete(data.id);
      if (data.error) fail(new Error(data.error.message));
      else done(data.result);
    } else if (data.method && onEvent) {
      onEvent(data, send);
    }
  };
  return { send, close: () => socket.close() };
}

/** Starts headless Chrome and connects to its one page. Returns { send, close }. */
export async function launch() {
  const chrome = await startChrome();
  try {
    const { send, close } = await connect(chrome.port, {
      // A page with unsaved changes asks before it is left, and the next screen would wait for an
      // answer for ever. Leaving is what the run means to do. Any other dialog of the browser's own
      // (alert, confirm, prompt) is dismissed: a page under test should use the system's dialog.
      onEvent: (event, send) => {
        if (event.method === "Page.javascriptDialogOpening") {
          send("Page.handleJavaScriptDialog", { accept: event.params.type === "beforeunload" }).catch(() => {});
        }
      },
    });
    await send("Page.enable");
    await send("Emulation.setFocusEmulationEnabled", { enabled: true }); // focus events fire as in a focused window
    return { send, close: () => { close(); chrome.close(); } };
  } catch (error) {
    chrome.close();
    throw error;
  }
}

const KEYS = {
  Enter: [13, "Enter", "\r"], Escape: [27, "Escape"], Tab: [9, "Tab"], Backspace: [8, "Backspace"], Delete: [46, "Delete"],
  ArrowLeft: [37, "ArrowLeft"], ArrowUp: [38, "ArrowUp"], ArrowRight: [39, "ArrowRight"], ArrowDown: [40, "ArrowDown"],
  Home: [36, "Home"], End: [35, "End"], PageUp: [33, "PageUp"], PageDown: [34, "PageDown"], " ": [32, "Space", " "], F10: [121, "F10"],
};
const MODIFIERS = { Alt: 1, Control: 2, Meta: 4, Shift: 8 };

/** What Chrome answers while the page an expression was sent to is being replaced by the next. */
const LEAVING = /navigated or closed|context was destroyed|Cannot find (default )?(execution )?context/i;

/** The helpers a screen's setup gets. */
export function pageFor(send) {
  // An expression's value. A click that submits a form or follows a link replaces the page, and an
  // expression in flight when that happens has no page left to answer it. With again, it is sent again
  // until the next page answers: only for expressions that read, never for ones with an effect, which
  // would then run twice.
  const evaluate = async (expression, again) => {
    const until = Date.now() + 15000;
    for (;;) {
      let result;
      try {
        result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      } catch (error) {
        if (!again || !LEAVING.test(error.message) || Date.now() > until) throw error;
        await sleep(100);
        continue;
      }
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
      return result.result.value;
    }
  };
  const page = {
    touch: false,
    eval(expression) {
      return evaluate(expression, false);
    },
    async wait(expression, ms = 5000) {
      const until = Date.now() + ms;
      for (;;) {
        if (await evaluate(`!!(${expression})`, true)) return;
        if (Date.now() > until) throw new Error(`Waited ${ms} ms for: ${expression}`);
        await sleep(50);
      }
    },
    settle() {
      return evaluate("Promise.all([document.fonts.ready, new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))]).then(() => true)", true);
    },
    async point(selector) {
      await page.wait(`document.querySelector(${JSON.stringify(selector)})`);
      return evaluate(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        el.scrollIntoView({ block: "center", inline: "center" });
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      })()`, true);
    },
    async click(selector) {
      await page.clickAt(await page.point(selector));
    },
    /** A click, or a tap in a touch screen, at a point of the window. */
    async clickAt(at) {
      if (page.touch) {
        await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
        await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        // After a tap Chrome keeps :active for a moment, so the press shows. The audit reads the page after it.
        await page.wait(`!document.querySelector(":active")`, 1500).catch(() => {});
      } else {
        await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
        await send("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
        await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
      }
      await page.settle();
    },
    /** A right-click at a point, or a long press in a touch screen: what opens a context menu. */
    async contextAt(at) {
      if (page.touch) {
        await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
        await sleep(LONG_PRESS_MS);
        await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
        await send("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "right", buttons: 2, clickCount: 1 });
        await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "right", buttons: 0, clickCount: 1 });
      }
      await page.settle();
    },
    /** The mouse moved to a point and left there, as a hover. A touch screen has none, so it fails there. */
    async hoverAt(at) {
      if (page.touch) throw new Error("A touch screen has no hover: give the screen touch: false, or widths over 600 px.");
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
      await page.settle();
    },
    /** A press at from, a move to to in steps, and a release: a drag of the mouse or of a finger. */
    async dragAt(from, to, steps = 8) {
      const along = (i) => ({ x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps });
      if (page.touch) {
        await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
        for (let i = 1; i <= steps; i++) await send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [along(i)] });
        await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      } else {
        await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...from });
        await send("Input.dispatchMouseEvent", { type: "mousePressed", ...from, button: "left", buttons: 1, clickCount: 1 });
        for (let i = 1; i <= steps; i++) await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...along(i), button: "left", buttons: 1 });
        await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...to, button: "left", buttons: 0, clickCount: 1 });
      }
      await page.settle();
    },
    async type(text) {
      await send("Input.insertText", { text });
      await page.settle();
    },
    async fill(selector, text) {
      await page.click(selector);
      await page.eval("document.activeElement.select?.()");
      if (text === "") await page.press("Backspace");
      else await page.type(text);
    },
    async press(key, modifiers = []) {
      const [code, name, text] = KEYS[key] ?? [key.toUpperCase().charCodeAt(0), `Key${key.toUpperCase()}`, key];
      const bits = modifiers.reduce((sum, m) => sum | (MODIFIERS[m] ?? 0), 0);
      const base = { key, code: name, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code, modifiers: bits };
      await send("Input.dispatchKeyEvent", { type: text && !bits ? "keyDown" : "rawKeyDown", ...base, ...(text && !bits ? { text } : {}) });
      await send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
      await page.settle();
    },
  };
  return page;
}

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function writeReport(out, runs) {
  const lines = [];
  const failing = runs.filter((r) => r.enforced && (r.error || r.findings.length));
  lines.push(`${runs.length} runs, ${runs.filter((r) => r.enforced).length} enforced, ${failing.length} enforced with findings, ${runs.reduce((n, r) => n + r.findings.length, 0)} findings in all`);
  for (const run of runs) {
    lines.push("", `${run.label} (${run.enforced ? "enforced" : "report only"}): ${run.error ? `error: ${run.error}` : `${run.findings.length} findings`}${run.allowed ? `, ${run.allowed} allowed` : ""}`);
    if (run.text) lines.push(...run.text.split("\n").map((line) => `  ${line}`));
  }
  writeFileSync(join(out, "findings.txt"), lines.join("\n") + "\n");

  const rows = runs.map((run) => {
    const state = run.error ? "error" : run.findings.length ? (run.enforced ? "fails" : "reported") : "clean";
    return `<section class="${state}"><h2>${escape(run.label)} <small>${run.enforced ? "enforced" : "report only"}, ${run.error ? "error" : `${run.findings.length} findings`}</small></h2>
<a href="${escape(run.file)}"><img src="${escape(run.file)}" alt="" loading="lazy"></a>
<pre>${escape(run.error ?? run.text ?? "")}</pre></section>`;
  });
  writeFileSync(join(out, "index.html"), `<!doctype html><html lang="en"><meta charset="utf-8"><title>Visual checks</title>
<style>
body { font: 14px/1.5 system-ui, sans-serif; margin: 24px; }
section { display: grid; grid-template-columns: 320px 1fr; gap: 0 24px; padding: 16px 0; border-top: 1px solid #ccc; }
h2 { grid-column: 1 / -1; font-size: 16px; margin: 0 0 8px; } small { font-weight: 400; color: #555; }
img { max-width: 320px; max-height: 480px; border: 1px solid #ccc; } pre { margin: 0; white-space: pre-wrap; }
.fails h2, .error h2 { color: #b00020; }
</style>
<h1>Visual checks</h1><p>${escape(lines[0])}</p>
${rows.join("\n")}</html>`);
}

/**
 * Opens every screen at every width, runs the audit and writes the report.
 * Returns { runs, failed }: failed counts the enforced runs with a finding or an error.
 */
export async function runScreens({ base, out, screens, widths = [500, 900, 1300, 1700], height = 900, touchUpTo = 600, allow = [], only = "", init = "", timezone = "", sessions = {}, keep = [], log = console.log }) {
  const dir = resolve(out);
  // The last run's report goes, except the files named in keep, such as a server's log being written.
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) if (!keep.includes(name)) rmSync(join(dir, name), { recursive: true, force: true });
  const source = readFileSync(AUDIT, "utf8");
  const enforcedOnly = process.env.DS_SCREENS === "enforced";
  const chosen = screens.filter((screen) => screen.name.includes(only ?? "") && (!enforcedOnly || screen.enforced));
  if (!chosen.length) throw new Error(`No ${enforcedOnly ? "enforced " : ""}screen matches "${only}".`);
  if (enforcedOnly) log(`Only the ${chosen.length} enforced screens (DS_SCREENS=enforced).`);
  const browser = await launch();
  const { send } = browser;
  const runs = [];
  try {
    if (timezone) await send("Emulation.setTimezoneOverride", { timezoneId: timezone });
    if (init) await send("Page.addScriptToEvaluateOnNewDocument", { source: init });
    const page = pageFor(send);
    page.open = async (path) => {
      await send("Page.navigate", { url: base + path });
      await page.wait("document.readyState === 'complete'", 15000);
      await page.settle();
    };
    // Each session signs in once, at a desktop width, and its cookies are kept for its screens.
    const jars = {};
    const jarFor = async (name) => {
      if (jars[name]) return jars[name];
      if (!sessions[name]) throw new Error(`No session is named "${name}"`);
      await send("Network.clearBrowserCookies");
      await send("Emulation.setDeviceMetricsOverride", { width: 1300, height, deviceScaleFactor: 1, mobile: false });
      await send("Emulation.setTouchEmulationEnabled", { enabled: false });
      page.touch = false;
      await sessions[name](page);
      const { cookies } = await send("Network.getCookies", { urls: [base] });
      jars[name] = cookies.map(({ name: n, value, domain, path, expires, httpOnly, secure, sameSite, session }) =>
        ({ name: n, value, domain, path, httpOnly, secure, ...(sameSite ? { sameSite } : {}), ...(session ? {} : { expires }) }));
      return jars[name];
    };
    for (const screen of chosen) {
      for (const width of screen.widths ?? widths) {
        const label = `${screen.name} at ${width}${screen.scheme ? `, ${screen.scheme}` : ""}${screen.media ? `, ${screen.media}` : ""}`;
        const file = `${screen.name}-${width}.png`;
        const run = { label, file, enforced: !!screen.enforced, findings: [], allowed: 0, text: "", error: null };
        runs.push(run);
        try {
          // A session signs in first, so the screen's own window and pointer are set after it.
          const jar = screen.session ? await jarFor(screen.session) : [];
          const touch = screen.touch ?? width <= touchUpTo;
          page.touch = touch;
          await send("Emulation.setDeviceMetricsOverride", { width, height: screen.height ?? height, deviceScaleFactor: 1, mobile: touch });
          await send("Emulation.setTouchEmulationEnabled", touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
          await send("Emulation.setEmulatedMedia", { media: screen.media ?? "", features: [{ name: "prefers-color-scheme", value: screen.scheme ?? "light" }, { name: "prefers-reduced-motion", value: "reduce" }] });
          await send("Page.navigate", { url: "about:blank" });
          // The page before may have asked whether to leave. Go on only when it has been left, or the
          // next address is lost to that question.
          await page.wait("location.href === 'about:blank'", 15000);
          await send("Network.clearBrowserCookies");
          if (jar.length) await send("Network.setCookies", { cookies: jar });
          if (screen.before) await screen.before({ base });
          await send("Page.navigate", { url: base + screen.path });
          await page.wait("document.readyState === 'complete'", 15000);
          await page.wait(screen.ready ?? "true", 15000);
          await page.settle();
          if (screen.setup) await screen.setup(page);
          await page.settle();

          const result = await page.eval(`(async () => {
            const url = URL.createObjectURL(new Blob([${JSON.stringify(source)}], { type: "text/javascript" }));
            const { audit, report } = await import(url);
            const result = audit({ allow: ${JSON.stringify([...allow, ...(screen.allow ?? [])])}, views: ${JSON.stringify(screen.views ?? "")} });
            return { findings: result.findings.map((f) => ({ check: f.check, id: f.id, rule: f.rule, element: f.element, message: f.message })), allowed: result.allowed.length, text: report(result) };
          })()`);
          Object.assign(run, result);

          // A full-page picture is taken in a window as tall as the page, so that nothing fixed to the
          // window's edge lies across the middle of it. With a menu or dialog open the window stays as it is.
          if (screen.full !== false) {
            const tall = await page.eval("Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)");
            await send("Emulation.setDeviceMetricsOverride", { width, height: Math.min(Math.max(tall, screen.height ?? height), 12000), deviceScaleFactor: 1, mobile: touch });
            await page.settle();
          }
          const shot = await send("Page.captureScreenshot", { format: "png" });
          writeFileSync(join(dir, file), Buffer.from(shot.data, "base64"));
        } catch (error) {
          run.error = error.message;
          // The picture of where it stopped is the quickest way to see why.
          try { writeFileSync(join(dir, file), Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64")); } catch {}
        }
        const bad = run.error || run.findings.length;
        log(`${bad ? (run.enforced ? "FAIL" : "seen") : "ok  "} ${label}: ${run.error ?? `${run.findings.length} findings`}`);
        // What failed, in the log itself, so a CI run shows it without the report.
        if (run.enforced) for (const f of run.findings.slice(0, 20)) log(`       ${f.check} ${f.id} ${f.element}: ${f.message}`);
        if (run.enforced && run.findings.length > 20) log(`       and ${run.findings.length - 20} more in findings.txt`);
      }
    }
  } finally {
    browser.close();
  }
  writeReport(dir, runs);
  const failed = runs.filter((r) => r.enforced && (r.error || r.findings.length)).length;
  log(`${runs.length} runs, ${failed} enforced runs with findings. Report: ${join(dir, "index.html")}`);
  return { runs, failed };
}
