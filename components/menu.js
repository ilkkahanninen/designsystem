// Menu and Context menu behaviour: the APG menu button pattern. No dependencies. Load once per page:
//
//   <script type="module" src="/components/menu.js"></script>
//
// It listens on the document, so content swapped in later (htmx, a framework) needs no set-up.
//
// A menu button
//   - opens its menu on a press, on Enter and Space, and on the down and up arrow keys
//   - the menu closes on Escape, on Tab, on a press outside it and when one of its commands runs.
//     A press outside only closes it: what is under the pointer is not pressed too, unless it is
//     another menu's button, which opens its menu. It follows its button when the page scrolls.
//   - focus goes to the first item (the last one after the up arrow), and back to the button on close.
//     Opened by the pointer, the item shows no focus ring until a key moves focus, as in the platform's
//     own menus. The browser's guess draws one after a press on what cannot take focus, such as a drawing.
// In the menu
//   - the arrow keys move between items and wrap. Home and End go to the first and last item.
//   - a letter goes to the next item that starts with it
//   - a menuitemcheckbox flips its aria-checked and the menu stays open. A menuitemradio turns on
//     and its siblings in the same role="group" turn off.
//   - an item with aria-disabled="true" can be focused and does nothing
// A context menu
//   - opens at the pointer on a right-click or a long press, and at the focused element on the
//     platform's context menu key, inside any element with data-ds-context-menu="<menu id>"
//   - the key is the browser's own: Shift+F10 or the menu key on Windows and Linux, Ctrl+Enter on
//     macOS 15 and later. The script answers the contextmenu event and adds no key of its own.
//
// Events on the menu element, both bubbling:
//   ds:menu-open   detail { trigger, context }: context is the element with data-ds-context-menu,
//                  or the button
//   ds:menu-check  detail { item, checked }: a checkable item changed
//
// One menu can serve every row of a list. In an item's click handler, ask which row it was opened for:
//   import { menuContext } from "/components/menu.js";
//   const row = menuContext(event.currentTarget)?.closest("tr");   // null when a shortcut ran the command

const GAP = 4; // px between the button and the menu
const EDGE = 8; // px kept clear of the viewport edge
const ITEMS = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]';

const supported = typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;
let open = null; // { menu, trigger } while a menu is open
let last = null; // { menu, context } of the menu that the current press closed

const isOpen = (menu) => menu.matches(":popover-open");
const itemsOf = (menu) => [...menu.querySelectorAll(ITEMS)].filter((item) => !item.hidden && !item.disabled);
const triggerOf = (node) => (node instanceof Element ? node.closest('[aria-haspopup="menu"][aria-controls]') : null);
const menuOf = (trigger) => {
  const menu = document.getElementById(trigger.getAttribute("aria-controls"));
  return menu && menu.matches('[role="menu"][popover]') ? menu : null;
};

function place(menu, at) {
  menu.setAttribute("data-ds-placed", "");
  menu.style.maxBlockSize = `${window.innerHeight - 2 * EDGE}px`;
  const w = menu.offsetWidth;
  const h = menu.offsetHeight;
  let top, left;
  if (at instanceof Element) {
    const t = at.getBoundingClientRect();
    const rtl = getComputedStyle(at).direction === "rtl";
    const below = t.bottom + GAP;
    const above = t.top - GAP - h;
    top = below + h > window.innerHeight - EDGE && above >= EDGE ? above : below;
    left = rtl ? t.right - w : t.left;
  } else {
    top = at.y + h > window.innerHeight - EDGE && at.y - h >= EDGE ? at.y - h : at.y;
    left = at.x + w > window.innerWidth - EDGE ? at.x - w : at.x;
  }
  // On whole pixels (P13.1): a button, or a press, can sit between two.
  menu.style.top = `${Math.round(Math.max(EDGE, Math.min(top, window.innerHeight - h - EDGE)))}px`;
  menu.style.left = `${Math.round(Math.max(EDGE, Math.min(left, window.innerWidth - w - EDGE)))}px`;
}

/**
 * Opens a menu.
 * @param {HTMLElement} menu An element with role="menu" and the popover attribute.
 * A menu opened at a point, or with pointer: true, was opened by the pointer: its first item takes focus
 * without a focus ring.
 * @param {{ trigger?: Element | null, context?: Element | null, at?: Element | { x: number, y: number }, focus?: "first" | "last", pointer?: boolean }} [options]
 */
