# Integrating an app

How an app takes the design system into use, and how the design system gets better from it. Written from the first integration, Tablekeeper, after it was done. Each later app corrects it.

The rules of the loop are in the main [README](../README.md#integrating-into-an-app). This file is the order of work and what to watch for.

A coding agent follows it through the skill in [`skills/integrate-design-system/`](../skills/integrate-design-system/SKILL.md). The skill says how to work: what to ask, when to stop, what to do alone. This file stays the source for the steps and the traps, and it is the one to correct after each app.

## Logs

| App | Kind | Log |
|---|---|---|
| Tablekeeper | Server-rendered forms and tables (Kotlin, Pebble, htmx) | [tablekeeper.md](tablekeeper.md) |
| A private app that schedules lights | A single-page app with a bundler (Svelte, Vite) | [light-schedule.md](light-schedule.md) |
| Partyboi, under way | A demoparty's public site and its organisers' admin, server-rendered (Kotlin, Ktor, kotlinx.html) | [partyboi.md](partyboi.md) |
| Mapmaker, on its branch | A map editor of one screen, drawn by script (React, Vite) | [mapmaker.md](mapmaker.md) |

## What to expect

Tablekeeper had about 30 templates. Moving it took six slices, and a seventh after the owner had looked at the result. Together they logged 105 findings:

| Kind | Count | What it means |
|---|---|---|
| Gap | 28 | The system lacked a component, variant, icon or rule |
| Fault | 20 | The system had something wrong |
| Audit gap | 10 | A fault the eye found and a script could have. Each became a check |
| Audit fault | 5 | A false alarm. Each was fixed in the audit |
| App decision | 30 | Settled in the app: wording, order, what a route answers |

The first run of the visual tests, before any screen had moved, reported 22,870 findings on 35 screens. That number is the old stylesheet, not the work: it falls to nothing a slice at a time.

Most gaps came from the two busiest pages. Plan for the design system to change in every slice but the clean-up.

**Plan for a slice after the move.** The owner's first look at the moved app found what no check had: pages that passed every rule and still looked lopsided or plain. Those findings changed the rules, not only the app. Show the moved app early, with real content in it.

## The steps

### 1. Decide with the owner

Density, accent and theme, as the main README lists them. Also two things that shape the work:

- **What stays out.** Prints, emails and other surfaces with their own typography. Say so in the log.
- **Where the work lands.** A branch, if the app's main branch deploys by itself.

### 2. Wire the files in

- Pin one commit of the design system. Serve `dist/`, `fonts/` and `components/*.js` with their layout kept.
- Give the app's build a switch that takes the three folders from a working copy of the design system instead of the pinned one. Every gap is tried this way before it is committed.
- **Add a second page layout beside the old one.** The new layout loads only the design system and the app's new stylesheet. The old layout keeps the old stylesheet and script to itself. A page moves by changing which layout it extends, and nothing bleeds between the two. The system styles bare elements, so an app with one document (a single-page app) can't keep them apart this way: there, mark each region not yet moved with `data-ds-off`, and remove the mark as the region moves.
- **Guard the new stylesheet with a plain test on the first day:** no rule that restyles an element the system styles, no class the system reserves (read `dist/classes.json`), no colour written out, no variable that isn't `--ds-*`, and colours, type, radii and gaps as tokens. Plant a fault to see it fire. In Tablekeeper this test was written last. It should have been first.
- **Add the app to your `apps.local.json`,** so that [`scripts/check-apps.mjs`](../scripts/check-apps.mjs) runs its checks whenever the design system changes (step 6).

The wiring changes how the app is built and shipped, so prove all of that now, in the first slice, while one page has moved and little can be wrong:

- **Build the image or package the app ships as,** start it, and fetch a page, the stylesheet and a font from it. A build that ignores or excludes a folder by a bare name, such as `dist` or `fonts`, leaves out the design system's folder of that name too.
- **Run the deploy as a dry run** and read what it would copy and delete. The second app's copy to its server left out the design system's built stylesheets. That was found after the last slice, and would have been found here.
- **Run the app's CI on the branch,** if it has one. A pinned folder needs a checkout step that the old workflow did not.
- **Turn scripts off and finish one task** on the first page that has moved. See step 5.
- **Run the narrow screens as touch screens.**
- **Compare every screen with a run from before the wiring.** Write the visual tests (step 3) first, run them on the app as it is and keep the pictures. After the wiring, `node <ds>/audit/compare.mjs <before> <after>` shows every pixel that changed, in magenta. A screen whose page has not moved must not change. In Mapmaker the audit passed every screen while the old editor had shrunk to the top half of the window. A print view is compared too: print it to PDF before and after, and give the suite a screen with `media: "print"`.

### 3. Add the visual tests before changing any screen

A browser test opens every screen and runs [`audit/audit.js`](../audit/audit.js) on it.

**Use the shared command, whatever the app is written in.** [`audit/visual.mjs`](../audit/visual.mjs) takes a config file in the app: the command that starts the app with its fixed content, the sign-ins, the widths and the screens. It starts the app on a free port, signs in once for each session, runs every screen, writes the report and stops the app. It exits with 1 when an enforced screen has a finding, and prints those findings in the log. [`visual.example.mjs`](visual.example.mjs) is a config to copy. The app writes its fixture and the config, and nothing else. The first three apps each built a suite of their own: Tablekeeper and Partyboi in Kotlin with Playwright, the third on the runner in Node. Partyboi's took over an hour to write before a single screen had moved, most of it on what the command now does.

- **A real server and fixed content.** The same campaigns, records and users on every run, so a finding means the page changed.
- **As much content as real use has.** Tablekeeper's first fixture had one row in each table. Every page passed, and the owner then found the campaign page lopsided with a real campaign in it. Add a full fixture from the start: ten or more rows in each list, real-length names.
- **Every state that matters is a screen:** a refused form, an open menu, a dialog, an empty list, a saved field, a search with results.
- **One width in each width class the app supports.** Tablekeeper used 500, 900 and 1300 px, and added 1700 px for its fullest pages later. Include the extra-large class from the start: it is where a page shows whether it uses its width.
- **Report only, then enforced.** Every screen starts as report only, so the first run shows the whole distance. A screen is enforced when its page has moved. The work is done when none is left.
- **A way to run one screen.** A full run takes minutes, and most fixes concern one screen. The command takes a part of a name: `node <ds>/audit/visual.mjs visual.config.mjs login`.
- **Only enforced screens when the design system checks every app.** `DS_SCREENS=enforced` in the environment runs only the screens that can fail. `check-apps.mjs` sets it. An app with a suite of its own honours it too.
- **Exceptions carry their reasons.** The user's own text and quoted content are not the interface's copy. Pass them to the audit by selector, each with why.

Taking the screenshots has these traps:

- Make the window as tall as the page. In a shorter window a bar fixed to the bottom lies across the middle of a full-page picture and hides what is under it.
- With a menu or dialog open, take the window as it is. Resizing it closes a menu.
- Run one build at a time in the app's folder. A second copy of the app started there can replace the design system files under the running tests.
- Fix everything that differs between runs or machines, not only the clock. Partyboi formatted file sizes in the machine's locale ("52,0 kB" on a Finnish machine) and printed ids, a random token and its own port. Run the server in one locale and time zone, and swap such values for fixed text in the picture after the audit has read the page.
- The app's own limits count the suite's tries. Partyboi allows 10 sign-ins in 5 minutes from one address, and a run with many refused logins gets the limit's page instead.
- A page that long-polls never lets the network go idle. Wait for the page's load, its fonts and two frames, as the runner does.
- A tap leaves `:active` on what was tapped for a moment in Chrome, so the press still shows when the audit reads the page: an icon button's drawing was off the pixel grid at 88 % of its size. `audit/runner.mjs` waits for it to clear after a tap. An app's own suite must wait too.
- A setup that submits a form leaves the page. Wait for something only the next page has: a POST keeps the old page on screen until the answer comes.
- Run the suite with reduced motion on, as the runner does, and measure only after a frame. The safety net turns every style change into a 0.01 ms transition, so a value set and read in the same task is the old one. The audit's own measuring probe read the caption size this way in Partyboi's suite, until it turned transitions off for itself.

**When Chrome does not start, or timing checks fail by chance,** look for headless browsers left by earlier runs before looking for a fault: `ps -Ao pid,etime,command | grep headless`. A run that was killed outright still leaves one.

### 4. Choose the order of the slices

1. **The smallest real forms,** such as signing in. They prove the wiring, the error summary and a plain server post, at little cost.
2. **The shell:** header, navigation, search, the menus every page shares, the theme switch and the error pages. Every later page sits in it.
   - An app with more than five destinations needs the navigation's groups (`components/README.md`, App shell). Partyboi's admins have fifteen.
   - Answer an address with no page where no route answered, such as Ktor's `unhandled` hook, not where every 404 passes. There a route's own not-found page is answered a second time, which stalled Partyboi's server while the in-process tests passed.
   - An app's own error pages are the shell with its navigation, so the user has a way on (P13.7).
3. **The pages that list things.** Tables, filters, the first autosave.
4. **The busiest page.** It holds most of the gaps. By now the system has what the simpler pages needed.
5. **The rest,** the app's own drawings included.
6. **The clean-up.**

### 5. Move each slice

- Replace the markup with design system components. Write no rule in the app for what a component should do.
- **Where the system lacks something, stop and add it there,** with its rules, an example and tests. Then use it in the app. Log it.
- Run the audit until the slice's screens are clean, then enforce them.
- **Look at the screenshots,** against [`checklists/visual-quality.md`](../checklists/visual-quality.md). A clean audit is not a good page. See the next section for what it misses.
- **A fault the eye finds becomes a check** when a script could have caught it. Plant the fault on `audit/faults.html` to see the check fire. Run the new check on the design system's own pages first: if it fires on screens that are right as they are, it is a matter for the eye and goes in the checklist.
- **When the audit gains a check, run every screen again,** the ones already moved too. A new check is a second look at old work. In Tablekeeper a check written in the fifth slice found a fault from the third.
- **Turn scripts off in the first slice and try to finish a task.** Then again on every page that saves by itself. What the page can't do then is a gap in the system or in what the app answers to a plain post. Tablekeeper did this in the fifth slice and found that two slices had shipped forms that could not be saved.
- The app's own drawings (a map, a chart) are drawn at their own size inside a scrolling region (`role="region" tabindex="0"` with a name), with their colours and type from tokens. A drawing fitted to a narrow window has names too small to read.

### 6. Commit in this order

While the slice is under way, run only what the change touches: `node scripts/test-components.mjs <page>` for the example page of a changed component, `faults` for a changed audit check, and the app's suite for the slice's own screens (`-Dscreen=…`, or the runner's `only`). Gather the fixes, then run the full round once, before the commit. In Partyboi's first slice the full round ran four times, once after each fix, and the waiting took longer than the work.

**Start the other apps' run as soon as the design system part of the slice is done,** in the background: `node scripts/check-apps.mjs`. Three apps take about four minutes. It is the earliest warning that a rule made for this app is wrong for another, and a rule narrowed for another app can change this app's screens too, so it is cheapest to hear before those screens are reviewed. Go on while it runs: the app's screens, the screenshots, the log. The apps run against a copy of the design system taken when the run starts, so the design system can change meanwhile. Don't run an app's own checks in its folder while the run is there: they share the build folder, the port and the database. That goes for the owner too: an app started from an IDE builds into the same folder. Say when a run starts, so nobody starts the app until it ends. An app whose files change while it runs is not recorded as checked, and the script says so, but a rewritten build folder doesn't count as a change: it shows only as screens without the design system's styles. Also tell the owner that until the slice is committed, an app started outside the checks uses the old pin, so a new component in the slice looks broken there.

Then, before the commit:

1. **Run the design system's own checks:** the four builds with `--check`, the citation check, the copy check and `node scripts/test-components.mjs`.
2. **Make sure every app passed against this working copy:** `node scripts/check-apps.mjs --if-changed`. When the background run covered the working copy as it is now, it says so at once. Otherwise it runs the apps it doesn't cover, such as all of them after a change made since the background run started. The slice's own runs covered one app. A new audit check, a changed width or a renamed class reaches all of them. What fails is fixed here if the change was wrong, or noted for that app if the change found a real fault in it. The apps run side by side and only their enforced screens run: a report-only screen can't fail. The script records what it checked.
3. Commit the design system and publish it.
4. Move the app's pin to that commit.
5. **Ask whether the pinned app is already proven:** `node scripts/check-apps.mjs --checked <app>`. When the committed design system, the pin the app holds and the app's files as they would be committed now are exactly what step 2 ran, it says so, and a second run would only repeat it. It reads the app's working copy, so ask it after moving the pin and before committing the app. Otherwise run the app's whole check against the pinned copy.
6. Commit the app.

The first run of this script, after the second app was finished, found 171 findings on 26 screens of the first app. All came from one check the second app had added: a select with no arrow.

An app that is not being worked on keeps its old pin until someone moves it. `check-apps.mjs` says what waits for it when that day comes. Move the pins of finished apps now and then, so the distance stays small.

Between the first and the last of these, the app as it normally runs serves the old pinned files. A page that needs a new script gets nothing for it, and the browser reports a blocked module. Run the app against the working copy until the pin has moved.

### 7. Clean up

- Delete the old layout, stylesheet, script and icons. Search for what still names them: tests, notes, the licence text.
- Name the design system's icons where the app's own data names icons. Tell whoever still uses an old name what the new one is. Data an app copies between its instances, such as Partyboi's sync, may meet an older version during a rollout: leave a column it no longer reads until every instance runs the new version, and list it under Left open.
- Make the visual suite part of the app's check and its CI once every screen is enforced. Until then nothing stops a later change from breaking a moved page. Keep the report as a CI artifact, so a failure can be read without running it.
- Go through the faults the log left for the app's owner. Fix those in the pages that moved, with a test, and list the rest under Left open. Check each one again in the code: two of Partyboi's six were still there at the end, though the pages around them had moved.
- Rewrite the app's own UI rules to point at the design system. The rules that remain there are the app's alone: which route answers what, which partial to use.
- Bring the app's user documentation up to date. Labels and menus have moved.

### 8. Write the log up, and correct this file

Sum up in the log what the system gained and what was left open. Then change this file where the order was wrong or a trap was new.

## What the audit passed and the eye caught

These came from looking at screenshots. Most are now checks. The kinds are worth looking for anyway, since the next one will be new.

| Seen | Now |
|---|---|
| A heading sitting right on the form under it | A check |
| Two primary buttons in one view | A check |
| A button with no icon, from a name the sprite doesn't have | A check |
| A navigation label broken inside a word | A check |
| A sticky table header drawn over the navigation bar | A check |
| A value cut off by its text box | A check |
| Place names 6 px tall on a map fitted to a narrow window | A check |
| Twelve commands listed above the page the user typed the name of | An order in the palette, with a test |
| A table of two short columns stretched across 1,250 px | For the eye. A check fired on tool screens that are right as they are |
| Eleven tables down a page, each as wide as its own content | A check, and a table that shares the page's grid. The owner saw it, with a full campaign. The audit and I had passed it on one row |
| A long page that leaves more than half of a wide window empty | A check, and a side column for short lists |
| A side pane under the content at full width, each button 700 px from its name | A width in the component |
| A title box running across the whole page | A width in the component |
| A group's name as close to the group above as to its own | For the eye |
| A menu item's text 2 px from the focus ring drawn inside it, in compact density | A check |
| A tool of an icon above a word, pressed, drawn as an oval: a pill's radius on a shape of two lines | A check |
| A focus ring on the first item of a menu opened by a right-click | A reference test. The browser guesses that a script's focus came from the keyboard after a press on a drawing |
| The dots of a map's backdrop, zoomed out, run together into a dark mesh that outweighs the map | For the eye. Look at a drawing at its smallest zoom too |
| A panel's heading of one word, "Door", over a field's label: it read as one more label | For the eye. The heading now says what it is: "Selected: Door" |
| The old editor shrunk to the top half of the window, and a printed key grown from 7 pages to 15 | A comparison with the pictures from before the wiring, `audit/compare.mjs`, and a print screen. The audit allows the regions not moved, so it can't see them |

## What to check first next time

Tablekeeper is forms and tables in server-rendered pages. It did not exercise:

- **The tool components:** toolbar, data table with selection, panel, splitter, list-detail, the shortcut overlay. Mapmaker, an editor, has used the toolbar, panels, list-detail, the supporting pane, menus and the shortcut overlay. A data table with selection, the splitter and the command palette are still untried in a tool.
- **Compact density** and **the dark theme.** Mapmaker is in compact density.
- **A client-rendered app.** Everything here assumed the server writes the markup. The second app has begun to answer this: see below.
- **Touch.** No screen was tried on a device.

An app of another kind should expect its first slices to be slower than its size suggests, for that reason.

## An app that draws its own pages

The second app, a [light schedule](light-schedule.md), is a single-page app built with a bundler. Its first slice changed four of the steps above:

- **Wiring.** The entry script imports the design system through an alias to the pinned folder, and an environment variable points the alias at a working copy. The main README lists the imports.
- **The second layout.** A bundle has one stylesheet for every page. Move the old stylesheet and the pages that still need it into one part that loads only when such a page opens. Fence the old rules inside one class, and point the old colour variables at tokens so that an old page follows the theme of the new shell around it.
- **The visual tests.** [`audit/runner.mjs`](../audit/runner.mjs) is the browser. The app's script starts the real server with fixed content and a clock that starts at the same moment on every run, in the server and in the page. A screen's `before` puts the server in the state the screen shows, and puts back whatever an earlier screen changed, so no picture depends on which screens ran before it. A page that asks before it is left is answered by the runner, so a screen may end with unsaved changes.
- **The plain stylesheet test** reads the style blocks of the component files too. They are the app's own stylesheet.

And it added two things to try in the first slice of any app:

- **Run the narrow screens as touch screens.** The first such run found a fault on the design system's own page.
- **Set a control from script and look at it.** A framework changes a select or a text box without an event. A component that listens for events shows the old value.
- **Look at every list of records at phone width.** A table with an action in its last column passes the audit and hides the action off screen.

Its last slice, a page with a drawing of its own, added three more:

- **Data colours get one named exception.** A colour that is data, such as the light a schedule sets, is written inline, and the token check reports it. Allow it by selector with the reason, and build everything round it from tokens.
- **Search the server for visible copy.** A list of events shows sentences the server wrote. The audit reads them on the page, but only in the states a screen shows.
- **Delete the old layout in the slice that moves the last page.** Nothing loads it from then on, and the list of excused files ends empty.
- **Run the deploy as a dry run first.** A copy or an ignore file that leaves out every `dist` or `fonts` folder leaves out the design system's too. Name the app's own folder by its full path. This now belongs to the first slice (step 2).

Mapmaker added one:

- **Hide a component's own control; don't take it out.** A framework that takes a button out of the page as the focus leaves it does so before the event reaches the design system's scripts, and a button out of the page belongs to no component. Mapmaker's Lightning bullet, shown only while a text was edited, left its edit in place box open for good. Keep it in the page with `hidden`.

## An app with one screen

This section began with two dry runs, in which an agent surveyed a desktop tool and an editor and wrote their plans. Both met the same thing: the steps above speak of pages, and such an app has one screen whose parts are always there. [Mapmaker](mapmaker.md), the first real one, corrected it in its first slice.

- **A region stands where a page stood.** A panel, a dialog, a toolbar or a view moves at a time. "The smallest real form" of the first slice is the smallest real region, such as a settings dialog.
- **The app is whole at every commit.** The first region moves inside the old frame, which keeps its menus and bars. The frame itself moves in a later slice. One dry run moved a view out of the old frame first, and left it with no menus.
- **The old stylesheet stays on screen until the last region moves,** so there is no second layout. Fence the old rules inside one class that a moved region leaves. Rules on `:root`, `@font-face` and `@keyframes` stay outside the fence: nested in a class they match nothing or do not parse.
- **The fence is an element of its own.** Wrap each old region in an element with `display: contents` that carries the class and `data-ds-off`. With `@scope (.old-ui)` a plain selector matches only what is inside the root, so a fence on the old frame itself drops the frame's own rules: Mapmaker's editor lost its grid and its height. Load the old stylesheet as a file of its own, with `?url` and a link in Vite, so the token exception can name it.
- **A rule the old regions share with one outside the fence stops reaching it.** Mapmaker's print view drew its Markdown and its link lists with the inspector's rules. Give the outside region its own copy.
- **`data-ds-off` doesn't stop what the page passes down.** An old region and a print view inherit the body's font, line height, kerning, ligatures and word breaking from the system. Set them back on the fence's root and on the print's root.
- **Check what the base stylesheet does to what has not moved.** It sets type, line height and margins for the whole document, and that includes the old regions and a print view drawn in the same document. In the first slice, compare every screen and a PDF of the print from before the design system loads with after (step 2), and hand back what they lose. In Mapmaker the pictures found the shrunken frame, and the PDF found the print grown from 7 pages to 15.
- **The audit is enforced region by region.** A region that has not moved is skipped by selector, with that as the reason. The work is done when no such skip is left.
- **The token check reads stylesheets, not regions.** It reports the old stylesheet's rules on every screen, however much of the screen is skipped. Set them aside with one exception that matches the finding's text, `allow: [{ check: "tokens", message: "<the old file's name>", reason }]`, and take it out in the last slice. A build may rename the file or put the rules in a style element, so read the first report-only run to see what the text holds.
- **Scripts off means something else.** An app drawn entirely from script shows nothing without it and has no plain post to fall back on. What remains to prove is that the page says so, in the system's type, and that work in progress survives a reload.
- **Keys.** A tool has its own key handling: single keys, key-up, keys by position. Decide in the plan which dispatcher owns which keys, and that the app's stands down while a dialog of the system's is open.
- **Pointer work on a drawing.** `audit/runner.mjs` has `page.point(selector)`, `page.contextAt(at)`, `page.hoverAt(at)` and `page.dragAt(from, to)`, with the mouse or, on a touch screen, a finger. A tool whose narrowest window is a tablet's sets `touchUpTo` to that width, so it is tried by touch.
- **What floats over the drawing goes in the inspector.** Decide in the plan how a tool's options and the selection share it, since a tool can be picked while something is selected. In Mapmaker the later of the two shows, and the way back from a selected thing leads to the tool's options. A tool that selects what it places must not lose its own palette: the palette stays, with the placed thing's fields under it.
- **A press on the drawing.** A press outside a menu only closes it, so the press that dismisses a context menu doesn't draw. A drawing can't take focus, so a menu the app opens at a point is opened with `openMenu(menu, { at: { x, y } })`, which knows the pointer opened it.

## What the system does not have yet

A short list to read before planning, so that nobody has to search every document for it. Add to it when a log leaves something open, and take a line out when it is built.

| Missing | Seen in |
|---|---|
| A number field with steppers, and a rule for dates | Both apps |
| A hint for a single choice in a list of choices | Tablekeeper |
| A handle to drag on a drawing | The second app |
| A status message with an action, such as Undo | The second app, Mapmaker |
| Submenus, a bottom sheet for compact windows, reordering and resizing table columns, moving between table cells with the arrow keys | `components/README.md` |
| A menu bar, in which the pointer moves from one open menu to the next | Mapmaker |
| Reordering for a page drawn by script: the move told to the app, which moves the items itself | Mapmaker's adversaries and event tables, which move with buttons |

Suspected, and not yet confirmed on a device:

- `data-ds-context-menu` may not open by a long press on iOS, where Safari sends no `contextmenu` event. Mapmaker's map keeps its own timer and calls `openMenu`.

Three reports by the dry runs were confirmed and fixed: a shortcut of one key registered from script never ran, and undo did nothing while a select had the focus (`components/keys.js`), both before any app met them. The token check reported a print stylesheet's rules on every screen, in Mapmaker.

## What a log holds

One entry for each finding:

| Field | Content |
|---|---|
| Screen | Where it showed |
| Finding | What was missing or wrong, in measured terms where possible |
| Kind | A gap (the system lacks it), a fault (the system has it wrong), an audit gap (a script could have caught it), an audit fault (a false alarm) or an app decision |
| Settled by | The design system change, the app-side decision, or the open question in [`research/gaps.md`](../research/gaps.md) |

A log ends with what the system gained, and what was left open.
