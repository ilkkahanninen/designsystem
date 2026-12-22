# Mapmaker

Mapmaker draws maps for tabletop role-playing games: paper-cut rooms over a painted background, joined by corridors, with ink and symbols, and it prints each level with a key of its rooms. It is a React app built with Vite, written in TypeScript, with its state in a zustand store and its work saved in the browser. It has one screen: a top bar, a rail of tools, the map, a 330 px inspector beside it, a context menu and a print view drawn in the same document. Its stylesheet holds 939 lines and its print stylesheet 213. A push to its main branch builds it and publishes it on GitHub Pages. The repository is public: [ilkkahanninen/mapmaker](https://github.com/ilkkahanninen/mapmaker).

It is the fourth app, the first with one screen, the first written in React and the first in compact density.

## Decisions

Taken by the owner on 2026-12-20.

| Decision | Choice |
|---|---|
| Density | Compact |
| Accent | Cream: ink on warm greys, so the map's own paper and paint are the only strong colour on the screen |
| Theme | Light only |
| Widths | Tablet and up: from a window about 820 px wide, touch included. No phone layout |
| The app's own look | Kept only in the map and the print. The editor takes the system's type and its ink header, and the Fraunces wordmark and the Courier Prime numbers leave the editor |
| Confirmations | New map asks, in the system's confirm dialog, since it replaces the whole map. Delete level and a smaller die act at once, and the status line says what happened and that Undo brings it back |
| Where the work lands | A branch, `design-system`. A push to main deploys |
| Stays out | The map drawing, the print view and the exported file |
| The options of a tool: the pen's size and colour, a new corridor's width, the background's upload and lock | In the inspector, headed by the tool's name, from when the tool is picked until something on the map is selected (owner, 2026-12-21) |
| The palette of objects | In the inspector, a grid of pictures with their names (owner, 2026-12-21) |
| This log | Names the app |
| Levels (2026-12-21) | Tabs above the map, built as the system's Tabs, which the inspector's tabs use too |
| Tools (2026-12-21) | A rail beside the map, each tool's icon above a one-word label at every width, with Tabler's icons |
| Long text: a room's description, a level's introduction, an adversary's abilities | Edit in place, the bolt button beside Edit (owner, 2026-12-21). The question named an adversary's description too, but that is plain text, not Markdown: it stays a text area that grows |
| A room's and a level's number | A Number field in the Details tab, its range as a hint, checked on leaving. The heading reads "Room 5" or "Level 1" (owner, 2026-12-21) |

## Plan

### Wiring

- **A submodule, `designsystem/`, pins one commit,** imported through a Vite alias `@ds`. `DESIGN_SYSTEM=../designsystem` points the alias at a working copy. The entry script imports the tokens, `accents/cream.css`, the fonts, `components.css`, the app's new `app.css` and `components/all.js`, and the sprite as a file. `index.html` sets `data-theme="light" data-density="compact"`.
- **No second layout: one screen.** The old stylesheet stays on screen until the last region moves. Its rules are fenced inside one class, and each region not yet moved carries that class and `data-ds-off`, which keeps the system's rules out of it. A region moves by losing both. Rules on `:root` and `@font-face` stay outside the fence.
- **The old stylesheet stays a file of its own,** loaded through its address, so the audit's token check can set it aside by name. A bundle would put its rules and the system's in one file. To verify in the first slice.
- **The print view carries `data-ds-off` for good.** It keeps its own typography.
- **A styles test from the first day,** in Vitest, reading `app.css` and the style attributes of the components: no class the system reserves, no rule on an element the system styles, no colour written out, no variable that isn't `--ds-*`. A planted fault of each fails it. The old stylesheet is the one excused file, and the list ends empty.
- **A gap in a component is fixed in the design system, never in the app's stylesheet.**

### Keys

The app has one keydown listener on the window for every key. The system's `keys.js` listens on the document, before it. After the move:

| Keys | Owner |
|---|---|
| Tools (V, R, P, C, D, S, B), Fit (F), Snap (G), zoom (+, −), Print (Mod+P), Undo and Redo | `data-ds-shortcut` on their controls, so the tooltips and the shortcut overlay show them. The single keys run while focus is in the map's pane (P1.4): the plan said anywhere outside a text field, which `keys.js` doesn't do. Slice 2 |
| Space held to pan, the arrows to nudge, Delete, Escape, and Enter and Backspace while drawing a polygon | `registerShortcut` with the map as the scope, so they run while the map has focus, and the overlay lists them. The map takes focus when pressed. Slice 2 |
| PageUp and PageDown | `registerShortcut` with the map's pane as the scope |
| Duplicate (Mod+D), the drawing order (Mod+arrows), Ctrl+Y, and Escape in a text field, which goes back to the map | The app's listener |

The app's listener stands down when `keys.js` has handled the key, while a modal dialog is open, inside a menu and on a focused control: today Delete in a system menu would delete the selection too, and Space on a focused button pans instead of pressing it.

### Visual tests

- **`visual.config.mjs` for `audit/visual.mjs`.** It serves a build made with `--mode visual`, in which the app loads a fixed map on every load and neither restores nor autosaves, so no screen inherits another's changes. The store is reachable from a screen's setup in that build only.
- **The fixed map is real-sized:** three levels, about 25 rooms with real-length names and Markdown descriptions with mentions and lightning bullets, corridors with doors, stairs and one-way passages, symbols, ink, adversaries, two event tables, level links and a painted background.
- **Widths:** 820 px as a touch screen, 1300 px and 1700 px. The window is 900 px tall: a tool fills the window.
- **Exceptions with reasons:** the map (`.map-canvas`): its colours are the map's paper and ink settings and its type is the print's. The user's own text in the fixture. The symbol previews in the palette, which are drawings in the map's colours. Until the last slice, each region not yet moved, by selector.

| Screen | States | Widths |
|---|---|---|
| Level panel | Nothing selected, on each of its tabs: Level, Rooms, Events, Background, Map | Level tab at all three, the rest at 1300 |
| Room panel | Details, Preview, the mention list open after `[[`, Adversaries, Links with a level link being labelled | Details at all three, the rest at 1300 |
| Corridor, Object and Scribble panels | Selected | 1300 |
| Tools | Pen and Corridor with their options, Objects with the palette, Background with no image yet | 1300, Objects also at 820 |
| Menus | File and Edit open, the context menu on a room and on empty map | 1300, the room's at 820 by long press |
| Notices | The tip over a room's notice mark | 1300 |
| Levels | The second level, with its tabs | 1300 |
| New map | An empty map, and the confirm dialog | 1300, the empty map also at 820 |

About 30 pictures. A context menu at a point, a long press, a hover and a drag need helpers the runner lacks: `page.clickAt` exists, the rest is added to the runner when a screen needs it.

### Proofs in the first slice

- **The build:** `npm run build` with the submodule, served by `vite preview`: a page, the stylesheet, a Fira Sans font and the sprite answer.
- **The deploy:** a reading. The workflow's checkout must fetch the submodule (`submodules: true`). It uploads the app's own `dist`. Its `npm test` must not run the design system's tests. The `github-pages` environment allows main only, so the workflow started by hand on the branch builds and tests it and can't publish it: that run is the CI proof, after a push.
- **Scripts off:** the page says it needs scripting, in the system's type, and a map survives a reload.
- **Touch:** the 820 px screens as a touch screen, and a long press opens the context menu.
- **The base stylesheet on what has not moved:** a picture of every screen and a PDF of the print, before the system loads and after.

### Slices

1. **Wiring, the visual tests, the keys, and the menus.** The context menu and the File and Edit menus become the system's Menu and Context menu, with long press. New map asks in the system's confirm dialog.
2. **The shell.** `shell tool`, the ink header with the app's name, the map's title, the menu buttons, a toolbar for zoom, Fit and Snap, and Print. The tool rail as a vertical toolbar, each tool's icon above a word (owner, 2026-12-21). The status line, which takes the browser's alerts and the messages for Delete level and a smaller die. The level tabs, above the map (owner, 2026-12-21).
3. **The inspector and its simple panels:** the supporting pane, panels, the Corridor, Object and Scribble panels, the Background and Map tabs.
4. **The busiest: the Room and Level panels.** Tabs, the description with Write and Preview, the lightning bullet and mentions, the number badges, adversaries, event tables, the room list and the links.
5. **What sits on the map:** the tool options, the symbol palette, the tips over marks, and the map's backdrop in tokens.
6. **Clean-up.** The old stylesheet, the app's Barlow Condensed and its icons go. The visual tests join `npm test` and a CI workflow for branches. The README's usage section is brought up to date.

Likely gaps in the system, from the list of what it lacks and the app's controls:

| Gap | Where |
|---|---|
| Tabs | The Room and Level panels, Write and Preview, perhaps the level tabs |
| A colour field | Paper, ink, the pen's and a scribble's colour |
| A number field | The room and level number badges, the number size |
| Completion from a list the page holds | Mentions after `[[` |
| A choice of pictures | The symbol palette |
| Options of the current tool | The bar of options floating over the map. P7.14 puts nothing over the content |
| A title field in a tool's header | The map's title |
| Tooltips on drawn marks | The notice and adversary tips |
| Icons for the tools | Select, rectangle, polygon, corridor, pen, symbols, background |
| Pointer helpers in the runner | Right-click and long press, hover, drag |
| A status message with an action | Undo after Delete level |

### Traps found in the survey

- **The deploy's checkout doesn't fetch submodules.** The first build on main after the merge would have failed.
- **Vitest takes every test file in the folder,** and the design system has `docs/reference.test.js`. The app's tests must leave out `designsystem/`.
- **Keys run twice.** The app's listener doesn't check whether `keys.js` handled a key: Mod+D would duplicate twice once its control carries the shortcut.
- **The system's menu doesn't stop its keys,** and the app's old one did. Delete or an arrow in a menu would also delete or nudge the selection.
- **One CSS bundle.** Vite puts every imported stylesheet in one file, so the token check couldn't tell the old rules from the system's.
- **Autosave in IndexedDB** would carry one screen's changes into the next.
- **The base stylesheet reaches the print view,** which is drawn in the same document: its headings and margins.
- **Two Barlow Condensed.** The app bundles its own, at 500 and 600, and the system declares the same family.
- **TypeScript 7** is the compiler's new port. Whether it reads the scripts' JSDoc types with `allowJs` as TypeScript 5 did is to verify.

### What this app will teach the system

- The first real app of one screen. The playbook's section on such apps came from two dry runs.
- The tool components in a real tool: the toolbar, menus and the context menu with long press, panels, the supporting pane, single-key shortcuts, `shell tool`.
- Compact density, and touch on a tablet-sized tool.
- React, which sets controls without events.
- Pointer work in the test runner.

## Findings

### Slice 1: wiring, visual tests, keys and menus

The File and Edit menus, the context menu on the map and the New map confirmation moved. The rest of the editor sits in an element with `class="old-ui"` and `data-ds-off`, and the old stylesheet, renamed `old-ui.css`, is fenced in `@scope (.old-ui)` and loaded as a file of its own.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Context menu at 820, touch | The runner had a click and nothing else for a pointer: no right-click or long press at a point, no hover, no drag. A tool is used through all four. | Gap | `audit/runner.mjs`: `page.point(selector)`, `page.contextAt(at)` (a right-click, or a long press on a touch screen), `page.hoverAt(at)` and `page.dragAt(from, to)`, and `click` taps on a touch screen |
| Every screen at 820 | Only windows up to 600 px ran as touch screens, so a tool whose narrowest window is a tablet's had no touch run. | Gap | The runner's `touchUpTo`, set to 820 here |
| Every screen | The token check reported every rule of the app's print stylesheet, which is inside `@media print` and never on screen. The playbook listed it as a suspicion. | Audit fault | The token check skips rules and sheets for print only. Planted on the faults page: a print-only rule and a print-only `<style>` that must pass |
| Context menu on the map | A press outside an open menu closed it and also pressed what was under it: the press that dismissed the menu selected a room or began to draw. The platform's own menus only close. | Fault | `menu.js`: a press outside only closes the menu, and its click is held back. A press on another menu's button opens that menu, as in a menu bar. Reference tests for both, and that the next press goes through |
| Context menu at 820, touch | A long press lands between pixels, and the menu was placed there: every line of it sat on half pixels (A3). | Fault | `menu.js` places a menu on whole pixels. A reference test opens one between two pixels |
| Menus, compact | The text of a menu item ran to 2 px from the focus ring drawn inside the item, so the ring read as a line around the words. In comfortable density there were 4. No check measured it. | Fault and audit gap | `menu.css`: an item's text keeps 6 px from its ring, so the pill's curve stays clear too. In compact density the text starts 4 px further in than a button's label. The spacing check (C11) measures a control's content against a ring drawn inside it, with a planted fault |
| Context menu on the map | A right-click on the map drew the focus ring on the first item. The browser guesses whether a script's focus came from the keyboard, and guesses so after a press on something that can't take focus, such as a drawing. The platform's menus show nothing until a key is pressed. | Fault | `openMenu` focuses the first item with `focusVisible: false` when the menu was opened at a point or with `pointer: true`, and a menu button pressed by the pointer does the same. Opened from a key, the ring shows. Reference tests for each way. `components/README.md` documents `openMenu` for an app that opens a menu itself |
| Every screen, the old editor | With the design system loaded, the old editor filled only the top half of the window and the map was fitted at 19 % instead of 47 %. The fence was on the editor's own root, and a plain selector inside `@scope` matches only what is inside the root, so the root's own rules, its grid and its height, no longer applied. No check found it, since the old regions are allowed. | App decision | The fence is an element of its own around each old region, `display: contents`. A picture of every screen taken before the wiring, compared with one after it, found it, and `audit/compare.mjs` makes that comparison one command |
| The old editor, the print | `data-ds-off` keeps the system's rules out, but not what the page passes down: the old regions and the print inherited the body's line height, kerning, ligatures and word breaking. `components/README.md` said an opted-out region keeps the browser's look. | Fault | `components/README.md` says what an opted-out region still inherits. The fence's root and the print's root set these back |
| Print | The printed key grew from 7 pages to 15, with each lightning bullet as wide as its column. The rules for Markdown and the link list served the inspector and the print alike, and the fence kept them from the print. With them back, each page still ran about a line longer, from the inherited line height. | App decision | `print.css` holds its own copy of the shared rules and sets its root's text. The 7 pages now match the old print pixel for pixel. The runner gained `media: "print"`, and the suite a print screen, so a change to the print shows in a picture. Its grid check (A3) stands aside under print media: paper has no pixels |
| Top bar | The old menu bar moved to the next menu when the pointer slid over its button while a menu was open, as a desktop menu bar does. The system's Menu is a menu button, with no menu bar. | Gap | Left for slice 2, which moves the top bar |
| Context menu on the map, touch | `data-ds-context-menu` opens from the browser's `contextmenu` event, which iOS Safari doesn't send for a long press. The map keeps its own long-press timer and calls `openMenu`. | Fault, suspected | Left for the slice whose region first uses `data-ds-context-menu`, probably the level tabs |
| Context menu on the map | The old menu showed its delete commands in red. | App decision | No colour: the system's menus have none for danger, and Undo reverses every command in the menu |
| Keys | Duplicate's command acts on the room, corridor or symbol under the context menu, so its `data-ds-shortcut` can't sit on the menu item. | App decision | Mod+D stays in the app's own listener. Undo and Redo moved to the Edit menu's items |
| The reference page | The component tests stopped on the reference page: Chrome didn't answer for 15 s. The audit's type check restyled its measuring probe for each long paragraph, and each restyle made the browser lay out the whole page again at the next measurement. With the machine busy it took 11 s on the page's 6,000 elements. | Audit fault | The probe measures a character once for each font. The audit of the reference page went from 13.8 s to 3.0 s |
| Wiring | TypeScript 7, the compiler's new port, reads the JSDoc types of the system's scripts through `allowJs`, as TypeScript 5 did. | Trap, cleared | Verified: `tsc` passes with `menu.js` and `dialog.js` imported |

### The visual test suite

26 screens and 33 runs: 820 px as a touch screen, 1300 and 1700 px, and the print at 794 px, A4's width, under print media. The build made with `--mode visual` loads the fixed map on every load and never saves. Before the wiring the suite ran on the old app, and its 31 pictures are what each later run is compared with. In every run the old regions are allowed by selector, about 170 findings on each screen. The seven moved runs have none.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Corridor tool | A screen's setup could run before the store existed, and failed on an undefined value. | App decision | Each screen waits for the store to say it is ready |
| Notice | The tip over a notice mark shows a frame after the pointer arrives, and the picture was sometimes taken first. Under load the map was still being fitted when the pointer arrived, and the mark moved away from it. | App decision | The screen waits for the page to settle, then for the tip |
| Every screen with a text box focused | The caret blinks, so two runs can differ by it alone. | None | Said in `audit/compare.mjs` |

### The proofs of slice 1

| Proof | Result |
|---|---|
| The build | `npm run build` against the pinned commit, served by `vite preview`: the page, both stylesheets, a Fira Sans font and the script answer 200 with their types. The editor uses no icon from the sprite yet |
| The deploy | A reading: the checkout now fetches the submodule, the upload is the app's own `dist`, and `npm test` leaves out `designsystem/`. The `github-pages` environment allows main only, so a run started by hand on the branch builds and tests and can't publish. After the pushes it did just that: the build job fetched the pinned design system from GitHub, tested and built, and the deploy job was refused by the environment's rule for main |
| Scripts off | The page says "Mapmaker needs JavaScript" as a page of one task, in the system's type. At first it was a bare line in the window's top corner, with a straight apostrophe. The shell's header joins it in slice 2. A map's title changed in the editor survives a reload |
| Touch | The 820 px screens run as a touch screen. A long press on a room opens the context menu, with no focus ring and on whole pixels |
| Keys | Real key presses: Mod+D duplicates once, Mod+Z undoes one step through the Edit menu, Mod+Shift+Z redoes, Delete and Backspace in an open menu delete nothing, Escape closes it, and Space on a focused button presses it without starting a pan |
| What has not moved | The screens not moved match the pictures from before the wiring, but for a blinking caret. The printed pages match the old print pixel for pixel |

### Slice 2: the shell

The ink header with the app's name, the File and Edit menus and the shortcuts. Under it, the map's pane: the map's title in place, a toolbar for zoom, Fit, Snap and Print, the level tabs, and a body of the tool rail and the map. The inspector is the supporting pane, still drawn by the old stylesheet inside it, and so are the map and the options floating over it. The status line takes the browser's confirms and alerts.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Level tabs | The system had no tabs. | Gap | `tabs.css` and `tabs.js`: the APG tabs [apg-tabs-menu-2026]. The selected tab is a tint and a heavier label, with no line. What a tab holds, such as a range of room numbers, is a `small` after its name. A row of tabs may end with a button, such as Add level, which stays in view while the tabs scroll. One panel for each tab, or one for all. A page that draws the tabs itself refuses a change with `preventDefault`. A README section, an example and 11 reference tests |
| Tool rail | The system had no tools for a drawing. | Gap | `toolbar.css`: a vertical toolbar's buttons that have an icon and words stack the two. They are quiet, as an Icon button is, and the tool in use is a toggle that is on. A README section, an example and 8 reference tests |
| Tool rail | The tool in use was an oval: the rail's button kept a button's pill radius, and with two lines a pill becomes an oval. | Fault | The rail's tools take the box radius, as the shell's navigation rail's items do. A new audit check (A4, P13.4): a shape more than 1.5 control heights high with the pill's radius. It has a planted fault, and a box of two lines and a circle as the shapes that must pass |
| Map pane | A pane's body has padding and scrolls. The map pans itself and needs the whole body. | Gap | `panes.css`: a pane's body that is `div.flush` runs to the pane's edges, doesn't scroll, and sets its parts side by side, the drawing taking the rest. A tool rail at its edge gets a line between it and the drawing |
| Reference page | A flush pane's header outside a tool counted a line it doesn't draw in its height, so its title sat on half a pixel. No flush pane outside a tool had been shown before. | Fault | The line counts only in a tool. Found by the grid check on the tool rail's new example |
| Tool rail | The sprite had no icons for five of the seven tools. | Gap | Tabler's `pointer`, `rectangle`, `polygon`, `scribble` (Pen) and `rubber-stamp` (Objects), in the stored form. `route` and `photo` were there. The concept table wrote "undefined" for a concept with no Lucide name before it, as one from Partyboi already did: `build-icons.mjs` leaves the cell empty |
| Keys | A press on the map left focus nowhere, so the tools' single keys, which run only inside their scope, did nothing after it. | App decision | The map takes focus when pressed, without a ring, and Tab reaches it. The map's pane is the scope of the tools, Fit, Snap and zoom. The map's own keys run while it has focus, and the shortcut overlay lists them in a group of their own. Escape in a text field goes back to the map. Outside the pane a letter does nothing. The plan said the letters would work anywhere outside a text field: see Keys above |
| Context menu on the map | After the menu closed, focus went nowhere: `openMenu` remembered the focused element only if it was an HTML element, and the map is an svg. | Fault | `menu.js` returns focus to an svg too. A reference test that fails without the fix |
| Inspector | `tabs.js` would have acted on the old inspector's tabs as well, inside `data-ds-off`. | Fault, found by reading | `tabs.js` leaves `[data-ds-off]` alone, as the other scripts do. A reference test |
| Level tabs at 820, touch | A long press opens the level's menu. The press that opened it would also have selected the tab through `tabs.js`. | Fault, found by reading | The app's handler calls `preventDefault`, which `tabs.js` respects. The screen `context-level` runs it at 820 by touch, and the level stays |
| Delete level, a smaller die | They asked in the browser's confirm, though Undo brings both back. Opening a file that isn't a map and a failed upload said so in the browser's alert. | Owner decision, 2026-12-20 | Both act at once, and the status line says what went and how to bring it back: "Deleted The Undercroft and its 8 rooms. Undo (⌘Z) brings it back." The two errors go to the status line's alert. A message with an Undo button of its own is still missing from the system |
| 820 px | Below 840 px of room the inspector goes under the map, and the old inspector's text, on fractions of a pixel, sets the height of both panes. | Exception until slice 3 | The grid check is set aside on `#map-pane` and `#inspector` for "not on whole pixels", with that reason. It comes out when the inspector moves |
| 820 by 900, touch | With a long room panel under the map, the map's pane keeps about 340 px, and the rail's seven tools need about 392 at the touch size: the rail scrolls, and its last tool is cut. | Left as it is | A rail scrolls when the window is too low, and the cut tool shows that it does. A tablet held upright is 1180 px high, and the tools fit |
| Header toolbar at 820, touch | Zoom out and Zoom in are icon-only buttons, on a touch screen too, where P6.9 asks for labels. | App decision, to confirm | The minus and plus sit on either side of the zoom's percentage, which says what they do. Their tooltips have the names and the keys |
| Reference page | The README said `all.js` loads nineteen scripts, and listed 19. It loaded 21. | Fault in the text | The list is written from `all.js`: 22 with `tabs.js` |
| Partyboi's admin schedule at 500, touch | The new oval check failed five of Partyboi's screens: an event's long name, a one-line text area in a table cell, wraps onto three lines and kept a text box's pill radius. Its edge shows on touch, and under the pointer elsewhere. | Fault, found by the new check | `table.css` gives that text area the box radius, as a text area has anywhere else: a pill while it is one line, and a rounded box when it wraps. A reference test on the long name in the schedule example, which fails without the fix. The reference page runs under a mouse, where the box has no edge at rest, so the audit didn't see it there |

### The proofs of slice 2

| Proof | Result |
|---|---|
| Keys | Real key presses, 27 checks. Outside the map's pane R picks no tool. A press on the map focuses it without a ring, and then R, V, +, −, F, G, PageUp and PageDown do their work. The arrows move the selection by 1 and with Shift by 10, Delete deletes it and Escape clears it, and Mod+D duplicates once. Space held gets ready to pan, and Space on a focused button presses it once. Escape in the title goes back to the map, and R in the inspector picks no tool. Right and Left on a level tab select the next and the previous level at once. A menu opened on a tab or on the map gives focus back to it on Escape. Mod+/ lists 15 of the map's keys. Delete level acts at once and says so. The slice 1 proof passes too |
| Touch | A long press on a level's tab at 820 opens its menu and leaves the level as it was |
| Scripts off | The page has the shell's ink header with the app's name above "Mapmaker needs JavaScript". A map's title changed in the editor survives a reload |
| The print | The seven printed pages match the old print pixel for pixel |
| The visual tests | 27 screens and 35 runs, every one enforced and clean. Every picture looked at |

### Slice 3: the inspector and its simple panels

The inspector is the system's supporting pane. Its header holds the way back to the level's panel, as a list-detail's back button, and the panel's heading. The Level and Room panels have the system's Tabs. The Corridor, Object and Scribble panels and the level's Background and Map tabs are the system's fields, sliders, radio groups and a preview. The number badges and the bodies of the Details, Rooms, Events, Adversaries and Links tabs stay in the old stylesheet until slice 4.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Scribble, Map tab | Paper, ink and a scribble's colour had no field in the system | Gap | A colour field in `field.css`: the browser's own `input type="color"`, a swatch in a secondary button's box, a control high and two wide. The device's picker is the editor. An example and six reference tests |
| Colour example, dark | The ink swatch, dark blue on the dark button, had only the divider's faint edge and barely showed | Fault, caught by eye | The swatch's edge is a text box's edge, which shows on both themes. Not an audit check: the swatch is a part of the browser's control that a script can't measure |
| Corridor | The doors, the stairs and the passage, and the map's first room number and print page, were selects of two or three options | The app against a rule | Radio groups (P10.6). The doors and the passage are chips on a line, and the stairs, whose options are longer, stack |
| Corridor | The copy check called the ↔ in "Corridor 3 ↔ 5" an emoji | Fault in the audit | Unicode lists the arrows U+2190 to U+21FF, like ©, ® and ™, as pictographs, though they draw as text unless the emoji selector U+FE0F follows. The rule lets them through without it. Both cases planted on the faults page |
| Corridor | The label's example was its placeholder, which disappears on typing | The app against a rule | A hint, "Such as Crawlway or Secret passage" (P9.5) |
| Map tab | The number size was a number box, which changes on a scroll and reports nothing for text that isn't a number | The app against a rule | A text box with `inputmode="numeric"`, its range in a hint, and the system's live validation (`data-ds-validate`). A size out of range stays in the box with its error until it is put right, and the map keeps the last good one |
| Background tab | The background's thumbnail was a plain picture with its own stylesheet | The app against a component | The system's Preview, `class="large"`: it opens the picture in the viewer |
| Background tab | An upload that failed showed its error in the tab | The app against a component | The status line's alert, as the menu's upload does since slice 2 |
| Every panel | The back link, "← The Drowned Abbey settings", was a link-styled button | The app against a component | The list-detail's back button: an arrow and the level's name, first in the header. Focus then goes to the level panel's heading, since the button it was on is gone |
| Reference page | Chrome stopped answering for 15 s in three of about a dozen runs of the reference page, once after the tooltip tests at 800 × 600, and one run missed the status line's change. The seven runs after them, the whole suite among them, passed | Intermittent, not traced | Open. Seen first after the colour field came in, which the tests never open |
| Inspector at 1300 and 820 | With the frame moved, 31 runs fail the grid check: the old number badge, still fenced in the new header, is 36.39 px high, and everything under it, and below 840 px the map's pane above it, is off whole pixels | Known, until slice 4 | The exception stays, its reason now names the badge |

### The proofs of slice 3

| Proof | Result |
|---|---|
| Keys | Real key presses, 26 checks. A press on an inspector tab leaves it selected and focused. Right, Left and End select at once and wrap, the panel is named by the selected tab, and R on a tab picks no tool. Tab goes from the tabs into the panel. An arrow in a radio group changes the map's setting at once, and Undo puts it back. A number size in range is saved as it is typed, and one out of range stays in the box with its error, described after the hint, while the map keeps the last good size. Typing a good size clears the error. Enter in a text box sends nothing. A corridor's door radio puts a door at that end, and Right moves on to a locked door. Escape in the corridor's label goes back to the map. The back button names the level and takes the focus to the level panel's heading. The slice 1 and slice 2 proofs pass too |
| The print | The seven printed pages match the old print pixel for pixel |
| The visual tests | 29 screens and 37 runs, every one enforced and clean, with two new screens: a number size out of range, and the Background tab of a level without a picture. Every picture looked at |

### Slice 4: the Room and Level panels

Everything in the inspector is the system's now, and no fence is left in it. A room's and a level's long text is edit in place, a mention is the system's completion, and the lightning bullet is the system's icon. The numbers are fields in the Details tab, and the panel's heading says "Room 5" or "Level 1". Adversaries and event tables are panels, the level's rooms a list, and a room's links a list and a table, with a combobox to add one.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Room, Level, adversary | A room's description, a level's introduction and an adversary's abilities had Write and Preview buttons over a text box of Markdown | Owner decision, 2026-12-21 | Edit in place. The view shows the text formatted, mentions as links to their rooms, and Edit or a press on the text opens the box |
| Room | A mention's list was the app's own listbox, matched by the app. The system's completion asked only a server, and Mapmaker has none | Gap | `data-ds-complete-list`: completion offers the choices a list on the page holds, filtered as the user types. Mapmaker keeps one hidden list of every room but this one. The match is the system's: each word typed finds the start of a word in the choice, where the app's matched any part of a name, so "ate" no longer finds Gatehouse |
| Room | With text the app formats as it is typed, the formatted view never came back on leaving: the script waited for a change to the view that had already come | Fault in the system | Edit in place notes a change to the view made while the box is in use, and on leaving shows the view at once |
| Room | The lightning bullet was the app's own drawing of a bolt, in the place of the bullet | Gap | Tabler's `bolt` in the sprite, and `class="icon bullet"` on an icon first in a list item: it hangs in the bullet's place, centred on the first line |
| Room, mention | `[[s` offered "9: Abbot’s Lodging": the s after the apostrophe counted as a word | Fault in the system, caught by eye | A word keeps its apostrophe, and the apostrophe is left out when comparing, so a straight one typed finds a curly one in a name |
| Room | Leaving the description from the Lightning bullet button left the text box open for good: the script looked only at the focus leaving the text box itself | Fault in the system, caught by the key checks | Edit in place finishes when the focus leaves the box, from the text box or from one of its own buttons |
| Room | The view still didn't come back: React took the Lightning bullet button out of the page as the focus left it, before the event reached the script, and a button out of the page belongs to no field | Trap for React apps | The button stays in the page, hidden while the text isn't edited. In the playbook's traps |
| Reference page | A button of a field's own that starts a mention opened the list, and the press closed it again at once | Fault in the system | A press elsewhere closes the list only when it takes the focus from the text box. The live example has such a button, Mention a room |
| Room, Level | A room's and a level's number was typed into a badge in the header | Owner decision, 2026-12-21 | A Number field in the Details tab, its range in the hint, checked by the system's live validation on leaving. The headings are "Room 5" and "Level 1". The grid exception for the badge is gone |
| Every screen at 820 | With the badge gone, 7 runs still failed the grid check: the map's pane and the inspector under it were 437.30 and 401.70 px high | Fault in the system | Stacked panes in a tool shared the height in proportion to what each held, so both ended on fractions of a pixel. The supporting pane now takes what it needs, up to half, rounded down to a whole pixel, and the content takes the rest. A test on the layout page fills both panes |
| Event tables | A result was a text box, which cut a long result off, and an empty one showed nothing at rest | The app against a component, found by the audit | Each result is the cell editor for a long value, a `textarea rows="1"` that wraps, with the dash for an empty cell, in a table of longer text |
| Reference page | The copy check called the empty cell's dash, `placeholder="–"`, a spaced en dash: it reads each attribute's text among blanks | Fault in the audit | The rule asks for a word on either side of the dash. The faults page has a spaced dash in a sentence, which is reported, and a dash alone in a cell, which isn't |
| Event tables | The results then wrapped beside a Roll column as wide as they were: with no width of their own, the columns shared the table by their headers | Gap, caught by eye | The column of a long value's cell editor takes the width the other columns leave, as a long name does. An example on the field page, raffle prizes by ticket |
| Room, Links | The combobox to add a link, `class="full"`, was only as wide as the label above it: a form in a panel was as wide as its content | Fault in the system, caught by eye | A form fills its panel, as a list does, so a control that fills its row reaches the panel's edge. The panel example has such a form |
| Adversaries, Event tables | Each adversary and event table was a bordered card, ordered and removed by icon buttons | The app against a rule | A panel each, its name or title edited in place as the heading, and Move up, Move down and Remove in words at its end, each named with what it moves. The system's Reorder is not used: its script moves the items in the page itself, and React owns Mapmaker's page. Left open |
| Adversaries, Event tables | Examples were placeholders, gone on typing | The app against a rule | Hints: "Such as STR 10, DEX 12, WIL 8, 4 hp", "Such as a new room, loitering or noise" (P9.5) |
| Event tables | The die was a select of six | The app against a rule | Chips in a row (P10.6). A smaller die drops the rows past it at once, and the status line says so, as since slice 2 |
| Rooms tab | The level's rooms were the app's own list of buttons | The app against a component | The system's list: the room's number and name, and its adversaries as a line under it |
| Room, Links | A room's links were the app's own list, with a label box and a remove button on a level link's line, and the room to link to was a select grouped by level | The app against a component | The corridors on its level are a list that opens each room. The links to other levels are a table, the label edited in its cell and a remove icon button at the row's end. The room to link to is a combobox, which has no groups, so each option names its level: "19: Bone Chute Landing, The Undercroft". Add link with no room chosen says why above the box |
| Print | The printed key used the inspector's list of links, which drew both the editor's and the print's | The app's own | The print has its own copy, the read-only half, unchanged. The seven printed pages match pixel for pixel |
| Mapmaker's model | The app's own matching of mentions, `roomSuggestions` and `mentionAt`, is no longer used | The app's own | Left for the clean-up in slice 6 |

### The proofs of slice 4

| Proof | Result |
|---|---|
| Keys | Real key presses, 40 checks. A room's number in range moves the room at once and the heading follows. One out of range stays in its box with its error on leaving, and the map keeps the last good one. Edit opens the description with the focus in it and the Lightning bullet beside it. `[[` lists every room but this one, Enter writes the mention by number, and the map stores it by the room's id. Tab goes to the Lightning bullet, a second Tab leaves, and the formatted text is back at once, its mention a link to the room. The bullet marks the caret's line, the focus stays in the text, and the text box's own undo takes it away. Add adversary focuses the new name, Move up and Remove work and are named with the adversary. A level's number moves the level. A smaller die drops its rows and says so, Undo brings them back, and the dice are a radio group. Enter in a result adds no line. A room in the level's list opens it. Add link with no room says why, choosing one clears the error, the new link's label takes the focus, and its remove button removes it. The key checks of slices 1 to 3 pass too |
| The print | The seven printed pages match the old print pixel for pixel |
| The visual tests | 30 screens and 38 runs, every one enforced and clean, with no grid exception left. Room preview became room edit, the description opened, and the link picker's error is new. Every picture looked at |
| The other apps | All four pass against this working copy |
| Unit tests | 120, with mentions as links and the editor's own bullet |

### Slice 5: what sat on the map

Nothing floats over the map any more. The options of a tool and the palette of objects are panels in the inspector, the tips over marks are the system's tooltip, and the backdrop is drawn in tokens. The old stylesheet is gone, and with it the last fence and both of its exceptions in the visual tests.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| The pen, Corridor and Image tools | Their options floated in a bar over the map, against P7.14 | Owner decision, 2026-12-21 | The inspector shows them under the tool's name, in the same fields as a scribble, a corridor and the Background tab have |
| Every tool with options | A tool can be picked while something is selected, and the inspector has room for one of the two | App decision | The later one shows: picking a tool shows its options, selecting something shows its panel. The way back from a selected thing leads to the tool's options while such a tool is in use, and from there to the level |
| Objects | The palette floated over the map's left side | Owner decision, 2026-12-21 | A grid of pictures in the inspector |
| Objects | A choice of pictures was missing. Partyboi had noted it too | Gap | `fieldset class="pictures"` in `choice.css`: each choice is a label with its input, a picture and its name, in columns of one width. It keeps the radio button in the corner, has no box of its own at rest, and takes a chip's tint and edge when it is on. An example, waveforms, and five tests |
| Objects | The Objects tool selects what it places, so the object's panel would have replaced the palette after every press on the map | App decision, to confirm | The palette stays, and the placed object's rotation and size come under it, headed “Selected: Door”. Before, both were in view as well, one over the map and one beside it. With the name alone as the heading, “Door” read as one more field label |
| Objects | Each picture sat on a fixed beige, whatever paper the map had | Changed in the app | The picture draws the map's own paper under the object, so it looks as it will on the map |
| Notice and adversary marks | Their tips were the app's own, placed by hand beside the mark | The app against a component | `data-ds-tooltip` on the mark: the system's tooltip works from a part of a drawing as from a button. A room's notices are one line now, “Room 11: missing title, missing description”, and the tip opens after the system's half second |
| The map | Its backdrop had colours of its own | The app against a rule | The sunken grey with dots in a button's edge colour, from tokens, in `app.css`. The first try took a control's edge for the dots, and at 18% they ran together into a dark mesh that outweighed the map: seen in the pictures, not by any check |
| Every screen | The audit took the map for a component of the system and its backdrop for a restyle (H10), on all 41 runs | Audit | The one rule of the system that reaches the map only sizes it: what isn't a toolbar fills a flush pane. The audit already set such rules aside when they reach every child, and now also when they leave some out. The faults page holds the clean case, which fails without the change |
| Every test run | Chrome sometimes did not start or answer, and timing checks failed by chance | Tests | Browsers of earlier runs were still open: a script that dies, as when `head` closes its output, left its Chrome behind. The component tests and the audit's runner now close it however they end. Whether the leftovers caused every such failure is not known |

**Proofs.** 41 visual runs with no finding, and every picture looked at. 26 new checks with real keys and presses: tool and selection taking turns in the inspector, the way back, the palette by arrow keys, two objects placed in a row, the tips under the pointer, the wheel over a mark, and no tip while an adversary is dragged. The earlier slices' key checks pass too. The 7 printed pages differ in no pixel.

**Left open.** In a narrow window the inspector grows when an object is placed, since its fields come under the palette, so the map's pane loses about 60 px of its height at the bottom. The map itself stays where it is.

### Slice 6: the clean-up

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| The print | The app bundled its own Barlow Condensed, which only the names in the print's key still used, and the system's fonts declare the same family | Clean-up | The package is gone and the print takes the system's files. The seven pages still match the old print pixel for pixel |
| Mentions | Three functions behind the old list of mentions had no caller left | Clean-up | Deleted, with their test. Five other functions nothing calls were like that before this work, and stay |
| Visual tests | The suite ran only by hand | App decision, to confirm | `npm run check` runs the unit tests, the build and the visual tests, and a new workflow runs it on every push to any branch and keeps the report for 14 days. The plan put them in `npm test`, which the deploy runs too: a Chrome that doesn't start would then hold up a deploy, so they stand beside it |
| README | Its usage section described the old controls: the number badge, tabs under the map, Write and Preview | Fault in the docs | Rewritten with slice 5 for the controls as they are now, with the design system, the submodule and the checks |

**Proofs.** `npm run check` against the pinned commit: 119 unit tests, the production build, and 41 visual runs with no finding. The five slices' key checks, 128 in all, pass again on the finished app. After the push the workflow ran on GitHub, with the design system fetched at the pinned commit: the same tests and 41 clean visual runs in Chrome on Linux, in half a minute, with the report kept.

**Merged and deployed on 2026-12-21.** The deploy's checkout fetched the submodule, the first time from main. On the published page every file answers, a room can be drawn and named, and the map survives a reload.

### After the integration: what is chosen

The owner, trying the deployed editor on 2026-12-22, found the Objects palette odd and the marks of what is chosen uneven. The research behind the changes is in [forms-validation](../research/topics/forms-validation.md#marking-what-is-chosen).

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Objects | The radio button in each picture's corner looked strange beside a large picture, though fine in a chip | Owner decision, 2026-12-22 | `fieldset.pictures` draws no radio button for one choice. It stays in the page for the keys, a screen reader and the form. The chosen picture has the tint and a heavier name, as a tool in use or a tab. Pictures where several can be chosen keep their tick boxes, now with an example and tests |
| Every screen | Some selected things had an edge and some not: the tool and the object did, the level tab didn't | Owner decision, 2026-12-22 | The owner's rule, now in P13.13: an edge only on what looks like a button before it is chosen. A toggle button and a chip that is on keep theirs. A tool in use, an Icon button that is on, a chosen picture and the active row of a combobox or the command palette have the tint alone |
| Snap and every chip | A button that is on looked flat rather than pressed | Owner decision, 2026-12-22 | A new token, `shadow.pressed`: a small shadow inside a toggle button or chip that is on, a step stronger than a text box's, settled by eye in both themes. It only adds to the tint and edge: a pressed-in look alone was misread most of all in one study |
| Tool rail | A heavier label on the tool in use widened the rail by a fifth of a pixel when the widest, Rectangle, was pressed, and the map moved | Eye and a new check | The tool's label darkens from muted grey and keeps its weight. A check presses every tool and measures the rail |
| Every screen | In forced colours the tint vanishes, so nothing marked a tab, a tool or a picture as chosen. The first fix, the user's highlight colours, laid the browser's plate behind the words, and they vanished | Gap, found by eye | One rule in `base.css` gives every selected, current or pressed thing the highlight colours, unforced, with its words in the highlight's text colour |

**Proofs.** On the reference page, 1,339 checks pass, with new ones for the tool rail, toggles, chips, both kinds of pictures and moving nothing. On Mapmaker against the working copy: all 18 objects chosen in turn with nothing moving, the arrow key moving the choice with the ring round the picture, Snap held down, and forced colours marking the tab, the tool and the object.

**Left open.** On the inspector's grey, a picture under the pointer is only 0.03 lighter (OKLab) than the chosen one, so the two look alike apart from the heavier name. Tabs and navigation already had this. At 820 wide, a tool with options moves the map as its panel opens, as before this change.

## What the design system gained

From the six slices, some 80 findings.

- **New components:** Tabs, a tool rail (a vertical toolbar of icons above words), a pane body for a drawing that pans itself, a colour field, and a choice of pictures.
- **Completion** from a list the page holds, with no server, and names with an apostrophe found whichever one is typed.
- **Edit in place** for text the app formats as it is typed, and a way out through the field's own buttons.
- **Menus:** a press outside only closes the menu, a menu opened by the pointer shows no focus ring until a key moves, it opens on whole pixels, and focus goes back to a drawing.
- **Tables and panels:** the column of a long value takes the free width, a wrapped one-line text area is no oval, and a form fills its panel. Two stacked panes share a tool's height on whole pixels.
- **Icons:** five for the tools of a drawing and a lightning bolt, and an icon in the place of a list item's bullet.
- **Audit checks,** with planted faults: an oval (A4), and a menu item's text against its focus ring (C11).
- **Audit faults fixed:** print-only rules, arrows taken for emoji, a dash alone in a cell, and a page's own drawing taken for a component.
- **The test runner:** right-click and long press, hover and drag, touch at a tablet's width, print screens, `audit/compare.mjs` for before and after, and a browser that closes however a run ends.

## Left open

- **For the owner to confirm:** the single-key shortcuts work only while the focus is in the map's pane. Zoom in and out are icons without words, on touch too. The palette stays open after an object is placed. The checks run beside the deploy and don't hold it up.
- **A tablet on its side, or a low window:** at 820 by 900 the tool rail scrolls, with its last tools cut off, and placing an object takes about 60 px from the map's pane.
- **Missing from the system:** a status message with an Undo button, a menu bar, and reordering for a page drawn by script. Mapmaker has a sentence that names the key, two menus, and Move up and Move down in their place.
- **Not tried on a device:** every touch check ran in Chrome's emulation. A long press on iOS is the one most in doubt.
- **An intermittent failure:** Chrome sometimes does not start or answer in time. Leftover browsers are one likely cause, now fixed. Watch whether it returns.
