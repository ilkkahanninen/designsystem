// The browser a tester uses in the interaction research skill. Every command is one call from a
// shell. The browser shows the tester what a person would see: a picture of the window, and a
// numbered list of only what is on screen. The tester acts on those numbers with real clicks, taps
// and keys. No dependencies: Node 22 or later and Chrome.
//
//   node browse.mjs --dir <session folder> <command> [arguments]
//
// For the one who runs the test:
//   start --base <address> [--phone] [--files <folder>] [--locale en-GB]
//                       starts the browser in the background: a desktop window of 1300 × 900, or a
//                       phone of 390 × 844 with touch. --files is the folder the tester picks files
//                       from. The session folder gets the pictures (shots/), log.txt and the browser's state.
//   open <path>         opens a page of the app
//   mark <text>         writes a line into log.txt, such as where the tester takes over
//   stop                closes the browser
//
// For the tester (help prints this part):
//   look                a picture of the window and the list of what is on screen
//   read                the text on screen, when the picture is hard to read
//   click <n>           clicks item n of the list (a tap on a phone)
//   click-at <x> <y>    clicks a point of the last picture, for something the list does not have
//   hover <n>           rests the pointer on item n
//   fill <n> <text>     clicks the field and types the text in place of what it held
//   type <text>         types into whatever has focus
//   press <key>         a key or a combination: Enter, Escape, Tab, Shift+Tab, ArrowDown, Control+a
//   select <n> <option> chooses an option of a dropdown
//   upload <file>       picks a file when the browser's file chooser is open
//   scroll down|up [n]  scrolls the page, or the area under item n
//   back                the browser's back button
//   home                the site's front page
//   answer accept|dismiss [text]   answers the browser's own dialog, or closes the file chooser
//   wait [seconds]      waits up to ten seconds, then looks
//
// Every action ends with a look. A number is valid until the next look. log.txt records every
// command and what it showed, so the one who runs the test can follow the tester's path.

import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { connect, pageFor, startChrome } from "../../../audit/runner.mjs";

const SELF = fileURLToPath(import.meta.url);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const IDLE_MINUTES = 60;

const DESKTOP = { width: 1300, height: 900, deviceScaleFactor: 1, mobile: false };
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, mobile: true };

const HELP = `Commands, each as: node browse.mjs --dir <folder> <command>
  look                a picture of the window and the list of what is on screen
  read                the text on screen, when the picture is hard to read
  click <n>           clicks item n of the list (a tap on a phone)
  click-at <x> <y>    clicks a point of the last picture, for something the list does not have
  hover <n>           rests the pointer on item n
  fill <n> <text>     clicks the field and types the text in place of what it held
  type <text>         types into whatever has focus
  press <key>         a key or a combination: Enter, Escape, Tab, Shift+Tab, ArrowDown, Control+a
  select <n> <option> chooses an option of a dropdown
  upload <file>       picks a file when the browser's file chooser is open
  scroll down|up [n]  scrolls the page, or the area under item n
  back                the browser's back button
  home                the site's front page
  answer accept|dismiss [text]   answers the browser's own dialog, or closes the file chooser
  wait [seconds]      waits up to ten seconds, then looks`;

// ---------------------------------------------------------------------------------------------
// The command line

const argv = process.argv.slice(2);
const option = (name) => {
  const at = argv.indexOf(`--${name}`);
  if (at < 0) return undefined;
  const [, value] = argv.splice(at, 2);
  return value;
};
const flag = (name) => {
  const at = argv.indexOf(`--${name}`);
  if (at < 0) return false;
  argv.splice(at, 1);
  return true;
};

const dirOption = option("dir") ?? process.env.BROWSE_DIR;
const base = option("base");
const files = option("files");
const locale = option("locale");
const phone = flag("phone");
const [command, ...args] = argv;

if (!command || command === "help") {
  console.log(HELP);
  process.exit(0);
}
if (!dirOption) fail("Name the session folder with --dir <folder>.");
const DIR = resolve(dirOption);
const SESSION = join(DIR, "session.json");

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch { return false; }
};
function fail(message) {
  console.error(message);
  process.exit(1);
}
const running = () => {
  try {
    const session = JSON.parse(readFileSync(SESSION, "utf8"));
    return alive(session.pid) ? session : null;
  } catch { return null; }
};

