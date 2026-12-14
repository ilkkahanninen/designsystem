# Semantic HTML: what to take from Pico

The owner asked on 2026-12-14 to make the system work with semantic HTML as far as it makes sense, with Pico CSS [pico-2026] as the reference. This note says what Pico does, what a system that styles plain HTML runs into, how every component maps, and what is still open.

**Decided before this note (2026-12-14):**
- **Scope:** element styles apply everywhere on a page that loads the system. A region opts out with one attribute.
- **Old classes:** retired now. Both integrated apps move to plain markup in the same work, and the `ds-` component classes go.
- **Variants:** bare names, as in Pico: `<button class="primary">`.

**How much weight it carries:** level **D** in our [rubric](README.md#evidence-rubric). Pico cites no research. What each hook means rests on the standards: HTML and its accessibility mappings [whatwg-html-input-2026] [html-aam-2026], and WAI-ARIA [wai-aria12-2023]. The case for keying the look to what assistive technology reads is a practitioner's argument [myers-2022].

**See it:** [`docs/examples/plain.html`](../docs/examples/plain.html), a page with no class of the system's own on any component, in the system's look. Its self-test checks that, and the audit runs on it at three widths, in dark and as a touch screen.

## In short

**Take:**
1. **The element is the component.** A `<button>` is a button, a `<table>` a table, a `<dialog>` a dialog, a `<progress>` a progress bar, with no class.
2. **A role is the component where HTML has no element:** `role="menu"`, `role="note"`, `role="toolbar"`, `role="tooltip"`, a focusable `role="separator"` for the splitter.
3. **A state is its attribute,** as it already was: `aria-pressed`, `aria-busy`, `aria-invalid`, `aria-current`, `:disabled`, `:checked`.
4. **HTML's own attributes for sizes:** a text box's width in characters is `size="4"` [whatwg-html-input-2026].
5. **A class only where HTML has no word:** a variant (`primary`, `fit`), the shell, the icon, a passage of prose, visually hidden text.

**Leave:**
1. **`role="button"` on a link or a div.** Pico styles it as a button. A link that goes somewhere stays a link, so it is announced as one and opens where links open. A link that looks like a button is `<a class="button">`.
2. **Hooks keyed to words.** Pico's breadcrumb is `nav[aria-label=breadcrumb]`, which fails in any other language.
3. **The class-less containers keyed to the body.** Our shell has more parts than a header, a main and a footer, and a Svelte app mounts it inside its own element. The shell stays one class on its container.
4. **Pico's variants** (`secondary`, `contrast`, `outline`). Our hierarchy is primary, the plain button and destructive (P3.4, P2.10).

## Why it helps

- **The look follows the meaning.** A menu looks like a menu only when it is announced as one, and a selection shows only when it is exposed [myers-2022]. A missing attribute shows up as a missing style, where a class would have hidden it.
- **Plain HTML is right by default.** That covers server-side DSLs, Markdown, htmx fragments and markup an agent writes. A class of faults goes away: both of Tablekeeper's templates shipped a select with no arrow, because the arrow was an element inside a wrapper that the template had to remember. Now the stylesheet draws it.
- **The next app is built on Pico.** Partyboi's forms are `label > span + input`, `small` hints and `article > footer`. A system that styles the same elements makes its move much smaller.

## What a system that styles plain HTML runs into

### A button that is not a button

When every `<button>` looks like a button, the buttons a component draws its own way need to be left out:
- **One with a role** looks like its role: a menu item, an option, a tab.
- **A list's row** that does something instead of leading somewhere.
- **A column header's sort control.**

The button look applies to `button` except these, written once in `button.css` inside `:where()`, so the exclusions weigh nothing. Pico has no exclusions and resets inside each component instead. That leaves hover, pressed and busy states to undo one by one.

### Widgets the system must not touch

A date picker from a library, or a part of an app that hasn't moved yet, keeps the browser's look inside `data-ds-off`. The build adds `:where(:not([data-ds-off], [data-ds-off] *))` to the subject of every rule, so the opt-out adds no weight either. Two rules stay on inside it: `[hidden]` hides, and the reduced-motion rule holds.

CSS `@scope` would do this more neatly, but it has been in every browser only since 9 December 2025, when Firefox 146 shipped it. An older phone at a party would get no styles at all. The browser floor stays where `:has()` put it.

The audit reports an opted-out region once, so an app can see what is not on the system yet.

### Global names

An app's own stylesheet sits outside the cascade layers, so it always wins. An app class named `row` would restyle our `fieldset.row`. So:
- **Every variant is written with its element** in our CSS (`fieldset.row`, `table.fit`, `tr.muted`), so a bare name on any other element means nothing to the system.
- **The names are reserved.** The build will write the list, and the apps' styles tests and the audit report an app rule on a reserved name.

### Hooks keyed to words

Pico's breadcrumb hook is an English `aria-label`. Ours must not depend on the page's language. See the open question on the breadcrumb below.

### Weight

The plan said element rules go in `:where()` and in a new layer between the base and the components. The prototype shows neither is needed, and that both would cost:
- **Each hook keeps the weight its class had:** one element and one class or attribute. So `button.primary`, `button[aria-pressed="true"]` and `button:disabled` win over the plain button by their order in the file, as `.ds-button--primary` did over `.ds-button`.
- **The exclusions and the page's container hooks are in `:where()`,** so they add nothing.
- **An app still overrides everything,** being outside the layers.

### A rule the browser drops without a word

A `:has()` inside another `:has()` is invalid, and the browser drops the whole rule. The first version of the form's layout did that: `form:has(> div:has(> label[for]))`. The build now fails on it.

### Landmarks

Using elements as hooks means using what they announce [html-aam-2026]:
- **The shell's `header`, `nav` and `main`** are the banner, navigation and main landmarks, as they should be.
- **A `header` inside a section or a dialog** is no landmark, so it can hold a section's title row and its action.
- **An `aside` in a page's main is a complementary landmark.** That fits a tool's supporting pane, which is named. A page's side column of short lists is the page's own content, so it may be better as a plain `div`: see the open questions.

### Forms the script guards

`forms.js` marks a form's submit button busy and ignores a second submit until the page changes (P10.9). It used to do that only for forms with the `ds-form` class. Now it does it for every form outside `data-ds-off`, except one that opens elsewhere (`target`). A form whose answer is a download leaves the page where it is, so its button would stay busy. Neither moved app has one: Tablekeeper's campaign export is a link in a menu, not a form. See the open questions.

## The mapping

Every component in [`components/README.md`](../components/README.md). **Class left** is what remains when the element or role says the rest. **Script hooks** are the attributes the behaviour finds.

| Component | Markup | Class left | Script hooks |
|---|---|---|---|
| Base stylesheet | elements: headings, `p`, `a`, `small`, `kbd`, `code`, `hr`. Small print is `small`, which replaces `ds-caption`. Figures in `table`, `output`, `data` and `time` are tabular, which replaces `ds-numeric` | `prose`, `visually-hidden` | |
| Icon | `<svg class="icon">` | `icon`, with `large`, `kind`, `filled` | |
| Button | `button`, `a.button`, `input[type=submit\|button\|reset]` | `button` on a link; `primary`, `destructive` | `aria-pressed`, `aria-busy`, `:disabled` |
| Icon button | a button named by `aria-label`, holding only its icon | | `data-ds-tooltip`, `data-ds-shortcut` |
| Form and Field | `form` holding fields. A field is a `div` whose `label` has `for`. Hint `small`, error `strong`, both after the label. Actions: the form's `div` of buttons. `fieldset` and `legend`. Width: `size="N"`. A text area without `rows` grows, and `rows="1"` is one line that wraps. A title field is `h1 > input` | `inline` (label beside control), `row` (fields side by side), `full`, `fit` (a select as wide as its options) | `data-ds-validate`, `data-ds-error-*` |
| Autosave | unchanged | | `data-ds-autosave`, and the Save button's `data-ds-autosave-save`, which replaces its class |
| Edit in place, Completion | the view, the text area and the actions as plain elements | | `data-ds-inplace`, `data-ds-inplace-view`, `data-ds-inplace-edit` |
| Error message, Error summary | `strong` in a field; `[data-ds-error-summary]` with its `h2` and `ul` | | `data-ds-error-summary` |
| Radio group, Checkbox | a `label` holding its input. A group is a `fieldset` | `row` on the fieldset makes chips | |
| Slider | `input[type=range]`, with an `output` beside it | | |
| Combobox | a plain `select` with `data-ds-combobox`. The script adds an input with `role="combobox"`, a `role="listbox"` and its `role="option"` items | | `data-ds-combobox` |
| Tooltip | `[role=tooltip]` | | `data-ds-tooltip` |
| Status region | `[data-ds-status]`, unchanged | | `data-ds-status` |
| Note | `role="note"` with `data-tone`: WAI-ARIA's section whose content is parenthetic or ancillary [wai-aria12-2023] | | |
| App shell | the shell's `header` (its first link is the app's name, its `div` the actions), `nav > ul > li > a`, `main`, and the `div` that holds the status region. The skip link is the shell's own child link. A page's main is a page: its `header` holds the title and actions, each `section` has a `header` row, and `div.sticky` keeps a form's actions in view | `shell`, `tool`, `page` (a page's column elsewhere), `split` with `even` and `form`, `sticky` | |
| Breadcrumb | `nav > ol` (open question) | | |
| Sheet and Terms | `dl` is Terms everywhere. A sheet is rows of `section`, each a heading beside a `div` | `sheet` | |
| Panes | `section` and `aside` children, each with a `header` and a `div` body | `panes`, `flush`, `fixed` | `data-ds-key` |
| Splitter | `[role=separator][tabindex]`: WAI-ARIA's focusable separator, which must carry `aria-valuenow` [wai-aria12-2023] | | `data-ds-splitter` |
| List-detail | panes with `data-ds-view`: the first pane is the list, the second the detail, and the detail's first header link is the back link. The list is `ul.list` of `li > a`, `li > button` or `li > span`, with `small` for its second line. A heading right before a list names its group | `list`, `empty` | `data-ds-view`, `aria-current` |
| Supporting pane | an `aside` among the panes | | `data-ds-key` |
| Shortcuts overlay | made by the script: `dialog.wide` with a `header` and the list | | `data-ds-shortcuts-open` |
| Menu, Context menu | `[role=menu]` with `[role^=menuitem]` items and `hr`. A checkable item's tick is its first icon | | `data-ds-context-menu`, `popovertarget` |
| Toolbar | `[role=toolbar]`, with `hr` or `[role=separator]` between groups | `spacer` (open question) | |
| Dialog, Confirm dialog | `dialog`, its `h2`, or a `header` holding the title and a close button | `wide` | `data-ds-dialog`, `data-ds-dialog-close`, `data-ds-confirm-match` |
| Command palette | made by the script: a `dialog` with a `role="combobox"` input and a listbox | | `data-ds-palette-open`, `data-ds-command` |
| Data table | `table`. A link or a text button in a column header sorts. A checkbox in a row's first cell selects the row. A cell holding a button is as narrow as it. A text box in a cell edits the cell. The bar above is the `div` that holds the selection's count. The scrolling region is `div[role=region][tabindex]` | `fit`, `wrap`, `lead`, `list`, `flush` on the table; `muted`, `child` on a row; `num` on a cell | `data-ds-table`, `data-ds-select-all`, `data-ds-selection-summary`, `data-ds-needs-selection` |
| Panel | `details` and `summary`, or a `section` in a pane's body | | `data-ds-key` |
| Progress bar | `progress`, in a `div` with its `label` and a `p` for the amount. In the status line it stands on one line | | |

