// Completion: typing a marker in a text box offers matching things from the server, and choosing one
// writes it in. For mentions, tags and links to other pages.
//
//   <textarea data-ds-complete="[[" data-ds-complete-source="/pages?q={q}"
//             data-ds-complete-label="Pages"></textarea>
//
// The server answers with a fragment. Every element with data-ds-insert in it is one choice: its
// content is what the list shows, and the attribute is the text written in place of the marker and
// what was typed after it.
//
//   <span data-ds-insert="[[Derelict]]"><svg class="icon" …></svg>Derelict</span>
//
// A list the page already holds, such as the rooms of a map, is named instead of a server. It is hidden,
// and holds the same data-ds-insert elements. A choice matches when every word typed starts one of its
// words: "1" finds 1 and 10 to 19, and "monk" finds "Tide-Monks".
//
//   <textarea data-ds-complete="[[" data-ds-complete-list="rooms" data-ds-complete-label="Rooms"></textarea>
//   <div id="rooms" hidden><span data-ds-insert="[[12]]">12: Scriptorium of the Tide-Monks</span> …</div>
//
// Keys, as in a combobox (APG): Down and Up move, Enter or Tab chooses, Escape closes and leaves the
// text as typed. Focus never leaves the text box.

const GAP = 4, EDGE = 8, MAX_HEIGHT = 288, WAIT = 150;
let seq = 0;
let open = null; // { field, popup, list, start, active }
let timer = 0; // the question not yet asked
let request = null; // the question on its way

function query(field) {
  const marker = field.getAttribute("data-ds-complete");
  if (!marker || field.selectionStart !== field.selectionEnd) return null;
  const head = field.value.slice(0, field.selectionStart);
  const start = head.lastIndexOf(marker);
  if (start < 0) return null;
  const typed = head.slice(start + marker.length);
  // A line break, or a marker already closed, ends it.
  if (/[\n\]]/.test(typed) || typed.length > 60) return null;
  return { start, typed };
}

function close() {
  clearTimeout(timer);
  request?.abort();
  if (!open) return;
  open.popup.remove();
  const field = open.field;
  field.setAttribute("aria-expanded", "false");
  field.removeAttribute("aria-activedescendant");
  open = null;
}

function place() {
  const { field, popup } = open;
  const box = field.getBoundingClientRect();
  if (box.bottom < 0 || box.top > window.innerHeight) return void close();
  const below = window.innerHeight - box.bottom - GAP - EDGE;
  const above = box.top - GAP - EDGE;
  popup.style.maxBlockSize = "none";
  const wanted = Math.min(popup.scrollHeight + 2, MAX_HEIGHT);
  const up = below < wanted && above > below;
  const height = Math.min(wanted, up ? above : below);
  popup.style.maxBlockSize = `${Math.round(height)}px`;
  popup.style.top = `${Math.round(up ? box.top - GAP - Math.min(height, popup.offsetHeight) : box.bottom + GAP)}px`;
  popup.style.left = `${Math.round(Math.max(EDGE, Math.min(box.left, window.innerWidth - popup.offsetWidth - EDGE)))}px`;
}

function setActive(i) {
  const options = open.list.children;
  if (!options.length) return;
  options[open.active]?.setAttribute("aria-selected", "false");
  open.active = (i + options.length) % options.length;
  const option = options[open.active];
  option.setAttribute("aria-selected", "true");
  option.scrollIntoView({ block: "nearest" });
  open.field.setAttribute("aria-activedescendant", option.id);
}

