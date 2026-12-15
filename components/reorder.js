// Reorder: a list or a table's rows put in order by the user, such as a compo's running order.
//
//   <form id="run-order" method="post" action="/compos/3/run-order" hidden></form>
//   <tbody data-ds-reorder="run-order">
//     <tr>
//       <td>
//         <input type="hidden" name="order" value="17" form="run-order">
//         <button type="button" id="handle-17" aria-label="Move Harbour at night" aria-haspopup="menu"
//                 aria-controls="move-17" popovertarget="move-17" data-ds-reorder-handle>…grip icon…</button>
//         <div id="move-17" role="menu" aria-label="Move Harbour at night" popover="manual">
//           <button type="submit" form="run-order" role="menuitem" name="up" value="17">Move up</button>
//           <button type="submit" form="run-order" role="menuitem" name="down" value="17">Move down</button>
//           <button type="submit" form="run-order" role="menuitem" name="first" value="17">Move to the top</button>
//           <button type="submit" form="run-order" role="menuitem" name="last" value="17">Move to the bottom</button>
//         </div>
//       </td>
//       <td data-ds-place>1</td> …
//
// Three routes, each enough on its own (P1.4) [wcag22-understanding-dragging-2026]:
//   press    the handle opens a menu that moves the item up, down, to the top or to the bottom
//   keys     Alt with Up or Down on the handle moves it one place, Alt with Home or End to an end, and
//            focus stays on it [apg-listbox-rearrangeable-2026]
//   drag     the handle moves the item where the pointer takes it. Escape puts it back.
// Each move is said in the status region with the item's new place (P1.5).
//
// The form holds the order: each item's hidden input belongs to it, in the items' order. After a move the
// script sends the form as the browser would, with the header DS-Reorder: true. A refusal puts the items
// back as they were last saved and says why. Without scripts the menu still opens, and its items post the
// form with the order and the move, such as up=17, and the app answers with the page.
//
// Cells with data-ds-place are numbered again, counting only the items that have one. The container gets
// ds:reorder (detail: { item, from, to }) after a move. The server writes places and the menus' unavailable
// moves as well, so a region that refreshes is right as it arrives.
//
// The other items are moved around the one being moved, so it never leaves the page: it keeps focus, and
// the pointer that drags it.

import { announce } from "./status.js";
import { closeMenu } from "./menu.js";

const START = 4; // px the pointer moves before a press becomes a drag
// A third of the next item's height moves the item one place: the item steps as soon as the pointer is clearly
// headed past its neighbour, the same distance up as down, wherever on the item the handle sits.
const STEP = 1 / 3;
const EDGE = 48; // px from the window's edge where a drag scrolls it
const MOVES = new Set(["up", "down", "first", "last"]);

const containerOf = (el) => el?.closest?.("[data-ds-reorder]") ?? null;
const formOf = (container) => document.getElementById(container.getAttribute("data-ds-reorder"));
const itemsOf = (container) => [...container.children].filter((el) => el.querySelector("[data-ds-reorder-handle]"));
const itemOf = (container, el) => itemsOf(container).find((item) => item.contains(el)) ?? null;

// The move's motion, from the tokens: none where the user asks for less motion.
const motion = () => {
  const root = getComputedStyle(document.documentElement);
  const value = root.getPropertyValue("--ds-motion-duration-move").trim();
  const ms = value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000 || 0;
  return { ms: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms, easing: root.getPropertyValue("--ds-motion-easing-standard").trim() || "ease" };
};

/** Puts item at index `to` among its siblings, moving the others around it. */
function place(container, item, to) {
  const items = itemsOf(container);
  const from = items.indexOf(item);
  to = Math.max(0, Math.min(items.length - 1, to));
  if (from < 0 || to === from) return false;
  const before = new Map(items.map((el) => [el, el.getBoundingClientRect().top]));
  if (to < from) item.after(...items.slice(to, from));
  else item.before(...items.slice(from + 1, to + 1));
  // The items that moved slide from where they were (P4.10).
  const { ms, easing } = motion();
  if (ms > 0) {
    for (const el of items) {
      const dy = before.get(el) - el.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5) el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: ms, easing });
    }
  }
  return true;
}