**Reserved names,** all of them: `shell`, `tool`, `page`, `split`, `even`, `form`, `sticky`, `panes`, `flush`, `fixed`, `list`, `empty`, `sheet`, `prose`, `visually-hidden`, `icon`, `large`, `kind`, `filled`, `button`, `primary`, `destructive`, `inline`, `row`, `full`, `fit`, `wide`, `wrap`, `lead`, `num`, `muted`, `child`, `spacer`. Partyboi uses three of them:
- **`visually-hidden`,** in the same meaning as ours.
- **`primary`,** on a button, in the same meaning.
- **`wide`,** on table cells, with a rule of its own. Ours is only on a dialog, so the names don't meet, but the reserved-name check will report Partyboi's rule when it moves, and it gets another name or goes.

## Built so far

- **The design system is moved.** Every stylesheet and script uses the hooks in the mapping above, and the old `ds-` component classes are gone. So are every example fragment, the four example pages, the components README, the reference page's own markup and the palette editor.
- **What the move showed about the hooks:**
  - **A section in a column of a split** is a section like any other, so the section rules cover `.split > * > section` too.
  - **The rule that keeps a form's children inside it** had to lose its weight. At full weight it beat the sticky Save bar's own width.
  - **`list` named two things:** the list component and a one-column table. The list component is now `ul.list` and `ol.list` only.
  - **A row of fields under one legend** holds controls named by `aria-label`, with no `label` element, so each `div` in `fieldset.row` is a field by position.
  - **A title edited in place** takes its own heading's type, whichever level it is, not the page title's.
  - **A list-detail's detail is its second pane,** not its last, so a supporting pane may follow it.
  - **A rule's weight now comes from its hooks.** Three rules gained weight they shouldn't have and beat a lighter rule they used to lose to: the fit table's end padding over the cell editor's, the panel over a folded panel's gap, and the form's child bound over the sticky bar. Each moved its extra conditions into `:where()`.
  - **A shell without its `main`** is the app's chrome alone, for a preview of a theme or a palette. The old header class could be used anywhere.
  - **A sample of an error summary** carries `inert`, so it doesn't take the focus on load as a real one does.
  - **A paragraph that became `small` or `strong`** (a hint, an error, a caption) keeps the paragraph's pretty wrapping.
  - **The audit** no longer counts an element as the system's because a rule bounds the size of every child of its parent. Hiding an element is placing it.
