// Refresh: a region of a page that the server changes while the page is open, such as the entries
// opening one by one for a vote. No dependencies but the status line.
//
//   <div id="votes" data-ds-refresh="/signals/vote /signals/live" data-ds-refresh-said="The entries changed.">…</div>
//
// The region needs an id. data-ds-refresh lists addresses to wait on, by long polling: each is asked, and
// when it answers, the region is fetched again and swapped, and the address is asked again. An address is
// asked at most once a second. One that fails is asked again after a growing pause, up to half a minute.
// With no addresses the region waits for a ds:refresh event, for an app that hears of changes its own way.
//
// The region is fetched from the page's own address, or from data-ds-refresh-from, and found there by its
// id. The request carries the header DS-Refresh: true. The region is also fetched when the page comes back
// into view, since a phone stops a page that is in the background.
//
// The swap keeps the user's place:
//   - nothing happens when the region is the same as before
//   - a change the user hasn't saved is kept (P2.1): a field whose value isn't its default keeps its value.
//     autosave.js makes a saved value the default.
//   - focus stays on the same control, found by its id, or by its name and value
//   - the control in focus, or else the first one in view, stays where it was on the screen (P6.4)
//   - it waits while a save in the region is on its way (aria-busy="true"), a dialog or a menu in it is open,
//     or a pointer is pressed on it
//   - data-ds-refresh-said: the words the status line says when the region's text changed (P1.5)
//
// Components that listen on the document, as the design system's do, work in the new content as they
// did in the old.

import { announce } from "./status.js";

const FIELDS = "input, select, textarea";
const MIN_GAP = 1000; // ms between two asks of one address
const MAX_PAUSE = 30000; // ms, the longest pause after failures
const WAIT_STEP = 250; // ms between looks at a region that is busy

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const words = (el) => el.textContent.replace(/\s+/g, " ").trim();
const last = new WeakMap(); // region → the markup it was last given by the server
const running = new WeakMap(); // region → the refresh on its way
const again = new WeakSet(); // regions to refresh once more when the one on its way is done
const watched = new WeakSet(); // regions whose addresses are being asked
let pressedAt = 0; // when a pointer was pressed, or 0
const PRESS_HOLD = 3000; // ms: a press whose release never came stops holding the swap back

const checkable = (el) => el.type === "checkbox" || el.type === "radio";

// How to find a control again in the new content.
function selectorOf(el) {
  if (el.id) return `#${CSS.escape(el.id)}`;
  const name = el.getAttribute?.("name");
  if (!name) return null;
  const tag = el.tagName.toLowerCase();
  return checkable(el) ? `${tag}[name="${CSS.escape(name)}"][value="${CSS.escape(el.value)}"]` : `${tag}[name="${CSS.escape(name)}"]`;
}

function unsaved(el) {
  if (checkable(el)) return el.checked !== el.defaultChecked;
  if (el.tagName === "SELECT") return [...el.options].some((option) => option.selected !== option.defaultSelected);
  if (el.type === "file") return (el.files?.length ?? 0) > 0;
  return el.value !== el.defaultValue;
}

function carry(from, to) {
  if (checkable(from)) to.checked = from.checked;
  else if (from.tagName === "SELECT") [...to.options].forEach((option, i) => (option.selected = from.options[i]?.selected ?? option.selected));
  else if (from.type === "file") {
    try {
      to.files = from.files;
    } catch {}
  } else to.value = from.value;
  if (from.hasAttribute("data-ds-save-failed")) to.setAttribute("data-ds-save-failed", "");
}

