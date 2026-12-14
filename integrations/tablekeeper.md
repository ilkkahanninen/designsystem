# Tablekeeper

The first app to take the design system into use. Tablekeeper is a prep tool for tabletop game masters: server-rendered pages (Kotlin, Ktor, Pebble, htmx), many forms, tables of records per campaign.

## Decisions

| Decision | Choice | By |
|---|---|---|
| Density | Comfortable | Owner |
| Accent | Green since 2026-12-13. Violet before | Owner |
| Theme | Light only for now. The app has no theme setting. | Claude, to be confirmed |
| Delivery | A git submodule pinned to one commit of the public repository | Owner |
| Visual checks | The audit on every screen at 500, 900 and 1300 px in CI. Screenshots are saved, not compared. | Owner |
| Prints (PDF) | Unchanged. Paper has its own typography. | Claude, to be confirmed |

## Findings

### Before the app was touched: the audit on the design system's own pages

Writing the audit and running it on the reference page and the two example screens found faults in the design system itself.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Reference page | 19 tables of rules were plain tables with the page's own styles, not the table component | Fault | The markdown renderer writes `ds-table`. New variants `ds-table--wrap` (cells wrap and align to the top) and `ds-table--flush` (no outer padding, for running text). The page's table styles are deleted. |
| Reference page | Code inside a caption was 11.25 px, under the 12 px caption size (P8.5) | Fault | `code, kbd, samp, pre` never go under the caption size (`components/base.css`) |
| Reference page | The page restyled a component: `.ref-switch .ds-select { inline-size: auto }` | Gap | New `ds-select--auto`: a select as wide as its longest option |
| Reference page | The current width class was marked with the page's own row tint | Gap | A table row with `aria-current="true"` looks like a selected row |
| Reference page | Two captions ran to about 125 characters a line (P8.6) | Fault | Captions keep to the 80 character measure |
| Layout screen | The app title link was 20 px tall beside other targets (P5.1) | Fault | `ds-shell__title` is a 24 px target |
| Layout screen | The edge-to-edge splitter is 9 px across, under the 24 px of P5.1 | App decision | Kept, as the convention of desktop tools, with the arrow keys as the other route. Recorded in the splitter's rules. The audit asks for 8 px under a mouse and 24 px under a coarse pointer. |

### Wiring and the visual test suite

The app pins the design system as a submodule, and its build copies `dist/`, `fonts/` and `components/*.js` under `/static/ds`. `-PdesignSystem=../designsystem` builds against a working copy, so a change here can be tried before it is committed.

A second page layout, `shell.peb`, is built from the app shell. A template moves by extending it in place of the old layout, which keeps the old stylesheet to itself. Nothing bleeds from one to the other, and the old layout goes when the last page has moved.

The first run of the visual tests, before any screen moved: 35 screens at three widths, 22,870 findings. Most are one finding for each rule of the old stylesheet on each page.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| All | Docker's build context and CI's checkout need the submodule | App decision | `COPY designsystem` in the Dockerfile, `submodules: true` in both checkout steps |
| All | The audit is an ES module, and a test injects it into a page it doesn't own | None | It works as written: injected as a module script, it sets `globalThis.dsAudit` |

### Slices

#### 1. Sign-in pages: log in, sign up, change password, the user menu

Seven screens are enforced: each form, each with its errors, and the user menu open.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Sign up, change password | The server reported one error at a time, with no field | App decision | The server now gives every error at once, by field. The templates render the error summary and the error at each field. |
| Log in | A wrong name or password belongs to no one field | Gap | New rule and style: such an error is a list item with no link in the summary |
| All three | The page heading sat right on the form, and the line under the form right on its button. The audit passed it. | Gap, audit gap | New `ds-page`: a page's content in one column, a group gap apart. New audit check `spacing` (C4, C10): a heading, a form or a table never touches the block above or below it. Planted fault added. |
| All three, at 500 px | The status line sat 56 px above the window's bottom edge, clearing a navigation bar the pages don't have | Fault | The shell clears the bar only when it has navigation. Seen in the screenshot, with no test of its own here. |
| User menu | Log out is a POST, and a form inside the menu breaks it | Gap (docs) | Documented: a submit button with the `form` attribute, and the form beside the menu |
| User menu | Must open before the script loads | None | `popovertarget` already does it. Now said in the menu's rules. |
| All three | Page titles joined the page and the app with a centre dot, which the copy rules exclude | App decision | "Log in \| Tablekeeper". The design system has no rule for a title's separator yet. |
| All three | A real server form: a full page load, the error summary focused on arrival, and the same page with no script | None | Works as written. This settles part of open question 4. The htmx swap is still to be tried, on the node page. |