- **What the two apps showed about the hooks.** A hook catches every markup that fits it, where a class caught only what was marked. The apps found eight places where that was too much:
  - **A heading right before a list** became the list's group label, even when it was a section's own heading. A section's first child is now left out.
  - **A checkbox in a table's first cell** marked a selection, even with words beside it, as in a table of choices. A selection checkbox is now one named by `aria-label`.
  - **A progress bar's holder** has a `label`, so it counted as a field. The field rules now leave it out.
  - **A form that is the page** was laid out as a form, so the page's header shrank to its content. Now it is laid out as a page.
  - **A column of a split that is itself a section** took the split's section gap between its heading and its content.
  - **A field in a row under one legend** missed the layout of a control with a button beside it.
  - **A supporting pane under the content** kept its side width as its height: the set-width rule outweighed the stacked one.
  - **A table's caption** took the size of small print. It keeps the table's size, as it did.
- **What the apps changed on their side:**
  - their own classes that used a reserved name
  - buttons with visible words and an `aria-label`
  - app rules that restyled an element the system styles
  - each app's styles test now reads `dist/classes.json` and refuses both
- **The same pixels:** every live example on the reference page, all four example pages and the palette editor match the committed version, apart from anti-aliasing. These differences are intended:
  - the select's arrow, drawn from a token image instead of an inline icon
  - the in-place title example, now in a level 2 heading
  - the panel example, now inside a pane, where a panel lives
  - one select in the tools example, now as wide as its options
  - a combobox under a coarse pointer, where text boxes use 16 px text, is as wide as a text box of the same characters. Its wrapper used to measure the characters at 14 px.
  - a list row's meta line in dark takes the caption weight, as all caption-size text does
  - a page's first section after a note or a summary sits a section gap below it, as it always did in a split. In a single column it used to start a group gap below
