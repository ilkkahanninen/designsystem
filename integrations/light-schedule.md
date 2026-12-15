# A light schedule app

The second app to take the design system into use, and the first that draws its own pages in the browser. It is a private app that schedules the lights of a home: a Svelte single-page app built with Vite, written in TypeScript, with five pages, one of them a drawn day track that is dragged. It was dark only, with its own stylesheet and typeface.

This log holds what the work found about the design system. It says nothing about how the app works inside.

## Decisions

| Decision | Choice | By |
|---|---|---|
| Density | Comfortable | Owner |
| Accent | Cream since 2026-12-14. Orange before, until the system dropped it | Owner |
| Theme | Follows the device, with light and dark to choose in its settings | Owner |
| Delivery | A git submodule pinned to one commit of the public repository, imported through the bundler | Claude, as in Tablekeeper |
| Visual checks | The audit on every screen at 500, 900, 1300 and 1700 px, the narrow ones as touch screens, some on a dark device. Screenshots are saved, not compared. | Claude, as in Tablekeeper |
| The log | Here, without the app's name | Owner |

## Findings

### 1. Wiring, the visual tests, the shell and the settings page

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| All | The owner chose a theme that follows the device. The tokens had light and dark only, and P8.4 ruled the device's setting out | Gap | `data-theme="device"`: light, and dark under `prefers-color-scheme`, with no script and no flash. P8.4 allows it as an owner's decision. Tested on a light and a dark device |
| All | The app's tests run on Node, and the playbook assumed a browser library the app already had | Gap | [`audit/runner.mjs`](../audit/runner.mjs): starts Chrome, opens each screen at each width, runs the audit, writes screenshots and a report. No dependencies |
| All | No screen of any app had been audited as a touch screen | Audit gap | The runner emulates a coarse pointer up to 600 px. The design system's own example screens now run that way in `test-components.mjs` |
| Page example, as a touch screen | The first row of a list table was half a pixel off: it carries two rules, and its height counted one | Fault | That row is one rule taller (`components/table.css`). Found by the first touch run, on the system's own page |
| All | A bundled app has one stylesheet for every page, so the old styles rode along on pages that had moved, and the audit reported 127 findings on a page that had none of its own | App decision | The pages that have not moved load as one lazy part with the old stylesheet. A moved page never carries it. The playbook says so |
| All | The app imports the scripts from TypeScript. Three of them had no import or export, so the compiler took them for global scripts and refused one | Fault | Each is marked as a module. The scripts' JSDoc gives the app its types through `allowJs` |
| All | The README said what an app serves, three folders, and nothing about an app with a bundler | Gap | A section in the main README: the imports, the sprite's address, TypeScript |
| Shell | The app needed an icon for remotes, and later for sunrise and sunset | Gap | `device-remote`, `sunrise` and `sunset` joined the set |
| Settings | Fields under one legend sat 4 px apart, as close as a label to its own box. The audit passed it | Fault, audit gap | Whole fields in a plain `ds-fieldset` are a group gap apart. New check for two stacked fields under 12 px apart, with a planted fault |
| Settings | The time zone box showed the first zone in the list while the form held another. The framework sets the select with no event | Fault | The combobox follows a value a script sets, an option it selects and options added later. Four new checks on the reference page |
| Settings at 1700 px | The side column sat at the far edge of the window, 600 px from the form it belongs to | Gap | `ds-page__split--form`: the main column is as wide as a form, and the side column sits beside it |
| Settings | An option with an empty value means “no choice” to the combobox, so “same as the server” showed as an empty box | App decision | The box shows the zone in effect. The server's own zone is saved as no choice |
| Settings | The page had a Save button for one part and saved at once elsewhere, and two main buttons before the app was set up | App decision | The location saves as it changes, with the autosave marks. The set-up step has the one main button |
| Settings | A wait of up to a minute for a button press on a device showed as text that counted down | App decision | A progress bar that fills, with the seconds left as its amount |
| All | Trouble with the server showed as a block at the top of every page | App decision | It is an alert in the status line until it is over |

