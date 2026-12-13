// Dialog behaviour. The native dialog element does the hard parts: it moves focus inside, keeps Tab
// inside, closes on Escape and returns focus to the control that opened it (P11.4).
// Uses forms.js for the field error. Load once per page:
//
//   <script type="module" src="/components/dialog.js"></script>
//
// What this script adds
//   - a control with data-ds-dialog="<dialog id>" opens that dialog as a modal. Make the control a
//     link to a page with the same question, and the flow works without the script.
//   - a control with data-ds-dialog-close inside a dialog closes it. So does a form with method="dialog".
//   - a field with data-ds-confirm-match="<text>" must hold that text before its form submits
//     (P2.6). If it doesn't, the form stays, the field shows an error and takes the focus.
//     The server must check the text as well.
//   - a press on the backdrop does nothing: a decision is answered, not dismissed by a stray press
//
// Initial focus: put the autofocus attribute on the safe button (P2.5).
//
// From script, for a question that has no markup yet:
//   import { confirmDialog } from "/components/dialog.js";
//   if (await confirmDialog({ title: "Delete 3 samples for good?", body: "They are used in 2 songs. This can't be undone.",
//                             confirm: "Delete samples", cancel: "Keep samples", destructive: true })) …
//   Add match: "Harbour sessions" and matchLabel to make the user type the object's name.

import { showError, clearError } from "./forms.js";

const supported = typeof HTMLDialogElement !== "undefined";

function onClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const opener = target.closest("[data-ds-dialog]");
  if (opener) {
    const dialog = document.getElementById(opener.getAttribute("data-ds-dialog"));
    if (dialog instanceof HTMLDialogElement && !opener.matches(":disabled, [aria-disabled='true']")) {
      event.preventDefault(); // the link's own page is the route without the script
      if (!dialog.open) dialog.showModal();
    }
    return;
  }
  const closer = target.closest("[data-ds-dialog-close]");
  if (closer) closer.closest("dialog")?.close();
}

const normalise = (text) => String(text ?? "").trim().replace(/\s+/g, " ");

function onSubmit(event) {
  const form = event.target instanceof HTMLFormElement ? event.target : null;
  if (!form) return;
  for (const field of form.querySelectorAll("[data-ds-confirm-match]")) {
    const wanted = normalise(field.getAttribute("data-ds-confirm-match"));
    if (normalise(field.value) === wanted) {
      clearError(field);
      continue;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    showError(field, field.getAttribute("data-ds-error") || `Type ${wanted} to go on`);
    field.focus();
    return;
  }
}

/**
 * Asks a question in a modal dialog and resolves to true if the user chose the confirm button.
 * Escape and the cancel button resolve to false. Focus starts on the cancel button.
 * @param {{ title: string, body?: string, confirm: string, cancel: string, destructive?: boolean, match?: string, matchLabel?: string }} options
 * @returns {Promise<boolean>}
 */
export function confirmDialog({ title, body = "", confirm, cancel, destructive = false, match = "", matchLabel = "" }) {
  if (!supported) return Promise.resolve(false);
  const id = `ds-confirm-${Math.random().toString(36).slice(2, 8)}`;
  const dialog = document.createElement("dialog");
  dialog.className = "ds-dialog";
  dialog.setAttribute("aria-labelledby", `${id}-title`);
  const heading = document.createElement("h2");
  heading.className = "ds-dialog__title";
  heading.id = `${id}-title`;
  heading.textContent = title;
  dialog.append(heading);
  if (body) {
    const p = document.createElement("p");
    p.id = `${id}-body`;
    p.textContent = body;
    dialog.setAttribute("aria-describedby", p.id);
    dialog.append(p);
  }
  const form = document.createElement("form");
  form.className = "ds-form";
  form.method = "dialog";
  form.noValidate = true;
  if (match) {
    const field = document.createElement("div");
    field.className = "ds-field";
    const label = document.createElement("label");
    label.className = "ds-field__label";
    label.htmlFor = `${id}-match`;
    label.textContent = matchLabel || `Type ${match} to go on`;
    const input = document.createElement("input");
    input.className = "ds-input";
    input.id = `${id}-match`;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("data-ds-confirm-match", match);
    field.append(label, input);
    form.append(field);
  }
  const actions = document.createElement("div");
  actions.className = "ds-form__actions";
  const yes = document.createElement("button");
  yes.type = "submit";
  yes.value = "confirm";
  yes.className = destructive ? "ds-button ds-button--destructive" : "ds-button ds-button--primary";
  yes.textContent = confirm;
  const no = document.createElement("button");
  no.type = "button";
  no.className = "ds-button";
  no.autofocus = true;
  no.setAttribute("data-ds-dialog-close", "");
  no.textContent = cancel;
  actions.append(yes, no);
  form.append(actions);
  dialog.append(form);
  document.body.append(dialog);
  return new Promise((resolve) => {
    dialog.addEventListener("close", () => {
      const confirmed = dialog.returnValue === "confirm";
      dialog.remove();
      resolve(confirmed);
    }, { once: true });
    dialog.showModal();
  });
}

if (supported && typeof document !== "undefined") {
  document.addEventListener("click", onClick);
  document.addEventListener("submit", onSubmit, true);
}
