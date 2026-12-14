// Tooltip behaviour (P9.3, WCAG 1.4.13). Uses keys.js to write shortcuts. Load once per page:
//
//   <script type="module" src="/components/tooltip.js"></script>
//
// It listens on the document, so content swapped in later (htmx, a framework) needs no set-up.
//
// A tooltip
//   - opens when the pointer rests on its control, and at once on keyboard focus
//   - stays open while the pointer is on the control or on the tooltip itself
//   - closes on Escape, when the pointer leaves, when focus leaves and on a press
//   - follows its control when the page scrolls, and closes once the control is out of view
//   - never opens for touch: touch layouts show labels instead (P9.2)
//
// Two kinds, told apart by the control's attributes:
//   data-ds-tooltip        a label tooltip: shows the control's accessible name, plus data-ds-shortcut.
//                          It is aria-hidden, because the control already has that name.
//   aria-describedby=<id>  a description tooltip: an element with role="tooltip" and popover="manual".

import { formatShortcut } from "./keys.js";

const SHOW_DELAY = 500; // ms the pointer rests before a tooltip opens. A convention: no study sets it.
const WARM_WINDOW = 300; // ms after one tooltip closes in which the next opens at once
const HIDE_DELAY = 100; // ms to cross the gap from the control to its tooltip
const GAP = 6; // px between the control and the tooltip
const EDGE = 8; // px kept clear of the viewport edge
const TRIGGER = "[data-ds-tooltip], [aria-describedby]";

const supported = typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

let labelTip = null; // the one shared element for label tooltips
let open = null; // { trigger, tip } while a tooltip is open
let showTimer = 0;
let hideTimer = 0;
let lastClosed = -Infinity;
let observer = null;

function labelTooltip(trigger) {
  const text = trigger.getAttribute("data-ds-tooltip") || trigger.getAttribute("aria-label") || trigger.textContent.trim();
  if (!text) return null;
  if (!labelTip) {
    labelTip = document.createElement("div");
    labelTip.setAttribute("role", "tooltip"); // for its look: it is hidden from assistive technology
    labelTip.setAttribute("aria-hidden", "true");
    labelTip.popover = "manual";
  }
  labelTip.textContent = text;
  const shortcut = trigger.getAttribute("data-ds-shortcut");
  if (shortcut) {
    const kbd = document.createElement("kbd");
    kbd.textContent = formatShortcut(shortcut);
    labelTip.append(kbd);
  }
  if (!labelTip.isConnected) document.body.append(labelTip);
  return labelTip;
}

function descriptionTooltip(trigger) {
  for (const id of (trigger.getAttribute("aria-describedby") || "").split(/\s+/)) {
    const el = id && document.getElementById(id);
    if (el && el.getAttribute("role") === "tooltip") return el;
  }
  return null;
}

// The nearest ancestor that has a tooltip, or null.
function triggerOf(node) {
  let el = node instanceof Element ? node.closest(TRIGGER) : null;
  while (el) {
    if (el.hasAttribute("data-ds-tooltip") || descriptionTooltip(el)) return el;
    el = el.parentElement ? el.parentElement.closest(TRIGGER) : null;
  }
  return null;
}

function place(trigger, tip) {
  const t = trigger.getBoundingClientRect();
  const w = tip.offsetWidth;
  const h = tip.offsetHeight;
  const below = t.bottom + GAP;
  const above = t.top - GAP - h;
  const top = below + h > window.innerHeight - EDGE && above >= EDGE ? above : below;
  const left = Math.min(Math.max(t.left + t.width / 2 - w / 2, EDGE), Math.max(EDGE, window.innerWidth - w - EDGE));
  tip.style.top = `${Math.round(top)}px`;
  tip.style.left = `${Math.round(left)}px`;
}

function show(trigger) {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  if (open && open.trigger === trigger) return;
  hide();
  if (!trigger.isConnected) return;
  const tip = trigger.hasAttribute("data-ds-tooltip") ? labelTooltip(trigger) : descriptionTooltip(trigger);
  if (!tip) return;
  if (!tip.hasAttribute("popover")) tip.popover = "manual";
  tip.showPopover();
  place(trigger, tip);
  open = { trigger, tip };
  // If the control is removed while its tooltip is open (a swap), the tooltip goes too.
  observer = new MutationObserver(() => {
    if (open && !open.trigger.isConnected) hide();
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function hide() {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  if (!open) return;
  if (open.tip.isConnected && open.tip.matches(":popover-open")) open.tip.hidePopover();
  observer?.disconnect();
  observer = null;
  open = null;
  lastClosed = performance.now();
}

function onPointerOver(event) {
  if (event.pointerType === "touch") return;
  if (open && open.tip.contains(event.target)) return void clearTimeout(hideTimer); // the tooltip can be hovered
  const trigger = triggerOf(event.target);
  if (!trigger) return;
  if (open && open.trigger === trigger) return void clearTimeout(hideTimer);
  clearTimeout(showTimer);
  const warm = performance.now() - lastClosed < WARM_WINDOW || open !== null;
  showTimer = setTimeout(() => show(trigger), warm ? 0 : SHOW_DELAY);
}

function onPointerOut(event) {
  if (event.pointerType === "touch") return;
  const to = event.relatedTarget;
  const from = triggerOf(event.target);
  if (from && to instanceof Node && from.contains(to)) return; // still inside the control
  if (from) clearTimeout(showTimer);
  if (!open) return;
  if (to instanceof Node && (open.trigger.contains(to) || open.tip.contains(to))) return;
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hide, HIDE_DELAY);
}

function onFocusIn(event) {
  const trigger = triggerOf(event.target);
  // Keyboard focus only: a click also focuses the control, and must not open the tooltip.
  if (trigger && event.target instanceof Element && event.target.matches(":focus-visible")) show(trigger);
}

function onFocusOut(event) {
  if (open && event.target instanceof Node && open.trigger.contains(event.target)) hide();
}

function onKeyDown(event) {
  if (event.key === "Escape" && open) hide();
}

// Scrolling keeps the tooltip with its control. (Closing on scroll would close a tooltip the moment
// Tab scrolls its control into view.)
function onScroll() {
  if (!open) return;
  const r = open.trigger.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) hide();
  else place(open.trigger, open.tip);
}

function onPointerDown(event) {
  // Pressing the control dismisses its tooltip. Pressing the tooltip itself (to select its text) doesn't.
  if (open && !(event.target instanceof Node && open.tip.contains(event.target))) hide();
  clearTimeout(showTimer);
}

let started = false;

/** Starts tooltips for the whole document. Runs once; importing this module calls it. */
export function initTooltips() {
  if (started || !supported || typeof document === "undefined") return;
  started = true;
  document.addEventListener("pointerover", onPointerOver);
  document.addEventListener("pointerout", onPointerOut);
  document.addEventListener("pointerdown", onPointerDown, true);
  document.addEventListener("focusin", onFocusIn);
  document.addEventListener("focusout", onFocusOut);
  document.addEventListener("keydown", onKeyDown, true);
  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  window.addEventListener("resize", onScroll);
}

/** Closes the open tooltip, if any. */
export function hideTooltip() {
  hide();
}

initTooltips();
