// Command palette: find a command again by typing part of its name (P6.7). Uses keys.js.
// Load once per page:
//
//   <script type="module" src="/components/palette.js"></script>
//
// It opens with Mod+K, or from any control with data-ds-palette-open. Give users that visible
// control: a shortcut alone is found by few (P6.6).
//
// Commands are the page's own controls. Mark a button or a link with data-ds-command:
//   <button type="button" data-ds-command data-ds-keywords="copy clone" data-ds-shortcut="Mod+D">Duplicate</button>
//   data-ds-command            its value is the name shown. Empty: the control's own name is used.
//   data-ds-keywords           other words people may type: synonyms, and words for the outcome
//   data-ds-shortcut           shown beside the result
// Running a command clicks its control, so there is one place where each command is handled, and
// the palette can never offer what the page doesn't. Controls that are unavailable are left out.
// A command may sit inside a closed menu.
//
// Commands with no control:
//   import { registerCommands } from "/components/palette.js";
//   registerCommands([{ name: "Zoom to fit", keywords: "view all", shortcut: "Mod+0", group: "View", run: () => zoomToFit() }]);
//
// The list
//   - with nothing typed: the commands used most recently, then every command in the page's order
//   - while typing: the best matches first. A match can be the start of the name, the start of a
//     word, part of a word, a keyword, the letters of a word in order, or a word with one letter wrong.
//   - the up and down keys move, Enter runs, Escape closes. A press on a result runs it.
// It is a modal dialog with the APG combobox pattern inside (a text box that owns a list box).

import { formatShortcut, registerShortcut } from "./keys.js";
import { announce } from "./status.js";

const RECENT_KEY = "ds-palette:recent";
const RECENT_MAX = 5;
const LIMIT = 50; // results shown while typing
const extra = []; // commands with no control

let dialog = null;
let input = null;
let results = null;
let shown = []; // the commands in the list, in order
let active = -1;

const fold = (text) => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const words = (text) => fold(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

function nameOf(el) {
  const own = el.getAttribute("data-ds-command") || el.getAttribute("aria-label");
  if (own) return own.trim();
  const copy = el.cloneNode(true);
  copy.querySelectorAll("kbd, .ds-visually-hidden").forEach((node) => node.remove());
  return copy.textContent.replace(/\s+/g, " ").trim();
}

function collect() {
  const seen = new Set();
  const commands = [];
  const add = (command) => {
    if (!command.name || seen.has(command.name)) return;
    seen.add(command.name);
    commands.push({ ...command, folded: fold(command.name), nameWords: words(command.name), keyWords: words(command.keywords) });
  };
  for (const el of document.querySelectorAll("[data-ds-command]")) {
    if (el.matches(":disabled, [aria-disabled='true']") || el.closest("dialog") === dialog) continue;
    add({
      name: nameOf(el),
      keywords: el.getAttribute("data-ds-keywords") ?? "",
      shortcut: el.getAttribute("data-ds-shortcut") ?? "",
      group: el.closest("[role=toolbar][aria-label], [role=menu][aria-label]")?.getAttribute("aria-label") ?? "",
      run: () => el.click(),
    });
  }
  for (const command of extra) add({ keywords: "", shortcut: "", group: "", ...command });
  return commands;
}

// Edit distance, with a swap of two neighbours counted as one change. Stops caring above 2.
function distance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let before = null;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + cost);
      if (before && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = previous;
    previous = row;
  }
  return previous[b.length];
}

const inOrder = (needle, text) => {
  let at = 0;
  for (const letter of text) if (letter === needle[at]) at++;
  return at === needle.length;
};

// How well one typed word fits a command. 0 means it doesn't.
function fit(token, command) {
  if (command.nameWords.some((word) => word.startsWith(token))) return 80;
  if (command.folded.includes(token)) return 60;
  if (command.keyWords.some((word) => word.startsWith(token))) return 50;
  if (token.length >= 3 && command.nameWords.some((word) => inOrder(token, word))) return 30;
  // A near miss: one letter wrong, missing, extra or swapped, measured against the start of each word.
  if (token.length >= 4 && [...command.nameWords, ...command.keyWords].some((word) => distance(token, word.slice(0, Math.max(token.length, Math.min(word.length, token.length + 1)))) <= 1)) return 20;
  return 0;
}

function search(query, commands, recent) {
  const tokens = words(query);
  const whole = fold(query);
  const scored = [];
  commands.forEach((command, order) => {
    let score = command.folded.startsWith(whole) ? 100 : 0;
    for (const token of tokens) {
      const s = fit(token, command);
      if (!s) return;
      score += s;
    }
    const used = recent.indexOf(command.name);
    if (used >= 0) score += RECENT_MAX - used; // a tie goes to the command used last
    scored.push({ command, score, order });
  });
  return scored.sort((a, b) => b.score - a.score || a.order - b.order).slice(0, LIMIT).map((entry) => entry.command);
}

function readRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((name) => typeof name === "string") : [];
  } catch {
    return [];
  }
}
function remember(name) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([name, ...readRecent().filter((other) => other !== name)].slice(0, RECENT_MAX)));
  } catch {
    // Storage is full or off: the palette works without a memory.
  }
}