#### 2. The shell: navigation, Find, the Create menu, and the first pages inside it

The home page and the list of random tables moved with the shell, since the campaign's navigation only shows on a campaign's pages. Fifteen screens are enforced. The tables page with the Create menu open and with Find open are among them.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Every campaign page | Find searched the campaign's pages on the server as you type. The command palette listed only what is on the page. | Gap | The palette takes a source: `data-ds-palette-source` on its opener. It asks the server while the user types and lists the links it gets back. Nine tests on the reference page. |
| Find | Typing a page's name listed twelve "Create" commands first, each matching one letter somewhere. Seen in the screenshot. | Fault | With a source the list is in three parts: at most four commands that match at the start of a word, the server's results, then the other commands. The last part waits for the answer, so nothing moves under the pointer. |
| Find | "Create: Room" was followed by the menu's name, "Create" | Fault | The palette leaves out the place when the name starts with it |
| Every campaign page | The old header held a trail: app, campaign, page | Gap | New Breadcrumb component, first in the page's content. The app's name is left out, and so is the page itself when the heading under it says the same. |
| Home, Tables | Sections of a page (a table, then "New campaign", then "Import campaign") had one even gap, so no heading belonged to its form | Gap | New `ds-page__section`: a heading close to its content, sections further apart |
| Home | Import takes a file. The system had no file control. | Gap | New `ds-file`: the native control, with its button drawn as a secondary button |
| Home | Three lines of legal text at the foot | Gap | New `ds-caption` for secondary text in the caption size |
| Home | The audit called © an emoji | Audit fault | The legal marks © ® ™ are text. Planted on the faults page as a case that must pass. |
| Tables, with Find open | The audit measured links under the open dialog against the rows of the dialog | Audit fault | Two targets crowd each other only in the same layer: the page, or one open menu or dialog. Planted as a case that must pass. |
| Tables, Home | Two primary buttons: Create in the header and the form's own. The audit passed it. | Fault, audit gap | Create is a plain button. New audit check `hierarchy` (D4): one primary button in a view. A caller names the views of a page with `views`. Planted fault. |
| Home, Tables | A table of two short columns stretched over 1,250 px, its cells 490 px apart. The audit passed it. | Gap | New `ds-table--fit`: as wide as its columns need. Not automated: a check for wide gaps also fired on our own tool screens, where a name at the start and numbers at the end is the convention. Checklist item L6 now names the case. |
| Home, Tables | The node types and the map had icons in the old set under other names. Two concepts were missing. | Gap | New icon concepts `map` and `filter`. The app maps its old names to the design system's until the modules are renamed in the clean-up. |
| Home, Tables | An empty name was refused with a bare line of text on an empty page | App decision | The server returns the page with the error summary and the error at the field. A file that can't be imported is reported the same way. |
| All | A full-page screenshot showed the status line across the middle of a long page, hiding a line of text | Test | The test makes the window as tall as the page before the screenshot. In the playbook. |
| All | While a second copy of the app was started from the same folder, its build replaced the design system files under the running tests | Test | Noted in the playbook: one build at a time in an app's folder. |

#### 3. The campaign page

