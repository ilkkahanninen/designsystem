// Toolbar behaviour: the APG toolbar pattern. No dependencies. Load once per page:
//
//   <script type="module" src="/components/toolbar.js"></script>
//
// A toolbar (role="toolbar") is one stop in the Tab order.
//   - the arrow keys move between its controls and wrap. Home and End go to the first and last.
//     A vertical toolbar (aria-orientation="vertical") uses the up and down keys.
//   - Tab leaves the toolbar. Coming back, focus returns to the control that had it last.
//   - inside a text field the arrow keys keep their own meaning
// Without the script every control is its own Tab stop, and all of them still work.
//
// It listens on the document, so a toolbar swapped in later needs no set-up.

const CONTROLS = "button, a[href], input, select, textarea, [tabindex]";

const controlsOf = (toolbar) =>
  [...toolbar.querySelectorAll(CONTROLS)].filter(
    (el) => el.closest('[role="toolbar"]') === toolbar && !el.disabled && !el.hidden && (el.getAttribute("tabindex") !== "-1" || el.dataset.dsRoving !== undefined),
  );

// One control keeps tabindex 0 and the rest get -1. The marker tells them apart from controls
// that the page itself took out of the Tab order.
function rove(toolbar, current) {
  for (const el of toolbar.querySelectorAll(CONTROLS)) {
    if (el.closest('[role="toolbar"]') !== toolbar) continue;
    if (el.getAttribute("tabindex") === "-1" && el.dataset.dsRoving === undefined) continue;
    el.dataset.dsRoving = "";
    el.tabIndex = el === current ? 0 : -1;
  }
}

function onFocusin(event) {
  const target = event.target instanceof Element ? event.target : null;
  const toolbar = target?.closest('[role="toolbar"]');
  if (!toolbar || target.closest('[role="toolbar"]') !== toolbar || !target.matches(CONTROLS)) return;
  rove(toolbar, target);
}

function onKeydown(event) {
  const target = event.target instanceof Element ? event.target : null;
  const toolbar = target?.closest('[role="toolbar"]');
  if (!toolbar || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const vertical = toolbar.getAttribute("aria-orientation") === "vertical";
  const rtl = getComputedStyle(toolbar).direction === "rtl";
  const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
  const previous = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
  if (![next, previous, "Home", "End"].includes(event.key)) return;
  // A text field, a select and a range use these keys themselves.
  if (target.matches("textarea, select, input:not([type=button], [type=checkbox], [type=submit], [type=reset])") || target.isContentEditable) return;
  const controls = controlsOf(toolbar);
  const at = controls.indexOf(target);
  if (at < 0 || controls.length === 0) return;
  const to = event.key === "Home" ? 0 : event.key === "End" ? controls.length - 1 : (at + (event.key === next ? 1 : -1) + controls.length) % controls.length;
  event.preventDefault();
  controls[to].focus();
}

if (typeof document !== "undefined") {
  document.addEventListener("focusin", onFocusin);
  document.addEventListener("keydown", onKeydown);
}

// Nothing is exported. This line marks the file as a module for tools that check an app's imports, such as TypeScript.
export {};
