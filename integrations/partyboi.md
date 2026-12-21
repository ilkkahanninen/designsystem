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
| Times (2026-12-15) | The browser's own time box, in this app and every other |
| An event's row (2026-12-15) | Times, name and Shown in the row, the rest in its menu |
| The info screen's views (2026-12-15) | A group in the side navigation, with each slide set, the compo slides and the timer |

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
6. **Admin compos:** the list, the compo page with its entries, run order and inline saves, manual results. The pages that run a compo on the big screen moved to slice 7: they show the screen's preview, as the info screen's admin does.
7. **Admin schedule and info screen:** events with their days and times, inline time cells, triggers, slide sets and slides, the image picker, the timer, and the pages that run a compo or its results on the big screen.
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
- A grid of pictures to pick from. Built since, for [Mapmaker](mapmaker.md): `fieldset class="pictures"`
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
- A post the form reader can't read (found by sending the sign-in form url-encoded, not as the multipart form it is) answers 400 with the old error page, headed "FormError": a name from the code (P9.12). Since slice 2 it answers "That couldn’t be done" on the new layout, but the message under it is still the code's, such as "Invalid input: name".

### The owner's look at slice 1

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Log in, register, reset password, set a new password | The owner found the pages lopsided: a small form in the top corner of an empty window. Tablekeeper had the same. The audit's balance check covered long pages only. | Gap | `<main class="task">` centres a page of one short task across, a fixed distance below the header. It is not centred down the window: that put every line on half pixels at most heights (A3), and the form would move up while the user retries, when an error summary appears above it (P6.4). The balance check (D2) now also reports a short page with no navigation beside it whose content sits in the start corner. `DsPage` takes `task = true` |

### Slice 2: the shell, the profile and the error pages

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Every page, admin | An admin has 15 destinations in three groups. The shell allowed five, with no groups and no "More". | Gap | Decided on 2026-12-14: groups in the side list from 840 px, and below that a menu button in the header that opens the whole navigation as a panel. The navigation is a popover, so it needs no script. A group's heading names its list. `components/README.md`, the layout screen with `nav=groups`, 9 self-tests at 5 widths |
| Navigation | Partyboi's destinations had no icons, and the sprite had none for a compo, results, entries, voting, vote keys, users, the big screen, images, sync, tasks or the error log. | Gap | Eleven Tabler icons in `icons/concepts.json`, with the concepts they stand for |
| Navigation, bar | "Register vote key" doesn't fit a fifth of a phone's width. | App decision | One destination, Voting. Until the user can vote it opens the page that registers a vote key |
| Profile | The theme follows the device, and the owner's decision put a switch on the profile page. The light schedule app had written its own, in the browser's storage, which a page sent from the server can't read before it is drawn. | Gap | `components/theme.js` with a Theme switch section: a radio group that applies the theme at once and keeps it in a cookie, `ds-theme`, which the server reads to send the page in its theme. With scripting off a Save button posts it |
| Profile | The profile and the admin's view of a user were one template, and the admin's rights switches run on the old script, which pages on the new layout don't load. | App decision | The user's own profile moved, `ProfilePage`. The admin's view of a user moves with the admin forms in slice 5. An admin's own voting and admin rights are switched from Users, as for anyone |
| Profile | Opened, the profile validated the stored values, so a stored address the form refuses showed "Your profile wasn’t saved" before anything was sent. Found by eye: the fixture's admin has such an address. | App fault | A fresh form on load. A stored value it refuses shows its error when the user saves |
| Profile, saved | Saving went to the front page, with the message there. | App decision | The profile stays, with "Profile saved" in the status line |
| Profile, email hint | The hint for parties that give vote keys by email address had an em dash and "automatically". | Copy | Reworded, and the three tests that quote it |
| Error pages | An error page was the old layout, headed by the class name ("NotFound", "FormError"). An address no route answers gave an empty page. Tablekeeper answers its errors in plain text, so no app had one. | Gap | `components/README.md`, App shell: an error page is the shell with `<main class="task">`, a heading that says what happened, what to do, a link onward, and an error id as small print. `ErrorPage` gives one for not found, not allowed, a refusal and a server error |
| Error pages | The first not-found handler was a Ktor status handler. It also runs for a route's own 404 page, while that is being sent, and answering again from there stalled the real server: the browser waited 15 s. The in-process test engine showed nothing, apart from the security headers sent twice. | Trap | Ktor's `unhandled` hook, which runs only when no route answered |
| Not allowed | A signed-in visitor without admin rights was sent to the login page, signed out as far as the page showed. | App decision | "This page isn’t open to you" with 403, drawn for the signed-in user. The session challenge's argument is the validated principal, always null there, so the check reads the session itself. Ten tests of the admin pages expected the login page, and now expect this one |
| Error id | Written as `p class="muted"`, which styles only a table row, so it showed at full strength. Found by eye. | App fault | `<p><small>`, HTML's small print, which the system mutes |
| Menu button at 500 px | The audit found the menu icon off the pixel grid, at 88 % of its size: Chrome keeps `:active` for a moment after a tap, so the press still showed. | Test fault | `audit/runner.mjs` and the app's suite wait for `:active` to clear after a tap |