/** What the items say about their order: places, and which moves each menu allows. */
function update(container) {
  const items = itemsOf(container);
  let n = 0;
  for (const [index, item] of items.entries()) {
    const placeCell = item.querySelector("[data-ds-place]");
    if (placeCell) placeCell.textContent = String(++n);
    for (const move of item.querySelectorAll('[role="menuitem"][name]')) {
      const name = move.getAttribute("name");
      if (!MOVES.has(name)) continue;
      const blocked = (name === "up" || name === "first") ? index === 0 : index === items.length - 1;
      if (blocked) move.setAttribute("aria-disabled", "true");
      else move.removeAttribute("aria-disabled");
    }
  }
}

const saved = new WeakMap(); // container → the order the server has, as items
const queues = new WeakMap(); // container → the promise of its last save

function moved(container, item, from) {
  const items = itemsOf(container);
  const to = items.indexOf(item);
  update(container);
  announce(`Moved to place ${to + 1} of ${items.length}.`, { tone: "info" });
  container.dispatchEvent(new CustomEvent("ds:reorder", { bubbles: true, detail: { item, from, to } }));
  send(container);
}

// A refusal puts back the order the server has.
function restore(container) {
  const order = saved.get(container);
  if (!order) return;
  for (const item of order) if (item.parentElement === container) container.append(item);
  update(container);
}

function send(container) {
  const form = formOf(container);
  if (!form) return;
  const run = async () => {
    // The order as it is now: moves made while a save was on its way are sent together.
    const data = new FormData(form);
    const order = itemsOf(container);
    container.setAttribute("aria-busy", "true");
    try {
      const response = await fetch(new URL(form.action, location.href), {
        method: "POST",
        body: form.enctype === "multipart/form-data" ? data : new URLSearchParams(data),
        headers: { "DS-Reorder": "true" },
        credentials: "same-origin",
      });
      if (response.ok) saved.set(container, order);
      else {
        const text = (await response.text()).trim();
        restore(container);
        announce(text && text.length <= 200 && !text.includes("<") ? `Not moved: ${text.replace(/[.\s]+$/, "")}.` : "Not moved. The server refused the change.", { level: "alert" });
      }
    } catch {
      restore(container);
      announce("Not moved. The server can’t be reached.", { level: "alert" });
    } finally {
      if (queues.get(container) === job) container.removeAttribute("aria-busy");
    }
  };
  const job = (queues.get(container) ?? Promise.resolve()).then(run);
  queues.set(container, job);
}

function remember(container) {
  if (!saved.get(container)) saved.set(container, itemsOf(container));
}

function move(container, item, to, focus) {
  remember(container);
  const from = itemsOf(container).indexOf(item);
  if (!place(container, item, to)) return;
  moved(container, item, from);
  focus?.focus({ preventScroll: false });
  focus?.scrollIntoView({ block: "nearest" });
}

// ---------------------------------------------------------------- the menu and the keys

function onClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  const choice = target?.closest('[role="menuitem"][name]');
  if (!choice || !MOVES.has(choice.getAttribute("name")) || event.defaultPrevented) return;
  const form = choice.form;
  const container = form && document.querySelector(`[data-ds-reorder="${CSS.escape(form.id)}"]`);
  if (!container || container.closest("[data-ds-off]")) return;
  event.preventDefault(); // the script moves it: the form isn't posted
  const item = itemOf(container, choice);
  if (!item) return;
  const handle = item.querySelector("[data-ds-reorder-handle]");
  const at = itemsOf(container).indexOf(item);
  const last = itemsOf(container).length - 1;
  const to = { up: at - 1, down: at + 1, first: 0, last }[choice.getAttribute("name")];
  move(container, item, to, handle);
}

