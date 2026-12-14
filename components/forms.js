// Forms: the script side of "validate on submit" (P10.2). No dependencies. Everything here is an
// enhancement: the server validates and renders the errors, and the form works without this file.
//
// 1. Error summary. When a page or a swap arrives with [data-ds-error-summary], focus moves to it,
//    so keyboard and screen-reader users start at the list of what to fix. Its links move focus to
//    their fields.
// 2. Live validation, only where asked for (P10.3). A control with data-ds-validate is checked
//    against its own constraints (required, pattern, min, max, minlength, maxlength, type) when the
//    user leaves it with a value in it. Never on focus, never while typing, never when empty. The
//    error goes away on the keystroke that fixes it, but its room stays until the user leaves the
//    field, so the box being typed in doesn't jump up under the caret (P6.11). The messages are
//    yours, in data attributes:
//
//      <input id="tempo" name="tempo" size="4" inputmode="numeric"
//             required pattern="[0-9]+" min="40" max="300" data-ds-validate
//             data-ds-error-range="Tempo must be between 40 and 300"
//             data-ds-error="Enter the tempo as a number, like 120">
//
//    Give the form `novalidate`, so the browser's own bubbles stay out of the way.
// 3. One submit at a time (P10.9). A native submit marks its button busy and ignores a second
//    submit until the page changes. Forms that a script submits (htmx, fetch) are left alone, and so
//    are a form that opens elsewhere (target) and one whose answer is a download (data-ds-download),
//    since the page never changes after either.
//
// A field is a div whose label points at its control, or a fieldset (components/field.css). Nothing here
// touches a form inside [data-ds-off].

import { announce } from "./status.js";

const FIELD = "div:has(> label[for]), fieldset";
const off = (el) => !!el.closest?.("[data-ds-off]");

const MESSAGE_KEYS = [
  ["valueMissing", "dsErrorRequired"],
  ["typeMismatch", "dsErrorType"],
  ["patternMismatch", "dsErrorPattern"],
  ["tooShort", "dsErrorLength"],
  ["tooLong", "dsErrorLength"],
  ["rangeUnderflow", "dsErrorRange"],
  ["rangeOverflow", "dsErrorRange"],
  ["stepMismatch", "dsErrorRange"],
  ["badInput", "dsErrorType"],
];

// ---------- 1. error summary

function focusSummary(root) {
  // A summary in an inert region is a sample, as in a gallery of components: it keeps its look and
  // leaves the focus where it is.
  const found = root.matches?.("[data-ds-error-summary]") ? [root] : [...(root.querySelectorAll?.("[data-ds-error-summary]") ?? [])];
  const summary = found.find((s) => !s.closest("[inert]"));
  if (!summary) return;
  if (!summary.hasAttribute("tabindex")) summary.tabIndex = -1;
  summary.focus();
  summary.scrollIntoView({ block: "nearest" });
}

function followSummaryLink(event) {
  const link = event.target.closest?.("[data-ds-error-summary] a[href^='#']");
  if (!link) return;
  let target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
  if (!target) return;
  if (!target.matches("input, select, textarea, button")) target = target.querySelector("input, select, textarea, button") ?? target;
  event.preventDefault();
  // Bring the label and the message into view with the control, then focus it.
  (target.closest(FIELD) ?? target).scrollIntoView({ block: "nearest" });
  target.focus({ preventScroll: true });
}

// ---------- 2. live validation

function messageFor(control) {
  const v = control.validity;
  // A number typed into a text box (inputmode="numeric") is checked against min and max here.
  if (v.valid && control.type === "text" && (control.min !== "" || control.max !== "")) return rangeMessage(control);
  if (v.valid) return "";
  for (const [flag, key] of MESSAGE_KEYS) if (v[flag] && control.dataset[key]) return control.dataset[key];
  return control.dataset.dsError || "";
}

function rangeMessage(control) {
  const n = Number(control.value.replace(",", "."));
  const min = control.getAttribute("min"), max = control.getAttribute("max");
  if (Number.isNaN(n)) return control.dataset.dsErrorType || control.dataset.dsError || "";
  if ((min !== null && n < Number(min)) || (max !== null && n > Number(max))) return control.dataset.dsErrorRange || control.dataset.dsError || "";
  return "";
}

function errorElement(control, create) {
  if (off(control)) return null;
  const field = control.closest(FIELD);
  let el = field?.querySelector(":scope > strong");
  if (!el && create && field) {
    el = document.createElement("strong");
    el.id = `${control.id || control.name}-error`;
    // The same icon as a server-rendered message, so the error never rests on colour alone (P8.3).
    // The sprite's address is read from an icon already on the page.
    const sprite = document.querySelector("svg.icon > use")?.getAttribute("href")?.split("#")[0];
    if (sprite !== undefined) {
      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("class", "icon");
      icon.setAttribute("aria-hidden", "true");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", `${sprite}#alert-circle`);
      icon.append(use);
      el.append(icon);
    }
    el.append(document.createElement("span"));
    // The order in a field is label, hint, error, control (P10.1): the error goes after the last of the label
    // (in a fieldset, the legend) and the hint.
    const heads = [...field.children].filter((c) => c.matches(field.localName === "fieldset" ? "legend, small" : "label, small"));
    if (heads.length) heads.at(-1).after(el);
    else field.prepend(el);
  }
  return el;
}