### Slice 3: the info page, compos, the schedule and the vote key

Results and the list of one's entries moved to slice 4: both open the media preview dialog, and the entries page holds the form for a new entry, which slice 4 moves with its file upload.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Info, compos | Every info item, every compo and the general rules were a boxed card with a header (P13.14). | App decision | The design system's sheet: each item a row under a rule, its name in a narrow column and its text beside it. The schedule takes the side column from 1600 px, under the text below that |
| Schedule | A table of two columns with no header for each day, in a card. | App decision | A sheet row for each day, with its events as terms: the time muted beside each event. A time range has an en dash (K2), which `Event.formatTime` wrote as a hyphen |
| Compos | Each compo's Submit, Vote and Results were links in a list. The design system laid out a row of buttons only at the end of a form. | Gap | A `div` that holds nothing but buttons, and perhaps a note in small print, is a row of actions, anywhere (`components/button.css`, README Button, an example and two tests). The reference page's, the palette editor's and the light schedule app's own rows of buttons dropped their classes, since the audit rightly called them restyles of the new component |
| Info, compos, schedule | The organisers' own writing (Markdown, titles, compo and event names) has dashes, semicolons and straight quotes. The suite named the old pages' Markdown by its place. | Test fault | The Markdown helper marks what it renders `data-user-text`, as do the titles and names. The copy check leaves marked text as written |
| Info, live vote | A live vote was a lone button above the page. | App decision | A note at the top: "Live voting is open for Combined intro compo." with Vote now as its way out |
| Front page, after verifying an email | The server queued two messages, and the status line showed the first only: "You have been granted rights to vote." was lost. | Gap | One action, one message: the page joins them (README, Status region) |
| Register vote key | A user who could vote already got an error page from the form. The refusal said the code was "invalid" (P9.7). | App decision | The page and the form send that user to the voting page. A wrong or used key: "That vote key is unknown or already used. Check the key and enter it again." The page is a task page |
| Info, 1700 px | The owner found the schedule's heading out of line: the side column started at the top of the split, and the sheet beside it opens with a rule and space, so Schedule sat 15 px above the first item's name. Two ways out were offered: level with the first item's name under one rule, or level with the page's title at its size. | Gap | Beside a sheet the side column starts on the sheet's first line, its heading level with the first row's name (`components/shell.css`, README Layout). The other way would dress a part of the page as its title, against the heading hierarchy (P1.9). The page example gained a Release view that shows and tests it, and the audit reports columns that open with headings that are not level (B3), with the fault planted. No change in Partyboi's markup |
| Info, compos, schedule | Seen with the rule running on over both columns, the owner found the rule between the page's title and its first item noise. | Owner decision | A sheet that opens the page, under its title and perhaps a note, has no rule over its first row, and the side column beside it none either (`components/shell.css`, README Sheet). A sheet under a section's own heading, or after other content, keeps its rule, which still runs on over a side column: an example on the reference page shows and tests that case, and the reference page now also runs at 1700 px |
| Compos, dark, 1300 px | Once in four runs the audit read the `strong` and `code` in a compo's rules as black on the dark page. Nothing in the stylesheets sets black, and two reruns were clean. | Left open | Watch it. If it returns, find what the audit reads before the page's colours apply |