if (command === "serve") await serve();
else if (command === "start") await start();
else await request();

async function start() {
  if (running()) fail(`A browser already runs in ${DIR}. Stop it first with: stop`);
  if (!base || !/^https?:\/\//.test(base)) fail("Give the app's address: start --base http://127.0.0.1:8080");
  if (files && !existsSync(resolve(files))) fail(`No folder ${files}.`);
  mkdirSync(join(DIR, "shots"), { recursive: true });
  rmSync(SESSION, { force: true });
  writeFileSync(join(DIR, "config.json"), JSON.stringify({ base: base.replace(/\/$/, ""), phone, files: files ? resolve(files) : null, locale: locale ?? null }, null, 2));
  const log = join(DIR, "browser.log");
  writeFileSync(log, "");
  const child = spawn(process.execPath, [SELF, "--dir", DIR, "serve"], { detached: true, stdio: ["ignore", "ignore", "ignore"] });
  child.unref();
  for (let i = 0; i < 200; i++) {
    await sleep(100);
    if (running()) {
      const size = phone ? `a phone of ${PHONE.width} × ${PHONE.height} with touch` : `a desktop window of ${DESKTOP.width} × ${DESKTOP.height}`;
      console.log(`The browser runs: ${size}. Open a page with: open /`);
      return;
    }
    if (!alive(child.pid)) break;
  }
  fail(`The browser did not start. ${readFileSync(log, "utf8").trim()}`);
}

async function request() {
  const session = running();
  if (!session) fail(`No browser runs in ${DIR}.`);
  const text = command === "type" || command === "mark" ? [args.join(" ")] : args;
  let answer;
  try {
    const response = await fetch(`http://127.0.0.1:${session.port}/`, { method: "POST", body: JSON.stringify({ command, args: text }) });
    answer = await response.json();
  } catch (error) {
    fail(`The browser did not answer: ${error.message}`);
  }
  console.log(answer.text);
  if (command === "stop") for (let i = 0; i < 50 && alive(session.pid); i++) await sleep(100);
  process.exit(answer.ok ? 0 : 1);
}

// ---------------------------------------------------------------------------------------------
// The browser, in the background

async function serve() {
  const config = JSON.parse(readFileSync(join(DIR, "config.json"), "utf8"));
  const note = (line) => appendFileSync(join(DIR, "browser.log"), `${line}\n`);
  process.on("uncaughtException", (error) => note(`uncaught: ${error.stack}`));
  process.on("unhandledRejection", (error) => note(`unhandled: ${error?.stack ?? error}`));

  // The language the server is asked for and the page's scripts format with. The browser's own date
  // and time fields follow the language Chrome starts in on Linux and Windows, and the computer's
  // region on macOS, as they do for a person there: the tester types in the order the field shows.
  const lang = config.locale ?? "en-US";
  // Wheel scrolling jumps instead of gliding, so the picture after a scroll shows where it ended.
  const chrome = await startChrome(["--disable-smooth-scrolling", `--lang=${lang}`]);
  const state = { dialog: null, chooser: null, loading: false, inflight: new Set(), frame: null, wakers: new Set(), shots: 0, refs: 0, last: Date.now() };
  const wake = (why) => { for (const done of state.wakers) done(why); };
  const conn = await connect(chrome.port, {
    timeout: 20000,
    onEvent: ({ method, params }) => {
      if (method === "Page.javascriptDialogOpening") { state.dialog = params; wake("dialog"); }
      else if (method === "Page.javascriptDialogClosed") state.dialog = null;
      else if (method === "Page.fileChooserOpened") { state.chooser = params; wake("chooser"); }
      else if (method === "Page.frameStartedLoading" && params.frameId === state.frame) state.loading = true;
      else if (method === "Page.frameStoppedLoading" && params.frameId === state.frame) state.loading = false;
      else if (method === "Network.requestWillBeSent" && params.type !== "EventSource") state.inflight.add(params.requestId);
      else if (method === "Network.loadingFinished" || method === "Network.loadingFailed") state.inflight.delete(params.requestId);
    },
  });
  const { send } = conn;
  const shutdown = () => {
    conn.close();
    chrome.close();
    rmSync(SESSION, { force: true });
    process.exit(0);
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);

  const view = config.phone ? PHONE : DESKTOP;
  const page = pageFor(send);
  page.touch = config.phone;
  await send("Page.enable");
  await send("Network.enable");
  await send("Page.setInterceptFileChooserDialog", { enabled: true });
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await send("Emulation.setDeviceMetricsOverride", view);
  if (config.phone) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  // Still pictures can't show motion, and a picture taken halfway through a fade misleads.
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Emulation.setLocaleOverride", { locale: lang });
  const { userAgent } = await send("Browser.getVersion");
  // A page may treat a browser that calls itself headless as a robot. The tester is a person.
  await send("Emulation.setUserAgentOverride", { userAgent: userAgent.replace("HeadlessChrome", "Chrome"), acceptLanguage: lang });
  state.frame = (await send("Page.getFrameTree")).frameTree.frame.id;

  const inPageCall = (op, arg) => page.eval(`(${inPage})(${JSON.stringify(op)}, ${JSON.stringify(arg ?? null)})`);

  // Until the page has stopped loading and asking the server, then two frames.
  async function quiet() {
    await sleep(120);
    const until = Date.now() + 10000;
    let calm = Date.now();
    while (Date.now() < until && !state.dialog) {
      if (state.loading || state.inflight.size) calm = Date.now();
      else if (Date.now() - calm >= 300) break;
      await sleep(50);
    }
    if (!state.dialog) await page.settle().catch(() => {});
  }

  const dialogText = () => {
    const { type, message, defaultPrompt } = state.dialog;
    const said = message ? ` It says: "${message}"` : "";
    if (type === "beforeunload") return `The browser asks whether to leave this page: changes you made may not be saved.${said}\nAnswer with: answer accept (Leave) or answer dismiss (Stay).`;
    if (type === "alert") return `The browser shows a message with an OK button.${said}\nAnswer with: answer accept (OK).`;
    if (type === "prompt") return `The browser asks you to type something, with OK and Cancel.${said}${defaultPrompt ? ` The box holds "${defaultPrompt}".` : ""}\nAnswer with: answer accept <your text> (OK) or answer dismiss (Cancel).`;
    return `The browser asks a question, with OK and Cancel.${said}\nAnswer with: answer accept (OK) or answer dismiss (Cancel).`;
  };

  async function look() {
    if (state.dialog) return dialogText();
    const seen = await inPageCall("look");
    state.refs = seen.refs;
    const shot = join(DIR, "shots", `${String(++state.shots).padStart(3, "0")}.png`);
    writeFileSync(shot, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
    const lines = [`Picture: ${shot}`, `Page: "${seen.title}" at ${seen.path}`, "", ...seen.lines];
    if (!seen.refs) lines.push("Nothing on this screen can be clicked or typed into.");
    const more = [seen.above && `${seen.above} above`, seen.below && `${seen.below} below`].filter(Boolean);
    if (more.length) lines.push("", `More controls out of view: ${more.join(", ")}. Scroll to reach them.`);
    if (state.chooser) {
      const mine = config.files ? readdirSync(config.files).filter((name) => !name.startsWith(".")) : [];
      lines.push("", `The browser's file chooser is open.${state.chooser.mode === "selectMultiple" ? " You may pick several files." : ""}`,
        mine.length ? `Your files: ${mine.join(", ")}\nPick with: upload <file name>. Close it with: answer dismiss.` : "You have no files to pick. Close it with: answer dismiss.");
    }
    return lines.join("\n");
  }

  // Runs an input and waits for its effect. A dialog of the browser's own or its file chooser can
  // hold the input up until it is answered: then the dialog is what the tester sees.
  async function act(input) {
    let done;
    const interrupted = new Promise((resolve) => { done = resolve; });
    state.wakers.add(done);
    const work = input().then(() => null, (error) => error);
    const first = await Promise.race([work, interrupted]);
    state.wakers.delete(done);
    if (first === "dialog") return dialogText();
    if (first instanceof Error) throw first;
    await quiet();
    return look();
  }

  const refOf = (text) => {
    const n = Number(String(text ?? "").replace(/^\[|\]$/g, ""));
    if (!Number.isInteger(n) || n < 1) throw new Error(`"${text ?? ""}" is not a number from the list.`);
    if (n > state.refs) throw new Error(`There is no item ${n} on this screen. Use look to see what is there now.`);
    return n;
  };
  const target = async (text) => {
    const found = await inPageCall("target", refOf(text));
    if (found.error) throw new Error(found.error);
    return found;
  };
  const blocked = (name) => {
    if (state.dialog && !["answer", "look", "read", "mark", "stop"].includes(name)) return `${dialogText()}\nAnswer it before anything else.`;
    if (state.chooser && !["upload", "answer", "look", "read", "mark", "stop"].includes(name)) return "The browser's file chooser is open. Pick a file with upload <file name>, or close it with answer dismiss.";
    return null;
  };

  const commands = {
    look,
    async read() {
      const lines = await inPageCall("read");
      return lines.length ? lines.join("\n") : "There is no text on screen.";
    },
    async open([path = "/"]) {
      const url = new URL(path, `${config.base}/`).href;
      return act(() => send("Page.navigate", { url }));
    },
    async home() {
      return act(() => send("Page.navigate", { url: `${config.base}/` }));
    },
    async back() {
      const { currentIndex, entries } = await send("Page.getNavigationHistory");
      if (currentIndex < 1 || entries[currentIndex - 1].url === "about:blank") throw new Error("There is no page to go back to.");
      return act(() => send("Page.navigateToHistoryEntry", { entryId: entries[currentIndex - 1].id }));
    },
    async click([n]) {
      const { at } = await target(n);
      return act(() => page.clickAt(at));
    },
    async "click-at"([x, y]) {
      const at = { x: Number(x) / view.deviceScaleFactor, y: Number(y) / view.deviceScaleFactor };
      if (!(at.x >= 0 && at.x < view.width && at.y >= 0 && at.y < view.height)) throw new Error(`Give a point of the picture: x from 0 to ${view.width * view.deviceScaleFactor - 1}, y from 0 to ${view.height * view.deviceScaleFactor - 1}.`);
      return act(() => page.clickAt(at));
    },
    async hover([n]) {
      if (config.phone) throw new Error("A touch screen has no pointer to rest anywhere.");
      const { at } = await target(n);
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
      await sleep(800);
      await quiet();
      return look();
    },
    async fill([n, ...words]) {
      const text = words.join(" ");
      const found = await target(n);
      if (!found.editable) throw new Error(`Item ${n} doesn't take text. Click it, or choose an option with select.`);
      return act(async () => {
        // A date or time field takes its parts key by key, the way a person types them.
        if (found.keyed) {
          await inPageCall("focus", refOf(n));
          for (const char of text) await page.press(char);
          return;
        }
        await page.clickAt(found.at);
        await page.eval("(() => { const a = document.activeElement; try { if (a.select) a.select(); else document.execCommand('selectAll'); } catch {} })()");
        if (text === "") await page.press("Backspace");
        else await page.type(text);
      });
    },
    async type([text = ""]) {
      return act(() => page.type(text));
    },
    async press([combo = ""]) {
      const ALIASES = { Ctrl: "Control", Cmd: "Meta", Command: "Meta", Option: "Alt", Esc: "Escape", Return: "Enter", Space: " ", Up: "ArrowUp", Down: "ArrowDown", Left: "ArrowLeft", Right: "ArrowRight" };
      const parts = combo.split("+").filter(Boolean).map((part) => ALIASES[part] ?? part);
      if (!parts.length) throw new Error("Name a key, such as Enter, Escape or Tab.");
      const key = parts.pop();
      return act(() => page.press(key, parts));
    },
    async select([n, ...words]) {
      const label = words.join(" ");
      const result = await inPageCall("select", { n: refOf(n), label });
      if (result.error) throw new Error(result.error);
      await quiet();
      return look();
    },
    async upload(names) {
      if (!state.chooser) throw new Error("No file chooser is open. Click the control that chooses a file first.");
      if (!config.files) throw new Error("You have no files to pick.");
      if (!names.length) throw new Error("Name the file to pick.");
      const paths = names.map((name) => {
        const path = resolve(config.files, name);
        if (!path.startsWith(config.files) || !existsSync(path)) throw new Error(`You have no file named "${name}".`);
        return path;
      });
      const { backendNodeId } = state.chooser;
      state.chooser = null;
      return act(() => send("DOM.setFileInputFiles", { files: paths, backendNodeId }));
    },
    async scroll([direction = "down", n]) {
      if (!["down", "up"].includes(direction)) throw new Error("Scroll down or up.");
      const at = n ? (await target(n)).at : { x: Math.round(view.width / 2), y: Math.round(view.height / 2) };
      const delta = Math.round(view.height * 0.8) * (direction === "down" ? 1 : -1);
      await send("Input.dispatchMouseEvent", { type: "mouseWheel", ...at, deltaX: 0, deltaY: delta });
      await sleep(250);
      await quiet();
      return look();
    },
    async answer([choice, ...words]) {
      if (!["accept", "dismiss"].includes(choice)) throw new Error("Answer with accept or dismiss.");
      if (state.dialog) {
        const { type } = state.dialog;
        if (type === "alert" && choice === "dismiss") choice = "accept";
        return act(() => send("Page.handleJavaScriptDialog", { accept: choice === "accept", ...(type === "prompt" ? { promptText: words.join(" ") } : {}) }));
      }
      if (state.chooser && choice === "dismiss") {
        state.chooser = null;
        return look();
      }
      throw new Error("Nothing is asking for an answer.");
    },
    async wait([seconds = "2"]) {
      await sleep(Math.min(Math.max(Number(seconds) || 2, 0), 10) * 1000);
      await quiet();
      return look();
    },
    async mark([text = ""]) {
      return `Marked: ${text}`;
    },
    async stop() {
      return "The browser is closed.";
    },
  };

  const log = (name, args, ok, text) => {
    const time = new Date().toTimeString().slice(0, 8);
    const said = args.map((a) => (/\s/.test(a) ? JSON.stringify(a) : a)).join(" ");
    if (name === "mark") appendFileSync(join(DIR, "log.txt"), `\n=== ${time} ${args.join(" ")} ===\n\n`);
    else appendFileSync(join(DIR, "log.txt"), `[${time}] > ${name}${said ? ` ${said}` : ""}${ok ? "" : "  (refused)"}\n${text.replace(/^/gm, "    ")}\n\n`);
  };

  let queue = Promise.resolve();
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => { body += chunk; });
    req.on("end", () => {
      queue = queue.then(async () => {
        state.last = Date.now();
        let ok = true;
        let text;
        let name = "";
        let given = [];
        try {
          ({ command: name, args: given = [] } = JSON.parse(body));
          const run = commands[name];
          if (!run) throw new Error(`There is no command "${name}".\n\n${HELP}`);
          const stop = blocked(name);
          if (stop) throw new Error(stop);
          text = await run(given);
        } catch (error) {
          ok = false;
          text = error.message;
          // The tester should see where it stands even after a refusal.
          if (!["stop", "look"].includes(name) && !state.dialog && !/^There is no command/.test(text)) {
            try { text += `\n\n${await look()}`; } catch {}
          }
        }
        log(name, given, ok, text);
        res.end(JSON.stringify({ ok, text }));
        if (name === "stop") setTimeout(shutdown, 50);
      });
    });
  });
  server.listen(0, "127.0.0.1", () => {
    writeFileSync(SESSION, JSON.stringify({ port: server.address().port, pid: process.pid, chrome: chrome.pid }));
  });
  // A session left behind closes itself.
  setInterval(() => { if (Date.now() - state.last > IDLE_MINUTES * 60000) shutdown(); }, 60000).unref();
}

