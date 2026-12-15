// Autosave: what the user sees when a form saves by itself (P2.9), without a Save button.
//
//   <form data-ds-autosave hx-post="/songs/3" hx-trigger="change" hx-swap="none"> … </form>
//
// The app sends the save. This script shows how it went:
//   saved    the field that changed is marked for a second (P4.5), and the status line says so (P1.5)
//   failed   the field is marked until a later save of it succeeds, and the status line says why, as an
//            alert. The text stays in the field.
//   slow     after a second with no answer the status line says the save is on its way (P4.3)
//
// With htmx there is nothing more to write: its requests from inside [data-ds-autosave] are followed.
// A save refused by the server answers with an error status, such as 422, and a short reason as text.
//
// data-ds-autosave="send": this script sends the form itself when a field changes, as the browser would
// send it (its method, address and encoding), with the header DS-Autosave: true. The same route serves the
// plain post that the Save button makes with scripts off: it answers the script with 204, or with a
// redirect, which is followed. Changes made while a save is on its way are sent after it, in order.
//
// Otherwise, dispatch these on the field that changed, or on the form:
//   ds:saving, ds:saved, ds:save-failed (detail: { message })
//
// A save that succeeds makes the form's values its defaults, so "changed" means "not saved yet" to
// refresh.js, which keeps such changes when it swaps a region.
//
// data-ds-autosave-saved="Name saved." on the form or the field replaces the default words.
//
// A field may belong to its form by the form attribute, as the fields of a table row do: a form can't hold
// a row, so each row's fields name a form that sits after the table, and each row saves on its own.

import { announce } from "./status.js";

const SLOW = 1000; // ms before a save still on its way is mentioned
const MARK = 1000; // ms the saved mark stays. The fade is the highlight token's (P4.5).
const FIELDS = "input, select, textarea";
const slow = new WeakMap(); // form → timer
const marks = new WeakMap(); // field → timer

// The form a field belongs to, by its form attribute or by sitting inside it.
const scope = (el) => (el?.form?.matches?.("[data-ds-autosave]") ? el.form : el?.closest?.("[data-ds-autosave]"));
const fieldsOf = (form) => (form instanceof HTMLFormElement ? [...form.elements].filter((el) => el.matches(FIELDS)) : form.querySelectorAll(FIELDS));
const fieldOf = (target) => (target instanceof Element && target.matches(FIELDS) ? target : null);

function saving(target) {
  const form = scope(target);
  if (!form) return;
  clearTimeout(slow.get(form));
  slow.set(form, setTimeout(() => announce("Saving.", { tone: "info" }), SLOW));
}

// What is on the page is now what the server has.
function settle(form) {
  for (const el of fieldsOf(form)) {
    if (el.type === "checkbox" || el.type === "radio") el.defaultChecked = el.checked;
    else if (el.tagName === "SELECT") for (const option of el.options) option.defaultSelected = option.selected;
    else if (el.type !== "file") el.defaultValue = el.value;
  }
}

function saved(target) {
  const form = scope(target);
  if (!form) return;
  clearTimeout(slow.get(form));
  settle(form);
  const field = fieldOf(target);
  if (field) {
    field.removeAttribute("data-ds-save-failed");
    // Off and on again, so a second save of the same field shows a second mark.
    field.removeAttribute("data-ds-saved");
    void field.offsetWidth;
    field.setAttribute("data-ds-saved", "");
    clearTimeout(marks.get(field));
    marks.set(field, setTimeout(() => field.removeAttribute("data-ds-saved"), MARK));
  }
  const words = field?.getAttribute("data-ds-autosave-saved") ?? form.getAttribute("data-ds-autosave-saved") ?? "Changes saved.";
  announce(words, { tone: "success" });
}

function failed(target, message) {
  const form = scope(target);
  if (!form) return;
  clearTimeout(slow.get(form));
  const field = fieldOf(target);
  field?.removeAttribute("data-ds-saved");
  field?.setAttribute("data-ds-save-failed", "");
  const reason = String(message ?? "").trim();
  announce(reason ? `Not saved: ${reason}` : "Not saved. The server can’t be reached. Your change is still on this page.", { level: "alert" });
}

// A short line of text is a reason to show. A page of markup is not.
const reason = (text, status) => {
  text = (text ?? "").trim();
  return text && text.length <= 200 && !text.includes("<") ? text.replace(/[.\s]+$/, "") + "." : status ? "The server refused the change." : "";
};
const reasonIn = (xhr) => reason(xhr?.responseText, xhr?.status);

// data-ds-autosave="send": one save at a time for each form, in the order of the changes.
const queues = new WeakMap(); // form → the promise of its last save

function send(form, field) {
  // The form as it is now: a later change is a save of its own.
  const data = new FormData(form);
  const post = (form.getAttribute("method") ?? "get").toLowerCase() === "post";
  const multipart = form.enctype === "multipart/form-data";
  const url = new URL(form.action, location.href);
  if (!post) for (const [key, value] of data) url.searchParams.append(key, String(value));
  form.setAttribute("aria-busy", "true");
  const run = async () => {
    saving(field);
    try {
      const response = await fetch(url, {
        method: post ? "POST" : "GET",
        body: post ? (multipart ? data : new URLSearchParams(data)) : undefined,
        headers: { "DS-Autosave": "true" },
        credentials: "same-origin",
      });
      if (response.ok) saved(field);
      else failed(field, reason(await response.text(), response.status));
    } catch {
      failed(field, "");
    } finally {
      if (queues.get(form) === job) form.removeAttribute("aria-busy");
    }
  };
  const job = (queues.get(form) ?? Promise.resolve()).then(run);
  queues.set(form, job);
}

if (typeof document !== "undefined") {
  document.addEventListener("ds:saving", (event) => saving(event.target));
  document.addEventListener("ds:saved", (event) => saved(event.target));
  document.addEventListener("ds:save-failed", (event) => failed(event.target, event.detail?.message));

  document.addEventListener("change", (event) => {
    const field = fieldOf(event.target);
    const form = field && scope(field);
    if (form?.getAttribute("data-ds-autosave") === "send" && !field.closest("[data-ds-off]")) send(form, field);
  });
  // With scripts on, Enter in a text box doesn't post the form and leave the page: the change event that
  // browsers fire with it, or on leaving the box, saves it.
  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (form.getAttribute?.("data-ds-autosave") === "send" && !form.closest("[data-ds-off]")) event.preventDefault();
  });

  // htmx: the field is the one whose event started the request.
  const changed = (detail) => fieldOf(detail.requestConfig?.triggeringEvent?.target) ?? detail.elt;
  document.addEventListener("htmx:beforeRequest", (event) => saving(event.detail.elt));
  document.addEventListener("htmx:afterRequest", (event) => {
    const detail = event.detail;
    if (!scope(detail.elt)) return;
    if (detail.successful) saved(changed(detail));
    else failed(changed(detail), reasonIn(detail.xhr));
  });
}

export { saving, saved, failed };