function scroller(el) {
  for (let node = el.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return document.scrollingElement ?? document.documentElement;
}

// The control to hold still: the one in focus if it is in view, or else the first one in view.
function anchorIn(region) {
  const inView = (el) => {
    const { top, bottom } = el.getBoundingClientRect();
    return bottom > 0 && top < innerHeight;
  };
  const active = document.activeElement;
  if (region.contains(active) && active !== region && selectorOf(active) && inView(active)) return active;
  return [...region.querySelectorAll("[id], [name]")].find((el) => selectorOf(el) && inView(el)) ?? null;
}

const pressed = () => pressedAt > 0 && Date.now() - pressedAt < PRESS_HOLD;
// A menu is a popover: the swap would close it under the user's hands
const busy = (region) => pressed() || region.querySelector('[aria-busy="true"], dialog[open], [popover]:popover-open') !== null || region.matches('[aria-busy="true"]');

async function quiet(region) {
  while (busy(region)) await sleep(WAIT_STEP);
}

async function fetchRegion(region) {
  const from = region.getAttribute("data-ds-refresh-from") || location.href;
  const response = await fetch(from, { cache: "no-store", credentials: "same-origin", headers: { "DS-Refresh": "true" } });
  if (!response.ok) return null;
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  return page.getElementById(region.id);
}

function swap(region, fresh) {
  const before = words(region);
  const active = region.contains(document.activeElement) && document.activeElement !== region ? document.activeElement : null;
  const focusAt = active && selectorOf(active);
  const range = active && "selectionStart" in active ? (() => {
    try {
      return [active.selectionStart, active.selectionEnd, active.selectionDirection];
    } catch {
      return null;
    }
  })() : null;
  const anchor = anchorIn(region);
  const anchorAt = anchor && selectorOf(anchor);
  const anchorTop = anchor?.getBoundingClientRect().top;
  const kept = [...region.querySelectorAll(FIELDS)].filter((el) => unsaved(el) && selectorOf(el)).map((el) => [selectorOf(el), el]);

  region.replaceChildren(...[...document.importNode(fresh, true).childNodes]);

  for (const [selector, old] of kept) {
    const now = region.querySelector(selector);
    if (now) carry(old, now);
  }
  if (focusAt) {
    const now = region.querySelector(focusAt);
    if (now) {
      now.focus({ preventScroll: true });
      if (range && "setSelectionRange" in now) {
        try {
          now.setSelectionRange(...range);
        } catch {}
      }
    } else {
      // What had focus is gone: focus stays in the region rather than falling to the top of the page.
      if (!region.hasAttribute("tabindex")) region.setAttribute("tabindex", "-1");
      region.focus({ preventScroll: true });
    }
  }
  if (anchorAt) {
    const now = region.querySelector(anchorAt);
    if (now) {
      const moved = Math.round(now.getBoundingClientRect().top - anchorTop);
      if (moved) scroller(region).scrollBy(0, moved);
    }
  }
  for (const inner of region.querySelectorAll("[data-ds-refresh]")) start(inner);
  const said = region.getAttribute("data-ds-refresh-said");
  if (said && words(region) !== before) announce(said);
}

async function run(region) {
  for (;;) {
    await quiet(region);
    const fresh = await fetchRegion(region).catch(() => null);
    if (!fresh) return;
    if (busy(region)) continue; // a save started while this was on its way: what it fetched may be old
    const markup = fresh.innerHTML;
    if (markup !== (last.get(region) ?? region.innerHTML)) swap(region, fresh);
    last.set(region, markup);
    return;
  }
}

/** Fetches a region again and swaps it in, keeping the user's place. */
export function refresh(region) {
  if (!region?.id) return Promise.resolve();
  if (running.has(region)) {
    again.add(region);
    return running.get(region);
  }
  const job = run(region).finally(() => {
    running.delete(region);
    if (again.delete(region)) refresh(region);
  });
  running.set(region, job);
  return job;
}

async function poll(region, url) {
  let failures = 0;
  while (region.isConnected) {
    const started = Date.now();
    try {
      const response = await fetch(url, { cache: "no-store", credentials: "same-origin" });
      await response.text();
      if (!response.ok) throw new Error(String(response.status));
      failures = 0;
      refresh(region);
    } catch {
      failures++;
    }
    await sleep(failures ? Math.min(MAX_PAUSE, 1000 * 2 ** (failures - 1)) : Math.max(0, MIN_GAP - (Date.now() - started)));
  }
}

function start(region) {
  if (watched.has(region) || region.closest("[data-ds-off]")) return;
  watched.add(region);
  for (const url of (region.getAttribute("data-ds-refresh") ?? "").split(/\s+/).filter(Boolean)) poll(region, url);
}

const regions = () => [...document.querySelectorAll("[data-ds-refresh]")].filter((el) => el.id && !el.closest("[data-ds-off]"));

if (typeof document !== "undefined") {
  const begin = () => regions().forEach(start);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", begin);
  else begin();

  document.addEventListener("ds:refresh", (event) => {
    const target = event.target instanceof Element ? event.target.closest("[data-ds-refresh]") : null;
    (target ? [target] : regions()).forEach(refresh);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") regions().forEach(refresh);
  });
  document.addEventListener("pointerdown", () => (pressedAt = Date.now()), true);
  for (const type of ["pointerup", "pointercancel"]) document.addEventListener(type, () => (pressedAt = 0), true);
}
