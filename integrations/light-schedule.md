# A light schedule app

The second app to take the design system into use, and the first that draws its own pages in the browser. It is a private app that schedules the lights of a home: a Svelte single-page app built with Vite, written in TypeScript, with five pages, one of them a drawn day track that is dragged. It was dark only, with its own stylesheet and typeface.

This log holds what the work found about the design system. It says nothing about how the app works inside.

## Decisions

| Decision | Choice | By |
|---|---|---|
| Density | Comfortable | Owner |
| Accent | Orange | Owner |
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
| The form | A select had no arrow, because the page left the icon out of `ds-select`. It read as a text box, and the audit passed it | Audit should have caught it | A new check (I7) with a planted fault. On its first run it found the same slip in the reference page's own in-place example, which is fixed. Two templates of the first app have it too, to fix when its pin next moves |
| Visual tests | A page with unsaved changes asks before it is left. The run stopped there: every screen after it failed with the browser not answering | Fault | The runner answers that question and waits until the page has been left. Any other dialog of the browser's own is dismissed |
| The system's own tests | A motion test read a turning arrow once, 60 ms after the press. On a busy machine the turn had not started, and the test failed three runs in a row | Fault | The test samples every frame until the turn ends |
| The form | The old page kept Save off until something changed, and showed errors in a notice above the buttons | App decision | Save is always on. A refused form has the error summary and a message at each field |
| The form | “Update scene now” is unavailable while there are unsaved changes | App decision | It keeps its label, and a line under the buttons says why (P10.9) |
| The form | The name was a large borderless box that doubled as the page's heading | App decision | A heading with the saved name, and a Name field with a label and a hint |
| The form | Creating a scene was a row of unlabelled controls under a link | App decision | A folding panel with two labelled fields. Enter in the name creates the scene and does not send the form around it |
| The form | Delete asked through the browser's own confirm box | App decision | The system's dialog, with the verb on the button. It is not the destructive variant: a program is quick to make again (P2.10) |
| The form | Results showed as notices in the page | App decision | The status line |

### Tried and kept

- **The scripts on markup that arrives late.** The shell, the forms, the combobox, the dialog and the status line all worked on pages a framework drew after load, with no call from the app.
- **Autosave without htmx.** The three events on the field that changed were enough.
- **The confirm dialog from script.**

## Left open

- **The rest of the app:** the page with the drawn day track.
- **A status message with an action.** Undo after an action lives in the row it belongs to, because the status line holds words only.
- **A date field.** The app uses the browser's own date box at a width of its own. The system has no rule for dates yet.
- **Touch on a device.** The emulation measures sizes. It does not show a stuck hover or an on-screen keyboard.
