// Data table behaviour: selecting rows, and showing and hiding columns. Uses status.js.
// Load once per page:
//
//   <script type="module" src="/components/table.js"></script>
//
// Sorting, filtering and paging belong to whoever holds the data: the server, or the app's own
// state. The header links and aria-sort only show the result.
//
// Selection, for a <table data-ds-table data-ds-key="samples">
//   - a checkbox in each row's first cell selects the row. Shift and a press selects the range
//     from the row pressed before.
//   - the checkbox with data-ds-select-all in the header selects every row, and shows a dash when
//     only some are selected
//   - an element with data-ds-selection-summary="samples" shows the count. Its wording comes from
//     data-ds-one="{n} sample selected" and data-ds-many="{n} samples selected". Empty when none.
//   - controls with data-ds-needs-selection="samples" are unavailable while nothing is selected
//   - with data-ds-row-click="select" on the table, a press anywhere on a row that isn't on a
//     control selects that row alone, as in a file manager. With Mod held it adds or removes the
//     row, and with Shift it selects the range.
//   - the table fires ds:table-select (bubbling) with detail { selected: [values], rows: [tr] }
//
// Columns, for header cells with data-ds-col="size"
//   - a menu item with data-ds-col-toggle="samples:size" and role="menuitemcheckbox" shows and
//     hides that column. The choice is remembered under the table's data-ds-key (P2.8).
//   - rows that arrive later are covered too: the column is hidden by a style rule, not cell by cell
//
// A table's scrolling region, <div role="region" tabindex="0"> around it
//   - carries data-ds-more while more of the table lies past its end, so the stylesheet fades what scrolls
//     under a row's actions kept at the edge. It follows scrolling, resizing and tables that arrive later.
//
// A table that stacks on a narrow pane, <table class="stack">
//   - each body cell carries its column's header as data-ds-label, which the stylesheet shows before the cell when
//     it goes under the row's name. A header whose only text is visually hidden, such as "Actions", labels nothing.
//   - its parts carry their table roles, which a browser may drop when the stylesheet lays the table out as a grid
//   - rows that arrive later are covered too
//
// It listens on the document, so a table swapped in later needs no set-up beyond initTables(root).

import { announce } from "./status.js";

const STORE = "ds-table:";
const lastPressed = new WeakMap(); // table -> the row checkbox pressed last
let sheet = null;

const tableOf = (node) => (node instanceof Element ? node.closest("table[data-ds-table]") : null);
const keyOf = (table) => table.getAttribute("data-ds-key") ?? "";
// The selection box: a checkbox in a label in the row's first cell (or the header's, for select all).
const BOX = "tr > :first-child > label > input[type=checkbox]";
const rowBoxes = (table) => [...table.querySelectorAll(`tbody > ${BOX}`)];
const escape = (text) => (typeof CSS !== "undefined" && CSS.escape ? CSS.escape(text) : text.replace(/["\\]/g, "\\$&"));

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(STORE + key) ?? "{}") ?? {};
  } catch {
    return {};
  }
}
function write(key, value) {
  try {
    localStorage.setItem(STORE + key, JSON.stringify(value));
  } catch {
    // Storage is full or off: the choice lasts for this page only.
  }
}

// ---------- selection

function syncSelection(table, { announceIt = false } = {}) {
  const boxes = rowBoxes(table);
  const checked = boxes.filter((box) => box.checked);
  const all = table.querySelector("thead [data-ds-select-all]");
  if (all) {
    all.checked = boxes.length > 0 && checked.length === boxes.length;
    all.indeterminate = checked.length > 0 && checked.length < boxes.length;
  }
  const key = keyOf(table);
  const n = checked.length;
  for (const summary of document.querySelectorAll(`[data-ds-selection-summary="${escape(key)}"]`)) {
    const template = n === 1 ? summary.getAttribute("data-ds-one") : summary.getAttribute("data-ds-many");
    const text = n === 0 ? "" : (template ?? "{n} selected").replace("{n}", String(n));
    if (summary.textContent !== text) summary.textContent = text;
    if (announceIt && text) announce(text);
  }
  for (const control of document.querySelectorAll(`[data-ds-needs-selection="${escape(key)}"]`)) {
    if ("disabled" in control) control.disabled = n === 0;
    else control.setAttribute("aria-disabled", String(n === 0));
  }
  table.dispatchEvent(
    new CustomEvent("ds:table-select", { bubbles: true, detail: { selected: checked.map((box) => box.value), rows: checked.map((box) => box.closest("tr")) } }),
  );
}

