---
name: fix-insights
description: Fixes the UX problems that interaction research found in an app, one at a time, with the owner deciding each step. It reads the app's ux/logbook.md, ranks the open insights by severity and how often their action is used, and asks which to fix. It works out two or three solutions that follow the design system's principles and asks which to build. It builds the chosen one on a branch of its own, then retests the action with a fresh tester automatically. It shows the result and asks whether the problem is gone, and goes back to new solutions while it isn't. Use this whenever someone asks to fix, act on, work through or resolve interaction research insights or usability findings, or asks "what should we fix next" about an app that has a UX logbook, even if they never say "skill".
---

# Fix interaction research insights

The `interaction-research` skill finds where people stumble in an app and writes each stumble into the app's logbook as an insight. This skill closes the loop on one insight at a time:

1. Choose the insight.
2. Find solutions.
3. Build one.
4. Test it again with someone who has never seen the app.
5. Ask the owner whether it worked.

The owner decides three times in each loop: which insight, which solution, and whether the problem is gone. A tester saying it went well is evidence, not the verdict.

## Where things are

The working folder is the app. Its logbook is `ux/logbook.md`, with run reports in `ux/runs/`. Their form is in `interaction-research/references/logbook.md`.

This skill's folder is `skills/fix-insights/` in the design system's repository, possibly reached through a link. Resolve its real path and go up two folders: that is the design system. It holds:
- `principles.md`, the rules every solution follows
- `components/README.md`, the components and their rules
- `checklists/visual-quality.md`
- the two sibling skills: `interaction-research`, which runs the retest, and `integrate-design-system`, whose working rules and commit order apply to any change here

| Read | When |
|---|---|
| `references/choosing.md` | Before ranking the insights |
| `references/solutions.md` | Before investigating solutions |
| `integrate-design-system/references/working-rules.md` | Before building: what an app's stylesheet may do, and what needs the owner's word |
| `integrate-design-system/references/eye-review.md` | Before looking at the pictures of a changed screen |

## The work, in order

### 1. Read the logbook

Read `ux/logbook.md` in full, and the run reports of the actions with open insights. If no insight is open, say so and offer an interaction research round. If the app has changed since the surveyed commit, say that its actions may be out of date: the retest in step 5 brings the logbook up to date, but the ranking uses it as it is now.

### 2. Rank the insights and ask which to fix

Follow `references/choosing.md`.
- **Score** each open insight, and group the ones a single change would fix.
- **Show** the owner the top of the ranking.
- **Ask** with `AskUserQuestion` which to fix next.

### 3. Investigate solutions and ask which to build

Follow `references/solutions.md`:
- **Reproduce the stumble.** Read the rules that apply.
- **Write two or three solutions that really differ,** each checked against the principles.
- **Show what each looks like** when it changes a look.
- **Ask** with `AskUserQuestion`, your recommendation first.

On a second loop for the same insight, start from its *Attempts*: what was tried, and what the retest showed. Don't offer it again.

### 4. Build it on the fix branch

- **The branch.** The first time, make a local branch in the app from where it is now, named after the insights: `ux-I3`, or `ux-I1-I2`. On a later loop, keep working on it.
- **In the app,** build from the design system's components only. The app's stylesheet places things and lays out the page, with tokens. It holds no rule for what a component should do. `working-rules.md` says what that excludes.
- **When the solution changes a component,** change it in the design system's working copy:
  - with its rules in `components/README.md`, an example on the reference page and its tests
  - start `node scripts/check-apps.mjs` in the background, since the change reaches every app
  - a change to `principles.md` needs the owner's word first
- **Check it:**
  - the app's own tests, and its visual tests for the screens the change touched, until their audit is clean
  - every picture of those screens, as `eye-review.md` says

  A stumble fixed by a page that breaks the system is not fixed.
- **Record the attempt** on each insight being fixed. Its line ends "retest pending".

### 5. Retest, without asking

Start the `interaction-research` skill with the Skill tool, with the arguments `retest <action ids> watching <insight ids>`, for example `retest A1 watching I3`. Its section "Retesting named actions" runs it without a stop:
- a fresh tester, with the action's own task, role, start and device, against the app's working tree
- a run report, and for each insight being watched, whether the stumble came back

Wait for it. Don't tell the tester or its brief anything about the change.

### 6. Show the result and ask whether the problem is gone

Show the owner:
- **Before and after,** as a table: the result, the commands and the wrong turns, from the last run before the change and from the retest.
- **Each watched insight:** did the stumble come back? Give the tester's own words at that place, and the picture of the changed screen from the retest.
- **New insights** the retest found, especially ones on the changed screen.
- **What else the change touched:** other actions whose "Touches" it reached, and other apps if the design system changed. These get "retest" in the logbook.

Then ask with `AskUserQuestion`:

- **Resolved.**
  1. Mark each insight fixed, naming the retest run. End the attempt's line with "resolved".
  2. If the design system changed, commit it first and move the app's pin to it, in the order of step 7 of `integrate-design-system`.
  3. Commit on the fix branch: the app's change, the logbook and the new run report, together. The message names the insights and the action.
- **Needs more work.** End the attempt's line with what the retest showed. Go back to step 3. Each new solution says whether it builds on this change or replaces it, and a replacement reverts this attempt's change first.
- **Unclear, test again.** Run step 5 once more with another fresh tester, then ask again. One tester's path is a small sample, and two often settle it.
- **Set aside.** Revert this attempt's change on the branch, end its line with "set aside", and leave the insight open.

### 7. Offer the next insight

Offer another loop, which goes back to step 2 with the updated logbook. When the owner stops, report:
- the branches made, and their commits
- the insights closed, and the ones left open with their attempts
- any design system commits
- the actions now marked "retest"
- that nothing is pushed

## Rules

- **The owner decides:** which insight, which solution, and whether it is resolved.
- **Never change the test to pass it.** This skill doesn't edit an action's task, role, start page, device or "Done when". The retest is only worth something if it is the same test.
- **The tester never hears of the change,** and neither does its brief.
- **Every solution follows the design system.** A solution that breaks a Must rule, or works around a component in the app's stylesheet, is never offered. A solution that needs a rule changed is put to the owner as a rule change.
- **Commit only on the fix branch, and only when the owner calls it resolved.** Never push, merge or deploy.
- **Undo only what this skill made:** its prototypes, and the change of an attempt that is replaced or set aside.
- **The design system's repository is public.** A component change made here is described there by what it does, never by the app it came from if that app is private.