The page with a table for each kind of page in the campaign. Twenty-five screens are enforced. Ten of them are this page: two games, the Create menu, Find, the More menu, the Delete dialog and its page, a filter typed in, a name saved and a name refused.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Campaign | The name saves as you leave it. The old page flashed the field green and said nothing. | Gap | New `autosave.js`: the field is marked for a second, the status region says "Name saved.", and a failed save marks the field and alerts with the reason (P2.9, P4.5, P1.5). It follows htmx by itself. Ten tests on the reference page. |
| Campaign | The title is edited in place | Gap | New `ds-input--heading`: a text box in the heading's type, inside the `h1`. It keeps its edge. |
| Campaign | The first version of that title box ran across the whole page. The audit passed it. | Fault | The box is at most 32 em wide. Left to the eye (checklist L6). |
| Campaign | A title with the page's actions beside it | Gap | New `ds-page__header` and `ds-page__actions` |
| Campaign | A dead character's row is greyed, and a minor location sits under its landmark | Gap | New `ds-table__row--muted` and `ds-table__row--child` |
| Campaign | Delete asked through the browser's own confirm box | None | The Confirm dialog as written: the menu's link leads to a page that asks the same question, and the script opens the dialog instead |
| Campaign | An empty name was dropped without a word | App decision | The server refuses it with status 422 and the reason, which autosave shows |
| Campaign | The More button's icon was missing: the template named an icon the sprite doesn't have. The audit passed it. | Audit gap | New audit check `icons` (I1): every icon's symbol is in its sprite. It also found a wrong icon name on the audit's own faults page. Planted fault. |
| Campaign, at 900 px | The rail broke "Inspiration" after its tenth letter. The audit passed it. | Fault, audit gap | The rail is as wide as its longest label, from 72 to 104 px. The audit's `overflow` check now reports a word broken in the middle (E10). Planted fault. |
| Campaign, at 500 px | A table's sticky header was drawn over the navigation bar at the bottom of the window. Seen in a screenshot. | Fault, audit gap | The shell's bars stack above what scrolls under them. New audit check `layers` (G10), proven on Tablekeeper with the old order put back. New checklist item G10. Planted fault. |
| Campaign, at 500 px | The audit measured a link at the foot of the page against the navigation bar fixed under it | Audit fault | A bar that stays in the window is a layer of its own, as an open menu is. Planted as a case that must pass. |
| All, with a menu open | Making the window taller for the screenshot closed the menu | Test | With a menu or dialog open the screenshot is of the window as it is. In the playbook. |
| Campaign | Each table's Create button said only "Create" | App decision | "Create landmark", "Create NPC": the type's name as it reads in a sentence |
| Campaign | Print was a link beside the type line, which the navigation now makes redundant | App decision | Print moved into the More menu, and says it opens a PDF in a new tab |

#### 4. The node page, with a session's debrief

