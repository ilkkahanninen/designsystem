// Shortcuts: one attribute declares a command's shortcut. Everything that shows it or runs it reads
// that attribute (P6.1). No dependencies. Load once per page:
//
//   <script type="module" src="/components/keys.js"></script>
//
//   <button type="button" class="ds-icon-button" aria-label="Save" data-ds-tooltip data-ds-shortcut="Mod+S">…</button>
//
// Notation: keys joined with "+". Modifiers are Mod (Command on Apple devices, Ctrl elsewhere),
// Ctrl, Alt and Shift. The key is a letter, a digit, F1 to F12, Enter, Escape, Backspace, Delete,
// Space, Tab, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, or a punctuation mark such as "/".
//
// What this script does
//   - runs the command: pressing the keys clicks the control, wherever it is, even inside a closed menu
//   - writes the keys the way the user's platform does, into any <kbd> inside the control and into
//     any <kbd data-ds-keys="Mod+S">. Server-rendered pages write the Ctrl form as the fallback.
//   - lists every shortcut on the page in a dialog (the shortcut overlay), opened with Mod+/ or by a
//     control with data-ds-shortcuts-open
//
// A shortcut without Mod, Ctrl or Alt works only while the focus is inside the nearest ancestor
// with data-ds-shortcut-scope, and never while the focus is in a text field or a select, which
// use letters themselves (P1.4).
// The browser's own editing shortcuts (undo, cut, copy, paste, select all) are left alone in text
// fields. A select edits no text, so from a select they run the page's commands.
// While a modal dialog is open, only shortcuts inside it run.
//
// A shortcut that belongs to no control, such as one for a canvas:
//   import { registerShortcut } from "/components/keys.js";
//   registerShortcut({ keys: "Mod+0", name: "Zoom to fit", group: "View", run: () => zoomToFit() });
//   registerShortcut({ keys: "B", name: "Brush", group: "Tools", scope: canvas, run: () => pick("brush") });
// One without Mod, Ctrl or Alt needs a scope, an element or a selector: it runs only while the
// focus is inside that scope.

