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
| [Refresh](#refresh) | `refresh.js` | P1.5, P2.1, P6.4 |
| [Radio group and Checkbox](#radio-group-and-checkbox) | `choice.css` | P5.3, P10.6 |
| [Slider](#slider) | `range.css` | P5.3, P8.1, P10.4 |
| [Combobox](#combobox) | `combobox.css`, `combobox.js` | P10.6 |
| [Tooltip](#tooltip) | `tooltip.css`, `tooltip.js` | P6.1, P9.3 |
| [App shell](#app-shell) | `shell.css` | P1.5, P7.7, P7.11, P7.13 |
| [Breadcrumb](#breadcrumb) | `breadcrumb.css` | P7.7, P5.1 |
| [Local navigation](#local-navigation) | `localnav.css` | P7.7, P8.3, P13.13 |
| [Tabs](#tabs) | `tabs.css`, `tabs.js` | P1.4, P8.3, P13.13 |
| [Panes](#panes) | `panes.css` | P7.2, P7.13, P7.14 |
| [Splitter](#splitter) | `panes.css`, `panes.js` | P1.4, P2.8, P5.3, P7.14 |
| [List-detail](#list-detail) | `panes.css` | P2.8, P7.15 |
| [Supporting pane](#supporting-pane) | `panes.css`, `panes.js` | P7.8, P7.14, P7.15 |
| [Status region](#status-region) | `status.css`, `status.js` | P1.5, P4.5, P11.2, P11.8 |
| [Note](#note) | `note.css` | P8.3, P11.8, P11.9, P13.14 |
| [Shortcuts and the shortcut overlay](#shortcuts-and-the-shortcut-overlay) | `keys.js`, `dialog.css` | P1.4, P6.1 |
| [Menu and Context menu](#menu-and-context-menu) | `menu.css`, `menu.js` | P5.6, P6.1, P6.4, P6.6 |
| [Toolbar](#toolbar) and [Tool rail](#tool-rail) | `toolbar.css`, `toolbar.js` | P5.7, P6.4, P6.9, P9.2 |
| [Dialog and Confirm dialog](#dialog-and-confirm-dialog) | `dialog.css`, `dialog.js` | P2.5, P2.6, P11.1, P11.4 |
| [Preview](#preview) | `preview.css`, `preview.js` | P4.10, P8.3, P11.4, P12.5 |
| [Command palette](#command-palette) | `palette.css`, `palette.js` | P6.5, P6.6, P6.7 |
| [Data table](#data-table) | `table.css`, `table.js` | P1.9, P6.4, P7.5, P7.10 |
| [Reorder](#reorder) | `reorder.css`, `reorder.js` | P1.4, P1.5, P4.10, P6.4 |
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
- `all.js` loads the twenty-two behaviour scripts. Each also loads by itself: `status.js`, `tooltip.js`, `forms.js`, `autosave.js`, `refresh.js`, `theme.js`, `inplace.js`, `complete.js`, `combobox.js`, `panes.js`, `keys.js`, `menu.js`, `toolbar.js`, `tabs.js`, `dialog.js`, `preview.js`, `frame.js`, `countdown.js`, `palette.js`, `table.js`, `reorder.js`, `panel.js`.
- They are plain modules with no outside dependencies. A few import each other: `status.js` for announcements, `keys.js` for shortcuts, `forms.js` for field errors. Each watches the document, so content swapped in later needs little or no set-up.
- Without JavaScript, every control still works and keeps its accessible name, and forms validate on the server. Tooltips, announcements, live validation, the combobox's type-ahead, pane resizing, shortcuts, the palette, arrow keys in menus and toolbars, and the table's selection count are missing.

## Conventions

- **Write plain HTML** (P12.8). The element or the ARIA role says what a thing is, and the system styles it: a `button` is a Button, a `dialog` a Dialog, `role="menu"` a Menu, a `div` whose `label` has `for` a Field. A page written as plain HTML, from a template, from Markdown or by an htmx fragment, looks right without a class. See the [plain HTML screen](../docs/examples/plain.html).
- **A class names only what HTML has no word for:** a variant (`primary`, `destructive`, `fit`), a layout container (`shell`, `panes`, `split`, `sheet`, `list`) or an icon (`icon`). The names are bare words, as Pico's are, and every one is reserved: [`dist/classes.json`](../dist/classes.json) lists them, written by the build. An app gives its own elements other names, and the audit reports an app rule that names a reserved one (H10), since the app's rule would win.
- **A button that is something else looks like it.** The Button look is for `button` without a role, `a class="button"` and the input buttons. A `button` with `role="menuitem"`, `"option"` or `"tab"` takes that role's look, and a link that goes somewhere stays a link.
- **Opting out.** `data-ds-off` on an element keeps it and everything inside it in the browser's own look: for a third-party widget, such as a date picker with styles of its own, or for a region not moved yet. The build adds the exclusion to every rule. The audit reports each opted-out region, so none is forgotten. It keeps the system's rules out, not what the page passes down: the region still inherits the body's font, size, line height, kerning, ligatures and word breaking. A region with a look of its own, such as a print view, sets these on its root. Found in Mapmaker, whose printed key ran a line further on each page.
- **Cascade layers.** All rules sit in `ds.base` or `ds.components`. An app's own unlayered CSS always wins, without `!important`.
- **State comes from native attributes,** never from state classes: `disabled`, `aria-disabled`, `aria-busy`, `aria-pressed`, `aria-current`, `aria-invalid`, `aria-selected`. The one exception is htmx's own `htmx-request` class.
- **Colours and sizes come from tokens.** No component holds a colour value, because only token pairs are contrast-checked (P8.1).
- **Containers own their spacing,** and properties are logical (P12.7). Components set no outer margins: the layout around them sets `gap`.
- The build enforces the last three, that every token a component uses exists, that a class is a plain word, and the opt-out.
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
- **No fingernails** (P13.13). Never draw an accent line on one edge of a rounded shape, by a one-sided border or an offset inset shadow. The same script checks for it.
- **What is selected, current or on** takes the selection's tint, which differs from every page grey in lightness, and a heavier name where it has one (P8.3, P13.13). That covers a tab, a navigation item, a row, a tool in use (whose label darkens but keeps its weight, so the rail keeps its width), a chosen picture and the option the arrow keys are on. **An edge all the way round goes only on what looks like a button before it is chosen:** a toggle button or a chip that is on (owner decision 2026-12-22). That one is held down: its sheen and the shadow under it give way to a small shadow inside it (`--ds-shadow-pressed`). In forced colours the user's own highlight colours mark all of them.

## Base stylesheet

<!-- example: base -->

`base.css` sets what every page shares, before any component:

- **Text:** the page font, size and line height, the three heading sizes, and kerning and ligatures always on (P13.6).
- **A word longer than its line,** such as a token, a file name or a web address, breaks where it would run out of its box, so the page never scrolls sideways (P1.6). Only such a word breaks: a table still sizes its columns by whole words, and its region scrolls. This is a safety net, and the audit still reports a word that breaks, since its box is too narrow for it. Preformatted text keeps its lines: a `pre` too wide for the page, such as a log or a token to copy, is a region of its own, with `role="region"`, a name and `tabindex="0"`.
- **A link's target on the page** lands 16 px under the window's top edge. To lead to a section, put the `id` on the `section`, not on its heading, so an action beside the heading is in view too.
- **Prose:** `class="prose"` sets running text at 16 px with a measure of at most 66 characters (P8.5, P8.6).
- **Links** in text are underlined, so they don't rest on colour (P8.3). The name of a row, in a list or in a table's row header, is a link by its place: it is in ink, and the underline comes under the pointer and with the focus.
- **Focus:** one ring for every focusable thing, the same in every component (P1.1).
- **Keys:** `<kbd>` shows a shortcut. `data-ds-keys="Mod+K"` writes it for the user's platform.
- **Reduced motion:** a safety net stops every animation and transition when the user asks for less motion (P1.7). It shortens them to 0.01 ms rather than removing them, so a script that waits for `transitionend` or `animationend` still gets it. The cost: every element then has a 0.01 ms transition of every property, so a script that sets a style and measures the element in the same task reads the old value. A script that measures sets `transition-property: none !important` on what it measures, or measures after the next frame.
- **Small print** is `small`: a hint, a caption, the second line of a row.
- `class="visually-hidden"` keeps text for screen readers and takes it off the screen.

## Icon

<!-- example: icon -->

```html
<svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#trash"/></svg>
```

- Which icon stands for which concept: [`icons/README.md`](../icons/README.md).
- `class="icon large"` is for an icon that stands alone (24 px).
- A filled variant marks a state: use the sprite id `<name>-filled`.
- `class="icon kind"` is for the icon that stands for a kind of record, beside the record's name: a song, a person, a place. It sits on a small tile in the complement's tint, which is painted round the icon and takes no room, so a row keeps its height. Every kind takes the app's one complement, and the shape tells the kinds apart (P13.5, P8.3). The complement says what a thing is, and the accent what can be done with it, so a kind icon is never taken for a control (P7.4). Icons in buttons, menus and navigation stay in the text colour and have no tile.
- `class="icon bullet"`, first in a list item, takes the place of its bullet, for one kind of item in a list of others, such as what the players notice first in a room. It hangs where the bullet would, so the text keeps the list's edge. Say what the icon means where the list is introduced: it is `aria-hidden`, so its meaning is not read out (P8.3).
- An icon next to its label is `aria-hidden`. An icon without a label is an Icon button.

## Button

<!-- example: button -->

```html
<button type="button">Upload</button>
<button type="submit" class="primary">Save song</button>
<button type="button" class="destructive">Delete account</button>
<a class="button" href="/songs/new">New song</a>
```

- **A `button` is a Button,** and so are `a class="button"` and the input buttons. A link that goes somewhere stays an `a`, never `role="button"`, so it is announced as a link.
- **Three variants** (owner decision):
  - Secondary is the default. It has a quiet edge (`--ds-color-border-button`): its label identifies it, so the edge needn't reach 3:1 (P8.1), and a toolbar of strong outlines competes with the content (P13.2). A text box keeps the strong outline, so the two don't look alike. Under `prefers-contrast: more` the button takes the strong outline too.
  - Every button with a surface is lifted a little: the lightest fill, a very gentle sheen lit from above and a small shadow say it can be pressed. The sheen and the shadow go when the button is pressed or unavailable. One that is on is held down: a small shadow inside it takes their place. An Icon button has no surface, so none of these.
  - Primary is the one main action of a form or view. Keep the hierarchy for ordinary tasks. Give both choices equal weight where one benefits the service at the user's possible expense (P3.4).
  - Destructive is only for serious actions that can't be undone (P2.10). A delete that can be undone uses the ordinary styles.
- **One size,** set by the app's density: 32 px comfortable, 24 px compact, 44 px under a coarse pointer (P5.1, P5.2). The label may wrap, and nothing has a fixed height (P1.6).
- **Label:** a verb that names the outcome, in sentence case: "Delete file", never "OK" or "Yes" (P9.8, P9.9).
- **Icon:** optional, before the label, `aria-hidden`.
- **A row of actions is a `div` that holds nothing but buttons,** wherever it sits: under a section's text, at the end of a form. A note about them in small print may go with them, such as "Unsaved changes". The buttons sit side by side, 8 px apart in both densities, and wrap when the row is full. Decided on 2026-12-15, from Partyboi's compos page and the light schedule app's own rows.
- **Always set `type`.** A `<button>` without one submits its form.

States:

| State | Markup | Notes |
|---|---|---|
| Unavailable | `disabled`, or `aria-disabled="true"` | Prefer leaving the button enabled and saying why the action can't run (P10.9). `aria-disabled` keeps the button focusable so the reason, linked with `aria-describedby`, can be read. Your code must then ignore the click. |
| In flight | `aria-busy="true"`, or htmx's `htmx-request` | A spinner takes the icon's place after 500 ms, so a fast request never flashes one (P4.3). Also disable the button for the length of the request (`hx-disabled-elt="this"` in htmx), and change the label if the wait is long: "Saving…". |
| Toggle | `aria-pressed="true"` or `"false"` | On is held down: a tint, an accent edge all the way round and a small shadow inside (P8.3, P13.13). An Icon button that is on has the tint alone. Your code flips the attribute. |

## Icon button

<!-- example: icon-button -->

```html
<button type="button" aria-label="Undo" data-ds-tooltip data-ds-shortcut="⌘Z">
  <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#arrow-back-up"/></svg>
</button>
```

- **Only for frequent, learned actions in dense desktop toolbars** (P6.9). Everywhere else, and always on touch layouts, use a Button with a label (P9.2).
- **A button named by `aria-label` is an Icon button:** its only content is its icon. `aria-label` is required (P1.2, P9.1), and `title` is never the label.
- **A button with words of its own takes no `aria-label`.** Where a screen reader needs more words, as in a row's Edit, they go in visually hidden text inside it: `<button>Edit<span class="visually-hidden"> notes</span></button>`. The audit reports a button with both (P12.8, WCAG 2.5.3).
- **Add `data-ds-tooltip`,** so sighted users can read the name too.
- The hit area is the whole control, 24 px or more, not the drawing (P5.3). Put `--ds-target-gap` between neighbours (P5.5).
- It takes the same states as Button, but it has no surface to hold down: one that is on (`aria-pressed="true"`) has the tint alone, with no edge or shadow (P13.13).

## Form and Field

<!-- example: field -->

```html
<form method="post" novalidate>
  <div>
    <label for="tempo">Tempo</label>
    <small id="tempo-hint">40 to 300 beats a minute</small>
    <input id="tempo" name="tempo" inputmode="numeric"
           aria-describedby="tempo-hint" autocomplete="off" size="4">
  </div>
  <div>
    <button type="submit" class="primary">Save song</button>
  </div>
</form>
```

- **A field is a `div` whose `label` names its control with `for`.** A form lays out the fields it holds, and its `div` of buttons is the actions row.
- **One column, label above the control** (P10.1). `class="inline"` on the field puts the label beside it, only for dense property panels (P10.8).
- **The order inside a field is label, hint, error, control.** The hint is a `small` and the error a `strong`, so the element tells them apart. Both are linked with `aria-describedby`, hint first.
- **A hint states the rule or the format** before the user needs it (P9.5). A placeholder is never the hint: it disappears on typing.
- **A text area that grows:** a `textarea` without `rows` is as tall as its text, so nothing scrolls inside it (P1.6). `rows="1"` is one line that wraps, for one value that may be long: Enter sends the form, as in a text box.
- **A button beside a control,** such as one that fills it: both go in a `div` inside the field.
- **Fields that answer one question together,** as the parts of a date do, sit side by side in a `fieldset class="row"` under its legend. Each control then has an `aria-label`. Everything else stays in one column (P10.1).
- **Whole fields under one legend,** each with its own label, go in a plain `fieldset`. They are as far apart as fields in a form, so a label is never as close to the box above it as to its own (P7.1).
- **Width is an instruction** (P10.4). A text box is 30 characters wide. HTML's own `size` gives a shorter one: `size="2"`, `"3"`, `"4"`, `"5"`, `"10"` and `"20"` are matched, value by value. `class="full"` fills the row. `class="fit"` makes a select as wide as its longest option, for a short choice in a row of controls.
- **Required or optional is said in words** (P10.5). Mark the smaller group: `<small>(optional)</small>` in the label when most fields are required.
- **Numbers** use `inputmode="numeric"` on a text box, not `type="number"`. In some browsers a number box changes its value when the user scrolls over it, and it reports nothing at all when the text isn't a number.
- **A colour** is the browser's own `input type="color"`: a swatch in a button's box, a control high and two wide, that opens the device's picker. The picker has the sliders, the eyedropper and a box for the code. The swatch has an edge of its own, so a colour as pale as the page still shows (P8.1).
- **Dates and times** use the browser's own boxes, `type="date"` and `type="time"`. A phone opens its own calendar or wheel, the parts are typed from the keyboard, and the format is the user's own: 14:30, or 2:30 PM. The box is as wide as its format. A date and a time that belong together, such as when an event starts, are one question: a `fieldset class="row"` with a legend, the day as a select when the choices are few, such as the days of a party, and the time beside it. In a table a time or a date is edited in place like text, and an empty one shows the browser's own mark, such as --:--.
- **Give `autocomplete`** its real value on personal data (P10, WCAG 1.3.5), and `off` elsewhere.
- **`novalidate` on the form.** The browser's own error bubbles disappear on their own and can't be styled or listed.
- **Submit stays enabled** (P10.9). `forms.js` marks the button busy for a native submit and ignores a second one. With htmx, add `hx-disabled-elt="find button[type=submit]"` and `hx-indicator` on the same button.

A file is the native control: `<input type="file" id="backup" name="file" accept=".json">`. Its own button looks like a secondary button, and the browser writes the chosen file's name beside it.

Controls are the elements themselves: `input`, `textarea`, and `select` for lists too long for a radio group and too short for a combobox. The select's arrow is drawn by the stylesheet, so a plain select needs nothing more:

```html
<select id="key" name="key">…</select>
```

## Autosave

<!-- example: autosave -->

```html
<form data-ds-autosave hx-post="/songs/3" hx-trigger="change" hx-swap="none">
  <h1><input name="title" aria-label="Song name" value="Night drive"></h1>
  <div>
    <label for="composer">Composer</label>
    <input id="composer" name="composer" value="M. Salo">
  </div>
  <button type="submit" data-ds-autosave-save>Save</button>
</form>
```

A form that saves by itself shows no Save button, so `autosave.js` shows how each save went (P2.9). The app sends the save.

- **With scripting off, nothing saves by itself,** so every autosave form holds a submit button marked `data-ds-autosave-save`. It shows only then, and the form posts as any form does (P12.5). The app answers that post with a page.
- **Saved:** the field that changed is marked for a second (P4.5), and the status region says "Changes saved." (P1.5). `data-ds-autosave-saved` on the form or a field gives other words.
- **Failed:** the field stays marked until a later save of it succeeds, and the status region says why, as an alert. The text stays in the field.
- **Slow:** after a second with no answer the status region says the save is on its way (P4.3).
- **With htmx** there is nothing more to write. Requests from inside `data-ds-autosave` are followed. A save the server refuses answers with an error status, such as 422, and a short reason as plain text.
- **Without htmx, `data-ds-autosave="send"`** has the script send the form when a field changes, as the browser would: its method, address and encoding, with the header `DS-Autosave: true`. One route then serves both ways of saving. It answers the script with 204, or with the redirect it gives the Save button's post, which is followed. A refusal is an error status and a short reason as plain text, as with htmx. Changes are sent one at a time, in order, and Enter in a text box doesn't leave the page.
- **An app that sends the save itself** dispatches `ds:saving`, `ds:saved` or `ds:save-failed` (with `detail.message`) on the field that changed.
- **A tick box or radio button** that saved marks its label: the chip, or the option's line.
- **A saved value becomes the field's default,** so a region that [refreshes](#refresh) keeps only what isn't saved yet.
- **Rows of a table that save one by one:** a form can't hold a table row, so each row's fields name their form with the `form` attribute, and the forms sit after the table. Each row then saves on its own. Its Save button for scripting off goes in the cell of its last field, beside it: a column of its own would stay empty while scripts run.
- **A long text edited in place** is covered under [Edit in place](#edit-in-place-and-completion).
- **A title edited in place** is a text box in the heading's type, inside the page's `h1`: `<h1><input aria-label="Song name" value="Night drive"></h1>`. It has no box, so it reads as the page's heading. A rule under it, with a control's contrast, says it can be edited (P8.1). The rule is as long as the title where the browser can size a field by its content, and the focus ring takes its place while the title is edited.
- **Not for a form with a Save button,** and not for an action that can't be undone.

<!-- example: autosave-send -->

```html
<form method="post" action="/votes/8" data-ds-autosave="send" data-ds-autosave-saved="Vote saved.">
  <fieldset class="row">
    <legend class="visually-hidden">Points for Harbour at night</legend>
    <label><input type="radio" name="points" value="1"><span>1</span></label>
    <label><input type="radio" name="points" value="2"><span>2</span></label>
    <label><input type="radio" name="points" value="3"><span>3</span></label>
  </fieldset>
  <button type="submit" data-ds-autosave-save>Save vote</button>
</form>
```

<!-- example: autosave-rows -->

```html
<table class="lead">
  <thead>
    <tr><th scope="col">Compo</th><th scope="col">Shown</th><th scope="col">Phase</th>
        <th scope="col"><span class="visually-hidden">Save</span></th></tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Pixel graphics</th>
      <td><label><input type="checkbox" name="shown" form="compo-3" checked>
        <span class="visually-hidden">Show Pixel graphics</span></label></td>
      <td><select name="phase" form="compo-3" aria-label="Phase of Pixel graphics">…</select></td>
      <td><button type="submit" form="compo-3" data-ds-autosave-save>Save</button></td>
    </tr>
  </tbody>
</table>
<form id="compo-3" method="post" action="/compos/3" data-ds-autosave="send" data-ds-autosave-saved="Pixel graphics saved."></form>
```

## Refresh

<!-- example: refresh -->

```html
<main id="main" data-ds-refresh="/signals/votes" data-ds-refresh-said="The entries to vote on changed.">
  …
</main>
```

For a part of a page that the server changes while it is open: entries opening for a vote, a queue, a schedule running late. `refresh.js` fetches the region again and swaps it in, and keeps the user's place.

- **The region is usually the page's `main`,** so its content keeps the page's layout. A smaller one is a `div class="page"`, which spaces its content as a page column does.
- **The region has an id.** It is fetched from the page's own address, or from `data-ds-refresh-from`, and found there by its id. The request carries the header `DS-Refresh: true`, for a server that wants to send less.
- **`data-ds-refresh` lists the addresses that say when to refresh,** by long polling: each is asked, and its answer refreshes the region. Then it is asked again, at most once a second. One that fails is asked again after a growing pause, up to half a minute.
- **With no addresses,** the region refreshes on a `ds:refresh` event, for an app that hears of changes its own way. On the document it refreshes every region.
- **The region is also fetched when the page comes back into view.** A phone stops a page that is in the background.
- **Nothing moves under the user's hands** (P6.4):
  - a region that is the same as before isn't touched
  - the control in focus, or else the first one in view, stays where it was on the screen
  - focus stays on the same control, found by its id, or by its name and value
  - the swap waits while a save in the region is on its way (`aria-busy="true"`), a dialog or a menu in it is open, or a pointer is pressed
- **What the user hasn't saved is kept** (P2.1). A field whose value isn't its default keeps the user's value. Autosave makes a saved value the default.
- **`data-ds-refresh-said`** is what the status line says when the region's text changed (P1.5). Without it the change is silent, which suits a region that only corrects itself.
- **The design system's components listen on the document,** so they work in the new content as in the old. An app's own script that sets things up once on load has to do so again after a swap.
- **Not for what the user is editing alone.** A form with a Save button isn't refreshed under the user.

## Theme switch

<!-- example: theme -->

```html
<form method="post" action="/theme" data-ds-theme>
  <fieldset class="row">
    <legend>Theme</legend>
    <label><input type="radio" name="theme" value="device" checked><span>Same as the device</span></label>
    <label><input type="radio" name="theme" value="light"><span>Light</span></label>
    <label><input type="radio" name="theme" value="dark"><span>Dark</span></label>
  </fieldset>
  <button type="submit" data-ds-theme-save>Save</button>
</form>
```

An app whose theme follows the device lets the user fix one in its settings, and remembers it (P8.4). `theme.js` applies a theme the moment it is picked.

- **The choice is kept on the device,** in a cookie named `ds-theme`, for a year. A phone in a dark hall and a laptop at a desk can differ. "Same as the device" removes the cookie.
- **A page rendered on the server reads the cookie** and writes `data-theme` into its `html` element, so the page never flashes the other theme. A value other than `light` or `dark` means the device's.
- **A page made in the browser reads it before anything is drawn,** in a script in its head: `{ const t = document.cookie.match(/(?:^|; )ds-theme=(light|dark)/); if (t) document.documentElement.dataset.theme = t[1]; }`. `savedTheme()` and `setTheme()` are exported for an app that builds its own control.
- **With scripting off the Save button shows,** and the form posts as any form does. The app sets the same cookie and answers with the page (P12.5).
- **Nothing is announced.** The page changing is the answer.

## Edit in place and Completion

<!-- example: inplace -->

```html
<div data-ds-inplace>
  <label for="notes">Notes</label>
  <div class="prose" data-ds-inplace-view>…the text, formatted…</div>
  <textarea id="notes" name="notes" hidden
            data-ds-complete="[[" data-ds-complete-source="/pages?q={q}" data-ds-complete-label="Pages">…</textarea>
  <div>
    <button type="button" data-ds-inplace-edit>Edit<span class="visually-hidden"> notes</span></button>
  </div>
</div>
```

**Edit in place** (`inplace.js`) is for long text that reads better formatted than as typed: notes with bold, lists and links.

- **The server renders one of two states.** With text, the view and the Edit button show and the text box is hidden. Without text, the text box shows and the other two are hidden.
- **To edit,** press Edit, or press the text itself. The button is the route for the keyboard and for a screen reader (P1.2). A link in the text stays a link.
- **To finish,** leave the box: the text box and its own buttons, so the focus may pass from one to the other on the way out. The view comes back when the app has put the newly formatted text in it, and at once if nothing changed. Text that could not be saved stays in its box (P2.9). An app that saves and formats as the text is typed has the view ready, so it comes back at once.
- **The app formats the text.** It replaces the view's content when its save answers. With htmx that is an out-of-band swap.
- **With scripting off** the text box shows instead of the view.
- **Other buttons that work on the text,** such as one that fills it, go in the `div` that holds Edit.

**Completion** (`complete.js`) offers things to write while typing: mentions, tags, links to other pages.

- **`data-ds-complete`** on a text box is the marker that starts it, such as `[[` or `@`. **`data-ds-complete-source`** is the address asked, with `{q}` for what was typed after the marker.
- **The server answers with a fragment.** Every element with `data-ds-insert` is one choice. Its content is what the list shows, and the attribute is the text written in place of the marker and what followed it: `<span data-ds-insert="[[Derelict]]">Derelict</span>`.
- **Keys are a combobox's:** Down and Up move, Enter or Tab chooses, Escape closes and leaves the text as typed. Focus stays in the text box.
- **`data-ds-complete-label`** names the list for a screen reader.
- **A list the page already holds,** such as the rooms of a map, is named with **`data-ds-complete-list`** instead of a source. It is a hidden element holding the same `data-ds-insert` elements a server would send. A choice matches when every word typed starts one of its words: "1" finds 1 and 10 to 19, and "monk" finds Tide-Monks. The list opens at once, since nothing is asked.

## Error message and Error summary

<!-- example: form -->

The server validates every submit and renders the errors. This is the whole flow, and it works without JavaScript (P10.2):

```html
<title>Error: New song</title>
…
<form method="post" novalidate>
  <div data-ds-error-summary tabindex="-1" aria-labelledby="errors-title">
    <h2 id="errors-title">
      <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#alert-circle"/></svg>
      The song wasn’t saved
    </h2>
    <ul>
      <li><a href="#tempo">Tempo must be between 40 and 300</a></li>
    </ul>
  </div>

  <div>
    <label for="tempo">Tempo</label>
    <small id="tempo-hint">40 to 300 beats a minute</small>
    <strong id="tempo-error">
      <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#alert-circle"/></svg>
      <span><span class="visually-hidden">Error: </span>Tempo must be between 40 and 300</span>
    </strong>
    <input id="tempo" name="tempo" inputmode="numeric" value="999"
           aria-describedby="tempo-hint tempo-error" aria-invalid="true" autocomplete="off" size="4">
  </div>
  …
</form>
```

- **Show every error at once,** in the summary and at its field, in the same words. Keep every answer (P10.1).
- **The summary is the first thing in the form.** `forms.js` moves focus to it when the page loads or a swap brings it in. Its links move focus to their fields. A link to a radio group points at the first option.
- **A sample of a summary,** as in a gallery of components, carries `inert`. It keeps its look and leaves the focus where it is.
- **An error that belongs to no one field** goes in the summary only, as a list item with no link: a wrong name or password, or too many tries. Name no field in it when naming one would tell an attacker which half was right.
- **Start the page title with "Error: "** so a screen-reader user hears it first.
- **Wording** (P9.7): say what to do, or what the rule is. "Enter a song name". "Tempo must be between 40 and 300". Never "invalid", "required field" or "please" [govuk-error-message-2026].
- **An error is an icon, a colour and words,** plus a thicker border on the control (P8.3).
- **A group's error** goes between the legend and the options, and the fieldset names it in `aria-describedby`.

**Live validation is opt-in** (P10.3). Add `data-ds-validate` to a control only when users can't guess its rule. `forms.js` then checks it against its own attributes when the user leaves it with a value in it. It never checks on focus, while typing, or when the field is empty. The error goes on the keystroke that fixes it, but keeps its room until the user leaves the field, so the box doesn't move while they type (P6.11).

```html
<strong id="tempo-error" hidden>
  <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#alert-circle"/></svg><span></span>
</strong>
<input id="tempo" name="tempo" inputmode="numeric" autocomplete="off"
       aria-describedby="tempo-hint tempo-error"
       required pattern="[0-9]+" min="40" max="300" data-ds-validate
       data-ds-error-range="Tempo must be between 40 and 300"
       data-ds-error="Enter the tempo as a number, like 120" size="4">
```

- The messages are yours, so the server and the page say the same words: `data-ds-error-required`, `-type`, `-pattern`, `-length`, `-range`, and `data-ds-error` for anything else.
- Render the empty, hidden error element, so the icon is there. Without it the script adds a plain one.
- The message is also sent to the status region, because focus has already left the field.
- An error the server rendered stays until the next submit: the server may know a rule the attributes don't.
- There are no success ticks (P10.3).

## Radio group and Checkbox

<!-- example: choice -->

```html
<fieldset>
  <legend>Export format</legend>
  <label><input type="radio" name="format" value="wav" checked><span>WAV</span></label>
  <label><input type="radio" name="format" value="mp3"><span>MP3</span></label>
</fieldset>

<label><input type="checkbox" name="loop"><span>Loop the song</span></label>
```

- **A short single-choice list is a radio group, never a select** (P10.6): options hidden in a select are chosen less often. Use the Combobox for long lists.
- **Every group is a fieldset with a legend.** The legend is the question.
- **Each option is a `label` holding its input,** straight inside the fieldset.
- **Options stack.** `class="row"` on the fieldset puts a few short ones on a line as chips: each option is a pill that holds its tick box or radio button. The box stays, so the state doesn't rest on a tint and it shows whether one or several can be chosen (P8.3). A chip that is on is held down, as a toggle button is: a tint, an edge in the accent all the way round and a small shadow inside.
- **Things known by sight are pictures:** `class="pictures"` on the fieldset lays the options out in a grid, each a `label` with its input, a picture (`img` or `svg`) and its name in a `span`, such as the symbols of a map or the waveforms of an instrument. As many share a row as fit. A picture never looked like a button, so the one chosen is marked as a tool in use is: the tint and a heavier name, with no edge (P8.3, P13.13). Its radio button is not drawn: beside a large picture it reads as a form's control on a palette of tools. It stays in the page, so the arrow keys, a screen reader and the form use it as always. Where several can be chosen, each picture keeps its tick box in the corner, the one thing that says so. The name says what the picture is, so the picture is decoration for a screen reader: `alt=""` or `aria-hidden="true"`. A colour in a picture is the picture's own.
- **A choice that needs a word more** says it in a `small` inside its words: `<span>General rules <small>Replaces the current rules</small></span>`. It takes a line of its own in the hint's colour, and the box stays level with the first line. Keep it to what the choice changes or why it can't be chosen. Not in a chip row.
- **The whole row is the hit area** (P5.3), at least as tall as a control.
- **Preselect an option only when it serves the user** (P3.5). Never preselect an opt-in.
- These are native inputs, so the arrow keys, Space and form submission work as they always do. A "partly on" checkbox is the native `indeterminate` property.

## Slider

<!-- example: range -->

```html
<div>
  <label for="level">Level</label>
  <div>
    <input type="range" id="level" name="level" min="0" max="100" value="80">
    <output for="level">80 %</output>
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
<div>
  <label for="country">Country</label>
  <select id="country" name="country" data-ds-combobox>
    <option value=""></option>
    <option value="FI">Finland</option>
    …
  </select>
</div>
```

The markup is a native select with `data-ds-combobox`. `combobox.js` adds a text box that filters the options. The select stays in the form and carries the value, so the server sees the same field with or without the script.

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
- **A select with `class="full"` fills its row, and so does the box,** for options longer than a text box, such as an event with its day and time (P10.4). Without it the box is as wide as a text box, and a longer option is cut off.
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
| Description | An element with `role="tooltip" popover="manual"` and an id, which the control names in `aria-describedby`. | Read as the control's description. |

```html
<button type="button" aria-label="Quantise" aria-describedby="tip-quantise">…</button>
<div id="tip-quantise" role="tooltip" popover="manual">Snaps the selected notes to the nearest step.</div>
```

- **Show the shortcut** wherever a command has one (P6.1).
- **Text only.** A tooltip holds no links or controls: they couldn't be reached.
- **Never essential.** Anything the user must read to finish the task goes on the page (P9.5). Don't explain a confusing design with a tooltip (P3.6).
- A description may be a sentence or two for an unfamiliar function in a complex tool [grossman-2010].
- The 500 ms wait before opening is a convention: no study in the research map sets it ([gap #23](../research/gaps.md#1-test-it-ourselves)).

## Status region

<!-- example: status -->

The page's one live region, and its status line. Put it in the base layout, present and empty from page load (P1.5). While it's empty it takes no room and draws nothing. A message, or a background job's progress, brings the line in with it:

```html
<div data-ds-status>
  <svg class="icon" data-tone="info" aria-hidden="true"><use href="/dist/icons.svg#info-circle"/></svg>
  <svg class="icon" data-tone="success" aria-hidden="true"><use href="/dist/icons.svg#circle-check"/></svg>
  <svg class="icon" data-tone="warning" aria-hidden="true"><use href="/dist/icons.svg#alert-triangle"/></svg>
  <svg class="icon" data-tone="danger" aria-hidden="true"><use href="/dist/icons.svg#alert-circle"/></svg>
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
- **One action, one message.** The line holds one message, so several results of one action are said together, their sentences one after another: "Your email has been verified. You have been granted rights to vote." If one is an error, the whole goes to the alert.
- **A message that arrives with a new page doesn't go here.** The result of an action that ends on another page, after a redirect, is a [note at the top of that page](#note): after a page change the eyes start at the top, and on a phone the line at the foot was missed. The line is for what happens on the page the user is on.
- **Focus never moves** (P1.5, P11.2).
- **Keep the two messages in this order,** status then alert. The line tells that it is empty by them.
- A page with no room for a status line adds `class="visually-hidden"` to the region: it then only speaks.
- Validation errors don't go here: they go next to the field and into the error summary (P10, the forms components).
- Whether htmx swaps are announced reliably this way on each screen reader is not tested yet ([gap #5](../research/gaps.md#1-test-it-ourselves)).

## Note

<!-- example: note -->

```html
<div data-tone="warning" role="note">
  <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#alert-triangle"/></svg>
  <div>
    <p>Nothing plays “Glass pad” yet, so editing it changes no song.</p>
    <p><a href="/songs">Add it to a song</a></p>
  </div>
</div>
```

Something the user should know while they are on this page, said in the page.

- **A note is a standing condition, not an event.** It is there when the page arrives and stays while it is true. What just happened goes to the [status region](#status-region) (P11.8), except the result of the action that brought the user to this page.
- **The result of the action that led to this page** is a note at the very top, before the page's heading, in the action's tone: `success` for a thing done. Several results are said together in one note, and an error leads the tone. The server writes it into the page, and it is gone on the next page. It isn't also put in the status line. This is where the web says the outcome of a form sent to the server, as GOV.UK's success banner does [govuk-notification-banner-2026] (P11.9). A field's error goes beside the field and into the error summary (P11.9).
- **It sits where it applies:** above the content of the page it is about, or inside the one section it is about.
- **In a section, a note stands apart from what follows it:** close to the section's heading, and a group gap from the content under it, so its way out doesn't read as part of that content (P7.1, P7.2).
- **One at the top of a page at most** (P11.9), besides the result of the action that led there. Several things of one kind are lines of a list in one note.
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
<body class="shell">
  <a href="#main">Skip to content</a>
  <header>
    <a href="/">
      <svg class="icon large" aria-hidden="true"><use href="/dist/icons.svg#waveform"/></svg>Tracker</a>
    <div>…</div>
  </header>
  <nav aria-label="Main">
    <ul>
      <li><a href="/songs" aria-current="page">
        <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#playlist"/></svg><span>Songs</span></a></li>
      …
    </ul>
  </nav>
  <main id="main" tabindex="-1">…</main>
  <div><div data-ds-status>…</div></div>
</body>
```

The app's icon before its name is optional. It takes the complement, the one mark of colour in the ink band (P12.2, P13.5). Use the app's own drawing, in the sprite or inline, at `class="icon large"`. An app whose mark is a picture file, such as a logo its users upload, uses `<img src="…" alt="" class="icon large">`: the same size, with the picture's own colours, and no text alternative, since the name follows it. A logo meant for a light page may need a version with contrast on the ink.

The shell's parts are its children, found by element: the skip link, the `header` (its first link is the app's name, its `div` holds the app's actions), the `nav`, the `main` and the `div` that holds the status region.

Two kinds:

| Class | For | Scrolling |
|---|---|---|
| `shell` | Pages: admin, public, settings | The document scrolls, so the browser puts the user back where they were on Back (P2.8). |
| `shell tool` | Tools: editors, trackers, maps | The shell fills the window. Each pane scrolls by itself. |

The shell lays the page out around its `main`. A `shell` without one is the app's chrome alone, as a preview of a theme or a palette shows it: its header keeps its look and nothing else is laid out.

Navigation follows the window's width class (P7.13). Its labels always show (P9.2, P7.7):

| Window | Page | Tool |
|---|---|---|
| Compact, under 600 px | A bar at the bottom | A rail at the side |
| Medium and expanded | A rail at the side, icon above label | The same |
| Large and up, from 1200 px | A list at the side, icon beside label | The same |

- **A page that is saved as a whole keeps its Save in view.** Its form's actions are `<div class="sticky">`, the last thing in the form. While the form is longer than the window the bar stays above the status line, with a rule over it, and it lets go where the form ends. A page that saves by itself needs no bar (P2.9).
- **The page's heading and its own actions** share the page's `header`: the heading, or the form that holds a title field, then a `div` of actions. On a narrow page the actions go under the heading.
- **A section of a page** is a `section` in the page: its heading, then its content, close together. Sections sit further apart than a heading sits from its content, so each heading reads with what it heads (P7.1, P7.2).
- **A section's own action,** such as Create, goes at the end of its heading's line: wrap the heading and the action in the section's `header` (P7.3). Every section then has the same two edges, and the page is one row shorter for each section.
- **A page of several sections sits on one grid** (P7.16). See it in the [page screen](../docs/examples/page.html).
  - `<div class="split">` holds the column of wide content such as tables, in a `div`, and `aside` elements, each a column of short lists or other secondary sections. An aside is a complementary landmark, so it is named by its heading with `aria-labelledby`.
  - Up to the extra-large width class the parts follow each other in the order of the markup. From 1600 px the asides make a side column at the fixed pane width, on the trailing side (P7.8, P7.15).
  - An aside before the main in the markup takes the top of the side column. An aside after it goes under that one. So what comes first in one column is also in the first window when the page is wide.
  - Each column is its own stack: a short section leaves no hole beside a long one, and a section stays in its column as its content grows (P6.4).
  - **Beside a sheet, the side column starts on the sheet's first line:** its first heading is level with the first row's name. The heading keeps its level: a part of the page is never dressed as the page's title (P1.9, P7.16). Where the sheet follows other content, its first rule runs on across the gap and over the side column. Decided on 2026-12-15, from Partyboi's info page, where the schedule's heading sat above the first item's.
  - **Columns side by side start level:** a heading with an action beside it sits lower in its header, centred on the action, so a column that opens with a bare heading gives it as much space above and below. Found in Partyboi's assets page, where the side column's heading sat 2 px above the first folder's.
  - `class="split even"` is for two parts of equal weight, such as two sections of text: side by side from 1600 px, one column below that.
  - `class="split form"` is for a page of forms, such as settings: the main column is as wide as a form, and the side column sits beside it instead of across the window (P7.1).
  - `class="split text"` is for a main column of running text, such as a news or information page. Text needs less room than tables, so it is side by side from 1200 px. Decided on 2026-12-22, for Partyboi's info page, where laptops got the one-column page.
  - `<aside class="brief">` before the main is a short version of what an aside after it holds whole, such as the next three events of a schedule, with links that lead to the whole one on the same page. It shows only while the split is one column, where the whole one is far down. Side by side the whole one is in view, and the brief is gone. Give the two different `id`s and headings.
  - Forms stay in one column (P10.1).
- **`small`** is secondary text in the caption size: a note under a table, the legal lines at the foot of a page.
- **A region for content wider than the page,** such as a map or a diagram, is a `div` with `role="region"`, a name and `tabindex="0"`, as a table’s region is, so the keyboard can scroll it (P1.4, P1.6). Draw the content at its own size, so its labels keep theirs (P8.5), and let the region scroll.
- **A page of one short task,** such as signing in, registering or setting a new password, is `<main class="task">`. Its column is as wide as a fixed pane and sits in the middle of the window, so a small form doesn't sit in the top corner of an empty window (P13.1). Balance and symmetry about the vertical axis raise how attractive and orderly a screen looks [seckler-2015] [altaboli-2011]. Its text boxes fill the column unless their `size` says otherwise. From the medium width class the column starts a fixed distance below the header. It is not centred down the window: the free space would put it on half pixels, and the form would move up while the user retries, when an error summary appears above it (P6.4). A page with more than one task, or with a table, uses the width instead (P7.16). A short page beside the navigation keeps to the start: the navigation holds that edge.
- **The navigation is optional.** A shell without it, such as a sign-in page, is the header, the content and the status line.
- **An error page** (not found, not allowed, a server error) is the shell with its navigation and `<main class="task">`: an `h1` that says what happened in plain words, a paragraph that says what to do, and a link onward, such as to the front page. The status code is the HTTP answer's, not the page's words. An id for the error log, where there is one, goes last as small print, `<p><small>`, for the person to quote (P9.7, P13.7).
- **The header is the app's mark:** a band of ink with the app's name in the heading face, in the light theme and the dark one (P12.2, P13.15). It takes the dark theme's tokens, so a button, a link or an icon button placed in it is the dark theme's own and keeps its contrast. It holds the app's name and the actions that belong to the whole app, and nothing of the page's.
- **An action in the header that leads to the page the user is on,** such as Register on the sign-up page, carries `aria-current="page"` and shows as a label: in the band's ink, heavier, with no pill, sheen, shadow or underline. It no longer looks like something to press, so the page's own button is the only one, and that button names its outcome, such as Create account (P9.8, P13.11). Found in Partyboi, where a tester wavered between the header's Register and the form's. Decided on 2026-12-16.
- **A page's content is the page shell's `main`:** one column, with the page heading and each block a group gap apart. Elsewhere, such as in a pane, `class="page"` on a block lays it out the same way. A page that is one form, such as a record saved as a whole, is `<form class="page">`: laid out as a page, not as a form. The base stylesheet gives headings and paragraphs no margins, so a container always sets the space between blocks (P7.1, P12.7).
- **A tool keeps its navigation at the side at every width.** Its parts collapse and stay in place (P7.13, P6.4).
- **Up to five destinations in the navigation's first list.** The bar has no room for more.
- **More than five go into groups:** each further `ul` after a heading that names it, such as Admin. The navigation is then a popover, `<nav id="nav" aria-label="Main" popover>`, and the header's first child is its menu button, `<button type="button" popovertarget="nav" aria-label="Menu">` with the `menu-2` icon. See it in the [layout screen with groups](../docs/examples/layout.html?nav=groups&section=samples). Decided on 2026-12-14.
  - From the expanded width class, 840 px, every group shows in a side list with the label beside the icon, and the menu button doesn't. Primary navigation stays in view on desktop (P7.7) [pernice-2016].
  - Below that, the bar or the rail holds the first list, and the menu button opens the whole navigation as a panel under the header, over the page. On a phone the top destinations stay in view and only the rest is hidden (P7.7).
  - The popover needs no script. Escape, a tap outside and the menu button close it, and a link opens its page. The menu button is tinted while the panel is open.
  - A group's heading is an `h2` with an `id`, and its list names itself with `aria-labelledby`, so a screen reader says the group's name with its links.
  - **An item in a group may say its state after its name,** in a `small` after the name's `span`, such as "Playing" on the one of several playlists a display shows, or "3 new" on a log. Only a state that changes or is out of the ordinary, never a normal one (P13.12), and in words, not a dot (P8.3). It sits at the item's end, smaller and quieter than the name, and a screen reader says it as part of the link. The bar and the rail have no room for it, so an item of the first list doesn't carry one.
```html
<header>
  <button type="button" popovertarget="nav" aria-label="Menu"><svg class="icon" aria-hidden="true"><use href="/icons.svg#menu-2"/></svg></button>
  <a href="/">Partyboi</a>
  <div>…</div>
</header>
<nav id="nav" aria-label="Main" popover>
  <ul>…the app's own destinations, up to five…</ul>
  <h2 id="nav-admin">Admin</h2>
  <ul aria-labelledby="nav-admin">
    …
    <li><a href="/errors"><svg class="icon" aria-hidden="true"><use href="/icons.svg#bug"/></svg><span>Error log</span> <small>3 new</small></a></li>
  </ul>
</nav>
```
- **`aria-current="page"`** marks where the user is, with a tint and a darker, heavier label (P8.3). The tint differs from the navigation's grey in lightness, so the mark doesn't rest on hue, and no line goes with it (P13.13). An item is a rounded shape set in from the navigation's edges: a pill in the side list, a rounded block in the rail and the bottom bar (P13.4).
- **The skip link is the first element in the body** (WCAG 2.4.1). It shows only when focused.
- **The status line stays in view** at the bottom of the window while it says something (P1.5, P11.8). Empty, it takes no room and draws no rule. On a compact page it sits above the navigation bar.
- **Safe areas:** with `viewport-fit=cover` the shell keeps clear of a notch and the home indicator.
- **One `h1` per page,** in the first pane.

## Breadcrumb

<!-- example: breadcrumb -->

```html
<nav aria-label="Breadcrumb">
  <ol>
    <li><a href="/c/7">Winter campaign</a></li>
    <li><a href="/c/7/tables">Tables</a></li>
    <li aria-current="page">Weather</li>
  </ol>
</nav>
```

Where the page sits, as links back up. It goes first in the page's content, above the heading.

- **A breadcrumb of one item** names a destination of the navigation. Where the navigation shows every destination it only repeats it, so it shows only below 840 px in a navigation of groups, whose later groups are then in the menu. A page whose way up isn't a destination of the navigation gives its breadcrumb two items or more.
- **A secondary aid.** The navigation and the page's own links are the main routes (P7.7). In the one recent test, 2 of 19 people used the breadcrumb [falcone-2024]. Never make it the only way up a level.
- **The last item is the page itself,** as text with `aria-current="page"`. Leave it out when the page heading right under it says the same words.
- **Leave out the app's own name.** The shell's title already leads home.
- **The separators are drawn,** so a screen reader hears a list of links.
- Each link is a full 24 px target (P5.1).

## Local navigation

<!-- example: localnav -->

```html
<nav aria-label="Pixel graphics">
  <ul>
    <li><a href="/compos/3" aria-current="page">Settings</a></li>
    <li><a href="/compos/3/entries">Entries</a></li>
  </ul>
</nav>
```

Links between the views of one thing, each at its own address, such as a compo's settings and its entries. It goes under the page's heading, before the view.

- **Links, not tabs.** Each view is a page of its own, so the links are a navigation and the current one carries `aria-current="page"` [wai-aria-12-2023]. ARIA tabs show panels within one page [apg-tabs-menu-2026], and they would promise keys these links don't have.
- **A navigation in the page's content whose list is unordered:** no class. The app's own navigation is the shell's, and a [breadcrumb](#breadcrumb)'s list is ordered.
- **Name it by the thing,** such as the compo's name, so a screen reader tells it apart from the app's navigation.
- **The current view is a tint and a heavier label,** as in the app's navigation, with no line under it (P8.3, P13.13).
- **Two to five views.** More is a page of its own with a list of links.
- **Each view keeps its own address,** so a link to it opens that view and the back button returns to the last one.

## Tabs

<!-- example: tabs -->

```html
<div>
  <div role="tablist" aria-label="Levels">
    <button type="button" role="tab" id="tab-ground" aria-selected="true" aria-controls="level">Ground floor <small>1–12</small></button>
    <button type="button" role="tab" id="tab-cellar" aria-selected="false" aria-controls="level" tabindex="-1">Cellar <small>13–20</small></button>
  </div>
  <button type="button"><svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#plus"/></svg> Add level</button>
</div>
<div role="tabpanel" id="level" aria-labelledby="tab-ground">…</div>
```

Panels within one page, one shown at a time, such as the levels of a map or the sections of an inspector. The ARIA Authoring Practices tabs [apg-tabs-menu-2026], with `tabs.js`:

| Input | What it does |
|---|---|
| Tab | Enters the list at the selected tab, and leaves it for the panel |
| Left, Right | The previous and next tab, selected at once. They wrap. |
| Home, End | The first and the last tab |

- **Tabs, or a local navigation?** Views at addresses of their own are a [local navigation](#local-navigation). Tabs show panels on one page, and their keys are the list's.
- **The selected tab is a tint and a heavier label,** as in the app's navigation, with no line under it (P8.3, P13.13).
- **What a tab holds after its name,** such as a range of numbers, is a `small`: quieter than the name.
- **Unselected tabs carry `tabindex="-1"`,** so the list is one Tab stop.
- **The panel shows at once, so a key selects as it moves.** Panels that load from the server put `data-ds-manual` on the list: the keys then only move, and Enter or Space selects [apg-tabs-menu-2026].
- **One panel for each tab, or one for all.** A press shows the tab's panel and hides the others' panels. Where all the tabs control one panel whose content the page changes, the panel is labelled by the selected tab.
- **A page that draws the tabs itself,** such as a React app, sets `aria-selected`, `tabindex` and the panel's label from its own state. `tabs.js` sets the same on a press, after the page's own handler. A handler that refuses the change calls `preventDefault`.
- **A button that acts on the tabs,** such as Add level, follows the list, and a `div` holds the two. The tabs scroll when there are too many for the row, and the button stays in view.
- **In a pane** the row goes between the header and the panel, which is the pane's body. In a tool it has a line under it, as the header has.
- Without JavaScript each tab is a button and does what the page's handler does.

## Sheet and Terms

<!-- example: sheet -->

```html
<div class="sheet">
  <section aria-labelledby="pad">
    <div><h3 id="pad">Glass pad</h3><small>8 voices</small></div>
    <div>
      <dl>
        <dt>Waveform</dt><dd>Sine and triangle</dd>
        <dt>Used in</dt><dd><ul><li><a href="/songs/1">Night drive</a></li></ul></dd>
      </dl>
    </div>
  </section>
</div>
```

For text to read and look things up in: a rule book's entries, a record's facts, settings with their explanations.

- **A sheet is rows under rules:** each row a `section`, its name first and its content in a `div` after it. Each row's name sits in a narrow column and its content beside it, so the names make one edge to scan down and every content starts at another (P7.2, P13.1). No row is a box (P13.14).
- **The name goes above its content** when the sheet is narrower than 600 px, wherever the sheet sits: a page, a pane or half a page.
- **`class="sheet stack"`** keeps the name above its content at every width. Use it for articles, whose names are headlines of any length, and the plain sheet for short names the reader scans. Found in Partyboi's info page, where "Welcome to Jumalauta Winterfärjan 2026!" broke over many short lines in the name column (owner decision, 2026-12-22).
- **A sheet that opens the page,** under its title and perhaps a note, has no rule over its first row. The title and the space under it already set the content apart, and a rule there is noise (owner decision, 2026-12-15). The same holds for a sheet at the top of a split's main column, when the split opens the page, and the side column beside it then has no rule either. A sheet under a section's own heading, or after other content, keeps its rule. An aside before the main column in the markup is such content where the split is one column, so there the sheet under it keeps its rule. Found where a short aside put first sat over a sheet of text, whose first row then read as the aside's next row.
- **The content keeps the measure** (P8.6).
- **Terms** are a `dl`, anywhere: each term beside what it describes. The term is muted, so the description leads. A list inside a description is plain lines.
- **Two sheets side by side** go in a `split even`.

The layout is a convention from reference books and settings pages. [hornof-2001] supports labelled groups, and no source in the research map tests this layout.

## Panes

See it running in the [layout screen](../docs/examples/layout.html): panes side by side.

All content is in a pane, and panes sit side by side (P7.14):

```html
<div class="panes">
  <section aria-labelledby="samples-title">
    <header>
      <h1 id="samples-title">Samples</h1>
      <button type="button">Upload</button>
    </header>
    <div>…</div>
  </section>
</div>
```

- **A pane is a child of `panes`:** a `section`, or an `aside` for a supporting pane, holding a `header` and a `div` for its body.
- **Every pane has a visible heading** (P7.2) and is named by it, so it is a landmark. The heading's level follows the page's outline. Its size is the same in every pane.
- **On a page, the page's own heading can head the main pane.** The header sits above the panes, and the main pane is named by it with `aria-labelledby`. The pane beside it still has its own heading.
- **A pane is not a card** (P13.14). It has no border, no corner radius and no background of its own. Space, a divider and its heading set it apart.
- **Panes are `--ds-layout-spacer` apart with a divider between them,** and `--ds-layout-margin` around them. `class="panes flush"` runs them edge to edge, for compact apps and tools.
- **`class="fixed"`** on a pane makes it `--ds-pane-width-fixed` wide, as an `aside` is. The pane beside it takes the rest.
- **A body that is one drawing,** such as a map that pans itself, is `<div class="flush">`: it runs to the pane's edges and doesn't scroll. Its parts sit side by side, such as a [tool rail](#tool-rail) and the drawing, which takes the rest. [Tabs](#tabs) above it go between the header and the body.
- **Two panes from the expanded width, three only from extra-large** (P7.13).
- A pane is a container: what's inside can lay itself out by the pane's width with a container query. Write those widths in `rem`. An `em` there follows the pane's text size, not the user's default.

## Splitter

See it running in the [layout screen](../docs/examples/layout.html): the splitter between the list and the detail.

```html
<section class="fixed" id="songs" data-ds-key="songs">…</section>
<div role="separator" tabindex="0" aria-orientation="vertical"
     aria-label="Resize the song list" aria-controls="songs" data-ds-splitter></div>
<section>…</section>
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
<button type="button" aria-expanded="true" aria-controls="properties" data-ds-pane-toggle>Properties</button>
```

## List-detail

See it running in the [layout screen](../docs/examples/layout.html): list-detail on the Songs screen.

```html
<div class="panes" data-ds-view="detail">
  <section id="songs" aria-labelledby="songs-title" data-ds-key="songs">
    <header><h1 id="songs-title">Songs</h1></header>
    <div>
      <ul class="list">
        <li><a href="/songs/3" aria-current="true">
          <span>Paper planes</span><small>164 BPM, 114 patterns</small></a></li>
        …
      </ul>
    </div>
  </section>
  <div role="separator" tabindex="0" aria-orientation="vertical"
       aria-label="Resize the song list" aria-controls="songs" data-ds-splitter></div>
  <section aria-labelledby="song-title">
    <header>
      <a class="button" href="/songs">
        <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#arrow-left"/></svg>Songs</a>
      <h2 id="song-title">Paper planes</h2>
    </header>
    <div>…</div>
  </section>
</div>
```

The first pane is the list and the second the detail, not counting the splitter. A supporting pane may follow them. The behaviour is the same in every app (P7.15), and it is all CSS:

| | Below expanded, under 840 px | Expanded and up |
|---|---|---|
| Panes | One. `data-ds-view` says which: `list` or `detail`. | Both, the list at the fixed pane width |
| Back button | Shows, in the detail | Hidden |
| Selected row | Not marked | Marked with a tint: `aria-current="true"` |
| Nothing selected | The list | The list, and an empty state in the detail |

- **The server sets `data-ds-view`** from the address: `detail` when an item is open, `list` otherwise. With several items selected, show the list.
- **A list is also for other rows of things,** outside list-detail:
  - A row is an `li` of `ul class="list"`. Its first child is the item: a link, a button, or a `span`. A `small` inside the item is its second line.
  - A row may hold one action of its own after the item, such as an icon button that removes it. Where the row is not the way to open the thing, the item is a `span` with an ordinary link inside, which looks like a link.
  - A row that does something instead of leading somewhere has a `button` as its item.
  - On a page, outside any pane, a list is at most as wide as a fixed pane, so a row's action stays near its name (P7.1). Use it for a few records with one action each, where a table's action column would not fit a phone.
  - A heading right before a list names that group of rows, at the level that fits the page. A section's own heading, its first child, stays a section heading when a list follows it.
- **The back button is a link to the list,** labelled with the list's name: `a class="button"`, first in the detail's header.
- **The empty state** is `<div class="empty"><p>No song selected</p></div>` in the detail pane's body. An icon for the kind of thing that would be there may go before the words, at `class="icon large"`: it takes the complement.
- **Changing the window's width loses nothing** (P2.8): the selection is in the markup. In a tool the hidden pane keeps its box, so its scroll position is still there.
- With htmx, a row can swap the detail pane instead of loading a page. Set `data-ds-view="detail"` on the swap, and move focus to the detail's heading.

## Supporting pane

See it running in the [layout screen](../docs/examples/layout.html): the supporting pane on the Samples screen.

```html
<div class="panes">
  <section aria-labelledby="samples-title">…</section>
  <div role="separator" tabindex="0" aria-orientation="vertical"
       aria-label="Resize properties" aria-controls="properties" data-ds-splitter></div>
  <aside id="properties" aria-labelledby="properties-title" data-ds-key="properties">…</aside>
</div>
```

An inspector, properties or comments, beside the content it belongs to and never over it (P7.14, P7.15).

- **With 840 px of room** it sits on the trailing side at the fixed pane width (P7.8). **With less,** it goes under the content and its splitter disappears. It keeps the fixed pane width there, so a row's action stays near its name (P7.1). Edge to edge (`panes flush`) it fills the width.
- **"Room" is the width of the page or pane the set sits in,** not of the window. Next to a rail, that is a window of about 912 px.
- **Dense fields fit here:** `class="inline"` on a field puts its label beside the control (P10.8).
- A bottom sheet for compact windows is not built yet.

## Shortcuts and the shortcut overlay

<!-- example: shortcuts -->

```html
<button type="button" aria-label="Save" data-ds-tooltip data-ds-shortcut="Mod+S">…</button>
<button type="button" role="menuitem" data-ds-shortcut="Mod+D">Duplicate <kbd>Ctrl+D</kbd></button>
<button type="button" aria-label="Keyboard shortcuts" data-ds-tooltip data-ds-shortcuts-open data-ds-shortcut="Mod+/">…</button>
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
<button type="button" aria-haspopup="menu" aria-controls="song-menu" popovertarget="song-menu">
  Song <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#chevron-down"/></svg>
</button>
<div id="song-menu" role="menu" aria-label="Song" popover="manual">
  <button type="button" role="menuitem" data-ds-shortcut="Mod+D">Duplicate <kbd>Ctrl+D</kbd></button>
  <a role="menuitem" href="/songs/3/export">Export as a file</a>
  <button type="button" role="menuitem" aria-disabled="true">Replace the file</button>
  <hr>
  <button type="button" role="menuitemcheckbox" aria-checked="true">
    <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#check"/></svg>Show sizes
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
| Escape, Tab, a press outside | Close the menu. Focus returns to the button. A press outside does nothing else, as with the platform's own menus: what is under the pointer is not pressed too. A press on another menu's button opens that menu. |
| Right-click or long press | Opens a context menu at the pointer |
| The platform's context menu key | Opens a context menu at the focused element. The key is Shift+F10 or the menu key on Windows and Linux, and Ctrl+Enter on macOS 15 and later. |
| Shift with a right-click | Leaves the browser's own menu |

- **The button works before the script loads.** `popovertarget` opens and closes the menu by itself. The script adds the keys and the focus handling.
- **An item that sends a form** is a submit button of a form that sits outside the menu: `<button type="submit" form="logout" role="menuitem">Log out</button>`, with `<form id="logout" method="post" action="/logout" hidden></form>` beside the menu. A form inside the menu would come between the menu and its items.
- **Items never reorder** by recency or frequency (P6.4). An item that can't be used now stays in its place with `aria-disabled="true"`: it can be focused, so its name can be read, and it does nothing.
- **Every item with a shortcut shows it** (P6.1), at the end of the row.
- **A context menu never holds the only route to a command** (P6.6). Give each row a visible button that opens the same menu.
- **The script adds no key of its own for the context menu.** It answers the browser's `contextmenu` event, so each platform keeps its own key. macOS 14 and older have none, and the row's button is the route there. Mozilla declined Shift+F10 on the Mac in favour of Apple's Ctrl+Enter ([bug 801812](https://bugzilla.mozilla.org/show_bug.cgi?id=801812), [bug 1936928](https://bugzilla.mozilla.org/show_bug.cgi?id=1936928)).
- **Checkable items:** a `menuitemcheckbox` flips and the menu stays open, so several can be flipped in one visit. A `menuitemradio` turns on, its siblings in the same `role="group"` turn off, and the menu closes. Both fire `ds:menu-check`.
- **One menu can serve every row.** In an item's click handler, `menuContext(item)` gives the element the menu was opened for. It is null when a shortcut or the palette ran the command, which then acts on the selection.
- **Icons only where they help find the command,** such as one the same command has in a toolbar (P9.4). Otherwise the label is enough.
- **Items are pills, set 4 px in from the menu's edge** (P13.4). The focused item has the focus ring, inside the pill, and the text keeps 6 px from the ring, so the pill's curve never comes near a letter. A menu opened by the pointer shows no ring until a key moves focus, as in the platform's own menus. Found in Mapmaker, where a right-click on the map lit the first item.
- **An app that opens a menu itself,** at a point or under an element, calls `openMenu(menu, { trigger, context, at })` from `menu.js`, and `closeMenu()` to close it. A menu opened at a point `{ x, y }` was opened by the pointer. Pass `pointer: true` for one placed under an element by a press.
- **No destructive colour in a menu.** A command that can't be undone opens a Confirm dialog, which carries the warning.
- The menu opens in the top layer and is placed by the script: under its button, or above where there is no room, always inside the window. It follows the button when the page scrolls.
- Without JavaScript the button still opens the menu, in the middle of the window, and its items still work.

Not built: submenus. P5.6 allows one level, opened by a press.

## Toolbar

<!-- example: toolbar -->

```html
<div role="toolbar" aria-label="Edit" aria-controls="pattern-editor">
  <button type="button" aria-label="Undo" data-ds-tooltip data-ds-shortcut="Mod+Z">…</button>
  <button type="button" aria-label="Redo" data-ds-tooltip data-ds-shortcut="Mod+Shift+Z">…</button>
  <span role="separator" aria-orientation="vertical"></span>
  <button type="button" aria-pressed="false">Snap to grid</button>
  <span class="spacer"></span>
  <button type="button" aria-haspopup="menu" aria-controls="view-menu">View</button>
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
- **A separator sets groups apart** (P7.1). `<span class="spacer"></span>` pushes what follows to the far end.
- **A toolbar too wide for its place scrolls sideways.** Its commands keep their order and size. Better: move the least used commands into a menu at its end.
- `aria-orientation="vertical"` stacks it. Up and Down then move.
- Inside a text field the arrow keys keep their own meaning.
- Without JavaScript every control is its own Tab stop.

### Tool rail

<!-- example: toolrail -->

```html
<div class="flush">
  <div role="toolbar" aria-label="Tools" aria-orientation="vertical">
    <button type="button" aria-pressed="true" data-ds-tooltip="Select" data-ds-shortcut="V">
      <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#pointer"/></svg>Select
    </button>
    <button type="button" aria-pressed="false" data-ds-tooltip="Rectangle room" data-ds-shortcut="R">
      <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#rectangle"/></svg>Rectangle
    </button>
  </div>
  <svg class="map" …>…</svg>
</div>
```

The tools of a drawing, in a vertical toolbar beside it: each a toggle with its icon above a one-word label.

- **Icon and label at every width** (P9.2). A rail of icons alone suits only a dense desktop tool, and never a touch screen (P6.9).
- **Quiet,** like an Icon button, so the drawing stays the strongest thing on the screen. The tool in use has the tint, and its label darkens from the others' muted grey. It has no edge, since a tool never looked like a button (P13.13), and its label keeps its weight, so the widest one can't widen the rail and move the drawing.
- **One tool is in use at a time.** Pressing one sets `aria-pressed="true"` on it and `false` on the others.
- **The tooltip gives the full name and the key,** with `data-ds-tooltip` and `data-ds-shortcut`. A key without a modifier works only while focus is inside the nearest `data-ds-shortcut-scope`, such as the drawing's pane (P1.4).
- **At the edge of a [drawing's body](#panes)** the rail has a line between it and the drawing, and scrolls if the window is too low for it.

## Dialog and Confirm dialog

<!-- example: dialog -->

```html
<a class="button destructive" href="/projects/7/delete" data-ds-dialog="delete-project">Delete project</a>

<dialog id="delete-project" aria-labelledby="delete-project-title">
  <h2 id="delete-project-title">Delete the project Harbour sessions?</h2>
  <p>Its 12 songs and 214 samples are deleted for good. This can't be undone.</p>
  <form method="post" action="/projects/7/delete">
    <div>
      <label for="confirm-name">Type the project's name to delete it</label>
      <input id="confirm-name" name="confirm" autocomplete="off"
             data-ds-confirm-match="Harbour sessions" data-ds-error="Type Harbour sessions to delete the project">
    </div>
    <div>
      <button type="submit" class="destructive">Delete project</button>
      <button type="button" data-ds-dialog-close autofocus>Keep project</button>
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
- `class="wide"` is for a list, such as the shortcut overlay.

## Preview

<!-- example: preview -->

```html
<a href="/media/harbour.jpg" data-ds-preview>
  <img src="/media/harbour-thumb.jpg" alt="Preview of Harbour at night">
</a>
<a href="/media/bells.mp3" data-ds-preview="audio" data-ds-cover="/media/bells.jpg">
  <img src="/media/bells-thumb.jpg" alt="Play Harbour bells">
  <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#player-play"/></svg>
</a>
```

In a list of results, one table for each competition:

```html
<table class="lead wrap">
  <thead>
    <tr><th scope="col" class="num">Place</th><th scope="col">Entry</th><th scope="col" class="num">Points</th>
        <th scope="col"><span class="visually-hidden">Preview</span></th><th scope="col">Download</th></tr>
  </thead>
  <tbody>
    <tr>
      <td class="num">1</td>
      <th scope="row">Harbour at night <small>Paula</small></th>
      <td class="num">74</td>
      <td><a href="/media/harbour.jpg" data-ds-preview><img src="/media/harbour-thumb.jpg" alt="Preview of Harbour at night"></a></td>
      <td><a href="/files/harbour.png" download>PNG, 18.7 kB</a></td>
    </tr>
  </tbody>
</table>
```

A small picture of a thing that opens it larger: a picture, a video or a sound. Found in Partyboi's results, where every entry has one.

- **A link to the file,** so without a script, or with a modifier key held, it opens the file as any link does (P12.5).
- **With `preview.js` it opens in a viewer** over the page, as large as the window allows. A video or a sound starts at once, since opening it was the request.
- **The viewer closes on Escape, its close button or a press beside the picture,** and gives the focus back to the link (P11.4). Unlike a decision it can be dismissed by a stray press: it asks nothing. Closing stops what plays.
- **`data-ds-preview`** is empty for a picture, `video` or `audio`. A sound plays over a picture: `data-ds-cover` names a larger one, and the thumbnail is used without it.
- **A video or a sound shows a play mark** on its thumbnail, so it doesn't look like a still picture (P8.3).
- **The picture's alt names what opens,** such as "Preview of Harbour at night" or "Play Harbour bells". It names the viewer too.
- **The thumbnail is 6rem wide at 16:9,** cropped to fill, with a box's corners and a hairline edge so a light picture keeps its shape on the page.
- **`class="large"`** is for the preview of the one thing a page is about: as wide as its column, up to a pane’s width.
- **In a table it has a column of its own,** as narrow as the picture, in a table of longer text (`class="wrap"`): every row then has the picture's height, and the text starts at the picture's top.
- **Put it after the columns that say the most,** such as the place, the name and the points. On a phone those are what fits, and the picture is a swipe away.
- From script, `openPreview(link)` opens a preview link's file.

## Scaled frame

<!-- example: frame -->

```html
<iframe src="/screen" width="1920" height="1080" title="The big screen" data-ds-scale></iframe>
```

A page made for one size, shown whole in the room there is. Found in Partyboi, whose admin pages show the big screen as the audience sees it.

- **`width` and `height` are the size the page is made for,** not the size it is shown at. The frame is laid out at that size and scaled to its container's width, so the page inside places its words as on the real screen, only smaller.
- **Never larger than that size:** past it the picture only blurs.
- **`title` names what the frame shows** (WCAG 4.1.2). A screen reader user who enters it reads the page inside.
- **Edged as a preview is,** with a box's corners and a hairline, on the sunken colour while it loads.
- **Its height is a whole number of pixels,** so what follows it stays on the pixel grid (P13.1). Its width may then be a pixel or so short of the column.
- **Without `frame.js`** the frame fills its container's width at 16:9, and the page inside lays itself out for that smaller size (P12.5).
- **Keep it outside a region that refreshes.** A refresh replaces the region, and the page in the frame would load again each time.

## Countdown

<!-- example: countdown -->

```html
<time class="large" datetime="PT12M"
      data-ds-countdown="2026-12-15T18:30:00Z" data-ds-now="2026-12-15T18:18:00Z">12:00</time>
```

The time left until a moment, ticking once a second. Found in Partyboi's timer, which counts down to a competition on the big screen.

- **`data-ds-countdown` is the moment it counts to,** and **`data-ds-now` the server's time when it wrote the page.** A device's clock can be minutes off, and the count follows the server's.
- **The server writes the time left as the text,** so the page says it without the script too (P12.5). `datetime` holds it as a duration.
- **Paused is the same element without `data-ds-countdown`:** it says the time left and stands still.
- **4:05 under an hour, 1:04:05 from an hour up,** in figures of one width, so the count doesn't shake as it changes.
- **It isn't read out as it ticks,** which would be an announcement a second (P1.5). A screen reader reads it when the user comes to it.
- **At zero it stops at 0:00,** says `data-ds-countdown-said` in the status line if it has one, and fires `ds-countdown-end`. What happens then is the server's to say, as a refresh of the page.
- **`class="large"`** is for the count a page is about: as large as the page's title, in the text's own face.

## Command palette

<!-- example: palette -->

```html
<button type="button" data-ds-palette-open data-ds-shortcut="Mod+K">
  <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#search"/></svg> Commands <kbd>Ctrl+K</kbd>
</button>

<button type="button" role="menuitem"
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
<div>
  <p>Showing 6 of 14 samples: type is Drum. <a href="/samples">Show all</a></p>
  <p data-ds-selection-summary="samples"
     data-ds-one="{n} sample selected" data-ds-many="{n} samples selected"></p>
</div>
<div role="region" aria-labelledby="samples-title" tabindex="0">
  <table data-ds-table data-ds-key="samples" data-ds-row-click="select">
    <thead>
      <tr>
        <th><label><input type="checkbox" aria-label="Select all samples" data-ds-select-all></label></th>
        <th scope="col" aria-sort="ascending" data-ds-col="name">
          <a href="?sort=-name">Name <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#arrow-up"/></svg></a></th>
        <th scope="col" class="num" data-ds-col="size"><a href="?sort=size">Size</a></th>
        <th scope="col"><span class="visually-hidden">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      <tr data-ds-context-menu="sample-menu">
        <td><label><input type="checkbox" name="sample" value="12" aria-label="Select Kick 808"></label></td>
        <th scope="row">Kick 808</th>
        <td class="num">48 kB</td>
        <td><button type="button" aria-label="Actions for Kick 808" aria-haspopup="menu" aria-controls="sample-menu">…</button></td>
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
- **Numbers end at the same edge, in tabular figures** (`class="num"` on the cell), so digits line up for comparing.
- **A table fills its pane.** In a tool's pane the name sits at the start, the numbers at the end, and the row rules tie them.
- **Tables one under another on a page share one grid** (`class="lead"`, P7.16):
  - Each table fills its column, so all of them start and end at the same two edges.
  - The row's name has the same width in every table. The other columns are as wide as their content, so the data stays close to the names (P7.1).
  - The name is usually the first column. A place may come before it, as in a list of results: give such a column a header as wide as its cells, such as "Place", so it has one width in every table and the names start at one edge.
  - Only the name wraps, in a table of longer text. The other columns keep one line.
  - The row rules run on to the table's edge.
  - In a split's `aside` the name takes the room and wraps when it has to. Beside the content, from 1600 px, that holds for a table of two columns as well, so a long second column never pushes the table past the window (P1.6). Under the content such a table keeps the shared name width.
- **A table of one column is a list** (`class="list"`): its section's heading names it, so the column's header is kept for screen readers and hidden from view (P9.14).
- **`class="fit"`** makes a single table of a few short columns as wide as they need. Use it for a table that stands alone in running text. Tables that follow each other take `lead`: tables of different widths give a page a ragged edge.
- **A row is one line.** A table too wide for its pane scrolls sideways, and rows keep their height and place (P6.4), except a `stack` table on a phone (below). `class="wrap"` is for tables of longer text: the row's name wraps, the other cells keep one line, and the cells align to the top. In it a `small` in a cell is a line of its own, such as an author under a title. A table of many columns that stands alone takes `wrap` without `lead`: its name takes what the other columns leave, down to 12rem, so the table fits its pane before it scrolls, and a column at the end, such as the row's actions, stays in view. **A row's actions go in its last cell, as icon buttons or one menu** (a button with `aria-haspopup="menu"`, for more than two actions or any with words): when the table scrolls sideways, as on a phone, that cell and its header stay at the region's edge and the other columns pass under them, so no action waits out of sight (P1.6). While more of the table lies past the edge, what passes under fades out over 2rem in the row's own background, so a word cut there reads as going on: `table.js` marks the region `data-ds-more`, so an app with such a table loads it. A cell with a text button stays in its place, as it would cover too much. The audit reports a row's button past the edge, and a region the script doesn't mark. A name in the last cell of a `lead` table takes the name's width too. `class="flush"` drops the outer padding of the first and last cells, so a table in running text starts at the same edge as the paragraphs around it.
- **A table read on a phone stacks** (`class="stack"`), such as a visitor's own list or a page of results. On a pane narrower than 30rem a column scrolled out of sight is a column lost: no one swipes a page's table sideways to look for more (P1.6). There each row keeps on its first line what it is read by: the cells before its name (a selection box, a place), its name, its numbers and its actions. Every other cell goes under the name, a line each, after its column's header ("Uploaded: Friday 14:02"), and an empty one takes no line.
  - The rows share one grid, so the first line's columns stay aligned, and the header row keeps their headers. The other headers stay for screen readers, out of view.
  - `table.js` copies each column's header into its cells as `data-ds-label`, and gives the table's parts their table roles, which a browser may drop when the table is laid out as a grid. A header whose only text is visually hidden, such as "Preview" over pictures, labels nothing: the cell speaks for itself.
  - Wider, it is a table as any other, so columns keep their places where they are compared (P6.4). A tool's table, compared across rows, scrolls instead.
  - It takes up to two cells before the name and two numbers after it. A cell spanning columns isn't supported.
- **Selection** (`table.js`):
  - A checkbox in each row selects it. Shift and a press selects a range. The header's checkbox selects every row, and shows a dash when only some are.
  - With `data-ds-row-click="select"` a press anywhere on a row, away from its controls, selects that row alone. Mod adds or removes a row and Shift selects a range, as in a file manager.
  - The count stays visible and is announced (P7.5). Controls with `data-ds-needs-selection` are unavailable while nothing is selected.
  - A selected row has a tint over its whole width and no bar (P7.4, P13.13). The tint differs from the page in lightness, and a row with a tick box shows its tick as well (P8.3). A row with `aria-current` looks the same: the one row the page is about, such as the current session (`true`), or the step a process is at (`step`), such as the slide on a screen.
- **Columns** keep their order (P6.4). A `menuitemcheckbox` with `data-ds-col-toggle="samples:size"` shows and hides one, and the choice is remembered (P2.8). Rows that arrive later are covered too.
- **A setting for each row,** such as a list of things to turn on and off, is a tick box with its label in the row's first cell: `<th scope="row"><label>…</label></th>`. The row keeps its height.
- **A row that matters less now,** such as an archived record, is `tr class="muted"`. Say why in a cell or in the name too (P8.3).
- **A value filled in for one that wasn't given,** such as a skipped vote counted at the middle of the range, is `td class="assumed"`. It is shaded: a neutral layer over the cell, darker in the light theme and lighter in the dark one, so it differs from the row in lightness and a selected row keeps its tint under it (P8.3). The shade is not the only cue: say in words next to the table what it means, and give the cell visually hidden text, such as "3, not given", for screen readers.

<!-- example: table-assumed -->

```html
<p>A shaded 3 is an entry the voter skipped: it counts as 3 points.</p>
<div role="region" aria-label="Votes" tabindex="0">
  <table class="wrap">
    <thead>
      <tr><th scope="col">Voter</th><th scope="col" class="num">1 Harbour at night <small>12 points</small></th>…</tr>
    </thead>
    <tbody>
      <tr><th scope="row">1</th><td class="num">5</td><td class="num assumed">3<span class="visually-hidden">, not given</span></td></tr>
    </tbody>
  </table>
</div>
```

- **A row that belongs to the row above it** is `tr class="child"`: its first cell starts one step in.
- **Editing in place:** put an `input` with its own `aria-label` in the cell. A name that is edited stays the row's name: its input goes in the row's header cell, which takes the width a name has. A value that may be long, such as a name, is a `textarea rows="1"`: one line that wraps, so the whole value shows, and Enter sends it as in a text box. Its row grows with it, so put it in a table of longer text (`class="wrap"`). Its column takes the width the other columns leave, so short values beside it, such as a number, stay as narrow as they are. It fills the cell's width and covers no other row (P7.10). Its box shows under the pointer and with the focus, and always on a touch screen, which has no hover (P9.2). A cell that may be empty takes `placeholder="–"`: it shows a dash, as a table shows a missing value. Saving is the app's.
- **A control in a cell keeps the cell's padding** above and below it, so its edge never meets the rules between rows. A table with a control in any row has every row that tall, so its rows stay one height. A tick box or radio button adds none: only its small box shows, and it is clear of the rules by itself. In a table that wraps, whose cells align to the top, each row's text comes down to the controls' middle.
- **A column of tick boxes,** each alone in its cell and named by `aria-label` or by hidden text, is as narrow as its header. The boxes and the header are centred in it, so a small box reads as under its header. Nothing else goes in such a cell: a Save button for when scripts are off goes with the row's other actions.
- **A table is rows and rules, never a box:** no outer border, no radius, no zebra stripes (P13.14).

Row-click selection and one line per row are conventions from desktop tools. No source in the research map tests them. Stacking on a phone comes from interaction research: testers on a phone read a column cut at the pane's edge as the table's end, and didn't look past it.

<!-- example: table-stack -->

```html
<div role="region" aria-label="Results of Pixel graphics" tabindex="0">
  <table class="lead wrap stack">
    <thead>
      <tr><th scope="col" class="num">Place</th><th scope="col">Entry</th><th scope="col" class="num">Points</th>
          <th scope="col"><span class="visually-hidden">Preview</span></th><th scope="col">Download</th></tr>
    </thead>
    <tbody>
      <tr><td class="num">1</td><th scope="row">Harbour at night <small>Paula</small></th><td class="num">74</td>
          <td><a href="/media/harbour.jpg" data-ds-preview><img src="/media/harbour-thumb.jpg" alt="Preview of Harbour at night"></a></td>
          <td><a href="/files/harbour.jpg" download>JPG, 31 kB</a></td></tr>
    </tbody>
  </table>
</div>
```

Not built: reordering columns (P7.10), resizing them, and moving between cells with the arrow keys.

## Reorder

<!-- example: reorder -->

```html
<form id="run-order" method="post" action="/compos/3/run-order" hidden></form>
<table class="lead">
  <thead>
    <tr><th scope="col"><span class="visually-hidden">Order</span></th><th scope="col" class="num">Place</th>
        <th scope="col">Entry</th></tr>
  </thead>
  <tbody data-ds-reorder="run-order">
    <tr>
      <td>
        <input type="hidden" name="order" value="17" form="run-order">
        <button type="button" id="handle-17" aria-label="Move Harbour at night" aria-haspopup="menu" aria-controls="move-17" popovertarget="move-17" data-ds-reorder-handle>
          <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#grip-vertical"/></svg>
        </button>
        <div id="move-17" role="menu" aria-label="Move Harbour at night" popover="manual">
          <button type="submit" form="run-order" role="menuitem" name="up" value="17" aria-disabled="true">Move up</button>
          <button type="submit" form="run-order" role="menuitem" name="down" value="17">Move down</button>
          <button type="submit" form="run-order" role="menuitem" name="first" value="17" aria-disabled="true">Move to the top</button>
          <button type="submit" form="run-order" role="menuitem" name="last" value="17">Move to the bottom</button>
        </div>
      </td>
      <td class="num" data-ds-place>1</td>
      <th scope="row">Harbour at night</th>
    </tr>
  </tbody>
</table>
```

A list or a table's rows that the user puts in order, such as a compo's running order or a playlist.

- **Three routes, each enough on its own** (P1.4). Dragging needs a way by a single press that doesn't drag, and the keys are required as well, as a separate thing [wcag22-understanding-dragging-2026]:

| Input | What it does |
|---|---|
| A press on the handle | Opens a menu: Move up, Move down, Move to the top, Move to the bottom |
| Alt with Up or Down on the handle | Moves the item one place. Focus stays on it [apg-listbox-rearrangeable-2026]. |
| Alt with Home or End on the handle | Moves it to the top or the bottom |
| Dragging the handle | Moves the item where the pointer takes it: a third of the next item's height moves it one place, up or down alike. The window scrolls near its edge. |
| Escape while dragging | Puts the item back where it was |

- **Each move is said** in the status region with the item's new place, such as "Moved to place 3 of 8." (P1.5). The handle's name says which item it moves.
- **The others make room with a short slide,** the token's move duration, and none where the user asks for less motion (P4.10). The item being dragged is tinted over its whole width, with no line on one edge (P13.13).
- **The form holds the order.** Each item's hidden input belongs to it by the `form` attribute, in the items' order. After a move `reorder.js` sends the form as the browser would, with the header `DS-Reorder: true`, and expects a 2xx answer. A refusal puts the items back as the server last had them and says why, as an alert. Moves made while a save is on its way are sent together after it.
- **Without scripts** the menu still opens, and each move is a submit button of the form: it posts the order with the move, such as `up=17`, and the app answers with the page.
- **The server writes the places and the unavailable moves:** `data-ds-place` on a cell numbers it, counting only the items that have one, and the first item's Move up and Move to the top, and the last item's Move down and Move to the bottom, are `aria-disabled="true"`. The script keeps both right after each move, so a region that [refreshes](#refresh) arrives right too.
- **A finger drags the handle and scrolls the rest of the row.** Under touch the handle is a 44 px target (P5.1).
- **Give each handle an id,** such as `handle-17`, so a region that [refreshes](#refresh) after a move keeps focus on it.
- **Only where order is the user's to set.** A table sorted by a column is the server's order, and its rows never move by hand (P6.4). While a filter hides some items, leave the handles out: a move among the shown items would land somewhere unseen.

## Panel

<!-- example: panel -->

```html
<section aria-labelledby="p-file">
  <h3 id="p-file">File</h3>
  <div>…</div>
</section>

<details open data-ds-key="envelope">
  <summary>
    <svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#chevron-right"/></svg>
    <h3>Envelope</h3>
  </summary>
  <div>…</div>
</details>
```

A named group of controls inside a pane, such as one part of a property inspector. A pane is a column of the layout. A panel is a part of a pane.

- **Every panel has a visible heading** (P7.2), at the level that fits the page's outline (P1.9).
- **A panel is not a card** (P13.14). It has no border, radius or background. A rule separates it from the panel above.
- **What it holds keeps its own width,** except a list and a form, which fill the panel. A control in its form that fills its row (`class="full"`) reaches the panel's edge.
- **One that folds is a native `details` element,** which works without JavaScript. The whole heading row is the target (P5.3). The arrow follows the heading, so every panel's heading starts at the same edge. It points down when the panel is closed and up when it is open.
- **Its state is remembered** (P2.8) when it has `data-ds-key`. The `open` attribute in the markup is the default.
- **Panels keep their order and place** (P6.4).

## Progress bar

<!-- example: progress -->

```html
<div>
  <label for="upload">Uploading night-drive.wav</label>
  <progress id="upload" value="42" max="96" aria-describedby="upload-value"></progress>
  <p id="upload-value">42 of 96 MB</p>
</div>
```

A native `progress` element, for an operation over about 10 seconds or of a length that varies (P4.3). Shorter waits use the Button's own spinner.

- **The label names the operation,** and the text gives the amount in the user's units.
- **It never runs backwards, and doesn't stall near the end** (P4.3). That is the app's to keep.
- **Without a `value` the length is unknown:** a block travels along the bar. Only this state animates (P13.12). Under reduced motion it is a still pattern.
- **The end is announced in the status region,** and focus never moves (P11.2).
- **In the App shell's status line** the label, the bar and the amount stand on one line. That is its place for a background job, where a background job shows without moving anything else (P6.4).
- The bar has an edge all the way round. The edge has the contrast that the empty part alone would lack (P8.2).

## What has been checked

Automated, in Chrome on macOS. `node scripts/test-components.mjs` runs every self-test below in headless Chrome, in real time: 89 runs, 3,304 checks.

- **The build** (`node scripts/build-components.mjs --check`): every token exists, there are no colour values, properties are logical, classes are plain words, element rules carry no weight outside `:where()`, every rule lets a `data-ds-off` region keep the browser's look, and all rules are layered. Ten planted faults were all reported.
- **Contrast:** every colour pair the components use is in [`tokens/contrast.json`](../tokens/contrast.json), and passes in both themes with every accent.
- **Behaviour** ([`docs/index.html?test=1`](../docs/index.html), 176 checks, in both themes and densities):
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
- **Layout** ([`docs/examples/layout.html?test=1`](../docs/examples/layout.html), 23 to 41 checks a run, in 30 runs: windows 500, 700, 900, 1300 and 1700 px wide, as a page and as a tool, on three screens):
  - shell: landmarks, the skip link, one `h1`, where the navigation is and how its items are laid out, the status line, no sideways overflow, a tool not scrolling the window
  - list-detail: one pane or two, the back button, the selected row, the empty state, pane widths and spacing, a hidden pane keeping its scroll position
  - splitter: its role and values, the arrow keys, Shift, Home, End, Enter, dragging, double click, the remembered size
  - supporting pane: beside or under by the room it has, its splitter on the trailing side, the toggle and its memory
- **Tools** ([`docs/examples/tools.html?test=1`](../docs/examples/tools.html), 158 checks a run, in 7 runs: windows from 500 to 1700 px wide and 460 to 900 px high, in both themes and densities):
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