### Slice 4: results, entries and voting

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Results, entries, voting | Every page with entries opened previews in the app's own modal, with its own script and stylesheet. The design system had no media. | Gap | **Preview** (`components/preview.css`, `preview.js`, README Preview, three examples, 16 tests): a link to the full file that holds a 6rem thumbnail, opened in a viewer that is a modal dialog. A picture opens at its size or the window's, on whole pixels. A sound plays over its cover, a video with its controls. Closing stops the media and returns focus. A modifier click opens the file as a link does. `class="large"` fills a column up to a pane's width, its height rounded down to a whole pixel |
| Results | Each compo's results were a card with a numbered list. A place came before the name, which broke the shared name width: `table.lead` sized the first column. | Gap | `table.lead` gives the width to the row header (`th scope="row"`) wherever it sits. Its other columns keep one line. In `table.wrap` a `small` in a cell is a line of its own, as an author under a title. The README says to put a picture after the columns that say the most, so a phone keeps place, name and points |
| Reference page, side list under the content | Giving the width to the row header left the name column's header to the side column's own rule, `inline-size: 100%`, which then stretched the whole column. Only the reference page's check of the shared name width caught it: the three apps' suites passed with it | Fault | The side column's rule reaches the body's cells only |
| Results, admin | Publishing a compo's results was a button that called the app's own script. | App decision | A form with a Publish results or Hide results button, posting to a route that answers with a message and goes back to the compo |
| Results | The page opened with a list of links to each compo's results. | App decision | Dropped: the design system has no table of contents for one page yet, and the compos follow each other under their own headings |
| Entries | The list of one's entries was a card for each with a delete button that called the app's own script. A closed compo's card showed the compo's id instead of its name. | App decision, fault | One table: name with its byline, compo, preview, and a delete icon button while the compo takes submissions. Delete asks in a dialog, or on a page of its own without scripts, as in Tablekeeper. The compo's name is shown. Deleting from a closed compo is refused on the server too |
| Entries | Submitting a new entry was a form beside the list. | App decision | A task page of its own, `/entries/submit`, opened from the page's primary button or a compo's Submit button |
| Entry | The page held the details form, the preview form and the file versions as cards in two columns. The preview form's file field had the same id as the details form's. | App decision, fault | A split: the details and the file versions in the main column, the preview in the side column. The preview form's fields take a prefix, so every id is its own (A7). Its button is a plain one, since Save leads (D4) |
| Entry, admin | Remaking a preview that can't be made said: "A preview cannot be generated from demo.dat — upload one manually". | App decision | "A preview can’t be made from demo.dat. Upload one instead." The other messages lost "successfully" and the "author - title" joins |
| Voting | A vote was five radio buttons in table cells, saved by the app's own script. The design system's autosave needed htmx or the app's own script to send a save, and Partyboi has neither. | Gap | `data-ds-autosave="send"` (`autosave.js`): the script sends the form as the browser would, with the header `DS-Autosave: true`, one change at a time and in order. One route serves it and the Save vote button that shows with scripts off. A saved tick box or radio button marks its label. A saved value becomes the field's default. The points are a chip row (`fieldset.row`), five chips that fit a phone |
| Voting | The page reloaded part of itself when a signal came from the server, replacing it whole: focus fell to the top of the page, and the page could move under the voter's thumb. Six admin pages do the same. | Gap | **Refresh** (`components/refresh.js`, README Refresh, an example and 6 tests): a region that waits on long-polling addresses, then fetches itself again and swaps in what changed. It keeps the user's place: no swap when nothing changed, unsaved values kept, focus on the same control, the control in focus held still on the screen, a wait while a save is on its way or a dialog is open, and words for the status line when the text changed. The page's own `main` is the region, so its layout holds |
| Voting | A refresh fetched the whole page, which took the user's waiting messages with it, so they were never shown. | Fault | Partyboi leaves the messages waiting for a request with `DS-Refresh: true` |
| Voting | The refusals said "Invalid input: This entry can't be voted on" and "Unauthorized". | App decision | "Voting on this entry is closed", "Points are from 1 to 5", "Register a vote key to vote" |
| Voting | A test counted every entry on the page where it meant the live compo's, and read the status line in the 50 ms before it writes. Both looked like a refresh that didn't happen. | Test fault | The visual suite's live vote screen counts the live compo's sheet and waits for the message |