export function openMenu(menu, { trigger = null, context = trigger, at = trigger, focus = "first", pointer = Boolean(at) && !(at instanceof Element) } = {}) {
  if (!supported || !menu) return;
  closeMenu({ restoreFocus: false });
  // Focus goes back where it was: a control, or a drawing that takes focus, such as an svg with a tabindex.
  const focused = document.activeElement;
  const returnTo = trigger ?? ((focused instanceof HTMLElement || focused instanceof SVGElement) && focused !== document.body ? focused : null);
  for (const item of menu.querySelectorAll(ITEMS)) item.tabIndex = -1;
  menu.showPopover();
  place(menu, at ?? { x: EDGE, y: EDGE });
  open = { menu, trigger, returnTo, context, at };
  trigger?.setAttribute("aria-expanded", "true");
  const items = itemsOf(menu);
  (focus === "last" ? items.at(-1) : items[0])?.focus(pointer ? { focusVisible: false } : undefined);
  menu.dispatchEvent(new CustomEvent("ds:menu-open", { bubbles: true, detail: { trigger, context } }));
}

/** Closes the open menu, if there is one. */
export function closeMenu({ restoreFocus = true } = {}) {
  if (!open) return;
  const { menu, trigger, returnTo, context } = open;
  open = null;
  // The command's own click handler runs after this: it can still ask for the context.
  last = { menu, context };
  setTimeout(() => { if (last?.menu === menu) last = null; });
  const hadFocus = menu.contains(document.activeElement);
  if (isOpen(menu)) menu.hidePopover();
  trigger?.setAttribute("aria-expanded", "false");
  if (restoreFocus && hadFocus && returnTo?.isConnected) returnTo.focus();
}

/**
 * The element a menu was opened for, asked from the click handler of one of its items: the region
 * with data-ds-context-menu, or the menu button. Null when the menu wasn't open, as when a shortcut
 * or the command palette runs the command.
 * @param {Element} item
 * @returns {Element | null}
 */
export function menuContext(item) {
  const menu = item?.closest?.('[role="menu"]');
  if (!menu) return null;
  if (open?.menu === menu) return open.context ?? null;
  return last?.menu === menu ? last.context ?? null : null;
}

function toggleFrom(trigger, pointer) {
  const menu = menuOf(trigger);
  if (!menu) return false;
  if (open?.menu === menu && open.trigger === trigger) closeMenu();
  else openMenu(menu, { trigger, pointer });
  return true;
}

function onClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const trigger = triggerOf(target);
  if (trigger && !trigger.matches(":disabled, [aria-disabled='true']")) {
    // The script opens the menu, so the native popovertarget must not toggle it a second time.
    // Enter and Space click a button too, with no count of presses.
    if (toggleFrom(trigger, event.detail > 0)) event.preventDefault();
    return;
  }
  const item = target.closest(ITEMS);
  if (!item || !item.closest('[role="menu"]')) return;
  if (item.getAttribute("aria-disabled") === "true") {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  const role = item.getAttribute("role");
  if (role === "menuitemcheckbox") {
    const checked = item.getAttribute("aria-checked") !== "true";
    item.setAttribute("aria-checked", String(checked));
    item.dispatchEvent(new CustomEvent("ds:menu-check", { bubbles: true, detail: { item, checked } }));
    return; // several can be flipped in one visit, so the menu stays open
  }
  if (role === "menuitemradio") {
    const group = item.closest('[role="group"]') ?? item.closest('[role="menu"]');
    for (const other of group.querySelectorAll('[role="menuitemradio"]')) other.setAttribute("aria-checked", String(other === item));
    item.dispatchEvent(new CustomEvent("ds:menu-check", { bubbles: true, detail: { item, checked: true } }));
  }
  // Close first, so that focus is back on the button before the command's own handler runs:
  // a command that opens a dialog then returns focus to the right place.
  if (open && open.menu.contains(item)) closeMenu();
}

let typed = "";
let typedAt = 0;