A page of any type: its title, its fields, long texts, links to other pages, and on a session the debrief. Fifty-four screens are enforced. Twenty-nine of them are this page: one of each type in two games, and a landmark in nine states (the More menu, the Delete dialog and its page, notes being edited, a mention being completed, notes saved, a link search, the Create linked page menu, a title refused).

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Node | Long texts show formatted until clicked, then as a text box. The old page gave the keyboard no way in. | Gap | New `inplace.js`, Edit in place: an Edit button is the route for the keyboard, a press on the text works too, and the view comes back when the app has formatted the saved text. Text that could not be saved stays in its box. Twelve tests. |
| Node | Typing `[[` in notes offers pages to mention | Gap | New `complete.js`, Completion: a marker, a server address and a fragment of choices. Keys as a combobox's. Nine tests. |
| Node | Text areas grew with their text by a script | Gap | New `ds-input--grow` and `ds-input--line` (one line that wraps, where Enter sends the form). CSS where the browser can, `forms.js` where it can't. |
| Node | A Random button beside a field | Gap | New `ds-field__row` |
| Node | A beat's kind and text side by side under one legend | Gap | New `ds-fieldset--row`. Everything else is one column (P10.1). |
| Node | Links to other pages, each with a remove button, in groups | Gap | New `ds-list__row`, `ds-list__label`, and a `button` as a `ds-list__item`. A row that is not the way to open the thing holds an ordinary link. |
| Node | The page's heading sits above two panes, and the main one has no heading of its own | Gap in the rules | Panes: on a page, the page's own heading can head the main pane |
| Node, under 840 px | The links pane went under the fields at full width, and each remove button sat 700 px from its name. The audit passed it. | Fault | A supporting pane under the content keeps the fixed pane width (P7.1). The layout screen's test is updated. Left to the eye (checklist L6). |
| Node | A text box showed "Owes the [[Plague maze" and cut the rest off. The audit passed it. | Fault, audit gap | `ds-field__row` takes the field's width. The audit's `overflow` check now reports a value that doesn't fit its box (E11). Planted fault. In Tablekeeper every free-text field is one line that wraps. |
| Node | The audit measured the hidden words inside the Edit button at half a pixel | Audit fault | The whole-pixel check leaves out text clipped away for a screen reader. Our own reference page failed before the fix and passes after. |
| Node | The audit read the user's notes, and a text box's value, as interface copy | Audit fault | The copy check leaves out what is in a `textarea`. Planted as a case that must pass. Tablekeeper's audit call lists two exceptions with reasons: the user's formatted text, and a game's rule texts. |
| Node | Every link search result said "Choose how to link it" | Fault | The line is gone. A result with one way to link says which. |
| Node | A linked values table had no name | App decision | Its caption is the link it comes through, such as "Connects" |
| Node | An empty title was dropped without a word | App decision | The server refuses it with status 422 and the reason |
| Node | Delete asked through the browser's own confirm box | None | The Confirm dialog, with a page that asks the same question |
| Node | "Add new" was up to seven buttons in a row | App decision | One "Create linked page" menu in the links pane's header |
| Node | A slot's empty choice read "— Pool —" | App decision | "Nowhere" |
| Session | The debrief showed errors in a list of its own, and asked before taking a thing from a character | App decision | Every control is an autosave form: the status line confirms and says why a change is refused. Taking a thing from a character can be undone by adding it again, so it no longer asks. |
| Session | A dead character's debrief row was greyed | App decision | Not carried over. The Dead box beside the name says it. |
| Node | Hints on choices are browser tooltips (`title`), which touch and the keyboard never show | Open | Not settled. The design system has no hint for one choice among several. |
| Visual test | Pressing End before typing stopped the mention list from opening in headless Chromium on macOS | Test | The test types without it. Not looked into further. |

#### 5. A table's page, the maps and a game's view

The last pages on the old layout. Sixty-seven screens are enforced and none is report-only. New here: a table's page with its Delete question, a refused name and a save, the campaign maps of two games, a place with the keyboard's focus, a campaign with little to draw, a dungeon's own map, and Heart's Inspiration view with and without characters.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Table | An autosave form had no way to be sent with scripts off, though the components promise that every control works without them. Slices 3 and 4 shipped such forms. | Fault in the system | New `ds-autosave__save`: a submit button every autosave form holds, shown only with scripting off. The audit's `components` check reports a form without one (M4), with a planted fault. On its first run it found the campaign page's name form, moved two slices earlier. |
| Every autosave form | The app answered a plain post with a page part meant for a script | App decision | A plain post goes back to the page it came from. Smoke tests cover a slot, a table and the campaign's name. |
| Table | A browser test with scripts off found that the Save button stored a table's lines with other line breaks than a script's save does | Fault in the app | Every posted form arrives with one kind of line break. The test saves a table and a page's title with scripts off and compares what is stored. |
| Map | Nothing held content wider than the page except a table's region | Gap | New `ds-scroll`: a named, focusable region that scrolls |
| Map | The old map was fitted to the window, so in a 500 px window its place names were 6 px. The audit read no text inside a drawing. | Audit gap | The `type` check measures a drawing's labels at their size on the screen (E4). A planted fault, and a drawing at its own size as the case that must pass. |
| Map | A region that scrolls sideways and takes no focus is out of the keyboard's reach | Audit gap | The `overflow` check reports it (L5, P1.4). Planted fault. |
| Map | The drawing was a whole page, 1400 by 990, around three places | App decision | On screen it is cut down to its places and drawn at its own size. The print keeps the page. |
| Map | Colours and type came from the print | App decision | The drawing's parts carry classes, and `app.css` gives them tokens. Places take the accent, where they were red. The values in the markup stay the print's. |
| Map | Tier names in capitals, nothing at all for an empty map | App decision | Names as written. An empty map says which kinds of page it draws. |
| Map | A place drawn without a name (a Heart delve) names itself in a hover tip only | Open | Not settled. Touch and the keyboard never see it. |
| Table | Twenty-eight tick boxes in one column | App decision | A group for each kind of page, with its fields in a row |
| Table | An emptied name was dropped without a word | App decision | Refused with the reason, as a campaign's and a page's are |
| Table | Delete asked through the browser's own confirm box | None | The Confirm dialog, with a page that asks the same question |
| Inspiration | Two columns of cards | App decision | Sections under their headings, in one column |
| Inspiration | A linked page's summary came joined with centre dots, as the print wants it | App decision | Commas on screen |
| Inspiration | Straight apostrophes in the games' own texts | App decision | Real ones in the two game files, 17 places, for screen and print alike |
| Node | A layout class I added to the title's form made its box 6 px too narrow for a long title | Caught | The audit's cut-off value check from slice 4 reported it before I looked. The class is gone. |
| Tests | Two answers to an autosave, the old and the new | App decision | One. The old answer and its error list are gone. |

