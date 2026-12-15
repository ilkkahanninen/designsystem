# Visual quality checklist

A review of how a screen looks: whether it is orderly, balanced, aligned and finished. It covers any screen built with this design system, and the system's own components.

It turns [P13](../principles.md#p13-beautiful-through-order-and-finish) and the visual parts of P7, P8, P9 and P12 into checks that can be answered yes or no. It does not cover behaviour, keyboard use or screen readers: those are in the manual checklist at the end of [`components/README.md`](../components/README.md).

**What it can't tell you.** A screen that passes every check here is orderly and finished. Whether people find it good-looking is a question for people (section N). A reviewer's taste, a person's or a model's, is not user evidence (P13.9).

## How to use it

### 1. Capture the screen

Review rendered screens, never markup alone. Capture each screen at twice the display's scale, so one-pixel faults show.

| Vary | Values |
|---|---|
| Theme | light, dark |
| Density | the app's own, since an app has one (P7.12). Both, when the thing under review is a shared component. |
| Window width | one per width class the app supports: about 500, 700, 900, 1300 and 1700 px. The extra-large one is easy to forget, and it is where a page shows whether it uses its width. |
| State | empty, loading, filled, long content, error, one item selected, focus on a control, each menu, dialog and tooltip open |

The filled state uses real content: the longest name, the largest number, a translated label. Placeholder text hides most faults.

Use a realistic amount of it too: a list with the ten or fifty rows it will have, not one. Balance, a page's length and whether tables line up can't be judged on a page with one row in each table.

### 2. Go through the sections in order

Section A is scripts and takes a minute. Fix what it finds before looking by eye, because one fault there (a line height, a missing stylesheet) causes many of the faults further down.

Each check says how it is answered:

| Mark | Meaning |
|---|---|
| **Script** | A script in this repo answers it. The check passes when the script reports nothing. |
| **Measure** | Read a number from the browser: a box, a computed style, a distance in a screenshot. |
| **Look** | Judged by eye on the capture. Say what you saw, not only pass or fail. |

### 3. Report findings

One finding per fault, in this form:

```
B3  tools screen, dark, 1300 px
    The "Properties" title sits 2 px lower than "Samples" in the pane beside it.
    Cause: the first header has a toolbar and is taller. Fix: one min-block-size for all pane headers.
```

- Give the check's id, where it is, what is wrong in measured terms, the cause if known and the fix.
- Order findings by how many screens they touch. A token or shared-component fault comes before a one-screen fault.
- A check that couldn't be answered is reported as not checked, with the reason. It is never reported as a pass.

## A. Scripts first

- [ ] **A1 Script.** The token build passes: `node scripts/build-tokens.mjs --check`. It covers contrast on every colour pair, line heights on the 4 px grid, corner radii and breakpoint widths.
- [ ] **A2 Script.** The component build passes: `node scripts/build-components.mjs --check`. It rejects colour values, left and right properties, unknown tokens, classes that aren't plain words, element rules that carry weight outside `:where()`, and rules that a `data-ds-off` region doesn't escape.
- [ ] **A3 Script.** Every box sits on a whole pixel down the page: `offGrid()` from [`audit/audit.js`](../audit/audit.js) returns an empty list (P13.1). Run it on the page itself, in each density.
- [ ] **A4 Script.** No box inside a box, no row of identical boxes and no line on one edge of a rounded shape: `restraint()` from [`audit/audit.js`](../audit/audit.js) returns three empty lists (P13.13, P13.14). Run it again with each menu, dialog and overlay open.
- [ ] **A5 Script.** The copy passes: `node scripts/check-copy.mjs <file.html>` (P9.13, P9.15, P13.6).
- [ ] **A6 Script.** The components' own tests pass, when a component was changed: `node scripts/test-components.mjs`.
- [ ] **A7 Measure.** The page loads the whole component stylesheet. A control that looks unstyled, or a toolbar with no separators, usually means a missing file and not a design fault.
- [ ] **A8 Script.** The page audit reports nothing: `audit()` from [`audit/audit.js`](../audit/audit.js), run on the rendered page at each width. It answers A3, A4, A7, B16, F1, F2, K1 and L5 in full. It also catches the measurable part of B3 (two columns of a split that open with headings that are not level), C1, C4, C10, D2 (a long page that leaves a wide window half empty, a short one in its start corner), D4, D5, E10 (a word broken in the middle), G10, I1 (an icon that draws nothing), E1 to E4 (with the labels in a drawing, at their size on the screen), E6, E11, F11, G1, H3, H10, L3, L6 (a table's column squeezed until its text breaks after a word or two), L10 (a row's action past the edge of a table that scrolls sideways, at any width) and M4 (an autosave form with no Save button for a page without scripts), which still need a look for what a script can't judge. Under L5 it also reports a region that scrolls sideways out of the keyboard's reach. An exception needs a reason, and the result lists each one.

## B. Grid and alignment

P13.1: alignment to one grid, and a clear reading sequence.

- [ ] **B1 Measure.** Left edges are few. List the distinct left edges of text and controls in each pane. Each one has a reason: the pane's margin, a label column, an indent that shows nesting. Two edges 1 to 4 px apart are a fault.
- [ ] **B2 Measure.** Content starts under its heading. A pane's title, its first label, a list row's text and a table's first column share one left edge.
- [ ] **B3 Measure.** Neighbours share a baseline. Titles of panes side by side sit on one baseline, and the rules under their headers meet in one line. Columns of a page side by side start on one line: beside a sheet, the side column takes the sheet's first rule and its heading is level with the first row's name. The audit reports the columns of a split that open with headings that are not level.
- [ ] **B4 Measure.** First lines are level. The first line of text in each of two panes side by side sits at the same height.
- [ ] **B5 Measure.** Text sits at one height in every control of one size. In a 32 px control the capitals run from 10 px below the top edge to 12 px above the bottom edge. In a 24 px control they run from 6 px to 8 px. A button, a text box, a select and a table cell editor in one row agree.
- [ ] **B6 Measure.** Controls in one row are one height and share a centre line: buttons, text boxes, selects, icon buttons.
- [ ] **B7 Measure.** Icons are centred in their control to the pixel, both ways.
- [ ] **B8 Look.** An icon beside a label looks evenly placed. The space before the icon looks equal to the space after the label. A Tabler icon's drawing stops 2 px inside its box, so the box alone misleads.
- [ ] **B9 Measure.** Numbers in a column align right and use tabular figures. Their units align too.
- [ ] **B10 Measure.** Text in a column aligns to the start. Centred text is only for a single short line in an empty state or under an icon. A column of lone tick boxes is centred, its header too.
- [ ] **B11 Measure.** A label column is one width down a form, and narrow enough that each label stays near its control (P7.3).
- [ ] **B12 Measure.** Table rows are one height, with or without a button, a checkbox or an editor in them.
- [ ] **B13 Measure.** A rule, a border or a divider is one whole pixel wide or two, and sharp. A soft or doubled line means a box at a fraction of a pixel (A3) or two borders stacked (G5).
- [ ] **B14 Measure.** Rules end where the content ends, or run the full width of the pane. A rule that stops a few pixels short of its neighbour is a fault.
- [ ] **B16 Script.** Tables that follow each other down a page start and end at the same edges, and their first column is one width (`table.lead`, P7.16). The audit reports tables that end at different edges.
- [ ] **B17 Look.** A handle or a label drawn on a track or a chart stays inside it at every width, the two ends included.
- [ ] **B15 Look.** The reading order is clear without thought: title, then the main content, then actions. Nothing pulls the eye first that should be read last.

## C. Spacing and grouping

P7.1: spacing inside a group is clearly smaller than spacing between groups. P12.7: containers own their spacing.

- [ ] **C1 Measure.** Every gap is a step of the spacing scale: 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48 or 64 px. A gap of 5, 7, 10 or 18 px is a fault.
- [ ] **C2 Measure.** Gaps come from role tokens: `gap-inline` between an icon and its label, `gap-related` inside a group, `gap-group` between groups, `gap-section` between sections. One kind of gap has one value on the whole screen.
- [ ] **C3 Look.** Groups read as groups. The space between two groups is clearly larger than any space inside either. If you have to count pixels to tell, it is a fault.
- [ ] **C4 Measure.** A heading sits closer to the content it heads than to the content above it.
- [ ] **C5 Measure.** A label sits closer to its own control than to the control above. The audit reports two stacked fields under 12 px apart (its check C2 in the spacing group).
- [ ] **C6 Measure.** Padding inside one kind of container is the same everywhere: every pane, every dialog, every menu.
- [ ] **C7 Measure.** A container's padding is even where it should be: the same at the start and end, and the last child adds no extra space at the bottom.
- [ ] **C8 Measure.** The page margin is the layout margin, 16 px, and 24 px from 600 px of width. Panes side by side are the layout spacer apart, or one divider apart when edge to edge.
- [ ] **C9 Measure.** Buttons in one row are one gap apart. Small targets side by side are at least the target gap apart (P5.5).
- [ ] **C10 Look.** Nothing is cramped against an edge: text against a border, a control against a pane's divider, a scrollbar over content.
- [ ] **C11 Look.** No space is left over by accident: a tall empty band under a short form, a wide gap between a label and a control far to its right.

## D. Balance and hierarchy

P13.1: balanced frames. P7.4: what must be found at a glance has one reserved feature. P13.14: the main workspace gets the most room.

- [ ] **D1 Look.** The main workspace is the largest area on the screen. Navigation and supporting panes are clearly smaller.
- [ ] **D2 Look.** The screen is not lopsided. Blur the capture or step back: the weight of text and controls is spread sensibly, and no corner is crowded while another is empty. The measured part: in an extra-large window, from 1600 px, a page taller than the window shows something past the middle of its main area. A long page with a half-empty window puts short lists in a side column or two sections of text side by side (P7.16). From 840 px, a page shorter than the window with no navigation beside it doesn't sit in the window's start corner: what it shows is centred across, or takes half the width or more. A page of one short task, such as signing in, centres its column with `class="task"` (P13.1). The audit reports both parts.
- [ ] **D3 Look.** One thing leads. On the blurred capture one area stands out first, and it is the one the user came for.
- [ ] **D4 Measure.** There is one primary button in a view, and no second control dressed as strongly.
- [ ] **D5 Measure.** Heading levels are few and distinct: at most three sizes on a screen, each clearly different from the next in size or weight.
- [ ] **D6 Measure.** Weight carries hierarchy sparingly. Bold or medium weight marks headings, labels and row headers. A paragraph with several bold phrases is a fault.
- [ ] **D7 Look.** Secondary text is quieter, by the muted text colour or the caption size, and still easy to read.
- [ ] **D8 Look.** A dense screen is dense in content and calm in treatment (P13.2). Density by itself is not a fault. Noise is: see section H.

## E. Type

P8.5 to P8.8, P13.3, P13.6.

- [ ] **E1 Measure.** One text face and one heading face. The heading face sets only headings of 20 px and up.
- [ ] **E2 Measure.** Every text size is a size token, and each is paired with its own line height token: 14 px on 20 px for UI text, 12 on 16 for captions, 16 on 24 for prose.
- [ ] **E3 Measure.** Prose is at least 16 px and at most 66 characters a line, 80 at the very most. A paragraph, a field's hint or an error that runs the full width of a wide pane is a fault.
- [ ] **E4 Measure.** Nothing is smaller than the caption size.
- [ ] **E5 Measure.** Monospace sets only code, identifiers, keys and terminal output (P13.13).
- [ ] **E6 Measure.** No sentence or multi-word label is in capitals (P8.8). No letter-spaced small capitals above a heading (P13.13).
- [ ] **E7 Measure.** Labels, buttons and headings are in sentence case.
- [ ] **E8 Measure.** Kerning and ligatures are on: `font-kerning: normal` and `font-variant-ligatures: common-ligatures` on the page.
- [ ] **E9 Measure.** Numbers that sit in columns or change in place use `tabular-nums`: tables, totals, timers, counters.
- [ ] **E10 Look.** No heading ends with one short word alone on its last line, and no label wraps to two lines where its neighbours fit on one.
- [ ] **E11 Look.** Text that is cut off ends in an ellipsis and has a way to be read in full. Nothing is clipped mid-letter.
- [ ] **E12 Look.** Text is sharp. Blurred text means a transform, a scaled layer or a box at a fraction of a pixel.

## F. Colour

P8.1 to P8.4, P13.5, P13.8, P7.4.

- [ ] **F1 Script.** Every colour is a token, and every pair of text and background in use is in [`tokens/contrast.json`](../tokens/contrast.json). A1 and A2 cover this for components. For app CSS, search for colour values.
- [ ] **F2 Measure.** Text reaches 4.5:1 and large text 3:1. The outline of a text box, select, checkbox or radio reaches 3:1, as do states and meaningful graphics. Small or thin text in dense tools aims for 7:1 (P8.1, P8.2).
- [ ] **F3 Look.** Large areas are neutral and low in chroma. The capture reads as grey and white, or grey and near-black, with small points of colour.
- [ ] **F4 Measure.** Saturated colour sits only on small key elements: the primary action, the selection, focus, status, and the complement's marks of content. Count the areas of accent colour. More than a handful on one screen is a fault.
- [ ] **F5 Measure.** One colour for actions in a region (P13.2). The other hues are the status colours and the accent's complement. The complement is on what things are (kind icons, the app's icon, initials, an empty state's icon), never on a control, a state, the selection or a status (P7.4, P13.5).
- [ ] **F6 Measure.** Red appears only for danger and errors (P13.8).
- [ ] **F7 Measure.** No meaning rests on hue alone. Each status has an icon, a word or a shape with its colour (P8.3).
- [ ] **F8 Look.** The selection, the focus ring and an error are each recognisable at a glance and can't be mistaken for one another (P7.4). A focused control does not look like a toggle that is on.
- [ ] **F9 Look.** Tints are calm. A selected row or current destination is a quiet tint, not a block of saturated colour, in both themes.
- [ ] **F10 Look.** Dark theme: surfaces are dark greys with clear steps between them, not pure black with glowing accents. Borders are visible and quiet.
- [ ] **F11 Measure.** No gradient, glow or coloured shadow, unless it shows a state (P13.11). The one exception is the sheen on a control that can be pressed: one colour fading in, from `color.sheen.top` to `color.sheen.bottom`.
- [ ] **F12 Look.** Buttons with a label have a quiet edge, clearly weaker than a text box's outline. A screen where every button is outlined as strongly as its fields is a fault (P8.1, P13.2).

## G. Shape, borders and depth

P13.3, P13.4, P13.11, P13.14.

- [ ] **G1 Measure.** A control of one line is a pill. A control or popup of several lines has the box radius, half a control's height (16 px comfortable, 12 px compact), and dialogs and messages the panel radius (20 px). No square controls.
- [ ] **G9 Measure.** A rounded surface with full-width rows inside, such as a menu or a list, has padding at least as deep as its corner radius, so the corner never cuts a highlighted row (P13.13).
- [ ] **G2 Measure.** A shape inside a rounded shape has a smaller radius, so the two curves stay parallel: the outer radius less the gap between them. A highlight that pokes out of a rounded corner is a fault.
- [ ] **G3 Measure.** A four-sided border is only on a control, a message that needs attention or a surface that floats. A pane, a section or a field group has none, and no background or radius of its own (P13.14).
- [ ] **G4 Measure.** A selected row or the current destination is marked with a tint and no bar on any edge. A rounded control that is on has an edge all the way round (P13.13). The audit's boxes check finds a line on one edge of a rounded shape, and a bar beside anything marked `aria-current` or `aria-selected`.
- [ ] **G5 Measure.** Borders never stack. Where two bordered things meet there is one line, not two. A table uses row rules, or stripes, or cell borders, and only one of them (P13.2).
- [ ] **G6 Measure.** A shadow does one of three jobs (P13.11). A large one is under a surface that floats over the page: a menu, a tooltip, a dialog, a list that opens. The small control shadow is under a button with a surface, a select, a checkbox or a radio, and is gone when the control is pressed, on or unavailable. The small inner shadow is inside a text box that can be typed in. Nothing else has one: no pane, section or row.
- [ ] **G7 Measure.** One border width for rules and control outlines, and one thicker width for focus, selection and emphasis.
- [ ] **G10 Measure.** A bar that stays in the window (the header, the status line, the navigation) is on top of the page that scrolls under it. No table header or selected row is drawn over it.
- [ ] **G8 Look.** The focus ring is the same on every control, is not clipped by a scrolling container and does not cover the neighbouring control's content.
- [ ] **G11 Look.** No label or mark is cut by its container's rounded corner. Look at the first and last label in every pill and every rounded drawing at phone width: a pill's end takes more room than a box's corner, and a drawing is no control of one line (P13.4).

## H. Restraint

P13.2 and P13.11 to P13.15, from the [LLM UI smells](../research/topics/visual-aesthetics.md) source. Of each flourish, tag and sentence, ask what job it does.

- [ ] **H1 Look.** Every animation, gradient, shadow, border and colour shows a state, a hierarchy or where to act. "It looked too plain without it" is not a job (P13.11).
- [ ] **H2 Measure.** No tag, badge or dot marks a normal, permanent state: no "Active", "Live", "Ready", "Verified" (P13.12).
- [ ] **H3 Measure.** Nothing moves at rest or on load: nothing pulses, shimmers or glows. Only a process in flight keeps animating. A control may move briefly when its own state changes (J9).
- [ ] **H4 Measure.** No eyebrow label above a heading: a small uppercase or monospace kicker, a section number, a "//" (P13.13).
- [ ] **H5 Measure.** No emoji in controls, headings or navigation.
- [ ] **H6 Look.** No icon is there only for colour or to fill a gap. An icon in a menu, a list or a heading either helps find the item or is removed (P9.4).
- [ ] **H7 Look.** The screen is not a grid of identical bordered cards, and no card holds another (P13.14). A4 finds these.
- [ ] **H8 Look.** No fake depth of data: charts, counters or status readouts that the user did not ask for and that report nothing they act on.
- [ ] **H9 Look.** The look fits the domain. It is neither the template look (violet gradient, three rounded cards in a row) nor its fashionable opposite (cream paper, an editorial serif, terracotta) (P13.15).
- [ ] **H10 Look.** The app's identity comes from its accent and complement, header and icon, on the shared base (P12.2). Nothing else is restyled for one app.

## I. Icons

P13.3, P9.1, P9.4, and [`icons/README.md`](../icons/README.md).

- [ ] **I1 Measure.** Every icon is from the one set, in the outline style. A filled icon marks a state that is on, and nothing else.
- [ ] **I2 Measure.** Icons are the icon size token and the stroke token: 16 px beside text, 20 px under a coarse pointer, 24 px standing alone. No icon is scaled to an odd size.
- [ ] **I3 Look.** Icons in one row have the same visual weight. One that looks bolder or smaller than its neighbours is from another set or at another size.
- [ ] **I4 Measure.** An icon in a line of text sits a whole number of pixels below the baseline and does not make its line taller.
- [ ] **I5 Measure.** One concept has one icon across the app, and one icon has one meaning.
- [ ] **I7 Script.** Every select shows the set's arrow, so it never reads as a text box. `audit/audit.js` reports one without.
- [ ] **I6 Measure.** An icon takes the text colour of its label. A coloured icon carries a status, with one exception: the icon for a kind of record beside the record's name takes the complement, on a tile in its tint (`icon kind`). Every kind takes the same complement (P13.5).

## J. States

Each state of a control should look deliberate, and none should move the layout (P2, P4).

- [ ] **J1 Look.** Hover, pressed, focused, selected, on, unavailable, busy and invalid are each drawn, and each can be told from the others.
- [ ] **J2 Measure.** A change of state moves nothing around the control. A control keeps its size and place in the layout when it is hovered, focused, busy or in error. A border that thickens is drawn inside the same box. A pressed button may sink by one pixel, which moves nothing else.
- [ ] **J3 Measure.** A spinner matches the icon it replaces in size and stroke, and takes its place exactly.
- [ ] **J4 Measure.** An error message, a hint and a progress line each have a place that exists before they appear, or their arrival pushes content in one expected direction only.
- [ ] **J5 Look.** Unavailable controls are clearly quieter and still readable.
- [ ] **J6 Look.** Checkbox ticks, radio dots and the dash for "partly on" are centred, whole pixels wide and drawn with the icon set's stroke.
- [ ] **J7 Look.** A menu, a tooltip or a list that opens is placed against its control with one consistent gap, stays inside the window and does not cover the control it belongs to.
- [ ] **J8 Look.** A selected row in a list or table spans the full width of its container or stops at one clear edge. Its text does not shift when it is selected.
- [ ] **J9 Measure.** Motion on a state change stays inside its limits (P4.10). The new state shows from the first frame, the motion lasts 200 ms at most, it stays on the control that was acted on, and leaving a state is at once. Menus, tooltips and dialogs open with no animation. With reduced motion set, nothing moves.
- [ ] **J10 Script.** An editable cell that is empty shows a dash, the table's mark for a missing value: `placeholder="–"`. An empty editor with no placeholder shows nothing at rest, and can't be told from a cell that can't be edited. `audit/audit.js` reports one.

## K. Copy as it appears

How the words look on the screen. Whether they are the right words is P9.

- [ ] **K1 Script.** No em dash, spaced en dash, semicolon, centre dot, emoji, marketing word or straight quote in visible copy (A5), and no "invalid" or "please" in an error message (P9.7).
- [ ] **K2 Measure.** Real characters: ’ for an apostrophe, “ ” for quotes, … for an ellipsis, × for multiplication, an en dash in a range such as 8–64 (P13.6).
- [ ] **K3 Measure.** A number and its unit are separated by a space that doesn't break, and thousands are grouped the same way everywhere.
- [ ] **K4 Look.** No sentence explains what the screen already shows, and no label repeats its heading (P9.14).
- [ ] **K5 Look.** No copy names the system's internals: a framework, a server state, a database field (P9.12).
- [ ] **K6 Measure.** Parallel things are worded in parallel: every button a verb, every menu item the same form, every column heading a noun.
- [ ] **K7 Measure.** Capitalisation and end punctuation are consistent: no full stop on labels, buttons or headings, one on every sentence of body copy.
- [ ] **K8 Look.** A message about the whole page is said once, at the top. It isn't repeated under every row it touches.

## L. Every theme, density and width

Repeat B, C, F and J on each capture from “How to use it”. These checks are about what changes between them.

- [ ] **L1 Look.** Dark theme is a full theme. No element keeps a light background, a dark-on-dark icon or a shadow that no longer reads.
- [ ] **L2 Measure.** For a shared component: between densities only spacing and control height change. Text size stays the same (P7.12).
- [ ] **L3 Measure.** Compact density stays on the grid: A3 passes, B5 holds for the 24 px control, and every target is still at least 24 px (P5.1).
- [ ] **L4 Measure.** The layout changes only at the breakpoints: 600, 840, 1200 and 1600 px (P7.13). Resize slowly between them and nothing jumps anywhere else.
- [ ] **L5 Measure.** Nothing overflows the window sideways at any width, and no text is cut by a pane's edge.
- [ ] **L6 Look.** At each width class the screen looks designed for that width: no stretched form on a wide window, no squeezed table on a narrow one. A table's columns sit beside the names (`table.lead`, or `table.fit` for a table alone in text), not stretched until the cells of a row drift apart.
- [ ] **L7 Measure.** Under a coarse pointer, targets are at least 44 px (P5.2) and nothing that relied on hover is unreachable.
- [ ] **L10 Look.** On a phone no action waits off screen in a table that scrolls sideways. A few records with one action each are a list, with the action at the row's end.
- [ ] **L11 Look.** Where a row's actions stay at the edge of a table that scrolls, what passes under them fades out. No word is cut hard at the edge as if it ended there. The audit reports a table whose region the design system's `table.js` doesn't mark.
- [ ] **L8 Look.** With the longest real content, nothing breaks: names wrap or shorten as intended, numbers keep their column, buttons keep their height.
- [ ] **L9 Look.** At 200% zoom, and with the browser's default text size raised, the layout holds and text is not clipped.

## M. Every surface

P13.7: every surface the user can reach carries the system's type, spacing and colour.

- [ ] **M1 Look.** The empty state and the first-run state are designed, not a blank pane.
- [ ] **M2 Look.** The loading state keeps the layout it will have when loaded.
- [ ] **M3 Look.** Server error, not-found, not-allowed and maintenance pages use the system's styles: the shell with its navigation, a heading that says what happened, what to do and a way on (`components/README.md`, App shell). An address no page answers gets one too.
- [ ] **M4 Look.** The page before JavaScript loads, and with JavaScript off, is styled and in the same layout.
- [ ] **M5 Look.** Emails and printed or exported pages use the same type and colour.
- [ ] **M6 Look.** The sign-in, sign-up and settings screens are as finished as the main screens.
- [ ] **M7 Look.** Every class from the system's list does something where it is used. `muted` mutes a table row and nothing else, so `p class="muted"` shows at full strength: small print is `<small>`. Partyboi's error id showed the fault, and the audit doesn't catch it yet.

## N. Ask people

The sections above check order and finish. These check appeal, and only people can answer them (P13.9, P13.10).

- [ ] **N1.** A second reviewer has gone through the Look checks independently. Findings only one of the two made are discussed, not dropped.
- [ ] **N2.** After a usability session on the key screens, representative users answer the four VisAWI-S items. The target is a mean of at least 4.5 out of 7, reported next to SUS or UMUX-Lite.
- [ ] **N3.** The test used the fidelity that ships: real content, real fonts, the real theme.
- [ ] **N4.** A review by a language model counts as one extra reviewer whose findings a person triages. It is never reported as user evidence.

## Turning this into skills

Each section is written so it can become one skill, or one step of a larger one. The ids are stable: add new checks at the end of a section and never renumber.

| Skill | Sections | Needs | Gives back |
|---|---|---|---|
| Capture a screen | "How to use it", step 1 | a URL or a running app, a headless browser | captures named by theme, density, width and state |
| Run the scripts | A, F1, K1 | the repo, the page's URL | each script's findings, or "nothing found" |
| Measure alignment and spacing | B, C, L2 to L5 | the live page, for boxes and computed styles | a finding for each fault, with the numbers |
| Review type and colour | E, F | the live page and the captures | findings |
| Review restraint | G, H, I, K | the captures and the page's text | findings, each naming the job the element fails to do |
| Review states and surfaces | J, L, M | captures of every state and surface | findings, and a list of states that couldn't be reached |
| Write the report | "How to use it", step 3 | all findings | one list, ordered by reach, with what was not checked |

The first of these to exist is the review of captures, as one step of the integration skill: [`skills/integrate-design-system/references/eye-review.md`](../skills/integrate-design-system/references/eye-review.md) says how every capture of a slice is read against the Look checks.

Three rules for any skill built from this:

- **Measure before judging.** A Look check is answered from a capture the skill has actually read, at a scale where the fault would show. A Measure check gives the number.
- **Report what was not checked.** A state that couldn't be reached, a browser that wasn't available or a width that wasn't captured is listed, never passed over.
- **Fix at the source.** A fault that shows on several screens is fixed in the token or the shared component, and the finding says which.
