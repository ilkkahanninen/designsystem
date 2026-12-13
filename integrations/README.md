# Integrating an app

How an app takes the design system into use, and how the design system gets better from it. This is a draft from the first integration, Tablekeeper. It is rewritten from what actually happened when that one is done.

The rules of the loop are in the main [README](../README.md#integrating-into-an-app). This file is the order of work.

## Logs

| App | Kind | Log |
|---|---|---|
| Tablekeeper | Server-rendered forms and tables (Kotlin, Pebble, htmx) | [tablekeeper.md](tablekeeper.md) |

## The steps

1. **Decide** density, accent and theme with the owner. Record them in the log.
2. **Wire the files in.** Pin one commit of the design system. Serve `dist/`, `fonts/` and `components/*.js` with their layout kept. Load them in the page layout and set `data-theme` and `data-density` on `<html>`.
3. **Add the visual test suite before changing any screen.** A browser test opens every screen, in every state that matters, at one width per width class the app supports. It runs [`audit/audit.js`](../audit/audit.js), fails on findings and saves a screenshot of each. Start with every screen as "report only", so the first run shows the whole distance.
4. **Guard the app's stylesheet** with a plain test: no `.ds-` selectors and no colour values.
5. **Migrate in slices,** smallest first. For each slice:
   - Replace the markup with design system components. Delete the app's own rules for it.
   - Where the system lacks something, stop and add it in the design system, with tests and a reference entry. Log it.
   - Run the audit until clean. Then set the slice's screens to "enforced".
   - Review the screenshots against [`checklists/visual-quality.md`](../checklists/visual-quality.md). A fault a script could have caught becomes an audit check.
   - With a menu or dialog open, take the screenshot of the window as it is: resizing the window closes a menu.
   - Give the test a way to run one screen. A full run takes minutes, and most fixes concern one screen.
   - Pass the audit its exceptions with their reasons: the user's own text and quoted content are not the interface's copy.
   - When the audit gains a check, run every screen again, the ones already moved too. A new check is a second look at old work.
   - Turn scripts off once and try to finish a task. What the page can't do then is a gap in the system or in the app's answers to a plain post.
   - The app's own drawings (a map, a chart) are drawn at their own size inside `ds-scroll`, with their colours and type from tokens.
   - Take each screenshot in a window as tall as the page. In a shorter window a bar that sticks to the bottom, such as the status line, lies across the middle of the picture and hides what is under it.
   - Run one build at a time in the app's folder. A second copy of the app started from the same folder can replace the design system files under the running tests.
   - A new audit check is first run on the design system's own pages. If it fires on screens that are right as they are, it is a matter for the eye and goes in the checklist, not the audit.
6. **Clean up:** delete the old stylesheet rules, icons and UI rules that the design system now covers.
7. **Rewrite this file** from the log: what the order should have been, and what to check first next time.

## What a log holds

One entry for each finding:

| Field | Content |
|---|---|
| Screen | Where it showed |
| Finding | What was missing or wrong, in measured terms where possible |
| Kind | A gap (the system lacks it), a fault (the system has it wrong), an audit gap (a script could have caught it) or an app decision |
| Settled by | The design system change, the app-side decision, or the open question in [`research/gaps.md`](../research/gaps.md) |
