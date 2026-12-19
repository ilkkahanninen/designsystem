// Combobox: a long single-choice list with type-ahead (P10.6). No dependencies.
//
// Enhances a native select. The select stays in the form and carries the value, so the server
// sees the same field with or without this script:
//
//   <select id="country" name="country" data-ds-combobox>…</select>
//
// The script hides the select and puts a text box with role="combobox" before it, and the list, in a
// popover, after it. The tick on the current value is drawn from the page's icon sprite: the one the
// first svg.icon on the page uses.
//
// Keys (the ARIA Authoring Practices combobox with a list popup):
//   typing        filters the list and moves to the best match
//   Down, Up      open the list and move through it
//   Enter         chooses the option
//   Escape        closes the list and puts the current value back
//   leaving       chooses the option the list is on if the user typed, otherwise changes nothing
//
// Options with an empty value ("Choose a country") aren't listed: an empty box means the same.

import { announce } from "./status.js";

const LIMIT = 100; // options drawn at once
const GAP = 4; // px between the box and the list
const EDGE = 8; // px kept free at the viewport's edge
const MAX_HEIGHT = 320; // px
let count = 0;
// The boxes and lists this script added, by the select they enhance. They are the select's siblings,
// so when a framework or a swap removes the select, they are removed with it.
const added = new Map();

const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const textOf = (option) => (option.label || option.textContent || "").trim();

