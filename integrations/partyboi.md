# Partyboi

Partyboi runs a demoparty: compos, entry submissions, voting, the schedule, results, the organisers' admin pages and the big-screen info display. It is a Kotlin and Ktor app whose server writes every page with kotlinx.html. Its look was Pico CSS with one of 20 colour schemes, a stylesheet of 1,361 lines, a script of 685 lines and Font Awesome icons. It ships as a Docker image, and a push to its main branch runs its tests, publishes the image and deploys it. The repository is public: [jumalauta/partyboi](https://github.com/jumalauta/partyboi).

It is the third app, and the first that was already written as semantic HTML for a classless stylesheet.

## Decisions

Taken by the owner on 2026-12-14.

| Decision | Choice |
|---|---|
| Accent | The party's colour setting lists the design system's accents. Partyboi reads the list from the design system, so an accent added there later shows up in the setting by itself. A party that chose one of Pico's other schemes is moved to the nearest accent. The logo takes the accent's colour |
| Theme | Follows the device, with a switch on the profile page to fix one |
| Density | Comfortable |
| Navigation | The design system's navigation grows to fit about 15 destinations: groups with headings in the side list, and on a phone a menu button that opens the whole navigation |
| Where the work lands | A branch, `design-system`, with a pull request. A push to main deploys |
| Stays out | The info screen at `/screen`, the vote key print sheet, emails, and the pages hosted entries serve from their own files |
| This log | Names the app |

## Plan

### Wiring

- **A submodule, `designsystem`, pins one commit.** The build copies its `dist/`, `fonts/` and `components/*.js` into the app's resources, served under `/ds/`. `-PdesignSystem=../designsystem` takes them from a working copy instead.
- **A second page layout beside `Page`.** It loads only the design system, the app's new stylesheet and the system's scripts. A page moves by returning the new layout. Shared helpers such as `renderForm`, `deleteButton`, `icon` and `tabBar` get new versions beside the old ones, and the old ones go in the last slice.
- **A styles test from the first day,** reading the new stylesheet: no class the system reserves, no rule on an element the system styles, no colour written out, no variable that isn't `--ds-*`. A planted fault of each fails it.
- **The accent list as data.** The design system publishes its accents in `dist/accents.json`, with each accent's name and colour. The settings page and the logo read it.
- **A gap in a component is fixed in the design system, never in the app's stylesheet.**

### Visual tests

- **A browser test suite,** `visualTest`, with Playwright for Java as in Tablekeeper. It starts the real app on a free port against the test database, opens every screen and runs `audit/audit.js` on it.
- **Fixed content:** a fixture that builds a full party. It imports a party template (compos, schedule, slide sets), then adds about 30 users, 40 entries in six compos with real-length names, image previews, votes and published results.
- **A fixed clock.** About 16 files call `Clock.System.now()` directly. They go through the time service, which takes its clock from the app's services, so the pictures show the same times on every run.
- **Screens.** Every public and admin page, each with its states: refused sign-in, refused registration, an entry refused for its file, no entries yet, voting closed and open, a message after saving, the account menu open, the navigation open on a phone, a delete confirmation, the preview dialog open.
- **Widths:** 500, 900, 1300 and 1700 px. Touch at 500 px. Dark for the screens that show most.
- **Exceptions with reasons:** the user's and the organisers' own text (entry names, Markdown info pages, text slides), and the slide previews, which show the info screen's own look.

### Proofs in the first slice

- Build the image, start it, and fetch a page, the stylesheet and a font from it.
- CI on the branch. Its checkouts must fetch the submodule.
- The deploy pulls the published image and copies no files, so its dry run is a reading of the deploy workflow.
- Sign in and register with scripts off.
- The narrow screens as touch screens.

### Slices

