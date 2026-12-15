// Countdown: the time left until a moment, ticking once a second. Load once per page:
//
//   <script type="module" src="/components/countdown.js"></script>
//
//   <time datetime="PT12M" data-ds-countdown="2026-12-15T18:30:00Z" data-ds-now="2026-12-15T18:18:00Z">12:00</time>
//
// data-ds-countdown is the moment it counts to. data-ds-now is the server's own time when it wrote the page:
// the device's clock can be minutes off, and the count follows the server's. The text the server writes is
// the time left when it wrote the page, so without the script the page still says it (P12.5). A countdown
// that is paused is the same element without data-ds-countdown: it says the time left and stands still.
//
// The count is not read out as it ticks: that would be one announcement a second (P1.5). At zero it stops,
// says data-ds-countdown-said in the status line if it has one, and fires "ds-countdown-end" on the element.

import { announce } from "./status.js";

const SELECTOR = "time[data-ds-countdown]";
const running = new WeakMap(); // an element -> its timeout

/** The time left in the user's own reading: 4:05, or 1:04:05 from an hour up. */
export function formatRemaining(ms) {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const two = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** The same as an HTML duration, for the datetime attribute: PT1H4M5S. */
function duration(ms) {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${s || (!h && !m) ? `${s}S` : ""}`;
}

function start(el) {
  clearTimeout(running.get(el));
  const end = Date.parse(el.getAttribute("data-ds-countdown"));
  if (Number.isNaN(end) || el.closest("[data-ds-off]")) return;
  const serverNow = Date.parse(el.getAttribute("data-ds-now") ?? "");
  const offset = Number.isNaN(serverNow) ? 0 : serverNow - Date.now();
  const tick = () => {
    if (!el.isConnected) return;
    const left = end - (Date.now() + offset);
    const text = formatRemaining(left);
    if (el.textContent !== text) el.textContent = text;
    el.setAttribute("datetime", duration(left));
    if (left <= 0) {
      el.setAttribute("data-ds-ended", "");
      const said = el.getAttribute("data-ds-countdown-said");
      if (said) announce(said);
      el.dispatchEvent(new CustomEvent("ds-countdown-end", { bubbles: true }));
      return;
    }
    // The next tick when the whole seconds change, so the count never skips or repeats one
    running.set(el, setTimeout(tick, (left % 1000) || 1000));
  };
  tick();
}

if (typeof document !== "undefined") {
  const all = (root = document) => {
    if (root instanceof Element && root.matches(SELECTOR)) start(root);
    root.querySelectorAll(SELECTOR).forEach(start);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => all());
  else all();
  // A countdown that arrives later, such as in a region that refreshes, or one whose moment moves
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "attributes") { if (record.target.matches(SELECTOR)) start(record.target); continue; }
      for (const node of record.addedNodes) if (node instanceof Element) all(node);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-ds-countdown", "data-ds-now"] });
}