function build() {
  dialog = document.createElement("dialog");
  dialog.className = "ds-palette";
  dialog.setAttribute("aria-label", "Commands");
  const sprite = document.querySelector("svg.ds-icon > use")?.getAttribute("href")?.split("#")[0];
  dialog.innerHTML =
    '<div class="ds-palette__search">' +
    (sprite !== undefined ? `<svg class="ds-icon" aria-hidden="true"><use href="${sprite}#search"/></svg>` : "") +
    '<input class="ds-palette__input" type="text" role="combobox" aria-expanded="true" aria-controls="ds-palette-list" aria-autocomplete="list"' +
    ' aria-label="Search commands" placeholder="Search commands" autocomplete="off" autocapitalize="off" spellcheck="false">' +
    '</div><div class="ds-palette__results"></div>';
  input = dialog.querySelector("input");
  results = dialog.querySelector(".ds-palette__results");
  input.addEventListener("input", render);
  input.addEventListener("keydown", onKeydown);
  results.addEventListener("click", (event) => {
    const option = event.target instanceof Element ? event.target.closest('[role="option"]') : null;
    if (option) run(Number(option.dataset.index));
  });
  // A press on a result must not take the focus from the text box.
  results.addEventListener("pointerdown", (event) => event.preventDefault());
  results.addEventListener("pointermove", (event) => {
    const option = event.target instanceof Element ? event.target.closest('[role="option"]') : null;
    if (option) setActive(Number(option.dataset.index), false);
  });
  document.body.append(dialog);
}

function optionFor(command, index) {
  const li = document.createElement("li");
  li.className = "ds-palette__option";
  li.id = `ds-palette-option-${index}`;
  li.setAttribute("role", "option");
  li.setAttribute("aria-selected", "false");
  li.dataset.index = String(index);
  const name = document.createElement("span");
  name.textContent = command.name;
  li.append(name);
  if (command.group && command.group !== command.name) {
    const where = document.createElement("span");
    where.className = "ds-palette__where";
    where.textContent = command.group;
    li.append(where);
  }
  if (command.shortcut) {
    const kbd = document.createElement("kbd");
    kbd.textContent = formatShortcut(command.shortcut);
    li.append(kbd);
  }
  return li;
}

function render() {
  const commands = collect();
  const recent = readRecent();
  const query = input.value.trim();
  results.textContent = "";
  shown = [];
  const section = (label, list) => {
    if (list.length === 0) return;
    const ul = document.createElement("ul");
    ul.className = "ds-palette__list";
    ul.setAttribute("role", "group");
    if (label) {
      const heading = document.createElement("li");
      heading.className = "ds-palette__group-label";
      heading.setAttribute("role", "presentation");
      heading.id = `ds-palette-group-${results.children.length}`;
      heading.textContent = label;
      ul.setAttribute("aria-labelledby", heading.id);
      ul.append(heading);
    }
    for (const command of list) {
      ul.append(optionFor(command, shown.length));
      shown.push(command);
    }
    results.append(ul);
  };
  if (query) {
    section("", search(query, commands, recent));
  } else {
    const byName = new Map(commands.map((command) => [command.name, command]));
    const used = recent.map((name) => byName.get(name)).filter(Boolean);
    section("Recent", used);
    // The full list keeps the page's order and holds every command, the recent ones too (P6.5).
    section(used.length ? "All commands" : "", commands);
  }
  results.id = "ds-palette-list";
  results.setAttribute("role", "listbox");
  results.setAttribute("aria-label", "Commands");
  if (shown.length === 0) {
    results.removeAttribute("role");
    const empty = document.createElement("p");
    empty.className = "ds-palette__empty";
    empty.textContent = query ? `No command matches “${query}”` : "This page has no commands";
    results.append(empty);
  }
  setActive(shown.length ? 0 : -1);
}

function setActive(index, scroll = true) {
  active = index;
  for (const option of results.querySelectorAll('[role="option"]')) {
    const on = Number(option.dataset.index) === index;
    option.setAttribute("aria-selected", String(on));
    if (on && scroll) option.scrollIntoView({ block: "nearest" });
  }
  if (index >= 0) input.setAttribute("aria-activedescendant", `ds-palette-option-${index}`);
  else input.removeAttribute("aria-activedescendant");
}

function onKeydown(event) {
  const move = (to) => {
    event.preventDefault();
    if (shown.length) setActive((to + shown.length) % shown.length);
  };
  switch (event.key) {
    case "ArrowDown": return move(active + 1);
    case "ArrowUp": return move(active - 1);
    case "Home": return input.value ? undefined : move(0);
    case "End": return input.value ? undefined : move(shown.length - 1);
    case "Enter":
      event.preventDefault();
      if (active >= 0) run(active);
      else if (input.value.trim()) announce(`No command matches “${input.value.trim()}”`);
      return;
  }
}

function run(index) {
  const command = shown[index];
  if (!command) return;
  remember(command.name);
  // Close first: focus goes back to where it was, and a command that opens a dialog starts from there.
  dialog.close();
  command.run();
}

/** Opens the command palette. */
export function openPalette() {
  if (typeof HTMLDialogElement === "undefined") return;
  if (!dialog) build();
  if (dialog.open) return;
  if (document.querySelector("dialog:modal")) return; // a decision is waiting: it comes first
  input.value = "";
  dialog.showModal();
  render();
  input.focus();
}

/** Adds commands that have no control: [{ name, run, keywords?, shortcut?, group? }]. Returns a function that removes them. */
export function registerCommands(commands) {
  extra.push(...commands);
  return () => {
    for (const command of commands) {
      const at = extra.indexOf(command);
      if (at >= 0) extra.splice(at, 1);
    }
  };
}

if (typeof document !== "undefined") {
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("[data-ds-palette-open]")) openPalette();
  });
  // If the page has its own control for the palette, that control carries the shortcut.
  registerShortcut({
    keys: "Mod+K",
    name: "Commands",
    group: "General",
    run: () => openPalette(),
  });
}