function upgrade(select) {
  if (!(select instanceof HTMLSelectElement) || select.multiple || select.dataset.dsCombobox === "ready") return;
  select.dataset.dsCombobox = "ready";
  const id = select.id || `ds-combobox-${++count}`;
  const listId = `${id}-list`;

  // The input takes the select's id, so the label and the error summary's link reach it.
  const input = document.createElement("input");
  input.type = "text";
  select.id = `${id}-select`;
  input.id = id;
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", listId);
  input.autocomplete = "off";
  input.setAttribute("autocapitalize", "none");
  input.spellcheck = false;
  // A select that fills its row makes a box that fills it too: its options are longer than a text box (P10.4).
  if (select.classList.contains("full")) input.classList.add("full");
  for (const name of ["aria-describedby", "aria-invalid", "aria-label", "aria-labelledby"])
    if (select.hasAttribute(name)) input.setAttribute(name, select.getAttribute(name));
  if (select.required) input.setAttribute("aria-required", "true");
  input.disabled = select.disabled;

  const popup = document.createElement("div");
  popup.popover = "manual";
  const list = document.createElement("ul");
  list.id = listId;
  list.setAttribute("role", "listbox");
  const note = document.createElement("p");
  popup.append(list, note);

  const sprite = document.querySelector("svg.icon > use")?.getAttribute("href")?.split("#")[0];
  select.hidden = true;
  select.before(input);
  select.after(popup);
  added.set(select, [input, popup]);
  const label = input.labels?.[0];
  list.setAttribute("aria-label", input.getAttribute("aria-label") || label?.textContent.trim() || "");

  let open = false;
  let typed = false; // the user has changed the text since the last choice
  let matches = [];
  let active = -1;

  const choices = () => [...select.options].filter((o) => !o.disabled && o.value !== "");
  const current = () => select.selectedOptions[0];
  const currentText = () => (current() && current().value !== "" ? textOf(current()) : "");

  function search(query) {
    const q = fold(query);
    const all = choices();
    if (!q) return all;
    const starts = [], words = [], inside = [];
    for (const option of all) {
      const t = fold(textOf(option));
      if (t.startsWith(q)) starts.push(option);
      else if (t.split(/[\s\-(),/]+/).some((w) => w.startsWith(q))) words.push(option);
      else if (t.includes(q)) inside.push(option);
    }
    return [...starts, ...words, ...inside];
  }

  function draw() {
    const items = matches.slice(0, LIMIT).map((option, i) => {
      const li = document.createElement("li");
      li.id = `${listId}-${i}`;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      li.dataset.index = String(option.index);
      li.append(textOf(option));
      if (option === current() && sprite !== undefined) {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "icon");
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
        use.setAttribute("href", `${sprite}#check`);
        svg.append(use);
        li.append(svg);
      }
      return li;
    });
    list.replaceChildren(...items);
    note.textContent = matches.length === 0 ? "No matches" : matches.length > LIMIT ? `Showing ${LIMIT} of ${matches.length}` : "";
    note.hidden = note.textContent === "";
    list.hidden = matches.length === 0;
  }

  function place() {
    const box = input.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) return void close(); // scrolled out of view
    const below = window.innerHeight - box.bottom - GAP - EDGE;
    const above = box.top - GAP - EDGE;
    popup.style.inlineSize = `${Math.round(box.width)}px`;
    popup.style.maxBlockSize = "none";
    const wanted = Math.min(popup.scrollHeight + 2, MAX_HEIGHT);
    const up = below < wanted && above > below;
    const height = Math.min(wanted, up ? above : below);
    popup.style.maxBlockSize = `${Math.round(height)}px`;
    popup.style.top = `${Math.round(up ? box.top - GAP - Math.min(height, popup.offsetHeight) : box.bottom + GAP)}px`;
    popup.style.left = `${Math.round(Math.min(Math.max(box.left, EDGE), Math.max(EDGE, window.innerWidth - box.width - EDGE)))}px`;
  }

  function setActive(i) {
    list.children[active]?.setAttribute("aria-selected", "false");
    const item = list.children[i];
    active = item ? i : -1; // with no matches the list is on no option
    if (!item) return void input.removeAttribute("aria-activedescendant");
    item.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", item.id);
    item.scrollIntoView({ block: "nearest" });
  }

  function show(query, startAt) {
    if (input.disabled) return;
    matches = search(query);
    active = -1;
    draw();
    if (!open) {
      popup.showPopover();
      open = true;
      input.setAttribute("aria-expanded", "true");
      window.addEventListener("scroll", place, true);
      window.addEventListener("resize", place);
    }
    place();
    setActive(startAt);
  }

  function close() {
    if (!open) return;
    open = false;
    popup.hidePopover();
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    active = -1;
    window.removeEventListener("scroll", place, true);
    window.removeEventListener("resize", place);
  }

  function sync() {
    input.value = currentText();
    input.disabled = select.disabled;
    typed = false;
  }

  function choose(index) {
    const changed = select.selectedIndex !== index;
    select.selectedIndex = index;
    sync();
    close();
    if (changed) {
      // The select reports the change, so htmx and frameworks that listen to it keep working.
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function settle() {
    // Leaving the box. Typed text picks the option the list is on. An emptied box picks the empty option, if there is one.
    if (typed && open && active >= 0) return void choose(Number(list.children[active].dataset.index));
    if (typed && input.value.trim() === "") {
      const empty = [...select.options].findIndex((o) => o.value === "");
      if (empty >= 0) return void choose(empty);
    }
    sync();
    close();
  }

  input.addEventListener("input", () => {
    typed = true;
    show(input.value, input.value.trim() === "" ? -1 : 0); // an emptied box is on no option
    if (matches.length === 0) announce(`No matches for “${input.value.trim()}”`);
  });

  input.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    const last = list.children.length - 1;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        const down = event.key === "ArrowDown";
        if (!open) {
          show(typed ? input.value : "", -1);
          const at = [...list.children].findIndex((li) => Number(li.dataset.index) === select.selectedIndex);
          if (!event.altKey) setActive(at >= 0 ? at : down ? 0 : last);
        } else if (last >= 0) {
          setActive(down ? (active >= last ? 0 : active + 1) : active <= 0 ? last : active - 1);
        }
        break;
      }
      case "Enter":
        if (open && active >= 0) {
          event.preventDefault(); // choose, don't submit the form
          choose(Number(list.children[active].dataset.index));
        }
        break;
      case "Escape":
        if (open || typed) {
          event.preventDefault();
          event.stopPropagation(); // a dialog around the field stays open
          sync();
          close();
          input.select();
        }
        break;
    }
  });

  input.addEventListener("focus", () => input.select());
  input.addEventListener("blur", settle);
  // A press on the box opens the full list, as a select would.
  input.addEventListener("pointerdown", () => {
    if (open) close();
    else {
      show(typed ? input.value : "", -1);
      setActive([...list.children].findIndex((li) => Number(li.dataset.index) === select.selectedIndex));
    }
  });

  popup.addEventListener("pointerdown", (event) => event.preventDefault()); // keep focus in the box
  popup.addEventListener("click", (event) => {
    const item = event.target.closest('[role="option"]');
    if (item) choose(Number(item.dataset.index));
  });

  // Changes from outside: a script sets the select, or the form is reset.
  select.addEventListener("change", () => { if (!open) sync(); });
  select.form?.addEventListener("reset", () => setTimeout(sync));

  // A framework sets the select's value, or an option's selected, without any event, and may add the
  // options after the select. The box follows those too, or it would show a choice the form doesn't hold.
  let queued = false;
  const follow = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; if (!open && document.activeElement !== input) sync(); });
  };
  const watch = (target, proto, name) => {
    const own = Object.getOwnPropertyDescriptor(proto, name);
    Object.defineProperty(target, name, { configurable: true, enumerable: own.enumerable, get() { return own.get.call(this); }, set(value) { own.set.call(this, value); follow(); } });
  };
  const watched = new WeakSet();
  const watchOptions = () => {
    for (const option of select.options) if (!watched.has(option)) { watched.add(option); watch(option, HTMLOptionElement.prototype, "selected"); }
  };
  watch(select, HTMLSelectElement.prototype, "value");
  watch(select, HTMLSelectElement.prototype, "selectedIndex");
  watchOptions();
  new MutationObserver(() => { watchOptions(); follow(); }).observe(select, { childList: true, subtree: true });

  sync();
}

/** Upgrades every select marked data-ds-combobox inside root. Safe to call again after a swap. */
export function initComboboxes(root = document) {
  if (typeof HTMLElement === "undefined" || !("popover" in HTMLElement.prototype)) return; // the select stays
  if (root.matches?.("select[data-ds-combobox]")) upgrade(root);
  for (const select of root.querySelectorAll?.("select[data-ds-combobox]") ?? []) upgrade(select);
}

if (typeof document !== "undefined") {
  const start = () => {
    initComboboxes();
    // Markup swapped in later (htmx, a framework) is upgraded as it arrives.
    new MutationObserver((records) => {
      for (const record of records) for (const node of record.addedNodes) if (node.nodeType === 1) initComboboxes(node);
      if (!records.some((record) => record.removedNodes.length)) return;
      for (const [select, nodes] of added) {
        if (select.isConnected) continue;
        for (const node of nodes) node.remove();
        added.delete(select);
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
}