1. **Wiring, visual tests, the accent list, and the smallest forms:** sign in, register, reset the password.
2. **The shell:** the header with the logo, the account menu, the navigation with groups and a phone menu, messages after an action, the profile page with the theme switch, and the error pages.
3. **The public pages:** the info page, compos, schedule, results, the list of one's entries, registering a vote key.
4. **Entries and voting:** submitting and editing an entry with its file, previews and the preview dialog, the voting page.
5. **Admin forms:** settings, the setup wizard, party templates, users, vote keys, assets, sync and reconciliation, tasks, the error log.
6. **Admin compos:** the list, the compo page with its entries, run order and inline saves, manual results, and the pages that run a compo on the big screen.
7. **Admin schedule and info screen:** events with their days and times, inline time cells, triggers, slide sets and slides, the image picker, the timer.
8. **Clean-up:** Pico, Font Awesome, the old stylesheet and script go. Icon names stored in the database and in party templates move to the system's icons.

Then a slice after the owner has looked at the moved app.

### Likely gaps in the design system

- Navigation with groups, and a menu on a phone for more than five destinations
- Tabs, both as links between routes and inside a page
- Dates and times: a day with a time, a time alone, a duration
- Reordering by dragging, for the run order of a compo and of slides
- Moving between table cells with the arrow keys, for inline-saved times
- A message after an action that can be dismissed
- A dialog that previews media: an image, audio, a video
- A grid of pictures to pick from
- A file upload with its progress

### Traps found in the survey

- **A push to main deploys to production.** The work stays on its branch.
- **The Dockerfile's first stage builds with only the build files,** to cache dependencies. A check at configuration time that the design system folder exists would fail it, so the check belongs in the copy task (to verify).
- **None of the six CI checkouts fetches submodules.**
- **The app's tests assert on Pico's markup,** such as `article header` (15 times) and `small.error` (14). They change with each slice.
- **Icon names are data.** A slide set stores a Font Awesome name, in the database and in exported party templates. A migration renames them, and an import still accepts the old names.
- **The logo's colour comes from a table kept by hand** beside the scheme's file name.
- **Third-party widgets:** the date picker and the drag library sit in `data-ds-off` until the system has what replaces them.
- **Three of the app's classes are names the system reserves:** `primary`, `visually-hidden` and `wide`.

### What this app will teach the system

- An app with many destinations and an admin side.
- An accent chosen at run time, from the system's own list.
- Media: thumbnails, and previews of images, audio and video.
- Dragging to reorder, inline cells, dates and times, sections that update live from the server, countdowns.
- A public site used on phones in a dark hall: the dark theme and touch on many screens.
- Moving an app that was written for a classless stylesheet.

## Findings