#### 6. The clean-up

With every page on the new layout, the old one went: its layout template, stylesheet, script, icon sprite and two page parts. Nothing in the design system changed in this slice.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Every page with a type icon | The games named their icons in the old set, and the app mapped six names to the design system's on the way out | App decision | The games name the design system's icons. A game that still names an old one is told the new name when it loads. A new icon is added to the design system first, then to the app's list |
| The app's stylesheet | The test that keeps it to layout and tokens was planned for the start and written last. It passed at once, because the old rules had been kept in a file of their own | Test | `AppCssTest`: no `.ds-` selector, no colour written out, no variable but `--ds-*`, and colours, type, radii and gaps as tokens. Four planted faults, four reported. The playbook now puts this test with the wiring |
| Find | The route had two answers, one for the old header and one for the palette | App decision | One answer: plain links |
| The app's own notes | Its UI rules described the old buttons, menus and icons | App decision | Rewritten to point here: the principles, the components' rules and the checklist are the app's UI rules |

#### 7. After the move: balance and liveliness, judged on a full campaign

With every page moved, the owner looked at the app and found two things the audit and the screenshots had passed: the campaign page was lopsided, with small tables down its left edge, and the Inspiration view was plain. Both were judged until then on a campaign with one row in each table.

The ideas were checked against the research map first, then built as variants on a campaign of 89 pages and shown side by side at 900, 1300 and 1700 px. The owner chose from the pictures. Nothing in the research tests two columns as such. It supports order, balance and a window that is not half empty.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Campaign page | Eleven tables, each as wide as its own content, ended at eleven edges. `ds-table--fit`, added in slice 2 for one short table, was the wrong tool for tables that follow each other | Fault | `ds-table--lead`: each table fills its column, the name column has one width in all of them, and the other columns stay beside the names. Rule P7.16 |
| Campaign page | The audit passed the ragged edges | Audit gap | The `edges` check (B16), with a planted fault. Run on the pages as they were, it reported all ten campaign screens |
| Inspiration, home | A long page left more than half of a wide window empty, and the audit passed it | Audit gap | The `balance` check (D2), from 1600 px, with a planted fault. Run on the pages as they were, it reported Inspiration, and the home page once that was captured at 1700 px |
| The visual tests | One row in each table, and no window wider than 1300 px | Test | A full campaign as a second fixture, and screens at 900, 1300 and 1700 px for the pages with tables |
| Campaign page | Create sat under each table, a row of its own for every section | Gap | `ds-page__section-header`: the action at the end of the heading's line |
| Campaign page | A wide window had no use for its width | Gap | `ds-page__split`: short lists in a side column from 1600 px. Sessions, Factions and Facts go there |
| Campaign page | Two equal columns, the owner's first idea, were tried: half the tables did not fit half a window, so their cells wrapped to two and three lines | Owner decision | Not used. A main column and a side column keep every row on one line |
| Campaign page | A table of one column showed a Name header under a heading that already named it | Gap | `ds-table--list`: the header is kept for screen readers and hidden from view |
| Campaign page | In my first build the last column took the spare width, so a number sat 500 px from its row | Fault | An empty cell after the last column takes the spare width and carries the row's rule |
| Campaign page | In one column, Factions now comes after the wide tables, with Facts | App decision | A section belongs to one column at every width, so the order in one column is the markup's |
| Inspiration | Headings and bullet lists down the left edge, with nothing to set one calling off from the next | Gap | Sheet and Terms: a row under a rule for each calling and class, its name in a narrow column, beats and fallouts as labelled lines. Two sheets side by side from 1600 px (`ds-page__split--even`) |
| Every page with a type icon | Pages of names and text had no colour but the links | Owner decision | `ds-icon--accent` for the icon of a kind of record. One accent for every kind. A hue for each kind was shown and not chosen, and so were counts beside headings |
| Home | With the new check it was reported at 1700 px: a list and two forms in the left third | Fault | The list on the grid, and the two forms as a side column when there are campaigns to list |
| The full fixture | The audit read straight apostrophes in the campaign's own names as the interface's copy | App decision | The fixture is ours, so it has real apostrophes. A user's text will not. See Left open |
| Inspiration | A game's class text says "unleash", which the copy check reads as marketing voice | App decision | An exception for the game's rule texts, with its reason |
| Reference page | Its own list style reached into an example and indented the list in a sheet | Fault | The reference's list style stops at an example |