function choose(option) {
  const { field, start } = open;
  const text = option.dataset.insert;
  const end = field.selectionStart;
  field.setRangeText(text, start, end, "end");
  close();
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

// The page's own choices that match what was typed, copied so the page's list stays as it is.
// An apostrophe inside a word belongs to it: the s of Abbot’s is not a word of its own. It is then left out, so a
// straight one typed finds a curly one in a name.
const words = (text) =>
  text.toLowerCase().split(/(?:[^\p{L}\p{N}'’]|(?<![\p{L}\p{N}])['’]|['’](?![\p{L}\p{N}]))+/u).filter(Boolean).map((word) => word.replace(/['’]/g, ""));
function fromPage(list, typed) {
  const wanted = words(typed);
  return [...list.querySelectorAll("[data-ds-insert]")]
    .filter((choice) => { const own = words(choice.textContent); return wanted.every((w) => own.some((o) => o.startsWith(w))); })
    .map((choice) => choice.cloneNode(true));
}

function render(field, start, choices) {
  if (!choices.length) return void close();
  if (!open || open.field !== field) {
    close();
    const popup = document.createElement("div");
    popup.popover = "manual";
    const list = document.createElement("ul");
    list.id = `ds-complete-${++seq}`;
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", field.getAttribute("data-ds-complete-label") ?? "Suggestions");
    popup.append(list);
    document.body.append(popup);
    popup.showPopover();
    open = { field, popup, list, start, active: 0 };
    field.setAttribute("aria-controls", list.id);
    field.setAttribute("aria-expanded", "true");
  }
  open.start = start;
  open.list.replaceChildren(...choices.map((choice, i) => {
    const option = document.createElement("li");
    option.id = `${open.list.id}-${i}`;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    option.dataset.insert = choice.getAttribute("data-ds-insert");
    const label = document.createElement("span");
    label.append(...choice.childNodes);
    option.append(label);
    return option;
  }));
  open.active = 0;
  setActive(0);
  place();
}

function ask(field) {
  clearTimeout(timer);
  request?.abort();
  const found = query(field);
  if (!found) return void close();
  const own = field.getAttribute("data-ds-complete-list");
  if (own) {
    const list = document.getElementById(own);
    return void (list ? render(field, found.start, fromPage(list, found.typed)) : close());
  }
  const source = field.getAttribute("data-ds-complete-source");
  if (!source) return;
  timer = setTimeout(async () => {
    request = new AbortController();
    try {
      const answer = await fetch(source.replace("{q}", encodeURIComponent(found.typed)), { signal: request.signal, headers: { Accept: "text/html" } });
      if (!answer.ok) return void close();
      const html = await answer.text();
      // Typed on since the question was asked: a newer answer is on its way.
      const now = query(field);
      if (!now || now.typed !== found.typed || document.activeElement !== field) return;
      render(field, now.start, [...new DOMParser().parseFromString(html, "text/html").querySelectorAll("[data-ds-insert]")]);
    } catch { /* stopped for a newer question, or the server can't be reached: the text is still as typed */ }
  }, WAIT);
}

if (typeof document !== "undefined") {
  document.addEventListener("input", (event) => {
    const field = event.target;
    if (!(field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement) || !field.hasAttribute("data-ds-complete")) return;
    if (!field.hasAttribute("aria-autocomplete")) {
      field.setAttribute("aria-autocomplete", "list");
      field.setAttribute("aria-expanded", "false");
      field.setAttribute("aria-haspopup", "listbox");
    }
    ask(field);
  });

  document.addEventListener("keydown", (event) => {
    if (!open || event.target !== open.field || event.isComposing) return;
    if (event.key === "ArrowDown") { event.preventDefault(); setActive(open.active + 1); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActive(open.active - 1); }
    else if (event.key === "Enter" || event.key === "Tab") { event.preventDefault(); event.stopPropagation(); choose(open.list.children[open.active]); }
    else if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
  }, true);

  // A press on a choice must not take the focus from the text box.
  document.addEventListener("mousedown", (event) => { if (open?.popup.contains(event.target)) event.preventDefault(); });
  document.addEventListener("click", (event) => {
    const option = open && event.target instanceof Element && open.popup.contains(event.target) ? event.target.closest("[role=option]") : null;
    if (option) choose(option);
    // A press elsewhere closes the list, unless it left the focus in the text box, as a button of the field's own
    // that starts a mention does.
    else if (open && event.target !== open.field && document.activeElement !== open.field) close();
  });
  document.addEventListener("focusout", (event) => { if (open && event.target === open.field) close(); });
  window.addEventListener("resize", () => { if (open) place(); });
  document.addEventListener("scroll", () => { if (open) place(); }, true);
}

// Nothing is exported. This line marks the file as a module for tools that check an app's imports, such as TypeScript.
export {};
