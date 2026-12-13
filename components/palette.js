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
// Things to go to that the page can't list, such as every record, come from the server:
//   <button type="button" data-ds-palette-open data-ds-palette-source="/songs/find?q={q}" data-ds-palette-source-label="Songs">
// While the user types, the palette asks that address, with {q} replaced by the text, and expects a
// fragment of links: <a href="/songs/3">Night drive</a>. Each link becomes a result under the label,
// after the commands, and picking one goes to its address. A link may start with an icon
// (svg.ds-icon), which the result shows too. Nothing is asked while the box is empty.
//
// With a source, what is typed more often names a record than a command, so the list is in three parts:
// "Commands", at most four, each matching at the start of a word. Then the server's results under their
// label. Then "More commands", the rest. The last part waits for the server's answer, so nothing moves
// down under the pointer when the answer arrives.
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
const LEAD = 4; // commands listed before the server's results
const extra = []; // commands with no control

let dialog = null;
let input = null;
let results = null;
let shown = []; // the commands in the list, in order
let active = -1;
// Results from the server, for the text they were asked for.
const SOURCE_DELAY = 150; // ms after the last keystroke, so a word is one request
let remote = { query: "", groups: [] };
let asked = ""; // the text the last request was for
let asking = null; // its AbortController
let askTimer = 0;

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
    // Strong: the name starts with what was typed, or every typed word starts one of its words.
    let strong = true;
    for (const token of tokens) {
      const s = fit(token, command);
      if (!s) return;
      if (s < 80) strong = false;
      score += s;
    }
    strong ||= command.folded.startsWith(whole);
    const used = recent.indexOf(command.name);
    if (used >= 0) score += RECENT_MAX - used; // a tie goes to the command used last
    scored.push({ command, score, order, strong });
  });
  return scored.sort((a, b) => b.score - a.score || a.order - b.order).slice(0, LIMIT);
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

const sources = () => [...document.querySelectorAll("[data-ds-palette-source]")]
  .map((el) => ({ url: el.getAttribute("data-ds-palette-source"), label: el.getAttribute("data-ds-palette-source-label") || "Results" }))
  .filter((source, i, all) => source.url && all.findIndex((other) => other.url === source.url) === i);

// Asks every source for the text, a moment after the last keystroke. An answer for text the user has
// already changed is dropped.
function ask(query) {
  clearTimeout(askTimer);
  asking?.abort();
  asked = query;
  asking = null;
  const list = sources();
  if (!query || list.length === 0) return;
  const controller = new AbortController();
  asking = controller;
  askTimer = setTimeout(async () => {
    const groups = await Promise.all(list.map(async ({ url, label }) => {
      try {
        const response = await fetch(url.replace("{q}", encodeURIComponent(query)), { signal: controller.signal, headers: { Accept: "text/html" } });
        if (!response.ok) throw new Error(String(response.status));
        const page = new DOMParser().parseFromString(await response.text(), "text/html");
        return { label, items: [...page.querySelectorAll("a[href]")].map((a) => {
          const href = new URL(a.getAttribute("href"), document.baseURI).href;
          return { name: a.textContent.trim().replace(/\s+/g, " "), icon: a.querySelector("svg.ds-icon"), remote: true, run: () => location.assign(href) };
        }).filter((item) => item.name) };
      } catch (error) {
        return { label, items: [], failed: error.name !== "AbortError" };
      }
    }));
    if (controller.signal.aborted || asking !== controller) return;
    asking = null;
    remote = { query, groups };
    if (dialog?.open && input.value.trim() === query) render(true);
  }, SOURCE_DELAY);
}

function optionFor(command, index) {
  const li = document.createElement("li");
  li.className = "ds-palette__option";
  li.id = `ds-palette-option-${index}`;
  li.setAttribute("role", "option");
  li.setAttribute("aria-selected", "false");
  li.dataset.index = String(index);
  if (command.icon) li.append(document.importNode(command.icon, true));
  const name = document.createElement("span");
  name.textContent = command.name;
  li.append(name);
  // Where the command lives, unless its name already starts with that: "Create: Room" needs no "Create" after it.
  if (command.group && !fold(command.name).startsWith(fold(command.group))) {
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

function render(keepActive = false) {
  const commands = collect();
  // When the server's answer redraws the list, the highlight stays on the same row, wherever that row now is.
  const was = keepActive === true ? shown[active] : null;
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
  const fromServer = sources().length > 0;
  let failed = [];
  if (query && !fromServer) {
    section("", search(query, commands, recent).map((entry) => entry.command));
  } else if (query) {
    const found = search(query, commands, recent);
    const answered = remote.query === query;
    // Until the answer comes, the last answer stays in its place, so the list doesn't blink at every letter.
    const groups = remote.groups.map((group) => ({ ...group, items: group.items.slice(0, LIMIT) })).filter((group) => group.items.length);
    if (groups.length === 0) {
      // Nothing from the server to go around. Before the first answer only the leading commands show.
      const list = answered ? found : found.filter((entry) => entry.strong).slice(0, LEAD);
      section("Commands", list.map((entry) => entry.command));
    } else {
      const lead = found.filter((entry) => entry.strong).slice(0, LEAD);
      section("Commands", lead.map((entry) => entry.command));
      for (const group of groups) section(group.label, group.items);
      section("More commands", found.filter((entry) => !lead.includes(entry)).map((entry) => entry.command));
    }
    if (answered) failed = remote.groups.filter((group) => group.failed).map((group) => group.label);
    if (asked !== query) ask(query);
  } else {
    ask("");
    remote = { query: "", groups: [] };
    const byName = new Map(commands.map((command) => [command.name, command]));
    const used = recent.map((name) => byName.get(name)).filter(Boolean);
    section("Recent", used);
    // The full list keeps the page's order and holds every command, the recent ones too (P6.5).
    section(used.length ? "All commands" : "", commands);
  }
  results.id = "ds-palette-list";
  results.setAttribute("role", "listbox");
  results.setAttribute("aria-label", fromServer ? "Results" : "Commands");
  const waiting = fromServer && query && remote.query !== query;
  if (shown.length === 0 && !waiting) {
    results.removeAttribute("role");
    const empty = document.createElement("p");
    empty.className = "ds-palette__empty";
    empty.textContent = query ? (fromServer ? `Nothing matches “${query}”` : `No command matches “${query}”`) : "This page has no commands";
    results.append(empty);
  }
  for (const label of failed) {
    const note = document.createElement("p");
    note.className = "ds-palette__empty";
    note.textContent = `${label} couldn’t be searched. Check the connection, then type again.`;
    results.append(note);
  }
  const kept = was ? shown.findIndex((command) => command.name === was.name && Boolean(command.remote) === Boolean(was.remote)) : -1;
  setActive(kept >= 0 ? kept : shown.length ? 0 : -1, kept < 0);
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
  if (!command.remote) remember(command.name); // "Recent" holds commands, which stay. A record may be gone tomorrow.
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
  remote = { query: "", groups: [] };
  // The box says what it searches: commands, and what the server offers.
  const what = ["commands", ...sources().map((source) => source.label.toLowerCase())];
  const label = `Search ${what.length > 1 ? what.slice(0, -1).join(", ") + " and " + what.at(-1) : what[0]}`;
  input.setAttribute("aria-label", label);
  input.placeholder = label;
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