### After the integration: the first identity

The app took the system's first identity on 2026-12-13, and its accent changed from violet to green on the same day. The app changed one line, the accent's stylesheet in the shell.

| Finding | Kind | What happened |
|---|---|---|
| A change of accent was one line | Tried and kept | The greys, the header's ink, links, the selection, the kind icons' tiles and the places on the map all followed, because each comes from the accent's stylesheet. All 70 screens stayed clean |
| The new look needed no change in the app | Tried and kept | Rows of tick boxes became chips, row names lost their underline and the title lost its box with the markup the app already had |
| A green accent beside the green of a success | Settled by the system | The green accent and the success colour are one hue in the palette, so the primary button and a success note differ only by the note's icon and words. No screen of the app shows both, and no rule says which accents sit too near a status colour. Settled on 2026-12-14: success is not a protected colour, because it warns of nothing, so the shared hue is allowed. The build keeps accents clear of danger and warning only |

On 2026-12-14 the system's palette was remade and each accent gained a complement. Green stayed. The app's kind icons moved from `ds-icon--accent` to `ds-icon--kind`, which takes the complement, a yellower green. The old class still works, and the change was one line.

### After the integration: plain markup

On 2026-12-14 the system moved to plain HTML (P12.8): an element or role is the component, and the old `ds-` classes were retired. The app moved in the same work, with no change to how it looks: 33 templates, the app's stylesheet and its tests.

| Finding | Kind | What happened |
|---|---|---|
| A supporting pane under the content kept its side width as its height | Fixed in the design system | Every node page at 500 and 900 px. A short side pane left 180 px of empty space, and a tall one ran over what followed. The rule for a pane of a set width outweighed the rule for a set in a column, which the old classes had ordered the other way |
| A page that is a form was laid out as a form | Fixed in the design system | The table page is one form. Its header shrank to its content and Delete table wrapped under the title. A form that is the page is now laid out as a page |
| A split column that is itself a section took the split's gap | Fixed in the design system | Inspiration's two sections are the columns of an even split. Their headings stood a section gap from their lists |
| A field in a row under one legend lost the layout of a control with a button | Fixed in the design system | A beat's text, named by `aria-label` beside its kind, shrank to its words. The rule now covers a field in `fieldset.row` too |
| A table's caption took the size of small print | Fixed in the design system | The delve's Connects table. The caption keeps the table's size, as it did |
| The notes box had asked to fill its row and never did | Changed in the app | The old class for a full-width box lost to the text area's measure. With the new markup it would have won, so the template drops it and the box keeps its width |
| Groups of links became a heading and a list each | Changed in the app | A linked page's groups are `div`s, each with a heading and a list it names. As sections, the heading touched its list |
| Tick boxes in a list of separate forms lost their row | Changed in the app | A checklist item is a form of its own, so its box can't sit straight in a `fieldset class="row"`. The app lays them out in a grid of its own |
| The styles test reads the reserved names | Changed in the app | It refuses a class from the system's `dist/classes.json` and a rule that restyles an element the system styles. A plant of each failed it |
| A page's first section after a note sits a section gap below it | Settled by the system | The saved and refused states of the campaign's name. A split always did this, and a single column now does the same |
| The same pixels | Checked | Every screen was compared with a picture taken before the move. Apart from the line above, the differences are the select's arrow, drawn by the stylesheet now, and the map, which lays its places out from page ids that change on every import |