### 2. Two pages of lists and settings

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Both pages | The app has standing notes in a page: a warning that something has no effect yet, a page that needs a set-up step first, a page that could not load. The system had the status line and the error summary, and nothing for these | Gap | The Note component: an icon in the tone's colour and plain words, with no box. Five tests on the reference page |
| Days off at 1700 px | A table of two columns in the side column reached 5 px past the window. The side column's rule lost to the shared name width on specificity, so the name could not give way to a long date | Fault | The side column's rule wins from 1600 px, where the column is a pane wide. A test with a long second column fails without it |
| Days off | A tick box with its label in a table cell made each row 12 px taller than the rows of the table above | Fault | A cell that holds a tick box has no padding of its own, as one that holds a button |
| Days off at 500 px | A table with a Remove button in its last column scrolled sideways, and the button waited off screen. The audit passed it, as it should: a wide table scrolls | Gap | The records became a list with the action at the row's end. A list on a page now keeps a pane's width, so the action stays near its name. The components README says when a list is the better form, and the checklist has a line for the eye (L10) |
| Days off | A list inside a folding panel shrank to its text, so its Remove button sat nearer than those of the list above | Fault | A list fills its panel |
| Days off | Seven weekdays on one line wrapped in the side column and left one alone on a second line | App decision | They are stacked |
| Days off | The old page turned every control off while a change was saved | App decision | Changes are sent one after another, each control shows how its own save went, and a tick box goes back if its save failed |
| Days off | The add form kept its button off until a day was chosen | App decision | The button is always on. A refused form says what to fix in the error summary and at the field |
| Remotes | Small coloured tags said how a remote behaves, and one explained itself only in a hover tip | App decision | The same in words, in a list of terms. The name of the program is a link |
| Remotes | The result of an action showed as a notice in the row, with an Undo button in it | App decision | The status line says what happened. The Undo button stays in the row |
| Remotes at 1700 px | One column of sheets left the last two fifths of the window empty for two windows' height | App decision | Two columns of rooms from 1600 px, read down the first and then the second |
| Visual tests | A screen that changed something on the stand-in device left it changed for the screens after it, so a picture depended on which screens ran before | App decision | Each screen's `before` puts back what earlier screens changed. The playbook says so |

### 3. The form for one program

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| The form | A select had no arrow, because the page left the icon out of `ds-select`. It read as a text box, and the audit passed it | Audit gap | A new check (I7) with a planted fault. On its first run it found the same slip in the reference page's own in-place example, which is fixed. Two templates of the first app have it too, to fix when its pin next moves |
| Visual tests | A page with unsaved changes asks before it is left. The run stopped there: every screen after it failed with the browser not answering | Fault | The runner answers that question and waits until the page has been left. Any other dialog of the browser's own is dismissed |
| The system's own tests | A motion test read a turning arrow once, 60 ms after the press. On a busy machine the turn had not started, and the test failed three runs in a row | Fault | The test samples every frame until the turn ends |
| The form | The old page kept Save off until something changed, and showed errors in a notice above the buttons | App decision | Save is always on. A refused form has the error summary and a message at each field |
| The form | “Update scene now” is unavailable while there are unsaved changes | App decision | It keeps its label, and a line under the buttons says why (P10.9) |
| The form | The name was a large borderless box that doubled as the page's heading | App decision | A heading with the saved name, and a Name field with a label and a hint |
| The form | Creating a scene was a row of unlabelled controls under a link | App decision | A folding panel with two labelled fields. Enter in the name creates the scene and does not send the form around it |
| The form | Delete asked through the browser's own confirm box | App decision | The system's dialog, with the verb on the button. It is not the destructive variant: a program is quick to make again (P2.10) |
| The form | Results showed as notices in the page | App decision | The status line |

### 4. The page with the drawn day