### Slice 5: the admin forms

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Template export and import, user rights | A choice sometimes needs a word more: what importing it replaces, why it can't be chosen, what taking a right away does. The design system's tick box and radio had only their words. | Gap | **A choice's hint** (`choice.css`, README Radio group and Checkbox, an example and 3 tests): a `small` inside the choice's words takes a line of its own in the hint's colour, and the box stays level with the first line. Not in a chip row |
| Every admin form | Partyboi's forms drew every list of options as a select. Settings had 4 to 20 options in a select; the time zone had hundreds. | App decision | The app's form builder follows the design system's rules by count: up to 8 options are a radio group (a chip row when every name is short), more than 20 a combobox. It changed the entry form's compo choice too |
| User, admin | The page and every other admin form built its form as if it had been sent, so a stored value the form wouldn't take showed as an error on first load. The profile had the same fault in slice 2. | Fault | Forms built from stored values are fresh: their errors show after a save |
| User, admin | Rights were two buttons that called the app's own script with PUT. | App decision | A form of tick boxes saved by `data-ds-autosave="send"`, with a Save button when scripts are off. One's own admin box is disabled, with a hint that says why |
| User, admin | Sending a verification email was a link, so a page load sent mail. | Fault | A form posting to the same address, with a message saying where it went or that it failed |
| User, admin | The page showed the user's id. | App decision | Dropped |
| Vote keys | Vote keys were one table with a type column in the app's own words ("Ticket", "Ipv4", "Manual"), and each ticket's set was a time in ISO form. | App decision | A table for each way a key was given. Tickets come a set at a time, each named by when it was made and with Print beside its heading |
| Vote keys | Generating tickets and saving the settings were both primary buttons. The audit found it. | Fault | Generating tickets leads the page. Saving the settings is a plain button |
| Settings | The settings and the party template were two cards side by side. | App decision | `div.split.form`: the settings form and its side column, the template's export and import |
| Template export and import | A long list of tick boxes ran down one column on a wide window, and the audit found it lopsided. | App decision | `div.split.even` in the form: settings, rules, compos and the info screen in one column, the schedule in the other |
| Template import, report | What was imported and what was left out were sentences such as "Compos skipped (already exist): …", joined with commas. | App decision | Two term lists side by side, each kind with its names as plain lines |
| Template export | The form opted out of the app's own progress bar, which waited for a page. | App decision | `data-ds-download`: the design system's guard against a second submit leaves it alone |
| Wizard | The first-run wizard was a card on the full page. | App decision | A task page (`main.task`) for each step, with Step 1 of 2 above its form |
| Assets | A side column opening with a bare heading sat 2 px above a main column opening with a section's header, whose heading is centred on the header's height. The audit found it. | Gap | `shell.css`: in a split, a column that opens with a bare heading gives it as much space above and below as a header would, so the first headings and what follows them are level. README Page, the sheet view of the page example with a check |
| Sync, new token | A 64-character token in a term list ran 108 px past the window. The design system let any word longer than its line run off the page. | Gap | `base.css`: a word longer than its line breaks where it would run out of its box, as a safety net. The audit still reports a word that breaks (E10), since its box is too narrow for it. A `pre` too wide for the page is a region of its own, which is how the token, stack traces and task payloads are shown. README Base stylesheet, and a check on the page example that plants such a word and takes it away |
| Assets | Deleting a file or a folder used the HTTP DELETE method from the app's own script. Hidden files were shown by an inline script. | App decision | Delete asks in a dialog, or on a page of its own without scripts, and posts a form, as an entry's delete does. A folder's question counts its hidden files and its own folders' files too. Hidden files are shown by a link to `?hidden` |
| Assets | An upload with no file chosen showed "No files selected". Several refused files were joined with semicolons. | App decision | "Choose a file to upload", in the error summary and beside the field. Refused files are lines of the summary. A successful upload says what was uploaded |
| Sync | Download and Upload were links, so loading an address started a sync. The sync harness started them with GET too. | Fault | Two buttons of one form, posting to their own addresses. The harness posts |
| Sync | Saving a remote address that wasn't one showed an error page: "Illegal character in path at index 8". The form's own type converted the address before any check ran. The audit couldn't see it: the error page is a well-made page. | Fault | The address is a string checked by the existing address rule, so the error is beside the field. It is stored as the same string as before. A test sends such an address |
| Sync | The page was six cards of explanation with em dashes. | App decision | A split: Sync now, Duplicates and the log in the main column. The remote and syncing with this server in the side column. The log is a table, a failed step's error a line under its name |
| Sync, new token | The token was shown in a table cell. The sync harness read it from there. | App decision | A term list, the token in a region that scrolls, on a normal page so the token fits a desktop window's column. The harness reads the term |
| Duplicates | Each pair was a card with a comparison table and three buttons. | App decision | Rows of a sheet: the pair's name and why it looks like one, then the two copies side by side with Keep under each and Not the same after. "Merging can’t be undone" is a warning note. Merging and keeping both say what they did |
| Tasks, error log | Each row ended in a Show link, and the task page's heading was its id. | App decision | The task's kind or the error's key is the row's name and its link. The detail pages are term lists, with long text in a region of its own |
| Assets, sync | The fixture had no hidden files and no sync log, so neither would have been seen. | App decision | A hidden draft and a sync log of done, failed and running steps in the fixture |