function onKeydown(event) {
  const handle = event.target instanceof Element ? event.target.closest("[data-ds-reorder-handle]") : null;
  if (!handle || !event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  const container = containerOf(handle);
  if (!container || container.closest("[data-ds-off]")) return;
  const item = itemOf(container, handle);
  const at = itemsOf(container).indexOf(item);
  const to = { ArrowUp: at - 1, ArrowDown: at + 1, Home: 0, End: itemsOf(container).length - 1 }[event.key];
  if (to === undefined) return;
  event.preventDefault();
  move(container, item, to, handle);
}

// ---------------------------------------------------------------- dragging

let press = null; // { handle, container, item, from, y, dragging, scroll }
let swallow = null; // the handle whose click ends a drag, and opens no menu

function onPointerdown(event) {
  const handle = event.target instanceof Element ? event.target.closest("[data-ds-reorder-handle]") : null;
  if (!handle || !event.isPrimary || event.button !== 0) return;
  const container = containerOf(handle);
  if (!container || container.closest("[data-ds-off]")) return;
  const item = itemOf(container, handle);
  press = { handle, container, item, from: itemsOf(container).indexOf(item), y: event.clientY, scrollY, dragging: false, scroll: 0 };
}

// The place the item takes for how far the pointer has moved since the drag began, the page's scrolling
// included. The heights are the items' at the start, so a step back is at the same distance as the step there.
function slotAt(y) {
  const { from, heights } = press;
  const moved = y - press.y + (scrollY - press.scrollY);
  let slot = from;
  for (let i = from + 1, past = 0; moved > 0 && i < heights.length && moved > past + heights[i] * STEP; past += heights[i], i++) slot = i;
  for (let i = from - 1, past = 0; moved < 0 && i >= 0 && -moved > past + heights[i] * STEP; past += heights[i], i--) slot = i;
  return slot;
}

function scrollStep() {
  if (!press?.dragging) return;
  const y = press.lastY;
  const dy = y < EDGE ? -Math.ceil((EDGE - y) / 4) : y > innerHeight - EDGE ? Math.ceil((y - innerHeight + EDGE) / 4) : 0;
  if (dy) {
    scrollBy(0, dy);
    follow(y);
  }
  press.scroll = requestAnimationFrame(scrollStep);
}

function follow(y) {
  const { container, item } = press;
  place(container, item, slotAt(y));
}

function onPointermove(event) {
  if (!press || !event.isPrimary) return;
  press.lastY = event.clientY;
  if (!press.dragging) {
    if (Math.abs(event.clientY - press.y) < START) return;
    press.dragging = true;
    press.heights = itemsOf(press.container).map((el) => el.offsetHeight);
    remember(press.container);
    closeMenu({ restoreFocus: false });
    press.item.setAttribute("data-ds-dragging", "");
    press.handle.focus({ preventScroll: true });
    press.scroll = requestAnimationFrame(scrollStep);
  }
  event.preventDefault();
  follow(event.clientY);
}

function end(cancel) {
  if (!press) return;
  const { container, item, from, handle, dragging } = press;
  cancelAnimationFrame(press.scroll);
  press = null;
  if (!dragging) return;
  item.removeAttribute("data-ds-dragging");
  swallow = handle;
  setTimeout(() => { if (swallow === handle) swallow = null; }, 0);
  if (cancel) {
    place(container, item, from);
    update(container);
    return;
  }
  if (itemsOf(container).indexOf(item) !== from) moved(container, item, from);
}

function onClickCapture(event) {
  if (!swallow || !(event.target instanceof Element) || !swallow.contains(event.target)) return;
  // The press ended a drag: the handle's menu doesn't open.
  event.preventDefault();
  event.stopImmediatePropagation();
  swallow = null;
}

if (typeof document !== "undefined") {
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeydown);
  document.addEventListener("pointerdown", onPointerdown);
  window.addEventListener("pointermove", onPointermove, { passive: false });
  window.addEventListener("pointerup", () => end(false));
  window.addEventListener("pointercancel", () => end(true));
  window.addEventListener("click", onClickCapture, true);
  document.addEventListener("keydown", (event) => {
    if (press?.dragging && event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      end(true);
    }
  }, true);
  // Places and menus are right from the start. A region that refreshes brings them from the server.
  const all = () => document.querySelectorAll("[data-ds-reorder]").forEach(update);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all);
  else all();
}
