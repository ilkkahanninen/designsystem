// Panes: the splitter between two panes, and buttons that show or hide a pane. No dependencies.
//
// Splitter. The ARIA Authoring Practices window splitter (P7.14, P1.4):
//
//   <div class="ds-splitter" role="separator" tabindex="0" aria-orientation="vertical"
//        aria-label="Resize song list" aria-controls="songs" data-ds-splitter></div>
//
//   aria-controls names the pane it resizes, which is the pane right before or right after it.
//   aria-orientation is "vertical" between panes side by side, "horizontal" between panes stacked.
//   data-ds-min and data-ds-max, on the splitter, limit the size in px. The default minimum is 200.
//
//   Drag                      resizes
//   Left, Right (Up, Down)    resize by 16 px. With Shift, by 64 px.
//   Home, End                 the smallest and the largest size
//   Enter, or a double click  collapses the pane, then brings it back at its last size
//
// Toggle. A button that shows or hides a pane:
//
//   <button type="button" class="ds-button" aria-expanded="true" aria-controls="properties" data-ds-pane-toggle>Properties</button>
//
// Memory (P2.8). A pane with data-ds-key keeps its size and whether it is open across visits, in
// localStorage under "ds-pane:<key>".

const MIN = 200; // px: the smallest a resized pane gets, and what is always left for its neighbour
const STEP = 16;
const BIG_STEP = 64;
const STORE = "ds-pane:";

const paneOf = (control) => document.getElementById(control.getAttribute("aria-controls") ?? "");
const horizontal = (splitter) => splitter.getAttribute("aria-orientation") === "horizontal";
const sizeOf = (pane, splitter) => (pane.hidden ? 0 : Math.round(pane.getBoundingClientRect()[horizontal(splitter) ? "height" : "width"]));

function read(pane) {
  if (!pane.dataset.dsKey) return {};
  try { return JSON.parse(localStorage.getItem(STORE + pane.dataset.dsKey)) ?? {}; } catch { return {}; }
}
function write(pane, change) {
  if (!pane.dataset.dsKey) return;
  try { localStorage.setItem(STORE + pane.dataset.dsKey, JSON.stringify({ ...read(pane), ...change })); } catch { /* storage is full or off: the pane still works */ }
}

function limits(splitter, pane) {
  const axis = horizontal(splitter) ? "height" : "width";
  const room = pane.parentElement.getBoundingClientRect()[axis] - splitter.getBoundingClientRect()[axis] - MIN;
  const min = Number(splitter.dataset.dsMin) || MIN;
  const max = Math.max(min, Math.min(Number(splitter.dataset.dsMax) || Infinity, Math.floor(room)));
  return { min, max };
}

// Which way the pane grows when the splitter moves towards the right, or down.
function direction(splitter, pane) {
  const before = Boolean(pane.compareDocumentPosition(splitter) & Node.DOCUMENT_POSITION_FOLLOWING);
  const rtl = !horizontal(splitter) && getComputedStyle(pane).direction === "rtl";
  return (before ? 1 : -1) * (rtl ? -1 : 1);
}

function describe(splitter, pane) {
  const { min, max } = limits(splitter, pane);
  splitter.setAttribute("aria-valuemin", "0");
  splitter.setAttribute("aria-valuemax", String(max));
  splitter.setAttribute("aria-valuenow", String(sizeOf(pane, splitter)));
  return { min, max };
}

function refresh(pane) {
  for (const control of document.querySelectorAll(`[aria-controls="${CSS.escape(pane.id)}"]`)) {
    if (control.matches("[data-ds-splitter]")) describe(control, pane);
    if (control.matches("[data-ds-pane-toggle]")) control.setAttribute("aria-expanded", String(!pane.hidden));
  }
}

function setOpen(pane, open, { keep = true } = {}) {
  pane.hidden = !open;
  if (keep) write(pane, { open });
  refresh(pane);
  pane.dispatchEvent(new CustomEvent("ds:pane-toggle", { bubbles: true, detail: { open } }));
}