/** Shows an error message at a field, in the field's own error element (it is created if missing). */
export function showError(control, message) {
  const el = errorElement(control, true);
  if (!el) return;
  const text = el.querySelector(":scope > span") ?? el;
  const prefix = document.createElement("span");
  prefix.className = "visually-hidden";
  prefix.textContent = document.documentElement.dataset.dsErrorPrefix ?? "Error: ";
  text.replaceChildren(prefix, message);
  el.hidden = false;
  delete el.dataset.dsCleared;
  if (!el.id) el.id = `${control.id || control.name}-error`;
  const described = (control.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  if (!described.includes(el.id)) control.setAttribute("aria-describedby", [...described, el.id].join(" "));
  control.setAttribute("aria-invalid", "true");
  control.dataset.dsLiveError = "";
  // Focus has already moved on, so the description won't be read. The status region says it.
  announce(message, { tone: "danger" });
}

/** Removes the error message that showError put at a field. With keepRoom, the message goes from
    sight and from the field's description, but keeps its height until the user leaves the field. */
export function clearError(control, { keepRoom = false } = {}) {
  const el = errorElement(control, false);
  if (el && keepRoom && !el.hidden) {
    el.dataset.dsCleared = "";
    const described = (control.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((id) => id && id !== el.id);
    if (described.length) control.setAttribute("aria-describedby", described.join(" "));
    else control.removeAttribute("aria-describedby");
  } else if (el) {
    el.hidden = true;
    delete el.dataset.dsCleared;
    (el.querySelector(":scope > span") ?? el).replaceChildren();
  }
  control.removeAttribute("aria-invalid");
  delete control.dataset.dsLiveError;
}

function onLeave(event) {
  const control = event.target;
  const kept = control.closest ? errorElement(control, false) : null;
  if (kept && "dsCleared" in kept.dataset) clearError(control); // the room it kept goes now
  if (!control.matches?.("[data-ds-validate]") || control.value === "") return; // an empty field waits for submit
  const message = messageFor(control);
  if (message) showError(control, message);
  else if ("dsLiveError" in control.dataset) clearError(control);
}

function onType(event) {
  const control = event.target;
  // Only an error this script raised is cleared here. One the server rendered stays until the next submit:
  // the server may know a rule the attributes don't.
  if (control.matches?.("[data-ds-validate]") && "dsLiveError" in control.dataset && !messageFor(control)) clearError(control, { keepRoom: control === document.activeElement });
}

// ---------- 3. one submit at a time

function onSubmit(event) {
  if (event.defaultPrevented) return; // a script is handling this form
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || off(form) || form.hasAttribute("data-ds-download") || (form.target && form.target !== "_self")) return;
  if (form.method === "dialog" || event.submitter?.formMethod === "dialog") return; // it closes a dialog: nothing is in flight
  if ("dsSubmitting" in form.dataset) return void event.preventDefault();
  form.dataset.dsSubmitting = "";
  (event.submitter ?? form.querySelector("[type=submit], button:not([type])"))?.setAttribute("aria-busy", "true");
}

function onPageShow() {
  // Back from the page cache: the form is usable again.
  for (const form of document.querySelectorAll("form[data-ds-submitting]")) {
    delete form.dataset.dsSubmitting;
    for (const b of form.querySelectorAll("[aria-busy='true']")) b.removeAttribute("aria-busy");
  }
}

/** Starts the form behaviours. Called once when this module loads. */
export function initForms() {
  document.addEventListener("click", followSummaryLink);
  document.addEventListener("focusout", onLeave);
  document.addEventListener("input", onType);
  document.addEventListener("submit", onSubmit);
  window.addEventListener("pageshow", onPageShow);
  focusSummary(document);
  new MutationObserver((records) => {
    for (const record of records) for (const node of record.addedNodes) if (node.nodeType === 1) focusSummary(node);
  }).observe(document.documentElement, { childList: true, subtree: true });
}

// ---------- Text areas that grow: one without rows, and one with rows="1", which is one line that wraps
const GROW = "textarea:not([rows]), textarea[rows='1']";

// One line that wraps holds one value: Enter sends the form, as in a text box, and a pasted line break
// becomes a space.
function onLineKey(event) {
  const area = event.target;
  if (!(area instanceof HTMLTextAreaElement) || !area.matches("textarea[rows='1']") || off(area)) return;
  if (event.type === "keydown" && event.key === "Enter" && !event.isComposing && !event.defaultPrevented) {
    event.preventDefault();
    area.form?.requestSubmit();
  } else if (event.type === "input" && /[\r\n]/.test(area.value)) {
    const at = area.selectionStart;
    area.value = area.value.replace(/\s*[\r\n]+\s*/g, " ");
    area.setSelectionRange(at, at);
  }
}

// Where the browser has no field-sizing, the height is set from the text. A hidden one can't be
// measured, so it is measured when it shows.
function grow(area) {
  if (!area.offsetParent || off(area)) return;
  area.style.blockSize = "auto";
  area.style.blockSize = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`;
}
function initGrow() {
  document.addEventListener("keydown", onLineKey);
  document.addEventListener("input", onLineKey);
  if (globalThis.CSS?.supports?.("field-sizing", "content")) return;
  const all = (root) => { if (root.matches?.(GROW)) grow(root); root.querySelectorAll?.(GROW).forEach(grow); };
  for (const type of ["input", "change"]) document.addEventListener(type, (event) => { if (event.target.matches?.(GROW)) grow(event.target); });
  window.addEventListener("resize", () => all(document));
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === "attributes") all(record.target);
      else for (const node of record.addedNodes) if (node.nodeType === 1) all(node);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  all(document);
}

if (typeof document !== "undefined") {
  const init = () => { initForms(); initGrow(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
}