### Slice 1: wiring, visual tests and the sign-in pages

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Accent setting | Each party chose one of Pico's 20 colour schemes, and the logo and favicon took its colour from a hex table in the app. The design system had no list of its accents that an app could read, so a hue added to the palette would never reach the setting. | Gap | `dist/accents.json`, written by `build-tokens`: each accent's name, label, stylesheet and solid and text colours in both themes, in the palette's order, with the default. Documented in `README.md` and `tokens/README.md`. The app reads its options from it, and a scheme saved before the move is read as its nearest accent |
| Every page | The design system's files must change name with each release, or a returning visitor's browser keeps last week's stylesheet for a year: the app serves assets with a year's cache. A query string busts the stylesheet but not the files it imports by relative address. | App decision | The app serves the design system under a path with its build's version in it, `/ds/<version>/…`, so every relative import changes with it |
| Header | Partyboi's mark is a picture file, a logo its organisers may upload, not an icon in the sprite. The shell's rules named only an icon. | Gap | `components/README.md`: a picture file is `<img alt="" class="icon large">`, the same size as the icon, with its own colours |
| Login, refused | A wrong password was reported at the name field, and an unknown name as a message for the whole form: a visitor could tell which half was wrong, and so find out which names have accounts. | App decision | Both are one line in the error summary: "The user name and password don’t match an account." |
| Login, rate limited | The sign-in limit (10 tries in 5 minutes from one address) answered with an empty 429, so a person who hit it saw the browser's own error page and no word of how long to wait. | App decision | The sign-in page itself, with status 429 and the wait from the limiter's `Retry-After` in its error summary. A test covers it |
| Login, rate limited, 500 px | The summary's line broke before its last word, leaving "minutes." alone on a line. Paragraphs and small print avoid that, but list items did not, and an error summary is a list. | Fault | The error summary and `.prose` take `text-wrap: pretty`, which their list items inherit. A first try set it on every `li` in `base.css`, and the light schedule app's stylesheet test rightly failed: it made every list item an element the system styles, so the app's own layout of its lists counted as a restyle. A property for a component's text goes on the component, not on a bare element |
| Every page | The empty status line shows as a hairline across the bottom of the window. It is the persistent status line of P1.5 and P11.8, present on every page. | Owner decision | An empty status line takes no room and draws no rule, in every app. A message or a background job's progress brings it in. The region stays in the page, so P1.5 holds |
| Example pages, after the status line decision | A form's sticky Save bar sat a control's height above the bottom of the window, where the line used to be. Its offset was a fixed size. The audit's spacing check also took the empty line, 0 px high, for a block touching the main area, because the region holds its hidden tone icons. | Fault | The shell sets `--_status-size`, 0 while the line is empty, and the bar sits on it. The spacing check skips a block with no height. A test shows the bar on the line with a message and without one |
| Register, 1300 px | The email field's hint ran about 140 characters wide: the field's hint had `max-inline-size: none`, so it took the form's whole width. | Fault | `field.css`: a field's hint and its error keep to `--ds-text-measure-max` (P8.6) |
| Register, 1300 px | The audit's line-length check measured only paragraphs and list items, so the long hint passed. It also read a token that doesn't exist, `--ds-measure-max`, and fell back to the right number by luck. | Audit gap | E3 measures small print, captions and errors as well, reads `--ds-text-measure-max`, and has a planted fault for a hint |
| Register, 900 px and up | With the hint held to 80 characters, the audit still counted 93. It measured a character with a probe set from the element's `font` shorthand, which Chrome leaves empty when kerning or ligatures are set, as the system always sets them. The probe kept the caption size and counted small characters, so the check had overcounted every paragraph too, and a paragraph at its 66-character measure could never have been caught. | Audit fault | The probe takes the font's properties one by one |
| Register, all widths | Even after that fix, the suite still counted 93 characters, and 86 in dark, while the same audit on the same page in Chrome found nothing. The suite asks for reduced motion. The safety net then gives every element a 0.01 ms transition of every property, so the probe, restyled for each element and measured at once, still had the caption size. My own check had run without reduced motion. | Audit fault | The probe turns transitions off for itself. `components/README.md` says what any measuring script must do under reduced motion, and the playbook lists it as a trap |
| Register, refused | The errors were the validator's generic texts: "Minimum length is 8 characters" twice in the summary with nothing to say which field, "Minimum length is 8 characters, Value is not equal" on one field, and "Invalid email address". | App decision | Every message names its field and says what to do: "Enter user name", "Password needs at least 8 characters", "Enter the same password again", "Enter an email address like name@example.com". One message per field, the first. This changes every form in the app, moved or not |
| Register, name taken | "That username or email is already registered" spelt "user name" unlike its label, and said nothing of what to do. | App decision | "An account with that user name or email address already exists. Log in, or choose another user name." |
| New password, refused | The new password form took a 5-character password, where registration asks for 8. | App decision | The same rule as at registration |
| Register, refused | The audit had no word against "invalid" in an error, though P9.7 and the copy rules rule it out. | Audit gap | K1 reports "invalid" and "please" in a field's error, a summary line or an alert, with a planted fault |
| Login, register (visual test) | The design system's audit runner lost the page when a screen's setup submitted a form, so no refused form of a server-rendered app could be checked: both earlier apps either ran their own browser driver or never left the page. | Fault | `audit/runner.mjs`: an expression sent while the page is being replaced is sent again until the next page answers, and the runner's notes say how to wait for the next page |

### The visual test suite