### Slice 6: the admin compos

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Compo, entries and results | The running order and the order of results entered by hand were dragged by the app's own script, which sent JSON. No keys moved a row, and nothing was said when one moved. | Gap | **Reorder** (`reorder.js`, `reorder.css`, README Reorder, an example and 14 tests). A handle on each row opens a menu of moves (up, down, to the top, to the bottom) and takes Alt with the arrows, Home and End. A mouse or a finger drags it. Every move is announced with its place, slides into place under reduced motion's rules, and posts the form that holds the order. Without scripts the menu's items are the form's buttons. Researched against WCAG 2.5.7 and the APG's rearrangeable listbox |
| Compo | Settings and Entries were the app's own tab bar of links. | Gap | **Local navigation** (`localnav.css`, README, an example and a test): a `nav` named for its thing, its current view marked by `aria-current="page"`. Views are pages of their own, so a link can open one |
| Compo list, entry rows | A row's fields can't sit in a form of their own inside a table. The design system's autosave read only fields inside its form. | Gap | `autosave.js` follows the `form` attribute: a row's fields name their form, which sits after the table. The Save button for scripts off sits beside the row's last field: a column of its own would stay empty while scripts run. An example of rows and 5 tests |
| Compo list, compo | A compo's state was four switches (shown, taking entries, voting, results out), each a PUT from the app's script, and any mix could be set: voting and taking entries at once. | App decision | A phase, one of Not open, Taking entries, Voting and Results out, and a Shown box. Opening a phase shows the compo. A compo whose results are entered by hand has no entries or voting phase, and the server refuses one. In the list each row saves itself, and the compo's page has the same choice as radios. A new signal tells the open pages when a compo's state changes |
| Compo list | A select in a table cell showed only its arrow. The design system set a select's width in per cent, and a cell is as wide as its content. | Fault | `table.css`: a select in a cell is as wide as its longest option. The audit reports a select narrower than its chosen option (E11), planted on the faults page |
| Compo list | Two primary buttons, Save rules and Add compo. The audit found it. | Fault | Adding a compo leads. The downloads are buttons with the download icon, not a list of links |
| Entries | An entry's length was a number of seconds. | App decision | Minutes and seconds in a text box in the row, such as 3:05. A length that isn't one is refused with how to write it |
| Compo settings | Letters in a number field, such as 2o for 20, showed an error page: "For input string". The app's form reader converted the text before any check ran. | Fault | The reader reports "Write a whole number" beside the field and keeps what was typed. A test sends one |
| Compo, refused | The audit said the side column's heading wasn't level with the main column's. The main column opened with the error summary, whose heading sits inside its box. | Fault in the audit | The level-columns check (B3) ignores a heading inside an error summary, a note or an alert. Planted as a clean case |
| Entries, results | A checkbox's hidden name in a row escaped the table's scrolling region and widened the page by 230 px. A region didn't hold what was placed inside it. | Fault | `shell.css`: a scrolling region is the containing block of what is inside it. A test that fails without it |
| Compo list | At 500 px the Phase column was cut at the window's edge, and the audit saw nothing. On a touch screen Chrome widens `innerWidth` to take in a page that overflows: 589 px in a 500 px window. The audit compared the page with its own width, so it could miss overflow on any phone screen of the three apps. With the fix every other enforced screen still passes: the compo list was the only one. | Fault in the audit | The overflow and balance checks measure against the window's own width (`clientWidth`). `audit/phone.html` plants an overflow and runs as a phone. It fails with the old audit |
| Entries | Rows without a preview were half as tall as rows with one, so the rows of a table had two heights. | Gap | `preview.css`: in a table with pictures every row is as tall as a row with one. An example row without a picture and a test |
| Entries | At 1300 px the table was wider than the page and the delete buttons were out of view. `lead` held the entry's name at 19rem, a width meant for tables one under another. | Gap | `table.wrap` without `lead`: the name takes what the other columns leave, down to 12rem, and only it wraps. Every table that used `wrap` also used `lead`, where only the name wrapped already, so none changed. README and 2 tests |
| Entries | An entry without a length showed an empty cell: the box showed only under the pointer. On a touch screen no cell editor showed its box at all, against P9.2. | Gap | `table.css`: a cell editor shows its box always where there is no hover. The box an empty one showed at rest was taken back after the owner's review (below). README and a test |
| Entries, results | Deleting an entry or a result used the HTTP DELETE method from the app's script. | App decision | A dialog posting a form, or a page of its own without scripts, as in slice 5 |
| Entries | The list had a filter box of its own script. | App decision, mine | Dropped: a compo has a few dozen entries, and the browser's own find covers them |
| Every compo form | Each answer was written twice, once for the script (204 or the refusal's text) and once for a plain post (a message and a redirect). | App decision | One helper answers both, by the header the design system's scripts send |

The owner's review of the slice found five things:

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Compo list | The table looked tight: the selects touched the rules between rows. A control in a cell filled the row's height so that a row of controls was no taller than a row of text. | Owner's review | `table.css`: a control in a cell keeps the cell's padding above and below. A table with a control in any row has every row that tall, so its rows stay one height (B12). A tick box or radio button adds none, since its 16 px box is clear of the rules by itself, so a table with a selection column, or a tick box with its label in each row, keeps rows of text. My first version missed that last case, which the light schedule app's free days have. README and three tests |
| Entries | A missing length showed as an empty box touching the rules. | Owner's review | A cell editor that may be empty takes `placeholder="–"`: a dash in the muted colour, as a table shows a missing value. The editor's box takes the controls' radius and keeps the cell's padding. The audit reports an empty cell editor with no placeholder (J10, a new checklist item), planted on the faults page. README and two tests |
| Entries, results by hand | A drag moved a row only once the pointer passed the next row's middle. With the handle at the top of a 67 px row, that was a row and a half of travel. | Owner's review | `reorder.js`: a third of the next item's height moves it one place, measured from where the drag began and the same up as down. A test of the step and the step back, which fails with the old rule |
| Compo | A breadcrumb of one item, Compos, repeated the navigation beside it. | Owner's review | `breadcrumb.css`: a breadcrumb of one item is left out where the navigation shows every destination. It shows below 840 px in a navigation of groups, whose later groups are in its menu then. README and a test in the layout example's 42 runs |
| Entries | Qualified and Entrant can edit sat at the start of wide columns, far from the middle of their headers. No study in the research covers it. | Owner decision | A column of lone tick boxes is as narrow as its header, with the boxes and the header centred, as in spreadsheets and desktop table views. The header is found by the first row. In a table that wraps, a row's text comes down to its controls' middle. The no-script Save moved from the tick box's cell to the row's actions. README and two tests |


### Slice 7: the schedule, the info screen, the timer and the compo run pages

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Schedule | Times were typed in a third-party picker that the design system can't style. Our research has no study on date or time entry. | Owner decision | **Dates and times** (README): the browser's own time box, `input type="time"`, in every app. Typed hour and minute parts, the phone's own wheel, and the user's own clock format. As wide as its format, in a form and in a cell. Tests |
| Schedule | An event's row had seven controls: earlier, later, shown, shift this and later events, triggers, delete, and the boxes. | Owner decision | Times, name and Shown in the row. A menu holds Triggers, Delete and Shift, which asks how many minutes and which way |
| Schedule | A long event name was cut off in its cell editor. | Gap | A cell editor that may hold a long value is a `textarea rows="1"`: one line that wraps, so the whole value shows, and Enter sends it as in a text box. Its row grows with it, in a table of longer text. README and 3 tests |
| Schedule | Deleting an event said its triggers went too, and they only stop running. Shift said every later event moves, and it stops at the first gap of three hours. | Fault in the copy | Both say what happens |
| Info screen | Six views (four slide sets, compo slides and the timer) were links under the page's heading, and organisers add sets. | Owner decision | An Info screen group in the side navigation, with each set in it, so any view is one click away. A set added later shows up there |
| Slide set | During auto run the list refreshes every few seconds. A refresh would close a row's open menu under the user's hands. | Gap | `refresh.js` waits while a menu in the region is open, as it does for a dialog. Two tests. The test first passed for the wrong reason: a refresh with nothing new swaps nothing, so it now gets a changed region from the server |
| Info screen, timer, compo run | The screen's preview was an iframe scaled by the app's own script. | Gap | **Scaled frame** (`frame.js`, `frame.css`): `iframe[data-ds-scale]` with the page's own width and height, scaled to fit its column. README, an example and tests |
| Timer | The countdown was the app's own script. | Gap | **Countdown** (`countdown.js`, `countdown.css`): `time[data-ds-countdown]` counts down from the server's time to the end, and says `data-ds-countdown-said` in the status line when it ends. `time.large` for a big one. README, an example and tests |
| Slide set | The tint of the row on screen stopped short of the table's edge. In a `lead` table each row ends with an empty cell, and the tint, the hover's too, coloured only the real cells. | Fault | `table.css`: the tint and the hover cover the empty cell. A test of the tint (a script can't hover) |
| Slide set | About 300 px of empty page above Images per round. Each form that only lends its name to a row's fields took a gap in the page's grid. | Fault | `field.css`: a form with nothing of its own to show takes no room. Two tests |
| Compo run pages | The steps' names broke after nearly every word. A `lead` table gave its width to a row's name that wasn't last, and the empty cell after a last one squeezed it. The audit found nothing. | Fault, and one in the audit | `table.css`: a name in the last cell has the width too. A test. The audit reports a table's column squeezed under 8 em with text in three lines or more (L6), planted on the faults page. Partyboi's step tables are plain `wrap` tables, as each page has one |
| Slide set at 500 px | The row's Show and Delete buttons were past the edge of a table that scrolls sideways. L10 was a look item, so no script caught it. The design system's own tools example had the same fault at 500 px. | Gap, and one in the audit | A row's actions go in one menu in its last cell, and `table.css` keeps that cell and its header at the region's edge while the other columns pass under it. The audit reports a row's button past the edge at any width (L10), planted. A cell editor may wait there, as a table edited cell by cell scrolls to it: the palette editor's hue boxes are |
| Entries, an entry's files, a compo's entries and results | With L10 checked, the cross-app check found 7 tables of earlier slices with a row's Delete, Download or Open past the edge at 500 px. Each was an icon button. | Gap | `table.css`: a last cell of icon buttons stays at the edge too, as a menu does. One Delete stays one tap away instead of moving into a menu. A cell with a text button doesn't, as it would cover too much. Two tests |
| Every screen | The owner's own instance showed the screen preview at full size, and 36 screens of the cross-app check lost the design system's styles. Both came from one build: started from the IDE in the middle of the check, it built Partyboi against its pin, which has no scaled frame yet, and rewrote the build folder the check was serving. | Trap | A check run in an app's folder must not overlap a build there. The pin moves when the slice is committed |
| Timer, finished | The screen showed 0:01 and Pause: the visual test's clock stands still, so the timer never ended. | Fault in the test | A screen may move the server's clock on for its setup and back after it |
| Slides | Adding or saving a slide said nothing. | Fault | “Lost and found added” and “… saved” |
| New QR code slide | The address came filled in with the project's own repository. | Fault | Empty and required, labelled Address with a hint |
| Image slide | Its title read `sponsors / byte-bakery.png` and its choices `sponsors/byte-bakery.png`. | Fault | One display name |
| Result steps | The notes showed the slide's Markdown list markers. | Fault | Plain lines |
| Info screen, timer, compo run | Every command was a JSON call from the app's script. | App decision | Forms answered as in slice 5, so each works without scripts. The info screen's API routes are gone |
| Icons | Text and QR code slides had no icon of their kind. | Gap | `article` (text) and `qrcode` (QR code) in the icon set |

### Slice 8: the clean-up

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Every page | Pico (20 colour schemes), Font Awesome with its fonts, the old stylesheet and script, flatpickr and a drag library were still served, about 7 MB, though no page loaded them. | Clean-up | Deleted, with the old page template, its navigation, its form helpers and 13 old components. The app's own stylesheet holds no rule: every page is the design system's |
| Vote key print sheet | The one page still on the old template. It stays out of the design system, as paper has its own typography. | App decision | A page of its own with its own small stylesheet: a heading and a way back on screen, four tickets to a row, and only the tickets in print. 72 fit one page. A test |
| Visual tests | The suite ran only by hand, so nothing would catch a page that broke a rule after this branch. | Gap | Every screen is enforced, so it is part of `check` and runs in CI after the unit tests, with the report kept for 14 days |
| Slide sets | Each set still stores a Font Awesome icon name, which nothing shows: the navigation gives every set the system's own icon. | Left open | Sync copies whole rows between instances, so dropping the column could break a sync between two versions during a rollout. The app can drop it once every instance runs this version |
| Entry rows | Entrant can edit always failed: the update asks the database for a row back, which a plain update refuses. Logged in slice 1 for the owner, and still there. | Fault | The update no longer asks for a row back. A test turns it on and off |
| Notes | The app's notes for developers described the old inline save of a slide set's images per round. | Fault in the docs | `CLAUDE.md` describes the pages and the design system, and the README clones with the submodule |
| Compo entries, 500 px | Entry names ran under the Delete column held at the table's edge and stopped mid-word ("Waiting for the Night B"). The tools example cut a header in half the same way. The audit passed both. Found by eye in the last look. | Owner decision | Decided on 2026-12-15: what passes under fades out over 2rem in the row's own background, only while more of the table lies past the edge. `table.js` marks the region `data-ds-more`. No line and no shadow. Tests, and the audit's L11 reports a region the script doesn't mark, planted on the faults page |

### The pace of the work

The first slice took a few hours for four pages. Most of it was waiting and tooling, not the pages:

| Where the time went | What changed |
|---|---|
| The full round of checks, run four times, once after each fix: about an hour and a half of waiting. Each round ran all 130 of Partyboi's screens, most of them report only, and the three apps one after another. | `check-apps.mjs` runs the apps side by side and only their enforced screens (`DS_SCREENS=enforced`, honoured by the shared runner and each app's suite). It records what passed, and `--checked <app>` says when the app's commit and its pin are exactly that, so the second run against the pin is skipped. The playbook and the skill now say: run what a change touches while working, the full round once before a commit |
| Writing Partyboi's own browser suite in Kotlin before a screen had moved: over an hour. The other two apps had each written theirs too. | `audit/visual.mjs`: a config file in the app says how to start it with its fixture, the sign-ins and the screens, and the command does the rest in any language. `integrations/visual.example.mjs` is one to copy. Partyboi keeps its Kotlin suite, as it works |
| Slice 4: the checks that close a slice took about 16 minutes. The cross-app check ran twice and found nothing. Partyboi ran a third time against its pin, 5 minutes, though `--checked` would have said it was already proven. | The cross-app check starts in the background as soon as the design system part of a slice is done, and the work goes on. It runs against a copy of the design system, so the design system can change meanwhile, and an app whose files changed while it ran is not recorded as checked. `--if-changed` at the commit returns at once when the background run covered the working copy. The skill says not to run an app again when `--checked` says it is proven |
| Chasing one wrong line-length finding: about 45 minutes, because the finding gave a count and no measurements. | Findings now carry their numbers: colours and sizes for contrast, the width and the width of a character for line length, the edge and thickness for a one-edge line, the z-index for a covered bar |

## What the design system gained

From the eight slices, by kind. The findings above say where each came from.

- **New components:** Preview (a picture that opens its image, audio or video in a dialog), Refresh (a region that updates when the server signals), Reorder (a handle with a menu of moves, keys and dragging), Local navigation, a scaled frame for a page made for another screen, a countdown, and a theme switch.
- **The shell:** navigation in groups, with a menu on a phone for more than five destinations, a picture file as the app's mark, a task page centred across, error pages on the shell, and a status line that shows only while it says something.
- **Accents read at run time:** `dist/accents.json` lists every accent with its label and colours, so an app can offer them and a new one appears without a change in the app.
- **Forms:** a choice's hint, a row of actions anywhere, one message for one action, a script answer and a plain answer from one form, a form that leaves a download alone, and the browser's own boxes for dates and times in every app.
- **Tables:** the row's name taking the width in `lead` and in `wrap`, controls in cells that keep the cell's padding, a dash for an empty cell editor, a one-line text area for long values, centred tick box columns, rows of one height with pictures, tints that reach the table's edge, a current step, and a row's actions kept at the edge of a table that scrolls.
- **Rules:** a breadcrumb of one item is left out where the navigation shows every destination, a sheet that opens a page has no rule over its first row, and a word longer than its line breaks.
- **Icons:** eleven for the shell and the admin side, `article` and `qrcode` for kinds of slides.
- **Audit checks,** each with a planted fault: a select narrower than its option (E11), an empty cell editor without a placeholder (J10), a table column squeezed to a word a line (L6), and a row's button past the edge of a table that scrolls (L10).
- **Audit faults fixed:** the overflow and balance checks measured against the page, not the window, so a phone screen's overflow could pass, and a heading inside an error summary counted as a column's first heading.
- **Process:** the cross-app check runs in the background against a copy of the design system, proves an app as it would be committed, and tells which app needs no second run. Findings carry their measurements.

## Left open

- **Slide set icons** are still stored as Font Awesome names and shown nowhere. Drop the column once every synced instance runs this version.
- **App faults from slice 1:** an empty text slide can still be added, under the name "Slide", and a post the form reader can't read still names a field from the code ("Invalid input: name"). The other four are fixed.
- **Not built, as no page needed it:** tabs inside a page (the compo's views are local navigation between pages), moving between table cells with the arrow keys (Tab moves between cell editors), and a grid of pictures to pick from (the image picker is a list of choices with thumbnails).
- **An intermittent finding:** once in four runs the audit read a compo's rules as black on the dark page (slice 3). It has not come back.
- **Found later, by Mapmaker's slice 2 (2026-12-21):** on touch at 500 px, an event's long name in the admin schedule, a one-line text area that wraps, was drawn as an oval: a text box's pill radius on three lines. The audit's new oval check found it. The table component now gives that cell's text area the box radius, so the app needed no change.