### After the integration: pages of one task

On 2026-12-14 the owner found the sign-in pages lopsided: a small form in the top corner of an empty window, in this app and in Partyboi. The audit had passed them, because its balance check covered long pages only.

| Finding | Kind | What happened |
|---|---|---|
| Log in, sign up and change password sit in the window's top corner | Fixed in the design system | `<main class="task">`: the column is as wide as a fixed pane and sits in the middle across, a fixed distance below the header. Its text boxes fill the column. The shell template takes a `main_class` block |
| A short page with no navigation beside it, its content at the start edge | New audit check | D2 now reports it from 840 px, citing P13.1. Run on every app's enforced screens, it found only the account page here once the two sign-in pages had moved. The delete confirmations and the tables pages also sit to the start, but beside the navigation, which holds that edge. The check leaves them alone |

## What the design system gained

From the seven slices, by kind. The findings above say where each came from.

- **Page structure:** `ds-page` and its sections, a page header with actions, a breadcrumb, caption text, a table as wide as its content, tables that share a page's grid, a list of one column, a section's action beside its heading, a side column for short lists, a sheet of rows with terms, muted and child table rows, list rows with an action and group names, `ds-scroll` for content wider than the page.
- **Forms:** an error with no field in the error summary, a file input, a title field in the heading's type, text areas that grow, one line that wraps, a button beside a field, fields side by side under one legend.
- **Saving without a button:** autosave with the saved field marked and the status line told, a refusal that keeps the field marked and says why, and a Save button that shows when scripts are off.
- **Editing text:** edit in place for long texts, and completion from the server on a typed marker.
- **Finding:** results from a server in the command palette, in an order that keeps commands from burying pages.
- **Menus:** an item that posts a form, and a menu that opens before the script loads.
- **Icons:** `map` and `filter`, and the accent for the icon of a kind of record.
- **Rules:** P7.16, a page of several sections on one grid.
- **Audit checks,** each with a planted fault: blocks that touch, more than one primary button, an icon the sprite doesn't have, a label broken inside a word, a sticky header drawn over a fixed bar, a value cut off by its box, labels in a drawing under the caption size, a scrolling region the keyboard can't reach, an autosave form with no button, tables that end at different edges, and a long page that leaves a wide window half empty.
- **Audit false alarms fixed:** © read as an emoji, links measured against an open dialog or a fixed bar, text hidden for screen readers measured as small type, and the user's own text read as the interface's copy.

## Left open

| What | Where it stands |
|---|---|
| Hints on single choices | Browser tooltips (`title`), which touch and the keyboard never show. The design system has no hint for one choice |
| A place on the map with no name | Names itself in a hover tip only |
| The link search | The number of results is not announced |
| A debrief row saved with scripts off | Lands on the character's page, not back on the session |
| Dark theme | The app has no setting for it. Only light was audited |
| The side column's place in the reading order | Sessions comes before the wide tables in the markup, so it is first in one column. In an extra-large window the Tab key therefore starts in the side column, goes to the main column and returns. No one has tried it with a keyboard or a screen reader |
| A user's own straight quotes | The audit reads them as the interface's copy when they are in a fixture. It has no way to tell whose text a name is |
| Forms pages past 1300 px | Only the home page, the tables list and the full campaign's pages are captured at 1700 px |
| Controls no test exercises | Random, Duplicate, linking and unlinking, slots, checklists and the debrief's controls |
| By a person | No one has used the moved app with a screen reader or on a touch device |