function onChange(event) {
  const box = event.target instanceof HTMLInputElement && event.target.type === "checkbox" ? event.target : null;
  const table = tableOf(box);
  if (!table || !box.matches(BOX)) return;
  if (box.hasAttribute("data-ds-select-all")) for (const other of rowBoxes(table)) other.checked = box.checked;
  syncSelection(table, { announceIt: true });
}

// A press on a row, away from its controls.
function onRowClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  const table = tableOf(target);
  const row = target?.closest("tbody > tr");
  if (!table || !row || table.getAttribute("data-ds-row-click") !== "select") return;
  if (target.closest("a, button, input, select, textarea, label, [contenteditable]")) return;
  if (getSelection()?.toString()) return; // the user was selecting text
  const boxes = rowBoxes(table);
  const box = row.querySelector(":scope > :first-child > label > input[type=checkbox]");
  if (!box) return;
  const previous = lastPressed.get(table);
  if (event.shiftKey && previous && boxes.includes(previous)) {
    const [from, to] = [boxes.indexOf(previous), boxes.indexOf(box)].sort((a, b) => a - b);
    boxes.forEach((other, i) => { other.checked = i >= from && i <= to; });
  } else if (event.metaKey || event.ctrlKey) {
    box.checked = !box.checked;
    lastPressed.set(table, box);
  } else {
    for (const other of boxes) other.checked = other === box;
    lastPressed.set(table, box);
  }
  syncSelection(table, { announceIt: true });
}

// Shift and a press: every row between this one and the one pressed before takes this one's state.
function onClick(event) {
  const box = event.target instanceof HTMLInputElement && event.target.type === "checkbox" ? event.target : null;
  const table = tableOf(box);
  if (!table || !box.matches(`tbody > ${BOX}`)) return void onRowClick(event);
  const boxes = rowBoxes(table);
  const previous = lastPressed.get(table);
  if (event.shiftKey && previous && previous !== box && boxes.includes(previous)) {
    const [from, to] = [boxes.indexOf(previous), boxes.indexOf(box)].sort((a, b) => a - b);
    for (const other of boxes.slice(from, to + 1)) other.checked = box.checked;
  }
  lastPressed.set(table, box);
}

// ---------- columns

function applyColumns() {
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.setAttribute("data-ds-table-columns", "");
    document.head.append(sheet);
  }
  const rules = [];
  for (const table of document.querySelectorAll("table[data-ds-table][data-ds-key]")) {
    const key = keyOf(table);
    const hidden = new Set(read(key).hidden ?? []);
    for (const th of table.querySelectorAll("thead th[data-ds-col]")) {
      const col = th.getAttribute("data-ds-col");
      const isHidden = hidden.has(col);
      if (isHidden) rules.push(`table[data-ds-key="${escape(key)}"] > * > tr > :nth-child(${th.cellIndex + 1}) { display: none; }`);
      for (const item of document.querySelectorAll(`[data-ds-col-toggle="${escape(`${key}:${col}`)}"]`)) item.setAttribute("aria-checked", String(!isHidden));
    }
  }
  const css = rules.join("\n");
  if (sheet.textContent !== css) sheet.textContent = css;
}