One page shows the day as a lane of four steps with handles to drag, and under it each program's light through the same day with a handle for the brightness of each step. It also held the last of the old layout.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| The step dialog | The system had no slider. The app used the browser's own, with a track of its own colours | Gap | A new Slider (`ds-range`): the browser's input with the system's track and thumb, a control high and 44 px under a finger, its value in words beside it, and one input for a scale drawn on the track. That input is `--range-scale`, with no `--ds-` in its name, because the build rejects a `--ds-` name that is not a token |
| The page | Save sat in a bar of the app's own, held at the bottom with a fade behind it | Gap | `ds-page__bar`: the actions of a page that is saved as a whole stay in view, above the status line and the bottom navigation, with a rule from edge to edge. The example page gained a view with fourteen sliders and eight tests for it |
| The step dialog | The dialog's rules covered a question before an action. This one edits one step | Gap | A rule: a short task on one thing may be a dialog, as a form whose one button says Done (P7.14) |
| The day and the programs | The colour of the light at each step is data, set inline. The token check reports every stretch of it | App decision | One exception in the app's run, by name, with that reason. Everything drawn round the light (edges, handles, labels, marks) uses tokens |
| The programs | A test dimmed the steps it was not showing. The step names on the dimmed light fell to 2.5:1, and the audit reported it on its first run | Fault | Nothing dims. The step on the lights has an edge all the way round, as a toggle that is on has |
| Recent changes | The list shows texts the server writes. One had a semicolon and the light's settings were joined with centre dots. The audit reported both | Fault | The server's texts are reworded. Visible copy is also made far from the page |
| The programs | On a phone the handle of the day's last stretch hung over the end of the track. Nothing overflowed the page, so the audit passed it | Gap | The handle stays inside the track at both ends. A check for it would fire on the flags above the lane, which belong outside it, so it is a line in the checklist (B17) |
| The page, not paired | Each of seven programs repeated the error that a note at the top already gave. The audit passed it | Gap | A program's own error shows only when the trouble is its own. A check for repeated words would fire on rows that each say they are off, so it is a line in the checklist (K8) |
| The programs | A brightness was a small pill to drag up and down, with a double click to type | App decision | A press opens a text box for the number. A mouse may still drag. A finger never drags, so the page scrolls under it. The handle is drawn 24 px high and is 44 px to a finger |
| The day | Work day or free day, and which date to show, were two rows of pills of the app's own | App decision | Two toolbars of toggle buttons, and the browser's date box when another date is chosen |
| The step dialog | Unlabelled number boxes with spinners, and a swatch in the title | App decision | Labelled fields with hints. Minutes are text boxes that bring up the number keys. The title is the step's name |
| A program's test | A bordered box with a bar that filled as each step waited | App decision | Words, the progress bar and two buttons, with no box. The end is said in the status line, and a failure stays in the row as a note |
| The programs | Each row carried a tag that said its scene was up to date | App decision | Dropped. A row has words only when something is out of the ordinary: off, fading or an error |
| The page | Save and Revert were unavailable until something changed | App decision | Both are always on, and say so when nothing has changed (P10.9) |
| The app | The old layout, stylesheet and font had no page left | App decision | Deleted in this slice, with the list of files the styles test excused |
| The deploy | The app is copied to its server with every folder named `dist` left out. That also left out the design system's `dist`, which holds its built stylesheets, and the build on the server would have failed. A dry run of the copy showed it before anything moved | Fault | The exclusion names only the app's own build folder. The image build on the server and the running app were checked after the copy |

### 5. The first identity

The app took the system's first identity on 2026-12-13: a page of warm grey, headings in Barlow Condensed, pills and an ink header. Only the pin moved, and one thing in the app's own drawings.

| Finding | Kind | What happened |
|---|---|---|
| A drawn track became a pill and its rounded end cut the first label on a phone | App decision, and a rule the system lacked | The app's tracks used the control's radius, which was 8 px and is now a pill. A track with a time scale is a drawing, not a control of one line. The tracks and the tip over a handle take `--ds-radius-box`. The handles stay pills. `tokens/README.md` now says which radius a drawing takes |
| The audit passed the cut label | Audit should have caught it | The label is inside the track's box, and the box's own corner hides part of it. No check compares text with a rounded corner. Found by eye on the phone picture |
| The current destination's tint could hardly be told from the navigation's grey | Fault in the design system, seen by the owner on the live app | The tint and the band had almost one lightness (0.935 against 0.945 in OKLCH), so only the hue told them apart, and with a warm accent on warm greys the hue did little. The bar beside the tint had carried the mark alone. The tint is now a step stronger in both themes, and the build fails if it comes within 0.045 of any page grey |
| The bar beside a selection | Owner decision | The owner asked for the line beside the selected item to go, on every selection. A destination, a list row and a table row are now marked with the tint alone, and the navigation's label is heavier too. The audit reports a bar beside anything marked as current or selected, with a planted fault |
| No check compared a state's tint with the surface under it | Audit should have caught it | The contrast pairs covered text on the tint, not the tint against its surroundings. The build's lightness check now does |
| The toggle buttons for the kind of day read as chips | Left open | They are buttons in a toolbar, and with pills they look like the system's new chips without a radio button. Moving them to `ds-choices--row` is the app's next step |

### 6. A new palette

On 2026-12-14 the system's palette was remade with a palette editor. Orange was dropped and each accent gained a complement.