// ---------------------------------------------------------------------------------------------
// In the page. One self-contained function, sent with each call.

function inPage(op, arg) {
  const vw = innerWidth;
  const vh = innerHeight;
  const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
  const cut = (s, n = 100) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
  const ROLES = ["button", "link", "checkbox", "radio", "switch", "tab", "menuitem", "menuitemcheckbox", "menuitemradio", "option", "combobox", "textbox", "searchbox", "slider", "spinbutton", "treeitem"];
  const CONTROLS = ["a[href]", "button", "input:not([type=hidden])", "select", "textarea", "summary", "[contenteditable='']", "[contenteditable=true]", ...ROLES.map((r) => `[role=${r}]`)].join(", ");
  const HEADINGS = "h1, h2, h3, h4, h5, h6, [role=heading]";
  const MESSAGES = "[role=alert], [role=status], [aria-live]:not([aria-live=off]), output";
  const DIALOGS = "dialog[open], [role=dialog], [role=alertdialog]";
  const GROUPS = "[role=menu], [role=listbox]";
  const shut = (el) => !!el.closest("[inert], [aria-hidden=true]");
  const drawn = (el) => el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const labelsOf = (el) => [...(el.labels ?? [])];
  const textOf = (ids) => clean(ids.split(/\s+/).map((id) => document.getElementById(id)).filter(Boolean).map((e) => e.innerText || e.textContent).join(" "));
  const is = (el, selector) => { try { return el.matches(selector); } catch { return false; } };

  // A point of the window where a click lands on el, or null when none does. A field hidden behind
  // a styled label is reached through its label, as a person reaches it.
  const reach = (el) => {
    if (shut(el)) return null;
    for (const box of [el, ...labelsOf(el)].filter(drawn)) {
      for (const r of box.getClientRects()) {
        const left = Math.max(r.left, 0);
        const right = Math.min(r.right, vw);
        const top = Math.max(r.top, 0);
        const bottom = Math.min(r.bottom, vh);
        if (right - left < 2 || bottom - top < 2) continue;
        for (const [fx, fy] of [[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8]]) {
          const x = left + (right - left) * fx;
          const y = top + (bottom - top) * fy;
          const hit = document.elementFromPoint(x, y);
          if (hit && (hit === box || box.contains(hit) || labelsOf(el).some((label) => label.contains(hit)))) return { x: Math.round(x), y: Math.round(y) };
        }
      }
    }
    return null;
  };

  const kindOf = (el) => {
    const role = el.getAttribute("role");
    const type = (el.getAttribute("type") || "").toLowerCase();
    if (el.localName === "input") {
      if (["submit", "button", "reset", "image"].includes(type)) return "button";
      if (type === "checkbox") return role === "switch" ? "switch" : "checkbox";
      if (type === "radio") return "radio button";
      if (type === "file") return "file field";
      if (type === "range") return "slider";
      if (type === "color") return "colour field";
      return type && type !== "text" ? `text field (${type})` : "text field";
    }
    if (el.localName === "textarea") return "text area";
    if (el.localName === "select") return el.multiple ? "list box" : "dropdown";
    if (el.localName === "summary") return "disclosure";
    const roles = { button: "button", link: "link", checkbox: "checkbox", radio: "radio button", switch: "switch", tab: "tab", menuitem: "menu item", menuitemcheckbox: "menu item", menuitemradio: "menu item", option: "option", combobox: "combo box", textbox: "text field", searchbox: "search field", slider: "slider", spinbutton: "number field", treeitem: "tree item" };
    if (role && roles[role]) return roles[role];
    if (el.localName === "a") return "link";
    if (el.localName === "button") return "button";
    if (el.isContentEditable) return "text area";
    return el.localName;
  };
  const labelText = (label) => {
    const copy = label.cloneNode(true);
    for (const field of copy.querySelectorAll("input, select, textarea")) field.remove();
    return clean(copy.textContent);
  };
  const nameOf = (el) => {
    const by = el.getAttribute("aria-labelledby");
    if (by && textOf(by)) return textOf(by);
    if (clean(el.getAttribute("aria-label"))) return clean(el.getAttribute("aria-label"));
    const labels = labelsOf(el).map(labelText).filter(Boolean);
    if (labels.length) return labels.join(" ");
    if (is(el, "input[type=submit], input[type=button], input[type=reset]")) return clean(el.value) || (el.type === "submit" ? "Submit" : "");
    if (is(el, "input[type=image]")) return clean(el.alt);
    if (is(el, "input, select, textarea")) return clean(el.title);
    const text = clean(el.innerText);
    if (text) return text;
    const img = el.querySelector("img[alt]");
    if (img && clean(img.alt)) return clean(img.alt);
    const svg = el.querySelector("svg title");
    if (svg) return clean(svg.textContent);
    return clean(el.title);
  };
  const TYPED = "input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]):not([type=file]):not([type=range]):not([type=color]), textarea";
  const valueOf = (el) => {
    if (el.localName === "select") {
      const chosen = [...el.selectedOptions].map((o) => `"${clean(o.text)}"`);
      return `${chosen.length ? chosen.join(", ") : "nothing chosen"}, ${el.options.length} options`;
    }
    if (is(el, "input[type=file]")) return el.files?.length ? [...el.files].map((f) => f.name).join(", ") : "no file chosen";
    if (is(el, "input[type=password]")) return el.value ? "•".repeat(Math.min(el.value.length, 12)) : "empty";
    if (is(el, "input[type=range]")) return el.value;
    if (is(el, TYPED)) {
      if (el.value) return `"${cut(clean(el.value), 80)}"`;
      return el.placeholder ? `empty, placeholder "${cut(clean(el.placeholder), 60)}"` : "empty";
    }
    if (el.isContentEditable) return clean(el.innerText) ? `"${cut(clean(el.innerText), 80)}"` : "empty";
    const role = el.getAttribute("role");
    if (["combobox", "textbox", "searchbox", "spinbutton", "slider"].includes(role)) {
      const v = el.getAttribute("aria-valuetext") ?? el.getAttribute("aria-valuenow") ?? clean(el.value ?? el.innerText);
      return v ? `"${cut(clean(v), 80)}"` : "empty";
    }
    return "";
  };
  const statesOf = (el) => {
    const s = [];
    const a = (n) => el.getAttribute(n);
    if (is(el, "input[type=checkbox], input[type=radio]")) s.push(el.checked ? "checked" : "not checked");
    else if (a("aria-checked")) s.push(a("aria-checked") === "true" ? "checked" : a("aria-checked") === "mixed" ? "partly checked" : "not checked");
    if (a("aria-pressed") === "true") s.push("pressed");
    if (a("aria-selected") === "true") s.push("selected");
    if (a("aria-expanded")) s.push(a("aria-expanded") === "true" ? "open" : "closed");
    if (el.localName === "summary") s.push(el.parentElement?.open ? "open" : "closed");
    if (a("aria-current") && a("aria-current") !== "false") s.push("current");
    if (el.disabled || a("aria-disabled") === "true") s.push("unavailable");
    if (el.required || a("aria-required") === "true") s.push("required");
    if (a("aria-invalid") === "true" || is(el, ":user-invalid")) s.push("invalid");
    if (el.readOnly && is(el, TYPED)) s.push("read only");
    if (document.activeElement === el) s.push("focused");
    return s;
  };
  const helpOf = (el) => {
    const parts = [];
    for (const attr of ["aria-describedby", "aria-errormessage"]) {
      const ids = el.getAttribute(attr);
      if (ids && textOf(ids)) parts.push(textOf(ids));
    }
    return cut([...new Set(parts)].join(" "), 160);
  };

  if (op === "look") {
    const refs = [];
    const lines = [];
    let above = 0;
    let below = 0;
    const listed = (el) => refs.some((r) => r.contains(el));
    // Behind an open modal dialog nothing can be reached, scrolled to or not.
    const modal = document.querySelector(":modal");
    for (const el of document.querySelectorAll([CONTROLS, HEADINGS, MESSAGES, DIALOGS, GROUPS].join(", "))) {
      if (is(el, CONTROLS)) {
        if (!reach(el)) {
          if (!shut(el) && drawn(el) && (!modal || modal.contains(el))) {
            const r = (drawn(el) && el.getBoundingClientRect().height ? el : labelsOf(el)[0] ?? el).getBoundingClientRect();
            if (r.bottom <= 0) above++;
            else if (r.top >= vh) below++;
          }
          continue;
        }
        refs.push(el);
        const kind = kindOf(el);
        const name = nameOf(el);
        const iconOnly = ["button", "link"].includes(kind) && name && !clean(el.innerText) && !is(el, "input");
        const value = valueOf(el);
        const states = statesOf(el);
        const help = helpOf(el);
        const said = document.activeElement === el && el.validationMessage && is(el, ":user-invalid") ? ` The browser points at it: "${el.validationMessage}"` : "";
        lines.push(`[${refs.length}] ${kind} ${name ? `"${cut(name)}"` : "(no name)"}${iconOnly ? " (icon only)" : ""}${value ? `: ${value}` : ""}${states.length ? `, ${states.join(", ")}` : ""}${help ? ` (says: "${help}")` : ""}${said}`);
      } else if (is(el, DIALOGS)) {
        if (!reach(el)) continue;
        const by = el.getAttribute("aria-labelledby");
        const title = (by && textOf(by)) || clean(el.getAttribute("aria-label")) || clean(el.querySelector(HEADINGS)?.innerText);
        lines.push(`Dialog${title ? ` "${cut(title)}"` : ""}:`);
      } else if (is(el, GROUPS)) {
        if (!reach(el)) continue;
        const by = el.getAttribute("aria-labelledby");
        const title = (by && textOf(by)) || clean(el.getAttribute("aria-label"));
        lines.push(`${el.getAttribute("role") === "menu" ? "Menu" : "List of options"}${title ? ` "${cut(title)}"` : ""}:`);
      } else if (is(el, HEADINGS)) {
        if (listed(el) || !reach(el)) continue;
        const text = clean(el.innerText);
        if (!text) continue;
        const level = Number(el.getAttribute("aria-level") || el.localName.slice(1)) || 2;
        lines.push(`${"#".repeat(Math.min(level, 6))} ${cut(text, 140)}`);
      } else {
        const text = clean(el.innerText);
        if (!text || !reach(el)) continue;
        lines.push(`message: "${cut(text, 200)}"`);
      }
    }
    window.__browseRefs = refs;
    return { title: clean(document.title), path: location.pathname + location.search + location.hash, lines, refs: refs.length, above, below };
  }

  const refAt = (n) => window.__browseRefs?.[n - 1] ?? null;

  if (op === "target") {
    const el = refAt(arg);
    if (!el || !el.isConnected) return { error: `Item ${arg} is gone from the screen. Use look to see what is there now.` };
    const at = reach(el);
    if (!at) return { error: `Item ${arg} can't be reached now: something covers it or it has moved out of view. Use look.` };
    const editable = is(el, TYPED) || el.isContentEditable || ["textbox", "searchbox", "combobox", "spinbutton"].includes(el.getAttribute("role"));
    const keyed = is(el, "input[type=date], input[type=time], input[type=datetime-local], input[type=month], input[type=week]");
    return { at, editable: editable && !el.disabled && !el.readOnly, keyed };
  }

  if (op === "focus") {
    refAt(arg)?.focus();
    return true;
  }

  if (op === "select") {
    const el = refAt(arg.n);
    if (!el || !el.isConnected) return { error: `Item ${arg.n} is gone from the screen. Use look to see what is there now.` };
    if (el.localName !== "select") return { error: `Item ${arg.n} is not a dropdown. Click it instead.` };
    if (el.disabled) return { error: `Item ${arg.n} is unavailable.` };
    const options = [...el.options];
    const want = clean(arg.label).toLowerCase();
    const option = options.find((o) => clean(o.text).toLowerCase() === want) ?? options.find((o) => clean(o.text).toLowerCase().includes(want));
    if (!want || !option) return { error: `Item ${arg.n} has no option "${arg.label}". Its options: ${options.map((o) => `"${clean(o.text)}"`).join(", ")}` };
    el.focus();
    option.selected = true;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }

  if (op === "read") {
    const found = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = clean(node.textContent);
      const parent = node.parentElement;
      if (!text || !parent || shut(parent) || !drawn(parent) || parent.closest("script, style, noscript, template, select")) continue;
      range.selectNodeContents(node);
      const r = range.getBoundingClientRect();
      if (r.width < 1 || r.bottom <= 0 || r.top >= vh || r.right <= 0 || r.left >= vw) continue;
      const hit = document.elementFromPoint(Math.min(Math.max(r.left + 2, 0), vw - 1), Math.min(Math.max(r.top + r.height / 2, 0), vh - 1));
      if (hit && !parent.contains(hit) && !hit.contains(parent)) continue;
      found.push({ x: r.left, y: r.top + r.height / 2, text });
    }
    found.sort((a, b) => a.y - b.y || a.x - b.x);
    const lines = [];
    let row = null;
    for (const item of found) {
      if (row && Math.abs(item.y - row.y) < 6) row.parts.push(item);
      else lines.push((row = { y: item.y, parts: [item] }));
    }
    return lines.map((line) => line.parts.sort((a, b) => a.x - b.x).map((p) => p.text).join("  "));
  }

  return { error: `Unknown operation ${op}` };
}