function onKeydown(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || event.defaultPrevented) return;

  const trigger = triggerOf(target);
  if (trigger && (event.key === "ArrowDown" || event.key === "ArrowUp") && !event.altKey && !event.ctrlKey && !event.metaKey) {
    const menu = menuOf(trigger);
    if (!menu) return;
    event.preventDefault();
    openMenu(menu, { trigger, focus: event.key === "ArrowUp" ? "last" : "first" });
    return;
  }

  if (!open || !open.menu.contains(target)) return;
  const items = itemsOf(open.menu);
  const at = items.indexOf(target.closest(ITEMS));
  const go = (index) => {
    event.preventDefault();
    items[(index + items.length) % items.length]?.focus();
  };
  switch (event.key) {
    case "ArrowDown": return go(at + 1);
    case "ArrowUp": return go(at < 0 ? items.length - 1 : at - 1);
    case "Home": return go(0);
    case "End": return go(items.length - 1);
    case "Escape":
      event.preventDefault();
      event.stopPropagation(); // a dialog under the menu stays open
      return closeMenu();
    case "Tab":
      return closeMenu(); // focus is back on the button, and Tab moves on from there
    case " ":
      // Space activates a link item too, as it does a button.
      if (target.matches("a[href]")) {
        event.preventDefault();
        target.click();
      }
      return;
  }
  if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const now = Date.now();
    typed = now - typedAt > 600 ? event.key : typed + event.key;
    typedAt = now;
    const needle = typed.toLowerCase();
    const order = [...items.slice(at + (typed.length === 1 ? 1 : 0)), ...items.slice(0, at + (typed.length === 1 ? 1 : 0))];
    const match = order.find((item) => item.textContent.trim().toLowerCase().startsWith(needle));
    if (match) {
      event.preventDefault();
      match.focus();
    }
  }
}

function onContextMenu(event) {
  const target = event.target instanceof Element ? event.target : null;
  const region = target?.closest("[data-ds-context-menu]");
  if (!region || event.shiftKey && event.button === 2) return; // Shift and right-click keeps the browser's own menu
  const menu = document.getElementById(region.getAttribute("data-ds-context-menu"));
  if (!menu || !menu.matches('[role="menu"][popover]')) return;
  event.preventDefault();
  // From the keyboard there is no pointer position: open at the focused element.
  const fromKeyboard = event.button !== 2 && event.clientX === 0 && event.clientY === 0;
  const focused = document.activeElement instanceof Element && region.contains(document.activeElement) ? document.activeElement : region;
  openMenu(menu, { trigger: null, context: region, at: fromKeyboard ? focused : { x: event.clientX, y: event.clientY } });
}

// A press outside an open menu only closes it, as the platform's own menus do: what is under the
// pointer is not pressed as well. Its click, which follows the release, is held back too.
let swallowClick = false;

function onPointerdown(event) {
  swallowClick = false;
  if (!open) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target && (open.menu.contains(target) || (open.trigger && open.trigger.contains(target)))) return;
  closeMenu({ restoreFocus: false });
  // A press on another menu's button opens that menu at once, as in a menu bar.
  if (triggerOf(target)) return;
  event.preventDefault();
  event.stopPropagation();
  swallowClick = true;
}

function onSwallowedClick(event) {
  if (!swallowClick) return;
  swallowClick = false;
  event.preventDefault();
  event.stopImmediatePropagation();
}

if (supported && typeof document !== "undefined") {
  document.addEventListener("click", onSwallowedClick, true);
  document.addEventListener("click", onClick, true);
  document.addEventListener("keydown", onKeydown);
  document.addEventListener("contextmenu", onContextMenu);
  document.addEventListener("pointerdown", onPointerdown, true);
  window.addEventListener("resize", () => closeMenu({ restoreFocus: false }));
  window.addEventListener("blur", () => closeMenu({ restoreFocus: false }));
  // When the page scrolls, a menu follows its button, and closes once the button is out of view.
  // A context menu has nothing to follow, so it closes.
  document.addEventListener("scroll", (event) => {
    if (!open || (event.target instanceof Node && open.menu.contains(event.target))) return;
    const at = open.at;
    if (!(at instanceof Element) || !at.isConnected) return void closeMenu({ restoreFocus: false });
    const r = at.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return void closeMenu({ restoreFocus: false });
    place(open.menu, at);
  }, true);
}
