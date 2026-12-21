// Edit in place: formatted text that turns into its text box to be edited (P6.2).
//
//   <div data-ds-inplace>
//     <label for="notes">Notes</label>
//     <div class="prose" data-ds-inplace-view>…the text, formatted…</div>
//     <textarea id="notes" name="notes" hidden>…</textarea>
//     <div>
//       <button type="button" data-ds-inplace-edit>Edit<span class="visually-hidden"> notes</span></button>
//     </div>
//   </div>
//
// The server renders one of two states. With text: the view and the Edit button show, and the text box is
// hidden. Without text: the text box shows, and the view and the button are hidden.
//
//   to edit    the Edit button, or a press on the text itself. A link in the text is still a link.
//   to finish  leave the text box. The view comes back once the app has put the new text in it. If
//              nothing changed it comes back at once. Text that could not be saved stays in its box.
//
// The app formats the text: it replaces the view's content when its save answers. An app that saves and
// formats as the text is typed has the view right by the time the user leaves, so the view comes back at once.

const boxOf = (el) => (el instanceof Element ? el.closest("[data-ds-inplace]") : null);
const parts = (box) => ({
  view: box.querySelector("[data-ds-inplace-view]"),
  field: box.querySelector("textarea, input:not([type=hidden])"),
  edit: box.querySelector("[data-ds-inplace-edit]"),
});
const before = new WeakMap(); // field → its text when editing began
const watched = new WeakSet(); // views whose content is watched
const formatted = new WeakSet(); // boxes whose view the app changed while the text was being typed

function show(box, editing) {
  const { view, field, edit } = parts(box);
  if (!view || !field) return;
  field.hidden = !editing;
  view.hidden = editing;
  if (edit) edit.hidden = editing;
}

function open(box) {
  const { view, field } = parts(box);
  if (!view || !field) return;
  show(box, true);
  field.focus();
}

// Editing begins when the text box takes the focus, whether Edit showed it or the server did.
function begin(box) {
  const { view, field } = parts(box);
  if (!view || !field) return;
  before.set(field, field.value);
  formatted.delete(box);
  // New text from the app brings the view back, unless the text box is in use again by then.
  if (!watched.has(view)) {
    watched.add(view);
    new MutationObserver(() => {
      if (box.contains(document.activeElement)) formatted.add(box);
      settle(box);
    }).observe(view, { childList: true, characterData: true, subtree: true });
  }
}

// Back to the view, when that is the truth: there is text, it is saved, and nobody is typing.
function settle(box) {
  const { field } = parts(box);
  if (!field || field.hidden) return;
  if (box.contains(document.activeElement) && document.activeElement !== document.body) return;
  if (field.value.trim() === "" || field.hasAttribute("data-ds-save-failed")) return;
  show(box, false);
}

if (typeof document !== "undefined") {
  document.addEventListener("click", (event) => {
    const box = boxOf(event.target);
    if (!box) return;
    if (event.target.closest("[data-ds-inplace-edit]")) return void open(box);
    if (!event.target.closest("[data-ds-inplace-view]")) return;
    // A link is followed, and text being selected is being copied.
    if (event.target.closest("a, button") || String(getSelection())) return;
    open(box);
  });

  document.addEventListener("focusin", (event) => {
    const box = boxOf(event.target);
    if (box && event.target === parts(box).field) begin(box);
  });

  document.addEventListener("focusout", (event) => {
    const box = boxOf(event.target);
    if (!box) return;
    const { field } = parts(box);
    if (!field || field.hidden) return;
    // Between the text box and its own buttons the user is still editing. Leaving from either is leaving.
    if (event.relatedTarget instanceof Node && box.contains(event.relatedTarget)) return;
    if (field.value === before.get(field) || formatted.has(box)) settle(box);
    // Changed text waits for the app to format it: the view's observer calls settle then. Text the app
    // formatted while it was typed is ready now.
  });
}

// Nothing is exported. This line marks the file as a module for tools that check an app's imports, such as TypeScript.
export {};
