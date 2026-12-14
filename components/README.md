# Components

Server-renderable HTML and CSS, enhanced progressively ([P12.5](../principles.md#p12-shared-behaviour-own-identity)). Every stack writes the same markup: React, Svelte, Solid, plain HTML, and Kotlin with htmx. There are no framework wrappers.

See them in every state in the [reference page](../docs/index.html), through a local web server. The layout components run as a small app in the [layout screen](../docs/examples/layout.html), and the tool components as one screen of a tool in the [tool screen](../docs/examples/tools.html).

**Status: all drafts.** A component is stable only after automated checks *and* a manual keyboard and screen-reader checklist ([P1.11](../principles.md#p1-accessible-by-construction)). The automated part and the keyboard pass are done. The screen reader pass is not: see [What has been checked](#what-has-been-checked).

| Component | Files | Rules |
|---|---|---|
| Base stylesheet | `base.css` | P1.6, P1.7, P8.3–P8.6, P12.7, P13.6 |
| [Icon](#icon) | `icon.css` | P9.4, P13.3 |
| [Button](#button) | `button.css` | P2.10, P3.4, P4.3, P5.1, P5.2, P9.8, P10.9 |
| [Icon button](#icon-button) | `button.css` | P1.2, P5.3, P6.9, P9.1 |
| [Form and Field](#form-and-field) | `field.css`, `forms.js` | P9.5, P10.1, P10.4, P10.5, P10.8, P10.9 |
| [Error message and Error summary](#error-message-and-error-summary) | `field.css`, `error-summary.css`, `forms.js` | P8.3, P9.7, P10.2, P10.3 |
| [Autosave](#autosave) | `field.css`, `autosave.js` | P1.5, P2.9, P4.3, P4.5 |
| [Radio group and Checkbox](#radio-group-and-checkbox) | `choice.css` | P5.3, P10.6 |
| [Slider](#slider) | `range.css` | P5.3, P8.1, P10.4 |
| [Combobox](#combobox) | `combobox.css`, `combobox.js` | P10.6 |
| [Tooltip](#tooltip) | `tooltip.css`, `tooltip.js` | P6.1, P9.3 |
| [App shell](#app-shell) | `shell.css` | P1.5, P7.7, P7.11, P7.13 |
| [Breadcrumb](#breadcrumb) | `breadcrumb.css` | P7.7, P5.1 |
| [Panes](#panes) | `panes.css` | P7.2, P7.13, P7.14 |
| [Splitter](#splitter) | `panes.css`, `panes.js` | P1.4, P2.8, P5.3, P7.14 |
| [List-detail](#list-detail) | `panes.css` | P2.8, P7.15 |
| [Supporting pane](#supporting-pane) | `panes.css`, `panes.js` | P7.8, P7.14, P7.15 |
| [Status region](#status-region) | `status.css`, `status.js` | P1.5, P4.5, P11.2, P11.8 |
| [Note](#note) | `note.css` | P8.3, P11.8, P11.9, P13.14 |
| [Shortcuts and the shortcut overlay](#shortcuts-and-the-shortcut-overlay) | `keys.js`, `dialog.css` | P1.4, P6.1 |
| [Menu and Context menu](#menu-and-context-menu) | `menu.css`, `menu.js` | P5.6, P6.1, P6.4, P6.6 |
| [Toolbar](#toolbar) | `toolbar.css`, `toolbar.js` | P5.7, P6.4, P6.9 |
| [Dialog and Confirm dialog](#dialog-and-confirm-dialog) | `dialog.css`, `dialog.js` | P2.5, P2.6, P11.1, P11.4 |
| [Command palette](#command-palette) | `palette.css`, `palette.js` | P6.5, P6.6, P6.7 |
| [Data table](#data-table) | `table.css`, `table.js` | P1.9, P6.4, P7.5, P7.10 |
| [Panel](#panel) | `panel.css`, `panel.js` | P2.8, P7.2 |
| [Progress bar](#progress-bar) | `progress.css` | P4.3, P11.2 |

## Use

```html
<html lang="en" data-theme="light" data-density="comfortable">
<link rel="stylesheet" href="/dist/tokens.css">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/dist/components.css">
<script type="module" src="/components/all.js"></script>
```

- `dist/components.css` is every stylesheet here in one file, built by `node scripts/build-components.mjs`.
- `all.js` loads the fifteen behaviour scripts. Each also loads by itself: `tooltip.js`, `status.js`, `forms.js`, `autosave.js`, `inplace.js`, `complete.js`, `combobox.js`, `panes.js`, `keys.js`, `menu.js`, `toolbar.js`, `dialog.js`, `palette.js`, `table.js`, `panel.js`.
- They are plain modules with no outside dependencies. A few import each other: `status.js` for announcements, `keys.js` for shortcuts, `forms.js` for field errors. Each watches the document, so content swapped in later needs little or no set-up.
- Without JavaScript, every control still works and keeps its accessible name, and forms validate on the server. Tooltips, announcements, live validation, the combobox's type-ahead, pane resizing, shortcuts, the palette, arrow keys in menus and toolbars, and the table's selection count are missing.

## Conventions

- **Cascade layers.** All rules sit in `ds.base` or `ds.components`. An app's own unlayered CSS always wins, without `!important`.
- **Classes** are `ds-<component>`, with `ds-<component>--<variant>` for variants.
- **State comes from native attributes,** never from state classes: `disabled`, `aria-disabled`, `aria-busy`, `aria-pressed`. The one exception is htmx's own `htmx-request` class.
- **Colours and sizes come from tokens.** No component holds a colour value, because only token pairs are contrast-checked (P8.1).
- **Containers own their spacing,** and properties are logical (P12.7). Components set no outer margins: the layout around them sets `gap`.
- The build enforces the last three, and that every token a component uses exists.
- **Whole pixels** (P13.1). Every text size is set with its line height token (`--ds-text-line-*`), so every box, rule and baseline sits on a whole pixel. [`audit/audit.js`](../audit/audit.js) checks a rendered page for boxes that don't.
- **Optical alignment.** A Tabler icon's drawing stops 2 px inside its box. Where an icon starts a row of text (a Button, a navigation item, the status line) it gives up that margin, so the space beside it looks the same as the space beside text. An icon inside a line of text sits a whole number of pixels below the baseline.
- **Shadows have three jobs** (P13.11). `--ds-shadow-raised` and `--ds-shadow-overlay` are for surfaces that float over the page. `--ds-shadow-control` lifts controls that are pressed: a Button with a surface, a select, a checkbox and a radio. It goes when the control is pressed, on or unavailable. A Button with a surface, a chip, the file button and a select also take a very gentle sheen, `linear-gradient(var(--ds-color-sheen-top), var(--ds-color-sheen-bottom))`, that goes with the shadow (owner decision 2026-12-14). Checkboxes and radios are too small to show one. `--ds-shadow-well` sets a text box into the page, so a field and a button don't look alike. It goes when the box is unavailable or read-only.
- **Motion on a state change** (P4.10). A control may move a little when its own state changes, and only then:
  - a Button sinks by a hairline when pressed and rises with a small spring
  - an Icon button's drawing gives a little under the press and springs back
  - a checkbox's tick draws in, and a radio's dot springs out from its centre
  - the focus ring arrives a little heavier and tightens
  - a folding Panel's arrow turns over

  The new state shows from the first frame, nothing lasts over 200 ms, and leaving a state is at once. Menus, tooltips and dialogs open with no animation (P4.7). Under reduced motion nothing moves.
- **Restraint.** A component has no animation, gradient or shadow without a job (P13.11), no eyebrow labels or emoji (P13.13), and no badge for a normal state (P13.12). Example copy follows P9.12–P9.15: `node scripts/check-copy.mjs` checks the reference page and the example screens.
- **No boxes around content** (P13.14). A border on all four sides is for a control, a message that needs attention or a floating surface. Sections, panes and groups are set apart by space, a divider or a heading. [`audit/audit.js`](../audit/audit.js) checks rendered pages for boxes in boxes.
- **No fingernails** (P13.13). Never draw an accent line on one edge of a rounded shape, by a one-sided border or an offset inset shadow. A selected row or destination takes a tint and no bar. Rounded controls that are on take an edge all the way round, and so does the active row of a menu or a list of options, which is a pill. The same script checks for it.

## Base stylesheet

<!-- example: base -->

`base.css` sets what every page shares, before any component:

- **Text:** the page font, size and line height, the three heading sizes, and kerning and ligatures always on (P13.6).
- **Prose:** `ds-prose` sets running text at 16 px with a measure of at most 66 characters (P8.5, P8.6).
- **Links** in text are underlined, so they don't rest on colour (P8.3). The name of a row, in a list or in a table's row header, is a link by its place: it is in ink, and the underline comes under the pointer and with the focus.
- **Focus:** one ring for every focusable thing, the same in every component (P1.1).
- **Keys:** `<kbd>` shows a shortcut. `data-ds-keys="Mod+K"` writes it for the user's platform.
- **Reduced motion:** a safety net stops every animation and transition when the user asks for less motion (P1.7).
- `ds-visually-hidden` keeps text for screen readers and takes it off the screen.

## Icon

<!-- example: icon -->

```html
<svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#trash"/></svg>
```

- Which icon stands for which concept: [`icons/README.md`](../icons/README.md).
- `ds-icon--lg` is for an icon that stands alone (24 px).
- A filled variant marks a state: use the sprite id `<name>-filled`.
- `ds-icon--kind` is for the icon that stands for a kind of record, beside the record's name: a song, a person, a place. It sits on a small tile in the complement's tint, which is painted round the icon and takes no room, so a row keeps its height. Every kind takes the app's one complement, and the shape tells the kinds apart (P13.5, P8.3). The complement says what a thing is, and the accent what can be done with it, so a kind icon is never taken for a control (P7.4). `ds-icon--accent` is the old name, from before 2026-12-14, and draws the same tile. Icons in buttons, menus and navigation stay in the text colour and have no tile.
- An icon next to its label is `aria-hidden`. An icon without a label is an Icon button.

## Button

<!-- example: button -->

```html
<button type="button" class="ds-button">Upload</button>
<button type="submit" class="ds-button ds-button--primary">Save song</button>
<button type="button" class="ds-button ds-button--destructive">Delete account</button>
<a class="ds-button" href="/songs/new">New song</a>
```

- **Three variants** (owner decision):
  - Secondary is the default. It has a quiet edge (`--ds-color-border-button`): its label identifies it, so the edge needn't reach 3:1 (P8.1), and a toolbar of strong outlines competes with the content (P13.2). A text box keeps the strong outline, so the two don't look alike. Under `prefers-contrast: more` the button takes the strong outline too.
  - Every button with a surface is lifted a little: the lightest fill, a very gentle sheen lit from above and a small shadow say it can be pressed. The sheen and the shadow go when the button is pressed, on or unavailable. An Icon button has no surface, so neither.
  - Primary is the one main action of a form or view. Keep the hierarchy for ordinary tasks. Give both choices equal weight where one benefits the service at the user's possible expense (P3.4).
  - Destructive is only for serious actions that can't be undone (P2.10). A delete that can be undone uses the ordinary styles.
- **One size,** set by the app's density: 32 px comfortable, 24 px compact, 44 px under a coarse pointer (P5.1, P5.2). The label may wrap, and nothing has a fixed height (P1.6).
- **Label:** a verb that names the outcome, in sentence case: "Delete file", never "OK" or "Yes" (P9.8, P9.9).
- **Icon:** optional, before the label, `aria-hidden`.
- **Always set `type`.** A `<button>` without one submits its form.

States:

| State | Markup | Notes |
|---|---|---|
| Unavailable | `disabled`, or `aria-disabled="true"` | Prefer leaving the button enabled and saying why the action can't run (P10.9). `aria-disabled` keeps the button focusable so the reason, linked with `aria-describedby`, can be read. Your code must then ignore the click. |
| In flight | `aria-busy="true"`, or htmx's `htmx-request` | A spinner takes the icon's place after 500 ms, so a fast request never flashes one (P4.3). Also disable the button for the length of the request (`hx-disabled-elt="this"` in htmx), and change the label if the wait is long: "Saving…". |
| Toggle | `aria-pressed="true"` or `"false"` | On shows a tint and an accent edge all the way round (P8.3, P13.13). Your code flips the attribute. |

## Icon button

<!-- example: icon-button -->

```html
<button type="button" class="ds-icon-button" aria-label="Undo" data-ds-tooltip data-ds-shortcut="⌘Z">
  <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#arrow-back-up"/></svg>
</button>
```

- **Only for frequent, learned actions in dense desktop toolbars** (P6.9). Everywhere else, and always on touch layouts, use a Button with a label (P9.2).
- **`aria-label` is required** (P1.2, P9.1). `title` is never the label.
- **Add `data-ds-tooltip`,** so sighted users can read the name too.
- The hit area is the whole control, 24 px or more, not the drawing (P5.3). Put `--ds-target-gap` between neighbours (P5.5).
- It takes the same states as Button.

## Form and Field

<!-- example: field -->

```html
<form class="ds-form" method="post" novalidate>
  <div class="ds-field">
    <label class="ds-field__label" for="tempo">Tempo</label>
    <p class="ds-field__hint" id="tempo-hint">40 to 300 beats a minute</p>
    <input class="ds-input ds-input--chars-4" id="tempo" name="tempo" inputmode="numeric"
           aria-describedby="tempo-hint" autocomplete="off">
  </div>
  <div class="ds-form__actions">
    <button type="submit" class="ds-button ds-button--primary">Save song</button>
  </div>
</form>
```

- **One column, label above the control** (P10.1). `ds-field--inline` puts the label beside it, only for dense property panels (P10.8).
- **The order inside a field is label, hint, error, control.** The hint and the error are linked with `aria-describedby`, hint first.
- **A hint states the rule or the format** before the user needs it (P9.5). A placeholder is never the hint: it disappears on typing.
- **A text area that grows:** `ds-input--grow` is as tall as its text, so nothing scrolls inside it (P1.6). `ds-input--line` is one line that wraps, for one value that may be long: Enter sends the form, as in a text box.
- **A button beside a control,** such as one that fills it: both go in `ds-field__row`.
- **Fields that answer one question together,** as the parts of a date do, sit side by side in `ds-fieldset ds-fieldset--row` under its legend. Each control then has an `aria-label`. Everything else stays in one column (P10.1).
- **Whole fields under one legend,** each with its own label, go in a plain `ds-fieldset`. They are as far apart as fields in a form, so a label is never as close to the box above it as to its own (P7.1).
- **Width is an instruction** (P10.4). A text box is 30 characters wide. `ds-input--chars-2`, `-3`, `-4`, `-5`, `-10` and `-20` fit shorter answers, and `ds-input--full` fills the row. `ds-select--auto` makes a select as wide as its longest option, for a short choice in a row of controls.
- **Required or optional is said in words** (P10.5). Mark the smaller group: `<span class="ds-field__mark">(optional)</span>` in the label when most fields are required.
- **Numbers** use `inputmode="numeric"` on a text box, not `type="number"`. In some browsers a number box changes its value when the user scrolls over it, and it reports nothing at all when the text isn't a number.
- **Give `autocomplete`** its real value on personal data (P10, WCAG 1.3.5), and `off` elsewhere.
- **`novalidate` on the form.** The browser's own error bubbles disappear on their own and can't be styled or listed.
- **Submit stays enabled** (P10.9). `forms.js` marks the button busy for a native submit and ignores a second one. With htmx, add `hx-disabled-elt="find button[type=submit]"` and `hx-indicator` on the same button.

A file is the native control with the class `ds-file`: `<input class="ds-file" type="file" id="backup" name="file" accept=".json">`. Its own button looks like a secondary button, and the browser writes the chosen file's name beside it.

Controls: `<input class="ds-input">`, `<textarea class="ds-input">`, and a select in its wrapper, for lists too long for a radio group and too short for a combobox:

```html
<span class="ds-select">
  <select id="key" name="key">…</select>
  <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#selector"/></svg>
</span>
```

## Autosave

<!-- example: autosave -->

```html
<form class="ds-form" data-ds-autosave hx-post="/songs/3" hx-trigger="change" hx-swap="none">
  <h1><input class="ds-input ds-input--heading" name="title" aria-label="Song name" value="Night drive"></h1>
  <div class="ds-field">
    <label class="ds-field__label" for="composer">Composer</label>
    <input class="ds-input" id="composer" name="composer" value="M. Salo">
  </div>
  <button type="submit" class="ds-button ds-autosave__save">Save</button>
</form>
```

A form that saves by itself shows no Save button, so `autosave.js` shows how each save went (P2.9). The app sends the save.

- **With scripting off, nothing saves by itself,** so every autosave form holds a `ds-autosave__save` submit button. It shows only then, and the form posts as any form does (P12.5). The app answers that post with a page.
- **Saved:** the field that changed is marked for a second (P4.5), and the status region says "Changes saved." (P1.5). `data-ds-autosave-saved` on the form or a field gives other words.
- **Failed:** the field stays marked until a later save of it succeeds, and the status region says why, as an alert. The text stays in the field.
- **Slow:** after a second with no answer the status region says the save is on its way (P4.3).
- **With htmx** there is nothing more to write. Requests from inside `data-ds-autosave` are followed. A save the server refuses answers with an error status, such as 422, and a short reason as plain text.
- **Without htmx,** dispatch `ds:saving`, `ds:saved` or `ds:save-failed` (with `detail.message`) on the field that changed.
- **A long text edited in place** is covered under [Edit in place](#edit-in-place-and-completion).
- **A title edited in place** is a text box in the heading's type, inside the heading: `ds-input ds-input--heading`, with an `aria-label`. It has no box, so it reads as the page's heading. A rule under it, with a control's contrast, says it can be edited (P8.1). The rule is as long as the title where the browser can size a field by its content, and the focus ring takes its place while the title is edited.
- **Not for a form with a Save button,** and not for an action that can't be undone.

## Edit in place and Completion

<!-- example: inplace -->

```html
<div class="ds-field ds-inplace" data-ds-inplace>
  <label class="ds-field__label" for="notes">Notes</label>
  <div class="ds-inplace__view ds-prose" data-ds-inplace-view>…the text, formatted…</div>
  <textarea class="ds-input ds-input--grow" id="notes" name="notes" hidden
            data-ds-complete="[[" data-ds-complete-source="/pages?q={q}" data-ds-complete-label="Pages">…</textarea>
  <div class="ds-inplace__actions">
    <button type="button" class="ds-button" data-ds-inplace-edit>Edit<span class="ds-visually-hidden"> notes</span></button>
  </div>
</div>
```

**Edit in place** (`inplace.js`) is for long text that reads better formatted than as typed: notes with bold, lists and links.

- **The server renders one of two states.** With text, the view and the Edit button show and the text box is hidden. Without text, the text box shows and the other two are hidden.
- **To edit,** press Edit, or press the text itself. The button is the route for the keyboard and for a screen reader (P1.2). A link in the text stays a link.
- **To finish,** leave the box. The view comes back when the app has put the newly formatted text in it, and at once if nothing changed. Text that could not be saved stays in its box (P2.9).
- **The app formats the text.** It replaces the view's content when its save answers. With htmx that is an out-of-band swap.
- **With scripting off** the text box shows instead of the view.
- **Other buttons that work on the text,** such as one that fills it, go in `ds-inplace__actions` beside Edit.

**Completion** (`complete.js`) offers things to write while typing: mentions, tags, links to other pages.

- **`data-ds-complete`** on a text box is the marker that starts it, such as `[[` or `@`. **`data-ds-complete-source`** is the address asked, with `{q}` for what was typed after the marker.
- **The server answers with a fragment.** Every element with `data-ds-insert` is one choice. Its content is what the list shows, and the attribute is the text written in place of the marker and what followed it: `<span data-ds-insert="[[Derelict]]">Derelict</span>`.
- **Keys are a combobox's:** Down and Up move, Enter or Tab chooses, Escape closes and leaves the text as typed. Focus stays in the text box.
- **`data-ds-complete-label`** names the list for a screen reader.

## Error message and Error summary

<!-- example: form -->

The server validates every submit and renders the errors. This is the whole flow, and it works without JavaScript (P10.2):

```html
<title>Error: New song</title>
…
<form class="ds-form" method="post" novalidate>
  <div class="ds-error-summary" data-ds-error-summary tabindex="-1" aria-labelledby="errors-title">
    <h2 class="ds-error-summary__title" id="errors-title">
      <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#alert-circle"/></svg>
      The song wasn’t saved
    </h2>
    <ul class="ds-error-summary__list">
      <li><a href="#tempo">Tempo must be between 40 and 300</a></li>
    </ul>
  </div>

  <div class="ds-field">
    <label class="ds-field__label" for="tempo">Tempo</label>
    <p class="ds-field__hint" id="tempo-hint">40 to 300 beats a minute</p>
    <p class="ds-field__error" id="tempo-error">
      <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#alert-circle"/></svg>
      <span><span class="ds-visually-hidden">Error: </span>Tempo must be between 40 and 300</span>
    </p>
    <input class="ds-input ds-input--chars-4" id="tempo" name="tempo" inputmode="numeric" value="999"
           aria-describedby="tempo-hint tempo-error" aria-invalid="true" autocomplete="off">
  </div>
  …
</form>
```

- **Show every error at once,** in the summary and at its field, in the same words. Keep every answer (P10.1).
- **The summary is the first thing in the form.** `forms.js` moves focus to it when the page loads or a swap brings it in. Its links move focus to their fields. A link to a radio group points at the first option.
- **An error that belongs to no one field** goes in the summary only, as a list item with no link: a wrong name or password, or too many tries. Name no field in it when naming one would tell an attacker which half was right.
- **Start the page title with "Error: "** so a screen-reader user hears it first.
- **Wording** (P9.7): say what to do, or what the rule is. "Enter a song name". "Tempo must be between 40 and 300". Never "invalid", "required field" or "please" [govuk-error-message-2026].
- **An error is an icon, a colour and words,** plus a thicker border on the control (P8.3).
- **A group's error** goes between the legend and the options, and the fieldset names it in `aria-describedby`.

**Live validation is opt-in** (P10.3). Add `data-ds-validate` to a control only when users can't guess its rule. `forms.js` then checks it against its own attributes when the user leaves it with a value in it. It never checks on focus, while typing, or when the field is empty. The error goes on the keystroke that fixes it, but keeps its room until the user leaves the field, so the box doesn't move while they type (P6.11).

```html
<p class="ds-field__error" id="tempo-error" hidden>
  <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#alert-circle"/></svg><span></span>
</p>
<input class="ds-input ds-input--chars-4" id="tempo" name="tempo" inputmode="numeric" autocomplete="off"
       aria-describedby="tempo-hint tempo-error"
       required pattern="[0-9]+" min="40" max="300" data-ds-validate
       data-ds-error-range="Tempo must be between 40 and 300"
       data-ds-error="Enter the tempo as a number, like 120">
```

- The messages are yours, so the server and the page say the same words: `data-ds-error-required`, `-type`, `-pattern`, `-length`, `-range`, and `data-ds-error` for anything else.
- Render the empty, hidden error element, so the icon is there. Without it the script adds a plain one.
- The message is also sent to the status region, because focus has already left the field.
- An error the server rendered stays until the next submit: the server may know a rule the attributes don't.
- There are no success ticks (P10.3).

## Radio group and Checkbox

<!-- example: choice -->

```html
<fieldset class="ds-fieldset">
  <legend class="ds-fieldset__legend">Export format</legend>
  <div class="ds-choices">
    <label class="ds-choice"><input type="radio" name="format" value="wav" checked><span>WAV</span></label>
    <label class="ds-choice"><input type="radio" name="format" value="mp3"><span>MP3</span></label>
  </div>
</fieldset>

<label class="ds-choice"><input type="checkbox" name="loop"><span>Loop the song</span></label>
```

- **A short single-choice list is a radio group, never a select** (P10.6): options hidden in a select are chosen less often. Use the Combobox for long lists.
- **Every group is a fieldset with a legend.** The legend is the question.
- **Options stack.** `ds-choices--row` puts a few short ones on a line as chips: each option is a pill that holds its tick box or radio button. The box stays, so the state doesn't rest on a tint and it shows whether one or several can be chosen (P8.3). A chip that is on has a tint and an edge in the accent all the way round.
- **The whole row is the hit area** (P5.3), at least as tall as a control.
- **Preselect an option only when it serves the user** (P3.5). Never preselect an opt-in.
- These are native inputs, so the arrow keys, Space and form submission work as they always do. A "partly on" checkbox is the native `indeterminate` property.

## Slider

<!-- example: range -->

```html
<div class="ds-field">
  <label class="ds-field__label" for="level">Level</label>
  <div class="ds-field__row">
    <input class="ds-range" type="range" id="level" name="level" min="0" max="100" value="80">
    <output class="ds-range__value" for="level">80 %</output>
  </div>
</div>
```

The native range input, with its own keys: the arrow keys, Page Up, Page Down, Home and End.

- **For a value set by feel,** such as a level or a colour temperature. A number that has to be exact is a text box (P10.4).
- **The value is said in words beside it,** in an `output` that your code updates. The thumb's place alone says little.
- **The whole row of it is the target.** The input is a control high, and 44 px under a coarse pointer, while the track stays thin (P5.3).
- **`--range-scale` paints the track** where its colours are the values themselves, as on a scale of colour temperatures. It is set in a `style` attribute, and it is the one input a component takes this way: the `--ds-` names are tokens only. A track painted for looks is decoration (P13.11).
- The track keeps an edge all the way round, so it shows on any scale (P8.1).

## Combobox

<!-- example: combobox -->

```html
<div class="ds-field">
  <label class="ds-field__label" for="country">Country</label>
  <span class="ds-select" data-ds-combobox>
    <select id="country" name="country">
      <option value=""></option>
      <option value="FI">Finland</option>
      …
    </select>
    <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#selector"/></svg>
  </span>
</div>
```

The markup is a native select with `data-ds-combobox` on its wrapper. `combobox.js` adds a text box that filters the options. The select stays in the form and carries the value, so the server sees the same field with or without the script.

| Key | What it does |
|---|---|
| Typing | Filters the list and moves to the best match. Accents and capitals don't matter. |
| Down, Up | Open the list and move through it |
| Enter | Chooses the option. With the list closed, it submits the form. |
| Escape | Closes the list and puts the current value back |
| Leaving the box | Chooses the option the list is on if the user typed. Otherwise nothing changes. |

- **For long lists** such as countries (P10.6). For a short list, use a radio group.
- **Only the listed options can be chosen.** Text that matches nothing is never submitted.
- **Include an option with an empty value** if the field may be left empty. Emptying the box chooses it.
- The select fires `change`, so `hx-trigger="change"` and framework listeners keep working.
- The box follows the select when a script or a framework sets its value, selects an option or adds options later, with or without a `change` event.
- The keyboard model follows the ARIA Authoring Practices combobox with a list popup [aria-apg-2026]. That guide doesn't cover touch, and neither do our checks yet.
- Options loaded from the server as the user types are not built yet.

## Tooltip

<!-- example: tooltip -->

Opens when the pointer rests on a control, and at once on keyboard focus. It can be hovered, and stays until dismissed: Escape, the pointer or focus leaving, or a press (P9.3, WCAG 1.4.13). It never opens for touch.

Two kinds:

| Kind | Markup | For assistive technology |
|---|---|---|
| Label | `data-ds-tooltip` on the control. Shows the control's `aria-label`, or the attribute's own value if it has one, plus `data-ds-shortcut`. | Hidden: the control already has the name. Add `aria-keyshortcuts` for the shortcut. |
| Description | An element with `class="ds-tooltip" role="tooltip" popover="manual"` and an id, which the control names in `aria-describedby`. | Read as the control's description. |

```html
<button type="button" class="ds-icon-button" aria-label="Quantise" aria-describedby="tip-quantise">…</button>
<div class="ds-tooltip" id="tip-quantise" role="tooltip" popover="manual">Snaps the selected notes to the nearest step.</div>
```

- **Show the shortcut** wherever a command has one (P6.1).
- **Text only.** A tooltip holds no links or controls: they couldn't be reached.
- **Never essential.** Anything the user must read to finish the task goes on the page (P9.5). Don't explain a confusing design with a tooltip (P3.6).
- A description may be a sentence or two for an unfamiliar function in a complex tool [grossman-2010].
- The 500 ms wait before opening is a convention: no study in the research map sets it ([gap #23](../research/gaps.md#1-test-it-ourselves)).

## Status region

<!-- example: status -->

The page's one live region, and its persistent status line. Put it in the base layout, present and empty from page load (P1.5):

```html
<div class="ds-status" data-ds-status>
  <svg class="ds-icon" data-tone="info" aria-hidden="true"><use href="/dist/icons.svg#info-circle"/></svg>
  <svg class="ds-icon" data-tone="success" aria-hidden="true"><use href="/dist/icons.svg#circle-check"/></svg>
  <svg class="ds-icon" data-tone="warning" aria-hidden="true"><use href="/dist/icons.svg#alert-triangle"/></svg>
  <svg class="ds-icon" data-tone="danger" aria-hidden="true"><use href="/dist/icons.svg#alert-circle"/></svg>
  <p role="status"></p>
  <p role="alert"></p>
</div>
```

Write to it from script, or from the server through htmx:

```js
import { announce } from "/components/status.js";
announce("3 patterns saved", { tone: "success" });
announce("The server can't be reached. Your changes are kept on this device.", { level: "alert" });
```

```
HX-Trigger: {"ds:announce": {"message": "Song saved", "tone": "success"}}
```

- **`level: "status"`** (the default) is for confirmations, progress and results. **`level: "alert"`** interrupts, so it is only for errors that block the task (P1.5).
- **`tone`** picks the icon: `info`, `success`, `warning` or `danger`. Status always carries an icon as well as a colour (P8.3).
- **The message stays** until the next one. Nothing disappears on its own (P11.8). Call `clearStatus()` when a message no longer applies.
- **Focus never moves** (P1.5, P11.2).
- A page with no room for a status line adds `ds-visually-hidden` to the region: it then only speaks.
- Validation errors don't go here: they go next to the field and into the error summary (P10, the forms components).
- Whether htmx swaps are announced reliably this way on each screen reader is not tested yet ([gap #5](../research/gaps.md#1-test-it-ourselves)).

## Note

<!-- example: note -->

```html
<div class="ds-note" data-tone="warning">
  <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#alert-triangle"/></svg>
  <div class="ds-note__body">
    <p>Nothing plays “Glass pad” yet, so editing it changes no song.</p>
    <p><a href="/songs">Add it to a song</a></p>
  </div>
</div>
```

Something the user should know while they are on this page, said in the page.

- **A note is a standing condition, not an event.** It is there when the page arrives and stays while it is true. What just happened goes to the [status region](#status-region) (P11.8). A field's error goes beside the field and into the error summary (P11.9).
- **It sits where it applies:** above the content of the page it is about, or inside the one section it is about.
- **One at the top of a page at most** (P11.9). Several things of one kind are lines of a list in one note.
- **The icon and the words carry the tone** (P8.3): `info` (the default, `info-circle`), `success` (`circle-check`), `warning` (`alert-triangle`) and `danger` (`alert-circle`). The text stays in the text colour, so it reads as easily as the page around it.
- **No box, tint or bar** (P13.13, P13.14). The icon in the margin sets it off, and its lines start at one edge.
- **Say the way out** when there is one, as a link or a button on a line of its own after the message.
- **It has no live role.** A note that appears because of something the user did is also announced through the status region.
- **A page with nothing to show yet** says so in a note where the content will be, such as a page that needs a set-up step first.

No source in the research map tests a note without a box against one with. The form follows the field error, which is an icon and words.

## App shell

See it running in the [layout screen](../docs/examples/layout.html): the shell around the page, as a page or as a tool.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
…
<body class="ds-shell">
  <a class="ds-skip-link" href="#main">Skip to content</a>
  <header class="ds-shell__header">
    <a class="ds-shell__title" href="/">
      <svg class="ds-icon ds-icon--lg" aria-hidden="true"><use href="/dist/icons.svg#waveform"/></svg>Tracker</a>
    <div class="ds-shell__actions">…</div>
  </header>
  <nav class="ds-nav" aria-label="Main">
    <ul class="ds-nav__list">
      <li><a class="ds-nav__item" href="/songs" aria-current="page">
        <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#playlist"/></svg><span>Songs</span></a></li>
      …
    </ul>
  </nav>
  <main class="ds-shell__main" id="main" tabindex="-1">…</main>
  <div class="ds-shell__status"><div class="ds-status" data-ds-status>…</div></div>
</body>
```

The app's icon before its name is optional. It takes the complement, the one mark of colour in the ink band (P12.2, P13.5). Use the app's own drawing, in the sprite or inline, at `ds-icon--lg`.

Two kinds:

| Class | For | Scrolling |
|---|---|---|
| `ds-shell` | Pages: admin, public, settings | The document scrolls, so the browser puts the user back where they were on Back (P2.8). |
| `ds-shell ds-shell--tool` | Tools: editors, trackers, maps | The shell fills the window. Each pane scrolls by itself. |

Navigation follows the window's width class (P7.13). Its labels always show (P9.2, P7.7):

| Window | Page | Tool |
|---|---|---|
| Compact, under 600 px | A bar at the bottom | A rail at the side |
| Medium and expanded | A rail at the side, icon above label | The same |
| Large and up, from 1200 px | A list at the side, icon beside label | The same |

- **A page that is saved as a whole keeps its Save in view.** Its form's actions are `<div class="ds-form__actions ds-page__bar">`, the last thing in the form. While the form is longer than the window the bar stays above the status line, with a rule over it, and it lets go where the form ends. A page that saves by itself needs no bar (P2.9).
- **The page's heading and its own actions** share `ds-page__header`: the heading, or the form that holds a title field, then `ds-page__actions`. On a narrow page the actions go under the heading.
- **A section of a page** is `ds-page__section` inside `ds-page`: its heading, then its content, close together. Sections sit further apart than a heading sits from its content, so each heading reads with what it heads (P7.1, P7.2).
- **A section's own action,** such as Create, goes at the end of its heading's line: wrap the heading and the action in `ds-page__section-header` (P7.3). Every section then has the same two edges, and the page is one row shorter for each section.
- **A page of several sections sits on one grid** (P7.16). See it in the [page screen](../docs/examples/page.html).
  - `ds-page__split` holds `ds-page__main`, the column of wide content such as tables, and `ds-page__aside`, a column of short lists or other secondary sections.
  - Up to the extra-large width class the parts follow each other in the order of the markup. From 1600 px the asides make a side column at the fixed pane width, on the trailing side (P7.8, P7.15).
  - An aside before the main in the markup takes the top of the side column. An aside after it goes under that one. So what comes first in one column is also in the first window when the page is wide.
  - Each column is its own stack: a short section leaves no hole beside a long one, and a section stays in its column as its content grows (P6.4).
  - `ds-page__split--even` is for two parts of equal weight, such as two sections of text: side by side from 1600 px, one column below that.
  - `ds-page__split--form` is for a page of forms, such as settings: the main column is as wide as a form, and the side column sits beside it instead of across the window (P7.1).
  - Forms stay in one column (P10.1).
- **`ds-caption`** is secondary text in the caption size: a note under a table, the legal lines at the foot of a page.
- **`ds-scroll`** is a region for content wider than the page, such as a map or a diagram. Draw it at its own size, so its labels keep theirs (P8.5), and let the region scroll. Give it `role="region"`, a name and `tabindex="0"`, as a table’s region has, so the keyboard can scroll it (P1.4, P1.6).
- **The navigation is optional.** A shell without it, such as a sign-in page, is the header, the content and the status line.
- **The header is the app's mark:** a band of ink with the app's name in the heading face, in the light theme and the dark one (P12.2, P13.15). It takes the dark theme's tokens, so a button, a link or an icon button placed in it is the dark theme's own and keeps its contrast. It holds the app's name and the actions that belong to the whole app, and nothing of the page's.
- **A page's content goes in `ds-page`:** one column, with the page heading and each block a group gap apart. Put it on the main element, `<main class="ds-shell__main ds-page">`, or on a block inside it. The base stylesheet gives headings and paragraphs no margins, so a container always sets the space between blocks (P7.1, P12.7).
- **A tool keeps its navigation at the side at every width.** Its parts collapse and stay in place (P7.13, P6.4).
- **Up to five destinations.** The bar has no room for more, and there is no "More" menu yet.
- **`aria-current="page"`** marks where the user is, with a tint and a darker, heavier label (P8.3). The tint differs from the navigation's grey in lightness, so the mark doesn't rest on hue, and no line goes with it (P13.13). An item is a rounded shape set in from the navigation's edges: a pill in the side list, a rounded block in the rail and the bottom bar (P13.4).
- **The skip link is the first element in the body** (WCAG 2.4.1). It shows only when focused.
- **The status line stays in view** at the bottom of the window (P1.5, P11.8). On a compact page it sits above the navigation bar.
- **Safe areas:** with `viewport-fit=cover` the shell keeps clear of a notch and the home indicator.
- **One `h1` per page,** in the first pane.

## Breadcrumb

<!-- example: breadcrumb -->

```html
<nav class="ds-breadcrumb" aria-label="Breadcrumb">
  <ol>
    <li><a href="/c/7">Winter campaign</a></li>
    <li><a href="/c/7/tables">Tables</a></li>
    <li aria-current="page">Weather</li>
  </ol>
</nav>
```

Where the page sits, as links back up. It goes first in the page's content, above the heading.

- **A secondary aid.** The navigation and the page's own links are the main routes (P7.7). In the one recent test, 2 of 19 people used the breadcrumb [falcone-2024]. Never make it the only way up a level.
- **The last item is the page itself,** as text with `aria-current="page"`. Leave it out when the page heading right under it says the same words.
- **Leave out the app's own name.** The shell's title already leads home.
- **The separators are drawn,** so a screen reader hears a list of links.
- Each link is a full 24 px target (P5.1).

## Sheet and Terms

<!-- example: sheet -->

```html
<div class="ds-sheet">
  <section class="ds-sheet__row" aria-labelledby="pad">
    <div class="ds-sheet__label"><h3 id="pad">Glass pad</h3><p class="ds-caption">8 voices</p></div>
    <div class="ds-sheet__body">
      <dl class="ds-terms">
        <dt>Waveform</dt><dd>Sine and triangle</dd>
        <dt>Used in</dt><dd><ul><li><a href="/songs/1">Night drive</a></li></ul></dd>
      </dl>
    </div>
  </section>
</div>
```

For text to read and look things up in: a rule book's entries, a record's facts, settings with their explanations.

- **A sheet is rows under rules.** Each row's name sits in a narrow column and its content beside it, so the names make one edge to scan down and every content starts at another (P7.2, P13.1). No row is a box (P13.14).
- **The name goes above its content** when the sheet is narrower than 600 px, wherever the sheet sits: a page, a pane or half a page.
- **The content keeps the measure** (P8.6).
- **`ds-terms`** is a description list with each term beside what it describes. The term is muted, so the description leads. A list inside a description is plain lines.
- **Two sheets side by side** go in `ds-page__split--even`.

The layout is a convention from reference books and settings pages. [hornof-2001] supports labelled groups, and no source in the research map tests this layout.

## Panes

See it running in the [layout screen](../docs/examples/layout.html): panes side by side.

All content is in a pane, and panes sit side by side (P7.14):

```html
<div class="ds-panes">
  <section class="ds-pane" aria-labelledby="samples-title">
    <header class="ds-pane__header">
      <h1 class="ds-pane__title" id="samples-title">Samples</h1>
      <button type="button" class="ds-button">Upload</button>
    </header>
    <div class="ds-pane__body">…</div>
  </section>
</div>
```

- **Every pane has a visible heading** (P7.2) and is named by it, so it is a landmark. The heading's level follows the page's outline. Its size is the same in every pane.
- **On a page, the page's own heading can head the main pane.** The header sits above the panes, and the main pane is named by it with `aria-labelledby`. The pane beside it still has its own heading.
- **A pane is not a card** (P13.14). It has no border, no corner radius and no background of its own. Space, a divider and its heading set it apart.
- **Panes are `--ds-layout-spacer` apart with a divider between them,** and `--ds-layout-margin` around them. `ds-panes--flush` runs them edge to edge, for compact apps and tools.
- **`ds-pane--fixed`** is `--ds-pane-width-fixed` wide. The pane beside it takes the rest.
- **Two panes from the expanded width, three only from extra-large** (P7.13).
- A pane is a container: what's inside can lay itself out by the pane's width with a container query. Write those widths in `rem`. An `em` there follows the pane's text size, not the user's default.

## Splitter

See it running in the [layout screen](../docs/examples/layout.html): the splitter between the list and the detail.

```html
<section class="ds-pane ds-pane--fixed" id="songs" data-ds-key="songs">…</section>
<div class="ds-splitter" role="separator" tabindex="0" aria-orientation="vertical"
     aria-label="Resize the song list" aria-controls="songs" data-ds-splitter></div>
<section class="ds-pane">…</section>
```

The ARIA Authoring Practices window splitter [aria-apg-2026], between two panes. `aria-controls` names the pane it resizes, right before or right after it.

| Input | What it does |
|---|---|
| Drag | Resizes the pane |
| Left, Right | Resize by 16 px. With Shift, by 64 px. |
| Home, End | The smallest and the largest size |
| Enter, or a double click | Collapses the pane, then brings it back at its last size |

- **Every drag has a keyboard route** (P1.4).
- **It is the divider between the panes:** a thin line that thickens in the accent colour on hover, press and focus. Under a coarse pointer it also shows a grip, since touch can't hover to find it.
- **The hit area is wider than the line** (P5.3): the whole space between the panes, or 9 px edge to edge, 24 px under a coarse pointer. The 9 px is an exception to the 24 px of P5.1, by the convention of desktop tools: a wider area would take presses from the scrollbar and the rows beside it, and the arrow keys do the same job. The audit asks a splitter for 8 px under a mouse and 24 px under a coarse pointer.
- **A pane never gets narrower than 200 px,** and always leaves its neighbour 200 px. `data-ds-min` and `data-ds-max` on the splitter set other limits, in px.
- **The size is remembered** (P2.8) when the pane has `data-ds-key`, in `localStorage`. It is put back when the script loads, so a server-rendered page shows the default width for a moment first.
- **`aria-label` says what it resizes.** `aria-orientation="vertical"` is required between panes side by side: a separator is horizontal by default.
- Between stacked panes, use `aria-orientation="horizontal"`. Up and Down then resize.

A button can show and hide a pane. It is remembered the same way:

```html
<button type="button" class="ds-button" aria-expanded="true" aria-controls="properties" data-ds-pane-toggle>Properties</button>
```

## List-detail

See it running in the [layout screen](../docs/examples/layout.html): list-detail on the Songs screen.

```html
<div class="ds-panes ds-list-detail" data-ds-view="detail">
  <section class="ds-pane ds-list-detail__list" id="songs" aria-labelledby="songs-title" data-ds-key="songs">
    <header class="ds-pane__header"><h1 class="ds-pane__title" id="songs-title">Songs</h1></header>
    <div class="ds-pane__body">
      <ul class="ds-list">
        <li><a class="ds-list__item" href="/songs/3" aria-current="true">
          <span>Paper planes</span><span class="ds-list__meta">164 BPM, 114 patterns</span></a></li>
        …
      </ul>
    </div>
  </section>
  <div class="ds-splitter" role="separator" tabindex="0" aria-orientation="vertical"
       aria-label="Resize the song list" aria-controls="songs" data-ds-splitter></div>
  <section class="ds-pane ds-list-detail__detail" aria-labelledby="song-title">
    <header class="ds-pane__header">
      <a class="ds-button ds-list-detail__back" href="/songs">
        <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#arrow-left"/></svg>Songs</a>
      <h2 class="ds-pane__title" id="song-title">Paper planes</h2>
    </header>
    <div class="ds-pane__body">…</div>
  </section>
</div>
```

The behaviour is the same in every app (P7.15), and it is all CSS:

| | Below expanded, under 840 px | Expanded and up |
|---|---|---|
| Panes | One. `data-ds-view` says which: `list` or `detail`. | Both, the list at the fixed pane width |
| Back button | Shows, in the detail | Hidden |
| Selected row | Not marked | Marked with a tint: `aria-current="true"` |
| Nothing selected | The list | The list, and an empty state in the detail |

- **The server sets `data-ds-view`** from the address: `detail` when an item is open, `list` otherwise. With several items selected, show the list.
- **A list is also for other rows of things,** outside list-detail:
  - `ds-list__row` holds a row and one action of its own, such as an icon button that removes it. Where the row is not the way to open the thing, its `ds-list__item` is a `span` with an ordinary link inside, which looks like a link.
  - A row that does something instead of leading somewhere is a `button class="ds-list__item"`.
  - On a page, outside any pane, a list is at most as wide as a fixed pane, so a row's action stays near its name (P7.1). Use it for a few records with one action each, where a table's action column would not fit a phone.
  - `ds-list__label` names a group of rows: a heading, at the level that fits the page, before that group's own list.
- **The back button is a link to the list,** labelled with the list's name.
- **The empty state** is `<div class="ds-empty"><p>No song selected</p></div>` in the detail pane's body. An icon for the kind of thing that would be there may go before the words, at `ds-icon--lg`: it takes the complement.
- **Changing the window's width loses nothing** (P2.8): the selection is in the markup. In a tool the hidden pane keeps its box, so its scroll position is still there.
- With htmx, a row can swap the detail pane instead of loading a page. Set `data-ds-view="detail"` on the swap, and move focus to the detail's heading.

## Supporting pane

See it running in the [layout screen](../docs/examples/layout.html): the supporting pane on the Samples screen.

```html
<div class="ds-panes">
  <section class="ds-pane" aria-labelledby="samples-title">…</section>
  <div class="ds-splitter" role="separator" tabindex="0" aria-orientation="vertical"
       aria-label="Resize properties" aria-controls="properties" data-ds-splitter></div>
  <aside class="ds-pane ds-pane--supporting" id="properties" aria-labelledby="properties-title" data-ds-key="properties">…</aside>
</div>
```

An inspector, properties or comments, beside the content it belongs to and never over it (P7.14, P7.15).

- **With 840 px of room** it sits on the trailing side at the fixed pane width (P7.8). **With less,** it goes under the content and its splitter disappears. It keeps the fixed pane width there, so a row's action stays near its name (P7.1). Edge to edge (`ds-panes--flush`) it fills the width.
- **"Room" is the width of the page or pane the set sits in,** not of the window. Next to a rail, that is a window of about 912 px.
- **Dense fields fit here:** `ds-field--inline` puts labels beside controls (P10.8).
- A bottom sheet for compact windows is not built yet.

## Shortcuts and the shortcut overlay

<!-- example: shortcuts -->

```html
<button type="button" class="ds-icon-button" aria-label="Save" data-ds-tooltip data-ds-shortcut="Mod+S">…</button>
<button type="button" class="ds-menu__item" role="menuitem" data-ds-shortcut="Mod+D">Duplicate <kbd>Ctrl+D</kbd></button>
<button type="button" class="ds-icon-button" aria-label="Keyboard shortcuts" data-ds-tooltip data-ds-shortcuts-open data-ds-shortcut="Mod+/">…</button>
```

One attribute declares a command's shortcut, and `keys.js` does the rest (P6.1):

- **It runs the command.** Pressing the keys clicks the control, wherever it is, even inside a closed menu. The command has one handler, on its control.
- **It writes the keys the platform's way:** `⇧⌘Z` on Apple devices and `Ctrl+Shift+Z` elsewhere, in the tooltip, in any `<kbd>` inside the control and in any `<kbd data-ds-keys="Mod+S">`. A server-rendered page writes the Ctrl form as the fallback.
- **It lists every shortcut on the page** in a dialog, the shortcut overlay. `Mod+/` opens it, and so does any control with `data-ds-shortcuts-open`. Rows are grouped by the toolbar or menu the command is in, or by `data-ds-shortcut-group`.

| Notation | Meaning |
|---|---|
| `Mod` | Command on Apple devices, Ctrl elsewhere |
| `Ctrl`, `Alt`, `Shift` | Those keys |
| Last part | A letter, a digit, `F1` to `F12`, `Enter`, `Escape`, `Backspace`, `Delete`, `Space`, `Tab`, an arrow (`ArrowUp`), or a punctuation mark |

- **A shortcut without Mod, Ctrl or Alt is local** (P1.4). It works only while focus is inside the nearest ancestor with `data-ds-shortcut-scope`, and never while focus is in a text field or a select, which use letters themselves. Function keys work everywhere.
- **The browser's editing shortcuts stay the browser's** in a text field: undo, redo, cut, copy, paste and select all. A select edits no text, so from a select they run the page's commands, as they do from a button.
- **While a modal dialog is open, only shortcuts inside it run.**
- **An unavailable command's shortcut does nothing,** and holds back the browser's own action for those keys, which would surprise.
- **A shortcut with no control,** such as one for a canvas, is registered from script with `registerShortcut({ keys, name, group, scope, run })`. It is listed in the overlay too. One without Mod, Ctrl or Alt needs a `scope`, an element or a selector, and runs only while focus is inside it. Without a scope it never runs, and the console says so.
- **Pick keys the browser gives up.** A page can take most shortcuts, such as `Mod+S` and `Mod+D`, but never the ones for tabs and windows: `Mod+T`, `Mod+W` and `Mod+N`. In a Tauri build all are free.
- `Mod+/` for the overlay and `Mod+K` for the palette are conventions from other tools. No source in the research map sets them.

Not built: showing the bindings on the controls while the modifier is held (P6.2), and the brief reminder of the shortcut after a pointer selection (P6.3).

## Menu and Context menu

<!-- example: menu -->

```html
<button type="button" class="ds-button" aria-haspopup="menu" aria-controls="song-menu" popovertarget="song-menu">
  Song <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#chevron-down"/></svg>
</button>
<div class="ds-menu" id="song-menu" role="menu" aria-label="Song" popover="manual">
  <button type="button" class="ds-menu__item" role="menuitem" data-ds-shortcut="Mod+D">Duplicate <kbd>Ctrl+D</kbd></button>
  <a class="ds-menu__item" role="menuitem" href="/songs/3/export">Export as a file</a>
  <button type="button" class="ds-menu__item" role="menuitem" aria-disabled="true">Replace the file</button>
  <hr class="ds-menu__separator">
  <button type="button" class="ds-menu__item" role="menuitemcheckbox" aria-checked="true">
    <svg class="ds-icon ds-menu__check" aria-hidden="true"><use href="/dist/icons.svg#check"/></svg>Show sizes
  </button>
</div>

<tr data-ds-context-menu="song-menu">…</tr>
```

The ARIA Authoring Practices menu button [aria-apg-2026]. A context menu is the same menu, opened from any element with `data-ds-context-menu`.

| Input | What it does |
|---|---|
| A press, Enter or Space on the button | Opens the menu, with focus on the first item |
| Down or Up on the button | Opens it at the first or the last item |
| Down, Up, Home, End | Move between items. The arrows wrap. |
| A letter | Goes to the next item that starts with it |
| Enter or Space on an item | Runs it and closes the menu |
| Escape, Tab, a press outside | Close the menu. Focus returns to the button. |
| Right-click or long press | Opens a context menu at the pointer |
| The platform's context menu key | Opens a context menu at the focused element. The key is Shift+F10 or the menu key on Windows and Linux, and Ctrl+Enter on macOS 15 and later. |
| Shift with a right-click | Leaves the browser's own menu |

- **The button works before the script loads.** `popovertarget` opens and closes the menu by itself. The script adds the keys and the focus handling.
- **An item that sends a form** is a submit button of a form that sits outside the menu: `<button type="submit" form="logout" class="ds-menu__item" role="menuitem">Log out</button>`, with `<form id="logout" method="post" action="/logout" hidden></form>` beside the menu. A form inside the menu would come between the menu and its items.
- **Items never reorder** by recency or frequency (P6.4). An item that can't be used now stays in its place with `aria-disabled="true"`: it can be focused, so its name can be read, and it does nothing.
- **Every item with a shortcut shows it** (P6.1), at the end of the row.
- **A context menu never holds the only route to a command** (P6.6). Give each row a visible button that opens the same menu.
- **The script adds no key of its own for the context menu.** It answers the browser's `contextmenu` event, so each platform keeps its own key. macOS 14 and older have none, and the row's button is the route there. Mozilla declined Shift+F10 on the Mac in favour of Apple's Ctrl+Enter ([bug 801812](https://bugzilla.mozilla.org/show_bug.cgi?id=801812), [bug 1936928](https://bugzilla.mozilla.org/show_bug.cgi?id=1936928)).
- **Checkable items:** a `menuitemcheckbox` flips and the menu stays open, so several can be flipped in one visit. A `menuitemradio` turns on, its siblings in the same `role="group"` turn off, and the menu closes. Both fire `ds:menu-check`.
- **One menu can serve every row.** In an item's click handler, `menuContext(item)` gives the element the menu was opened for. It is null when a shortcut or the palette ran the command, which then acts on the selection.
- **Icons only where they help find the command,** such as one the same command has in a toolbar (P9.4). Otherwise the label is enough.
- **Items are pills, set 4 px in from the menu's edge** (P13.4). The focused item has the focus ring, inside the pill.
- **No destructive colour in a menu.** A command that can't be undone opens a Confirm dialog, which carries the warning.
- The menu opens in the top layer and is placed by the script: under its button, or above where there is no room, always inside the window. It follows the button when the page scrolls.
- Without JavaScript the button still opens the menu, in the middle of the window, and its items still work.

Not built: submenus. P5.6 allows one level, opened by a press.

## Toolbar

<!-- example: toolbar -->

```html
<div class="ds-toolbar" role="toolbar" aria-label="Edit" aria-controls="pattern-editor">
  <button type="button" class="ds-icon-button" aria-label="Undo" data-ds-tooltip data-ds-shortcut="Mod+Z">…</button>
  <button type="button" class="ds-icon-button" aria-label="Redo" data-ds-tooltip data-ds-shortcut="Mod+Shift+Z">…</button>
  <span class="ds-toolbar__separator" role="separator" aria-orientation="vertical"></span>
  <button type="button" class="ds-button" aria-pressed="false">Snap to grid</button>
  <span class="ds-toolbar__spacer"></span>
  <button type="button" class="ds-button" aria-haspopup="menu" aria-controls="view-menu">View</button>
</div>
```

The ARIA Authoring Practices toolbar [aria-apg-2026]: one stop in the Tab order.

| Input | What it does |
|---|---|
| Tab | Enters the toolbar at the control that had focus last, and leaves it |
| Left, Right | Move between controls, past unavailable ones. They wrap. |
| Home, End | The first and the last control |

- **Commands keep their place** in every view and release. One that can't be used now is unavailable, not removed (P6.4).
- **Icon-only buttons are for frequent, learned commands,** and always have a name and a tooltip with the shortcut (P6.9, P6.1). Others get a label.
- **A separator sets groups apart** (P7.1). `ds-toolbar__spacer` pushes what follows to the far end.
- **A toolbar too wide for its place scrolls sideways.** Its commands keep their order and size. Better: move the least used commands into a menu at its end.
- `aria-orientation="vertical"` stacks it. Up and Down then move.
- Inside a text field the arrow keys keep their own meaning.
- Without JavaScript every control is its own Tab stop.

## Dialog and Confirm dialog

<!-- example: dialog -->

```html
<a class="ds-button ds-button--destructive" href="/projects/7/delete" data-ds-dialog="delete-project">Delete project</a>

<dialog class="ds-dialog" id="delete-project" aria-labelledby="delete-project-title">
  <h2 class="ds-dialog__title" id="delete-project-title">Delete the project Harbour sessions?</h2>
  <p>Its 12 songs and 214 samples are deleted for good. This can't be undone.</p>
  <form class="ds-form" method="post" action="/projects/7/delete">
    <div class="ds-field">
      <label class="ds-field__label" for="confirm-name">Type the project's name to delete it</label>
      <input class="ds-input" id="confirm-name" name="confirm" autocomplete="off"
             data-ds-confirm-match="Harbour sessions" data-ds-error="Type Harbour sessions to delete the project">
    </div>
    <div class="ds-form__actions">
      <button type="submit" class="ds-button ds-button--destructive">Delete project</button>
      <button type="button" class="ds-button" data-ds-dialog-close autofocus>Keep project</button>
    </div>
  </form>
</dialog>
```

The native `dialog` element, opened as a modal. It moves focus inside, keeps Tab inside, closes on Escape and returns focus to the control that opened it (P11.4) [apg-dialog-2026].

- **Use a dialog only for a decision that can't wait** (P11.1). Everything else goes to the status region.
- **A short task on one thing may be a dialog too** (P7.14): the settings of one item in a drawing, changed and closed in a moment. It is a form with `method="dialog"`, its changes show behind it as they are made, and its one button says Done. Settings that stay open while the user works are a pane beside the content.
- **Confirm only what can't be undone** (P2.5). A routine delete asks nothing and can be undone instead (P2.3).
- **The title names the action and the object.** The text says what is lost.
- **Buttons are named for the outcome,** never Yes and No. The safe one has `autofocus` (P2.5).
- **A rare, high-stakes action asks the user to type the object's name** (P2.6), with `data-ds-confirm-match`. A wrong name keeps the dialog open, shows the error at the field and moves focus there. The server must check the name as well.
- **The destructive button style belongs here** and almost nowhere else (P2.10).
- **A press on the backdrop does nothing.** A decision is answered, not dismissed by a stray press.
- **The opener is a link to a page that asks the same question,** so the flow works without JavaScript. With it, `data-ds-dialog` opens the dialog instead.
- From script, `await confirmDialog({ title, body, confirm, cancel, destructive, match })` builds the same dialog and resolves to true or false.
- `ds-dialog--wide` is for a list, such as the shortcut overlay.

## Command palette

<!-- example: palette -->

```html
<button type="button" class="ds-button" data-ds-palette-open data-ds-shortcut="Mod+K">
  <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#search"/></svg> Commands <kbd>Ctrl+K</kbd>
</button>

<button type="button" class="ds-menu__item" role="menuitem"
        data-ds-command="Duplicate the samples" data-ds-keywords="copy clone" data-ds-shortcut="Mod+D">Duplicate</button>
```

Built for finding a command again (P6.7) [bota-2018]. `palette.js` builds the palette itself. A page gives it a visible way in, and marks its commands.

- **Commands are the page's own controls.** Any button or link with `data-ds-command` is one, even inside a closed menu. Running a command clicks its control, so the palette can never offer what the page doesn't, and the visible route stays (P6.6).
- **The name** is the attribute's value. When it is empty, the control's own name is used. Out of its menu a short label such as "Delete" says too little, so give the object as well.
- **`data-ds-keywords`** holds other words people may type: synonyms, and words for the outcome.
- **With nothing typed** the commands used most recently come first, under "Recent". Then every command follows in the page's order, which never changes (P6.5).
- **While typing** the best matches come first: the start of the name, the start of a word, part of a word, a keyword, the letters of a word in order, or a word with one letter wrong.
- **Each result shows its shortcut** (P6.1) and the menu or toolbar it lives in.
- **Unavailable commands are left out.**
- Up and Down move, Enter runs, Escape closes. A press on a result runs it. Focus stays in the text box, which is a combobox that owns the list [aria-apg-2026].
- Commands with no control are added from script with `registerCommands([{ name, run, keywords, shortcut, group }])`.
- The place is left out when the name already starts with it: "Create: Room" from the Create menu shows no second "Create".
- **Things to go to that the page can't list,** such as every record, come from the server. Put `data-ds-palette-source="/songs/find?q={q}"` and `data-ds-palette-source-label="Songs"` on the control that opens the palette.
  - While the user types, the palette asks that address with the text in place of `{q}`, 150 ms after the last keystroke. It asks nothing while the box is empty.
  - The server answers with a fragment of links: `<a href="/songs/3">Night drive</a>`. A link may start with an icon, which the result shows.
  - The links become results under the label, in the server's order. Picking one goes to its address.
  - What is typed more often names a record than a command, so the list is in three parts. "Commands" holds at most four, each matching at the start of a word. The server's results follow under their label. "More commands" holds the rest.
  - "More commands" waits for the server's answer, and the last answer stays in place until the next one comes. Nothing moves down under the pointer, and the highlight stays on its row.
  - The box then says what it searches: "Search commands and songs".
  - They are never listed under "Recent", which holds commands.
- The palette doesn't open over another dialog.

The matching rules and their order are mine. P6.7 asks for prefix and near-miss matching, and no source sets the details.

## Data table

<!-- example: table -->

```html
<div class="ds-table-bar">
  <p class="ds-table-bar__filters">Showing 6 of 14 samples: type is Drum. <a href="/samples">Show all</a></p>
  <p class="ds-table-bar__selection" data-ds-selection-summary="samples"
     data-ds-one="{n} sample selected" data-ds-many="{n} samples selected"></p>
</div>
<div class="ds-table-scroll" role="region" aria-labelledby="samples-title" tabindex="0">
  <table class="ds-table" data-ds-table data-ds-key="samples" data-ds-row-click="select">
    <thead>
      <tr>
        <th class="ds-table__select"><label class="ds-choice"><input type="checkbox" aria-label="Select all samples" data-ds-select-all></label></th>
        <th scope="col" aria-sort="ascending" data-ds-col="name">
          <a class="ds-table__sort" href="?sort=-name">Name <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#arrow-up"/></svg></a></th>
        <th scope="col" class="ds-table__num" data-ds-col="size"><a class="ds-table__sort" href="?sort=size">Size</a></th>
        <th scope="col" class="ds-table__actions"><span class="ds-visually-hidden">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      <tr data-ds-context-menu="sample-menu">
        <td class="ds-table__select"><label class="ds-choice"><input type="checkbox" name="sample" value="12" aria-label="Select Kick 808"></label></td>
        <th scope="row">Kick 808</th>
        <td class="ds-table__num">48 kB</td>
        <td class="ds-table__actions"><button type="button" class="ds-icon-button" aria-label="Actions for Kick 808" aria-haspopup="menu" aria-controls="sample-menu">…</button></td>
      </tr>
    </tbody>
  </table>
</div>
```

Designed around four tasks: find, compare, open or edit one row, and act on records (P7.10) [laubheimer-2022].

- **A native table.** No grid role: Tab moves through its links and controls, and screen readers use their own table commands (P1.3, P1.9). Every row has a row header.
- **The header stays in view** (P7.5). In a tool the scrolling region fills the rest of its pane. On a page, give the region a block size.
- **A filter that hides rows says so** above the table, with the way to clear it beside it (P7.10).
- **Sorting, filtering and paging belong to whoever holds the data:** the server, or the app's own state. The header's link or button asks for the order, and `aria-sort` with an arrow shows it.
- **Numbers end at the same edge, in tabular figures** (`ds-table__num`), so digits line up for comparing.
- **A table fills its pane.** In a tool's pane the name sits at the start, the numbers at the end, and the row rules tie them.
- **Tables one under another on a page share one grid** (`ds-table--lead`, P7.16):
  - Each table fills its column, so all of them start and end at the same two edges.
  - The first column, the row's name, has the same width in every table. The other columns are as wide as their content, so the data stays close to the names (P7.1).
  - The row rules run on to the table's edge.
  - In `ds-page__aside` the name takes the room and wraps when it has to. Beside the content, from 1600 px, that holds for a table of two columns as well, so a long second column never pushes the table past the window (P1.6). Under the content such a table keeps the shared name width.
- **A table of one column is a list** (`ds-table--list`): its section's heading names it, so the column's header is kept for screen readers and hidden from view (P9.14).
- **`ds-table--fit`** makes a single table of a few short columns as wide as they need. Use it for a table that stands alone in running text. Tables that follow each other take `ds-table--lead`: tables of different widths give a page a ragged edge.
- **A row is one line.** A table too wide for its pane scrolls sideways, and rows keep their height and place (P6.4). `ds-table--wrap` is for tables of longer text: its cells wrap and align to the top. `ds-table--flush` drops the outer padding of the first and last cells, so a table in running text starts at the same edge as the paragraphs around it.
- **Selection** (`table.js`):
  - A checkbox in each row selects it. Shift and a press selects a range. The header's checkbox selects every row, and shows a dash when only some are.
  - With `data-ds-row-click="select"` a press anywhere on a row, away from its controls, selects that row alone. Mod adds or removes a row and Shift selects a range, as in a file manager.
  - The count stays visible and is announced (P7.5). Controls with `data-ds-needs-selection` are unavailable while nothing is selected.
  - A selected row has a tint over its whole width and no bar (P7.4, P13.13). The tint differs from the page in lightness, and a row with a tick box shows its tick as well (P8.3). A row with `aria-current="true"` looks the same: the one row the page is about, such as the current session.
- **Columns** keep their order (P6.4). A `menuitemcheckbox` with `data-ds-col-toggle="samples:size"` shows and hides one, and the choice is remembered (P2.8). Rows that arrive later are covered too.
- **A setting for each row,** such as a list of things to turn on and off, is a tick box with its label in the row's first cell: `<th scope="row"><label class="ds-choice">…</label></th>`. The row keeps its height.
- **A row that matters less now,** such as an archived record, is `ds-table__row--muted`. Say why in a cell or in the name too (P8.3).
- **A row that belongs to the row above it** is `ds-table__row--child`: its first cell starts one step in.
- **Editing in place:** put an `input` with class `ds-table__input` and its own `aria-label` in the cell. It fills the cell, keeps the row's height and covers no other row (P7.10). Saving is the app's.
- **A table is rows and rules, never a box:** no outer border, no radius, no zebra stripes (P13.14).

Row-click selection and one line per row are conventions from desktop tools. No source in the research map tests them.

Not built: reordering columns (P7.10), resizing them, and moving between cells with the arrow keys.

## Panel

<!-- example: panel -->

```html
<section class="ds-panel" aria-labelledby="p-file">
  <h3 class="ds-panel__title" id="p-file">File</h3>
  <div class="ds-panel__body">…</div>
</section>

<details class="ds-panel" open data-ds-key="envelope">
  <summary class="ds-panel__summary">
    <svg class="ds-icon" aria-hidden="true"><use href="/dist/icons.svg#chevron-right"/></svg>
    <h3 class="ds-panel__title">Envelope</h3>
  </summary>
  <div class="ds-panel__body">…</div>
</details>
```

A named group of controls inside a pane, such as one part of a property inspector. A pane is a column of the layout. A panel is a part of a pane.

- **Every panel has a visible heading** (P7.2), at the level that fits the page's outline (P1.9).
- **A panel is not a card** (P13.14). It has no border, radius or background. A rule separates it from the panel above.
- **One that folds is a native `details` element,** which works without JavaScript. The whole heading row is the target (P5.3). The arrow follows the heading, so every panel's heading starts at the same edge. It points down when the panel is closed and up when it is open.
- **Its state is remembered** (P2.8) when it has `data-ds-key`. The `open` attribute in the markup is the default.
- **Panels keep their order and place** (P6.4).

## Progress bar

<!-- example: progress -->

```html
<div class="ds-progress">
  <label class="ds-progress__label" for="upload">Uploading night-drive.wav</label>
  <progress id="upload" value="42" max="96" aria-describedby="upload-value"></progress>
  <p class="ds-progress__value" id="upload-value">42 of 96 MB</p>
</div>
```

A native `progress` element, for an operation over about 10 seconds or of a length that varies (P4.3). Shorter waits use the Button's own spinner.

- **The label names the operation,** and the text gives the amount in the user's units.
- **It never runs backwards, and doesn't stall near the end** (P4.3). That is the app's to keep.
- **Without a `value` the length is unknown:** a block travels along the bar. Only this state animates (P13.12). Under reduced motion it is a still pattern.
- **The end is announced in the status region,** and focus never moves (P11.2).
- **`ds-progress--inline`** puts the label, the bar and the amount on one line. Its place is the end of the App shell's status line, where a background job shows without moving anything else (P6.4).
- The bar has an edge all the way round. The edge has the contrast that the empty part alone would lack (P8.2).

## What has been checked

Automated, in Chrome on macOS. `node scripts/test-components.mjs` runs every self-test below in headless Chrome, in real time: 39 runs, 2,025 checks.

- **The build** (`node scripts/build-components.mjs --check`): every token exists, there are no colour values, properties are logical, classes are `ds-*` and all rules are layered. Ten planted faults were all reported.
- **Contrast:** every colour pair the components use is in [`tokens/contrast.json`](../tokens/contrast.json), and passes in both themes with every accent.
- **Behaviour** ([`docs/index.html?test=1`](../docs/index.html), 158 checks, in both themes and densities):
  - names, minimum sizes in both densities, icon size and stroke
  - tooltip timing, placement, flipping, hovering, Escape, press, touch, keyboard focus and scrolling
  - status and alert messages, the event route, focus, clearing
  - notes: the tone in the icon, plain words, no box, the icon on the first line, one edge for the lines
  - the busy spinner
  - fields: labels, legends, order, widths, heights in both densities, error marking
  - radios and checkboxes: size, marks, the row as hit area
  - combobox: filtering, accents, arrow keys, Enter, Escape, leaving, clicking, no match, placement, and following a select that a script changes
  - live validation: nothing on focus or while typing, the error on leaving, clearing on the fixing keystroke without moving the field, and its room given back on leaving
  - validate on submit: the summary takes focus, repeats each message, links to each field, and answers are kept
  - one submit at a time
- **Layout** ([`docs/examples/layout.html?test=1`](../docs/examples/layout.html), 18 to 36 checks a run, in 30 runs: windows 500, 700, 900, 1300 and 1700 px wide, as a page and as a tool, on three screens):
  - shell: landmarks, the skip link, one `h1`, where the navigation is and how its items are laid out, the status line, no sideways overflow, a tool not scrolling the window
  - list-detail: one pane or two, the back button, the selected row, the empty state, pane widths and spacing, a hidden pane keeping its scroll position
  - splitter: its role and values, the arrow keys, Shift, Home, End, Enter, dragging, double click, the remembered size
  - supporting pane: beside or under by the room it has, its splitter on the trailing side, the toggle and its memory
- **Tools** ([`docs/examples/tools.html?test=1`](../docs/examples/tools.html), 147 checks a run, in 7 runs: windows from 500 to 1700 px wide and 460 to 900 px high, in both themes and densities):
  - toolbar: one Tab stop, the arrow keys, Home, End, skipping unavailable controls, minimum sizes, names
  - menu: opening by press and by arrow key, placement, the arrow keys, letters, Escape, Tab, a press outside, radio and checkbox items, an unavailable item, the context menu at the pointer, one menu for every row
  - shortcuts: the platform's notation, running a command in a closed menu, text fields, unavailable commands, modal dialogs, the overlay's rows and groups
  - command palette: the order with nothing typed, prefix, keyword and near-miss matches, several words, the active result, no match, running a command, focus on return, recent commands
  - confirm dialog: the modal, initial focus on the safe button, the backdrop, the typed name wrong and right, focus on return, `confirmDialog()`
  - data table: the region, row and column headers, the sticky header, number alignment, row heights, sorting marks, the filter state, selection by checkbox, range, header and row press, the selected row's mark, the cell editor, hiding a column and its memory
  - panel: headings, no box, the rule between panels, folding and its memory
  - progress bar: label and amount, moving forward, its end announced, the unknown-length state
  - Seven faults were planted in a scratch copy, one in each script and one in the table's stylesheet. Six were reported. The seventh, dropping keywords from one matching rule, changed no result, because the near-miss rule reads keywords too.
- **Restraint** ([`audit/audit.js`](../audit/audit.js), on the reference page and both example screens, and on the tool screen with a menu, the palette, a dialog and the overlay open): no box inside a box, no row of identical boxes, no line on one edge of a rounded shape. A page with each planted was reported, and so were the pressed buttons as they were before 2026-12-12.
- **The pixel grid** ([`audit/audit.js`](../audit/audit.js), in every run above): every box sits on a whole pixel down the page. Before the line height tokens, all 371 boxes on the old components page sat at a fraction of one.
- **As touch screens** ([`audit/runner.mjs`](../audit/runner.mjs), in `node scripts/test-components.mjs touch`): the audit on the three example screens at 500 px and on the tools screen at 900 px, with a coarse pointer and no hover as Chrome emulates them. It measures the 44 px targets and the grid under touch. It is no substitute for a device.
- **The device's theme:** `data-theme="device"` gives the light canvas on a light device and the dark one on a dark device, and the audit passes in both.
- **Alignment,** measured from 4x screenshots: text sits at the same height in every control of one size, icons are centred to the pixel, headers of neighbouring panes share one rule and one baseline, and a list's first line is level with the pane beside it.
- **Rendering:** by eye in light and dark, comfortable and compact.

Checked by a person (the owner, 2026-12-13):

- **Keyboard:** Tab order, the focus ring on every state, Escape inside a dialog, the combobox's keys, the skip link, the splitter, real key presses for the shortcuts, and the context menu keys.
  - Shift+F10 did not open the context menu in Firefox on macOS. That is the platform and not a fault: the Mac's key is Ctrl+Enter, from macOS 15, which Firefox supports from version 136. Real key presses in headless Firefox 162 and Chrome 158 on macOS confirmed that neither sends a `contextmenu` event for Shift+F10.
  - Ctrl+Enter on macOS opened the context menu. It is a system shortcut, which automated key presses don't reach, so this check is by hand only. Which browsers it was tried in is not recorded.
- **Safari and Firefox:** rendering and behaviour.
- **Narrow and zoomed:** windows under 500 px wide, 200% text size and 320 px reflow (P1.6).

Not checked yet, so the components stay drafts:

- **Screen readers.** This is the pass P1.11 still needs. VoiceOver with Safari, NVDA with Firefox and Chrome: names, pressed, busy, descriptions, status and alert announcements, the error summary on arrival, field errors, the combobox's options, landmarks and pane names, the splitter's value, menus and their checked items, the toolbar, the palette's results, dialogs and their titles, table headers and the selection count, progress.
- **Touch devices:** 44 px targets, no stuck hover, the combobox with an on-screen keyboard, no zoom on focusing a field, dragging the splitter, safe areas on a phone with a notch, a long press for the context menu (iOS Safari may not send it), the palette with an on-screen keyboard, a table scrolled sideways.
- **Windows and Linux:** the Ctrl forms of the shortcuts, Shift+F10 and the menu key for the context menu, and clashes with browser shortcuts such as Ctrl+D and Ctrl+E.
- **Right-to-left text:** the navigation, the splitter's direction, the selected-row line.
- **A real form on a server:** a full page load and an htmx swap, with and without JavaScript ([gap #4](../research/gaps.md#1-test-it-ourselves)).
- **WCAG 1.4.12 spacing overrides** (P1.6).
- **Forced-colours mode.**
- **A test with users** (see "How we check" in the principles).