- **The two apps** moved to plain markup in the same work. Their screens match the pictures taken before, with the differences above.

## Decided

The owner answered the open questions on 2026-12-14:
1. **The principle** goes into `principles.md` as P12.8.
2. **A field's error message is `strong`.** The hint is `small`, so the element tells them apart.
3. **A button named by `aria-label` is an icon button.** A text button that needs more words for a screen reader gives them as visually hidden text inside it, never as an `aria-label`. The audit reports a button with both visible text and an `aria-label`.
4. **A breadcrumb is `nav > ol`:** a navigation whose list is ordered, with the page itself as the last item.
5. **A page's side column is an `aside`,** named by its heading with `aria-labelledby`, since it is a complementary landmark.
6. **The script guards every form** outside `data-ds-off`, except one with `target`. A form whose answer is a download carries `data-ds-download` and is not guarded.
7. **A toolbar's spacer is `span.spacer`.**

## The principle

Added to `principles.md` as P12.8 on 2026-12-14:

> **P12.8 Default.** Write the HTML element or ARIA role that says what a thing is, and the system styles it: a `<button>` is a button, a `<table>` a table, `role="menu"` a menu. A class names only what HTML has no word for, such as a variant (`primary`, `fit`), the shell or the icon. A state is the attribute that assistive technology reads (`aria-pressed`, `aria-invalid`, `aria-current`), so what is shown and what is announced can't drift apart. A region that must keep the browser's look, such as a third-party widget, is marked `data-ds-off`. [pico-2026] [myers-2022] [wai-aria12-2023] [html-aam-2026]

## Gaps found on the way

- **A quote has no look.** A `blockquote` in Markdown renders as a plain paragraph. It needs a rule in the base stylesheet.
- **The palette editor** had its own gallery of components with `ds-` classes. It moved in the same work.
- **A pane body can't fill with one frame.** The palette editor's preview gives its frames the rest of the pane by setting the body's rows itself, an exception its tests list with this reason. A map or a canvas in a tool pane would need the same.