const apple = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform ?? navigator.platform ?? "");
const SYMBOLS = { arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→" };
const APPLE_KEYS = { enter: "↩", backspace: "⌫", delete: "⌦", escape: "Esc", tab: "⇥", space: "Space" };
const NAMES = { enter: "Enter", backspace: "Backspace", delete: "Delete", escape: "Esc", tab: "Tab", space: "Space" };
const EDITING = new Set(["mod+z", "mod+shift+z", "mod+y", "mod+x", "mod+c", "mod+v", "mod+a"]);
const registered = []; // shortcuts without a control: { keys, name, group, scope, run }

function parse(text) {
  const parts = String(text ?? "").trim().split("+").map((part) => part.trim());
  if (parts.length > 1 && parts.at(-1) === "" && parts.at(-2) === "") parts.splice(-2, 2, "+"); // "Mod++"
  const key = (parts.pop() ?? "").toLowerCase();
  const mods = new Set(parts.map((part) => part.toLowerCase()));
  if (!key || [...mods].some((mod) => !["mod", "ctrl", "alt", "shift"].includes(mod))) return null;
  return { key, mod: mods.has("mod"), ctrl: mods.has("ctrl"), alt: mods.has("alt"), shift: mods.has("shift") };
}

const canonical = (s) => [s.mod && "mod", s.ctrl && "ctrl", s.alt && "alt", s.shift && "shift", s.key].filter(Boolean).join("+");
const isFunctionKey = (key) => /^f([1-9]|1[0-2])$/.test(key);
const isPunctuation = (key) => key.length === 1 && !/[\p{L}\p{N}]/u.test(key);

/** The shortcut as the user's platform writes it: "⇧⌘Z" on Apple devices, "Ctrl+Shift+Z" elsewhere. */
export function formatShortcut(text) {
  const s = parse(text);
  if (!s) return String(text ?? "");
  const named = SYMBOLS[s.key] ?? (apple ? APPLE_KEYS[s.key] : NAMES[s.key]);
  const key = named ?? (isFunctionKey(s.key) ? s.key.toUpperCase() : s.key.length === 1 ? s.key.toUpperCase() : text.split("+").at(-1).trim());
  if (apple) return `${s.ctrl ? "⌃" : ""}${s.alt ? "⌥" : ""}${s.shift ? "⇧" : ""}${s.mod ? "⌘" : ""}${key}`;
  return [(s.mod || s.ctrl) && "Ctrl", s.alt && "Alt", s.shift && "Shift", key].filter(Boolean).join("+");
}

function matches(event, s) {
  const ctrl = s.ctrl || (!apple && s.mod);
  const meta = apple && s.mod;
  if (event.ctrlKey !== ctrl || event.metaKey !== meta || event.altKey !== s.alt) return false;
  // A punctuation mark may need Shift to be typed at all, so Shift counts only where it was asked for.
  if (event.shiftKey !== s.shift && !(isPunctuation(s.key) && !s.shift)) return false;
  const pressed = event.key === " " ? "space" : event.key.toLowerCase();
  if (pressed === s.key) return true;
  // With Alt held, some platforms report another character: fall back to the physical key.
  return s.alt && s.key.length === 1 && (event.code === `Key${s.key.toUpperCase()}` || event.code === `Digit${s.key}`);
}

const isTextField = (el) =>
  el instanceof HTMLElement &&
  (el.isContentEditable || el.matches("textarea, input:not([type=button], [type=checkbox], [type=radio], [type=range], [type=submit], [type=reset], [type=file], [type=color])"));
// A select edits no text, but a letter typed on it finds an option.
const takesLetters = (el) => isTextField(el) || (el instanceof HTMLElement && el.matches("select"));
const isGlobal = (s) => s.mod || s.ctrl || s.alt || isFunctionKey(s.key);
const isUnavailable = (el) => el.matches(":disabled, [aria-disabled='true']");

function nameOf(el) {
  const own = el.getAttribute("data-ds-command") || el.getAttribute("aria-label");
  if (own) return own.trim();
  const copy = el.cloneNode(true);
  copy.querySelectorAll("kbd, .ds-visually-hidden").forEach((node) => node.remove());
  return copy.textContent.replace(/\s+/g, " ").trim() || (el.getAttribute("data-ds-tooltip") ?? "").trim();
}

const groupOf = (el) =>
  el.closest("[data-ds-shortcut-group]")?.getAttribute("data-ds-shortcut-group") ||
  el.closest("[role=toolbar][aria-label], [role=menu][aria-label]")?.getAttribute("aria-label") ||
  "General";

/** Every shortcut on the page: [{ keys, name, group }], in the page's order and without repeats. */
export function listShortcuts() {
  const seen = new Set();
  const rows = [];
  const add = (keys, name, group) => {
    const s = parse(keys);
    if (!s || !name || seen.has(`${canonical(s)}|${name}`)) return;
    seen.add(`${canonical(s)}|${name}`);
    rows.push({ keys, name, group });
  };
  for (const el of document.querySelectorAll("[data-ds-shortcut]")) add(el.getAttribute("data-ds-shortcut"), nameOf(el), groupOf(el));
  for (const item of registered) add(item.keys, item.name, item.group || "General");
  add("Mod+/", "Keyboard shortcuts", "General");
  return rows;
}

/**
 * Adds a shortcut that has no control. Returns a function that removes it.
 * @param {{ keys: string, name: string, group?: string, scope?: Element | string, run: (event: KeyboardEvent) => void }} item
 *   scope: an element or a selector. A shortcut without Mod, Ctrl or Alt runs only while the focus is inside it.
 */
export function registerShortcut(item) {
  const s = parse(item.keys);
  if (s && !isGlobal(s) && !item.scope) console.warn(`keys.js: the shortcut "${item.keys}" for "${item.name}" has no modifier and no scope, so it never runs; give registerShortcut a scope (P1.4).`);
  registered.push(item);
  return () => {
    const at = registered.indexOf(item);
    if (at >= 0) registered.splice(at, 1);
  };
}

// ---------- the platform's way of writing the keys

function localise(root) {
  if (!(root instanceof Element)) return;
  const owners = root.matches("[data-ds-shortcut]") ? [root] : [];
  for (const el of [...owners, ...root.querySelectorAll("[data-ds-shortcut]")]) {
    const kbd = el.querySelector("kbd:not([data-ds-keys])");
    const text = formatShortcut(el.getAttribute("data-ds-shortcut"));
    if (kbd && kbd.textContent !== text) kbd.textContent = text;
  }
  const marked = root.matches("kbd[data-ds-keys]") ? [root] : [];
  for (const kbd of [...marked, ...root.querySelectorAll("kbd[data-ds-keys]")]) {
    const text = formatShortcut(kbd.getAttribute("data-ds-keys"));
    if (kbd.textContent !== text) kbd.textContent = text;
  }
}

// ---------- the shortcut overlay

let overlay = null;

/** Opens the list of every shortcut on the page. */
export function openShortcuts() {
  if (!overlay) {
    overlay = document.createElement("dialog");
    overlay.className = "ds-dialog ds-dialog--wide";
    overlay.setAttribute("aria-labelledby", "ds-shortcuts-title");
    overlay.innerHTML =
      '<div class="ds-dialog__header"><h2 class="ds-dialog__title" id="ds-shortcuts-title">Keyboard shortcuts</h2>' +
      '<button type="button" class="ds-button" autofocus>Close</button></div><div class="ds-shortcuts"></div>';
    overlay.querySelector("button").addEventListener("click", () => overlay.close());
    document.body.append(overlay);
  }
  if (overlay.open) return;
  const groups = new Map();
  for (const row of listShortcuts()) groups.set(row.group, [...(groups.get(row.group) ?? []), row]);
  const body = overlay.querySelector(".ds-shortcuts");
  body.textContent = "";
  for (const [group, rows] of groups) {
    const section = document.createElement("section");
    section.className = "ds-shortcuts__group";
    const heading = document.createElement("h3");
    heading.textContent = group;
    const list = document.createElement("ul");
    list.className = "ds-shortcuts__list";
    for (const row of rows) {
      const li = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = row.name;
      const kbd = document.createElement("kbd");
      kbd.textContent = formatShortcut(row.keys);
      li.append(name, kbd);
      list.append(li);
    }
    section.append(heading, list);
    body.append(section);
  }
  overlay.showModal();
}

// ---------- running the commands

function onKeydown(event) {
  if (event.defaultPrevented || event.isComposing || ["Control", "Meta", "Alt", "Shift"].includes(event.key)) return;
  const modals = document.querySelectorAll("dialog:modal");
  const modal = modals[modals.length - 1] ?? null;
  const editing = isTextField(event.target);
  const letters = takesLetters(event.target);
  const focus = document.activeElement;
  // scope: an element, a selector, or nothing
  const inScope = (scope) => (typeof scope === "string" ? Boolean(focus?.closest(scope)) : Boolean(scope && scope.contains(focus)));
  const allowed = (s, scope) => {
    if (editing && EDITING.has(canonical(s))) return false;
    if (isGlobal(s)) return true;
    return !letters && inScope(scope);
  };

  let matched = false;
  for (const el of document.querySelectorAll("[data-ds-shortcut]")) {
    const s = parse(el.getAttribute("data-ds-shortcut"));
    if (!s || !matches(event, s) || (modal && !modal.contains(el)) || !allowed(s, el.closest("[data-ds-shortcut-scope]"))) continue;
    matched = true;
    if (isUnavailable(el)) continue; // the same command may have another, available control
    event.preventDefault();
    el.click();
    return;
  }
  if (matched) return void event.preventDefault(); // the command exists but can't run now: the browser's own action would surprise
  if (modal) return;
  for (const item of registered) {
    const s = parse(item.keys);
    if (!s || !matches(event, s) || !allowed(s, item.scope)) continue;
    event.preventDefault();
    item.run(event);
    return;
  }
  if (matches(event, parse("Mod+/"))) {
    event.preventDefault();
    openShortcuts();
  }
}

if (typeof document !== "undefined") {
  document.addEventListener("keydown", onKeydown);
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("[data-ds-shortcuts-open]")) openShortcuts();
  });
  const start = () => {
    localise(document.documentElement);
    new MutationObserver((records) => {
      for (const record of records) for (const node of record.addedNodes) localise(node);
    }).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
}