The suite is `src/visualTest` in the app: Playwright for Java, as in Tablekeeper, opening the app on a real port with fixed content. It has 130 screens and 490 runs at 500, 900, 1300 and 1700 px, with 12 screens again in dark. Its first full run found 132,119 findings on the 118 screens not yet moved, and none on the 12 moved ones. About half are the grid check, which measures the old stylesheet's distances.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Every screen | The server took "now" from the system clock in 17 places, so a countdown, a "now" marker or a schedule's current event would differ on every run. | App decision | One clock on the app's services, `TimeService.now()`, fixed by the suite to the party's second evening. The browser's clock is fixed to the same moment. The database's own `now()` (session expiry, column defaults) stays real, and the fixture pins the times it stamps |
| Every screen | The server formats file sizes with the machine's locale, so "52,0 kB" on a Finnish machine and "52.0 kB" in CI. | App decision | The suite's JVM runs in en-US and UTC |
| Vote, timer, info screen admin | These pages long-poll, so waiting until the network is idle never ends. | App decision | The suite waits for the page's load, its fonts and two frames, as the design system's runner does |
| Profile, tasks, sync | Pages print ids, a random sync token and the server's port. | App decision | The suite swaps them for fixed text in the picture only, after the audit has read the real page, and writes ids as "id" in its report so two reports can be compared |
| Delete confirmations | Every delete asks with the browser's own `confirm()`, which no picture or audit can see. | Open | Reported on 16 screens as a dialog finding. The slices that move these pages use the system's dialog (P4.8) |
| Organisers' and entrants' text | The fixture's own text has straight quotes, dashes and semicolons, as real organisers write, so the audit's exceptions for user text are exercised. Moved pages mark user text with `data-user-text`. | App decision | Exceptions in the suite, each with its reason |

### Faults in the app itself

Found while building the fixture. They are the app's, not the design system's, and are left for its owner.

- The admin's toggle that lets an entrant edit an entry always fails: `EntryRepository.allowEdit` runs an `UPDATE … RETURNING` as a plain update.
- A sync address with a space in it gives a server error page instead of a refused form.
- "My entries" shows a compo's id instead of its name for compos closed to submissions, and lists entries in no set order.
- At 500 px the admin's entry list hides every preview, so none can be opened on a phone.
- A new slide has no required field, so an empty one is added without a word.
- A post the form reader can't read (found by sending the sign-in form url-encoded, not as the multipart form it is) answers 400 with the old error page, headed "FormError": a name from the code (P9.12). The error pages move with the shell.

### The owner's look at slice 1

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Log in, register, reset password, set a new password | The owner found the pages lopsided: a small form in the top corner of an empty window. Tablekeeper had the same. The audit's balance check covered long pages only. | Gap | `<main class="task">` centres a page of one short task across, a fixed distance below the header. It is not centred down the window: that put every line on half pixels at most heights (A3), and the form would move up while the user retries, when an error summary appears above it (P6.4). The balance check (D2) now also reports a short page with no navigation beside it whose content sits in the start corner. `DsPage` takes `task = true` |

### The pace of the work

The first slice took a few hours for four pages. Most of it was waiting and tooling, not the pages:

| Where the time went | What changed |
|---|---|
| The full round of checks, run four times, once after each fix: about an hour and a half of waiting. Each round ran all 130 of Partyboi's screens, most of them report only, and the three apps one after another. | `check-apps.mjs` runs the apps side by side and only their enforced screens (`DS_SCREENS=enforced`, honoured by the shared runner and each app's suite). It records what passed, and `--checked <app>` says when the app's commit and its pin are exactly that, so the second run against the pin is skipped. The playbook and the skill now say: run what a change touches while working, the full round once before a commit |
| Writing Partyboi's own browser suite in Kotlin before a screen had moved: over an hour. The other two apps had each written theirs too. | `audit/visual.mjs`: a config file in the app says how to start it with its fixture, the sign-ins and the screens, and the command does the rest in any language. `integrations/visual.example.mjs` is one to copy. Partyboi keeps its Kotlin suite, as it works |
| Chasing one wrong line-length finding: about 45 minutes, because the finding gave a count and no measurements. | Findings now carry their numbers: colours and sizes for contrast, the width and the width of a character for line length, the edge and thickness for a one-edge line, the z-index for a covered bar |

## What the design system gained

## Left open