function onMenuCheck(event) {
  const item = event.detail?.item;
  const [key, col] = (item?.getAttribute("data-ds-col-toggle") ?? "").split(":");
  if (!key || !col) return;
  const state = read(key);
  const hidden = new Set(state.hidden ?? []);
  if (event.detail.checked) hidden.delete(col);
  else hidden.add(col);
  write(key, { ...state, hidden: [...hidden] });
  applyColumns();
  const name = item.textContent.replace(/\s+/g, " ").trim();
  announce(event.detail.checked ? `${name} column shown` : `${name} column hidden`);
}

// ---------- a region that scrolls sideways

const REGION = '[role="region"]';
const regionOf = (node) => (node instanceof Element && node.parentElement?.matches(REGION) && node.matches("table") ? node.parentElement : null);
const watchedTables = new WeakSet();

// More to scroll toward the end. In right-to-left text scrollLeft runs from 0 to below 0, hence the abs.
function measure(region) {
  if (!(region instanceof Element) || !region.matches(REGION) || !region.querySelector(":scope > table")) return;
  const more = region.scrollWidth - region.clientWidth - Math.abs(region.scrollLeft) > 1;
  if (region.hasAttribute("data-ds-more") !== more) region.toggleAttribute("data-ds-more", more);
}

const resized = typeof ResizeObserver !== "undefined"
  ? new ResizeObserver((records) => { for (const { target } of records) measure(target.matches("table") ? target.parentElement : target); })
  : null;

function watchRegions(root = document) {
  const tables = [...root.querySelectorAll(`${REGION} > table`)];
  if (root instanceof Element && regionOf(root)) tables.push(root);
  for (const table of tables) {
    if (table.closest("[data-ds-off]") || watchedTables.has(table)) continue;
    watchedTables.add(table);
    resized?.observe(table);
    resized?.observe(table.parentElement);
    measure(table.parentElement);
  }
}

// A header's own words: its text without what is hidden from view. Empty when all of it is.
function headerText(cell) {
  const copy = cell.cloneNode(true);
  for (const hidden of copy.querySelectorAll(".visually-hidden")) hidden.remove();
  return copy.textContent.replace(/\s+/g, " ").trim();
}

const setAttr = (element, name, value) => {
  if (value === null) element.removeAttribute(name);
  else if (element.getAttribute(name) !== value) element.setAttribute(name, value);
};

function labelStack(table) {
  if (!(table instanceof HTMLTableElement) || !table.matches("table.stack")) return;
  const headers = [...(table.tHead?.rows[0]?.cells ?? [])].map(headerText);
  setAttr(table, "role", "table");
  for (const group of [table.tHead, ...table.tBodies, table.tFoot]) if (group) setAttr(group, "role", "rowgroup");
  for (const row of table.rows) {
    setAttr(row, "role", "row");
    const inHead = row.parentElement === table.tHead;
    [...row.cells].forEach((cell, i) => {
      setAttr(cell, "role", inHead ? "columnheader" : cell.matches("th[scope=row]") ? "rowheader" : cell.matches("th") ? "columnheader" : "cell");
      if (!inHead) setAttr(cell, "data-ds-label", cell.matches("td") && headers[i] ? headers[i] : null);
    });
  }
}

/** Brings tables under root in line with their checkboxes and remembered columns. Call it after a swap. */
export function initTables(root = document) {
  for (const table of root.querySelectorAll("table[data-ds-table]")) syncSelection(table);
  applyColumns();
  watchRegions(root);
  for (const table of root.querySelectorAll("table.stack")) labelStack(table);
  if (root instanceof Element) labelStack(root.closest("table.stack"));
}

if (typeof document !== "undefined") {
  document.addEventListener("change", onChange);
  document.addEventListener("click", onClick);
  document.addEventListener("ds:menu-check", onMenuCheck);
  // Scrolling doesn't bubble, so the document hears it on the way down.
  document.addEventListener("scroll", (event) => measure(event.target), { capture: true, passive: true });
  // Tables that arrive later, such as in a region the server refreshes
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        watchRegions(node);
        for (const table of node.querySelectorAll("table.stack")) labelStack(table);
        labelStack(node.closest("table.stack"));
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => initTables(), { once: true });
  else initTables();
}
