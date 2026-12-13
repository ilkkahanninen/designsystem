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

### Tried and kept

- **The scripts on markup that arrives late.** The shell, the forms, the combobox, the dialog and the status line all worked on pages a framework drew after load, with no call from the app.
- **Autosave without htmx.** The three events on the field that changed were enough.
- **The confirm dialog from script.**

## Left open

- **The rest of the app:** three pages of lists and forms, and the page with the drawn day track.
- **An inline message.** The app has standing notes inside a page, such as “nothing recalls this scene yet”. The system has the status line and the error summary, and nothing for a note that belongs to one part of a page. To settle when those pages move.
- **Touch on a device.** The emulation measures sizes. It does not show a stuck hover or an on-screen keyboard.
