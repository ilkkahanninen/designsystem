// Tabs behaviour: the APG tabs pattern [apg-tabs-menu-2026]. No dependencies. Load once per page:
//
//   <script type="module" src="/components/tabs.js"></script>
//
// A tab list (role="tablist") is one stop in the Tab order: the selected tab. Unselected tabs carry
// tabindex="-1" in the markup.
//   - the arrow keys move to the next and previous tab and wrap. Home and End go to the first and last.
//     A vertical list (aria-orientation="vertical") uses the up and down keys.
//   - the tab the keys move to is selected at once, as the panel shows without a wait. A list whose panels
//     load from the server, with data-ds-manual, only moves the focus: Enter or Space selects.
//   - a press selects the tab: aria-selected, the Tab stop, and the panels. A tab's panel shows and the
//     other tabs' panels are hidden. Where all the tabs control one panel, whose content the page changes,
//     that panel is labelled by the selected tab.
//   - a page that draws the tabs itself, such as a React app, sets the same attributes from its own state.
//     A press handler that refuses the change calls preventDefault, and the tabs stay as they are.
// Without the script each tab is a button that does what the page's own handler does. Tabs inside
// [data-ds-off] are left to the page.
//
// It listens on the document, so tabs swapped in later need no set-up.

const tabsOf = (list) => [...list.querySelectorAll('[role="tab"]')].filter((tab) => tab.closest('[role="tablist"]') === list);
const unavailable = (tab) => tab.matches(':disabled, [aria-disabled="true"]') || tab.hidden;

/** Selects a tab: its list's state and the panels. */
export function selectTab(tab) {
  const list = tab.closest('[role="tablist"]');
  if (!list) return;
  const tabs = tabsOf(list);
  const panel = (t) => (t.getAttribute("aria-controls") ? document.getElementById(t.getAttribute("aria-controls")) : null);
  for (const t of tabs) {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
  }
  const shown = panel(tab);
  for (const t of tabs) {
    const p = panel(t);
    if (p && p !== shown) p.hidden = true;
  }
  if (shown) {
    shown.hidden = false;
    if (tab.id) shown.setAttribute("aria-labelledby", tab.id);
  }
}

function onClick(event) {
  const tab = event.target instanceof Element ? event.target.closest('[role="tab"]') : null;
  if (!tab || event.defaultPrevented || unavailable(tab) || !tab.closest('[role="tablist"]') || tab.closest("[data-ds-off]")) return;
  selectTab(tab);
}

function onKeydown(event) {
  const tab = event.target instanceof Element ? event.target.closest('[role="tab"]') : null;
  const list = tab?.closest('[role="tablist"]');
  if (!list || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || list.closest("[data-ds-off]")) return;
  const vertical = list.getAttribute("aria-orientation") === "vertical";
  const rtl = getComputedStyle(list).direction === "rtl";
  const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
  const previous = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
  if (![next, previous, "Home", "End"].includes(event.key)) return;
  const tabs = tabsOf(list).filter((t) => !unavailable(t));
  const at = tabs.indexOf(tab);
  if (tabs.length === 0) return;
  const to = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : (Math.max(at, 0) + (event.key === next ? 1 : -1) + tabs.length) % tabs.length;
  event.preventDefault();
  tabs[to].focus();
  tabs[to].scrollIntoView({ block: "nearest", inline: "nearest" });
  if (!list.hasAttribute("data-ds-manual")) tabs[to].click();
}

if (typeof document !== "undefined") {
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeydown);
}