function setSize(splitter, pane, size, { keep = true } = {}) {
  if (pane.hidden) setOpen(pane, true, { keep });
  const { min, max } = limits(splitter, pane);
  const px = Math.round(Math.min(Math.max(size, min), max));
  pane.style.setProperty("--_pane-size", `${px}px`);
  if (keep) write(pane, { size: px });
  refresh(pane);
  pane.dispatchEvent(new CustomEvent("ds:pane-resize", { bubbles: true, detail: { size: px } }));
}

// ---------- pointer

let drag = null;

function onPointerDown(event) {
  const splitter = event.target.closest?.("[data-ds-splitter]");
  const pane = splitter && paneOf(splitter);
  if (!pane || event.button !== 0) return;
  event.preventDefault(); // no text selection while dragging
  splitter.focus();
  try { splitter.setPointerCapture(event.pointerId); } catch { /* no such pointer: the document still hears its moves */ }
  drag = { splitter, pane, id: event.pointerId, from: horizontal(splitter) ? event.clientY : event.clientX, size: sizeOf(pane, splitter), sign: direction(splitter, pane), moved: false };
}
function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.id) return;
  const moved = (horizontal(drag.splitter) ? event.clientY : event.clientX) - drag.from;
  if (!drag.moved && Math.abs(moved) < 2) return; // a click, or the first half of a double click
  drag.moved = true;
  setSize(drag.splitter, drag.pane, drag.size + drag.sign * moved, { keep: false });
}
function onPointerUp(event) {
  if (!drag || event.pointerId !== drag.id) return;
  if (drag.moved) write(drag.pane, { size: sizeOf(drag.pane, drag.splitter), open: true });
  drag = null;
}

// ---------- keyboard

function onKeyDown(event) {
  const splitter = event.target.closest?.("[data-ds-splitter]");
  const pane = splitter && paneOf(splitter);
  if (!pane || event.altKey || event.ctrlKey || event.metaKey) return;
  const keys = horizontal(splitter) ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: -1, ArrowRight: 1 };
  const { min, max } = limits(splitter, pane);
  if (event.key in keys) setSize(splitter, pane, (pane.hidden ? min : sizeOf(pane, splitter)) + direction(splitter, pane) * keys[event.key] * (event.shiftKey ? BIG_STEP : STEP));
  else if (event.key === "Home") setSize(splitter, pane, min);
  else if (event.key === "End") setSize(splitter, pane, max);
  else if (event.key === "Enter") setOpen(pane, pane.hidden);
  else return;
  event.preventDefault();
}

function onDoubleClick(event) {
  const splitter = event.target.closest?.("[data-ds-splitter]");
  const pane = splitter && paneOf(splitter);
  if (pane) setOpen(pane, pane.hidden);
}

function onClick(event) {
  const button = event.target.closest?.("[data-ds-pane-toggle]");
  const pane = button && paneOf(button);
  if (pane) setOpen(pane, pane.hidden);
}

// ---------- start

/** Puts back remembered sizes and states, and fills in the splitters' values. Safe to call again after a swap. */
export function initPanes(root = document) {
  const controls = [...(root.matches?.("[data-ds-splitter], [data-ds-pane-toggle]") ? [root] : []), ...(root.querySelectorAll?.("[data-ds-splitter], [data-ds-pane-toggle]") ?? [])];
  for (const control of controls) {
    const pane = paneOf(control);
    if (!pane) continue;
    const kept = read(pane);
    if (typeof kept.open === "boolean") pane.hidden = !kept.open;
    if (typeof kept.size === "number" && control.matches("[data-ds-splitter]")) pane.style.setProperty("--_pane-size", `${kept.size}px`);
    refresh(pane);
  }
}

if (typeof document !== "undefined") {
  const start = () => {
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("dblclick", onDoubleClick);
    document.addEventListener("click", onClick);
    window.addEventListener("resize", () => initPanes());
    initPanes();
    new MutationObserver((records) => {
      for (const record of records) for (const node of record.addedNodes) if (node.nodeType === 1) initPanes(node);
    }).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}