| Finding | Kind | What happened |
|---|---|---|
| The app's accent no longer existed | Owner decision | The app's Programs page was set in cream, pink, teal and azure, in light and dark, and the owner chose cream. Its accent is ink on warm greys, so the warm light colours in the day tracks are the only strong colour on the page. The change was one line, and all 92 visual runs stayed clean |
| The kind icon class was renamed | Tried and kept | `ds-icon--accent` became `ds-icon--kind`, in the complement. The app's icon component offered the old class and no page used it. The option is renamed too |

### 7. Plain markup

On 2026-12-14 the system moved to plain HTML (P12.8): an element or role is the component, and the old `ds-` classes were retired. This app moved in the same work, with no change to how it looks.

| Finding | Kind | What happened |
|---|---|---|
| A heading right before any list became a list's group label | Fixed in the design system | The Free days page opens a section with its heading and a list straight after it. The heading turned into small muted print. A section's own heading, its first child, is now left out |
| Any ticked checkbox in a table's first cell tinted its row | Fixed in the design system | The holidays table names each holiday beside its checkbox. Every ticked holiday showed as a selected row. A selection checkbox is now one named by `aria-label`, with no words beside it |
| A progress bar's holder counted as a field | Fixed in the design system | The pairing bar's `div` holds a `label`, so it took a field's full width. The field rules now leave out a `div` that holds a `progress` |
| The app's own classes used names the system now reserves | Changed in the app | `row`, `lead`, `empty` and `wrap` became names of the app's own. The styles test now reads the reserved names from the system and refuses them |
| Four kinds of buttons had visible words and an `aria-label` | Changed in the app | Two Remove buttons, Change and the step flags. The extra words are visually hidden text inside each button, so a screen reader hears what is shown and more (WCAG 2.5.3) |
| App rules that restyled an element the system styles | Changed in the app | A list placed straight in a section, a step flag and the box that takes typed minutes. Each now has an element of the app's own around the system's, which the app places |
| The same pixels | Checked | Every screen was compared with a picture taken before the move. The differences are the select's arrow, drawn by the stylesheet now, a combobox under touch that is as wide as a text box of the same characters, and the caption weight on a list's second line in dark |

### 8. A row of actions from the system

On 2026-12-15 the system gained a row of actions, from another app's compos page: a `div` that holds nothing but buttons, and perhaps a note in small print, lays them out side by side.

| Finding | Kind | What happened |
|---|---|---|
| The app's own `.controls` was the same row, written before the system had one | Changed in the app | Its four rows (the test's Next step and Stop, Save changes and Revert with their note, Pair again and Forget bridge, the cities) are plain `div`s now, and the rule is gone from `app.css`. The audit had found the app's rule restyling the system's row on 40 runs |
| The Save row holds a note while there are unsaved changes | Fixed in the design system | A row of actions may end with a note in small print. Without that the row would have changed its look when the note appeared |

### Tried and kept

- **The scripts on markup that arrives late.** The shell, the forms, the combobox, the dialog and the status line all worked on pages a framework drew after load, with no call from the app.
- **Autosave without htmx.** The three events on the field that changed were enough.
- **The confirm dialog from script.**
- **The app's own styles test on drawing code.** It refused seven things in the new lane and tracks before any screen ran: variables of the app's own without the private prefix, a worked-out radius and an inherited one.
- **The dialog with a form inside.** The browser's own dialog, the system's class and `method="dialog"` were enough for a task with seven fields.

## Left open

- **One of several, as buttons.** The app chooses the kind of day and the date with toggle buttons in a toolbar. The system has chips for this since 2026-12-13 (labels holding inputs in a `fieldset class="row"`), and the app has not moved to them.
- **A handle on a drawing.** The lane's start handles and the tracks' brightness handles are the app's own, built from tokens. The system has no handle to offer.
- **A number field.** Minutes and percentages are text boxes with the number keys. The system has no rule for steppers.
- **States no screen shows:** a program with an error of its own, and a test that failed.
- **A status message with an action.** Undo after an action lives in the row it belongs to, because the status line holds words only.
- **A date field.** The app uses the browser's own date box at a width of its own. The system has no rule for dates yet.
- **Touch on a device.** The emulation measures sizes. It does not show a stuck hover or an on-screen keyboard.
- **The theme switch.** The app keeps the choice in the browser's storage, written before the system had `components/theme.js` (2026-12-15). Moving to its `ds-theme` cookie would make the switch the system's own, read the same way in every app.
