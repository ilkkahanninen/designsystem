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
// Without htmx, dispatch these on the field that changed, or on the form:
//   ds:saving, ds:saved, ds:save-failed (detail: { message })
//
// data-ds-autosave-saved="Name saved." on the form or the field replaces the default words.

import { announce } from "./status.js";

const SLOW = 1000; // ms before a save still on its way is mentioned
const MARK = 1000; // ms the saved mark stays. The fade is the highlight token's (P4.5).
const FIELDS = "input, select, textarea";
const slow = new WeakMap(); // form → timer
const marks = new WeakMap(); // field → timer

const scope = (el) => el?.closest?.("[data-ds-autosave]");
const fieldOf = (target) => (target instanceof Element && target.matches(FIELDS) ? target : null);

function saving(target) {
  const form = scope(target);
  if (!form) return;
  clearTimeout(slow.get(form));
  slow.set(form, setTimeout(() => announce("Saving.", { tone: "info" }), SLOW));
}

function saved(target) {
  const form = scope(target);
  if (!form) return;
  clearTimeout(slow.get(form));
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
const reasonIn = (xhr) => {
  const text = (xhr?.responseText ?? "").trim();
  return text && text.length <= 200 && !text.includes("<") ? text.replace(/[.\s]+$/, "") + "." : xhr?.status ? "The server refused the change." : "";
};

if (typeof document !== "undefined") {
  document.addEventListener("ds:saving", (event) => saving(event.target));
  document.addEventListener("ds:saved", (event) => saved(event.target));
  document.addEventListener("ds:save-failed", (event) => failed(event.target, event.detail?.message));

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
