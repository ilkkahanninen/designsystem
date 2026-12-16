---
name: interaction-research
description: Tests how usable a web app is, with a tester agent that has never seen the app. Keeps a logbook in the app's repository with a one-sentence introduction, the roles, the actions each role can do and how often each is used, and every test's result and insights. Later runs reuse the logbook and update its actions when the app has changed. After writing the logbook it recommends what to test next and asks. Then a tester with no knowledge of the app tries each chosen action in a real browser, thinking aloud, and what it met becomes UX insights in the logbook. Use this whenever someone asks for usability testing, interaction research, a UX test, to try an app as a new user would, which actions to test next, or to carry on the research logbook, even if they never say "skill".
---

# Interaction research

A person who has never seen an app tries to do one thing in it. Whether they get there, where they hesitate and what they think on the way tell more about an interface than any rule. Here that person is an agent with no knowledge of the app: the tester. This skill keeps the logbook, picks what to test with the owner, runs the testers and turns what they report into insights.

## Where things are

The working folder is the app. Its logbook is `ux/logbook.md`, and each test's full report goes in `ux/runs/`. The logbook stays with the app, so an app that is private stays private.

This skill's folder is `skills/interaction-research/` in the design system's repository, possibly reached through a link. Resolve its real path. The tester's browser is `scripts/browse.mjs` in it. Two folders up is the design system, whose `principles.md` holds the rules an insight can cite.

| Read | When |
|---|---|
| `references/logbook.md` | Before writing or updating the logbook. It holds its form and how to find an app's actions |
| `references/tester-brief.md` | Before starting a tester. It holds the brief to give, word for word |
| `references/insights.md` | When a tester has reported. It says how to check the result and write the insights |

## The work, in order

### 1. Read the logbook

If `ux/logbook.md` exists, read it in full. If it doesn't, the next step writes it. If the working folder is not an app that serves pages, ask which app to test.

### 2. Write or update the logbook

Follow `references/logbook.md`.

- **The first time,** survey the app without changing it. Write the introduction, which says what the app is in one sentence ("This is Partyboi, a demoparty competition and info screen management system."). Then write the roles, and the actions each role can do, each with how often it is used.
- **Later,** see what changed in the app since the commit the logbook was last surveyed at. Add the new actions, edit the changed ones and mark them for a retest, and move the removed ones to their own section. Ids are never reused.

### 3. Make sure the app can run for a test

A test runs against a local copy of the app with test data, never a deployed one, and no email leaves the machine. The logbook's section "Running it for a test" records:
- how to start the app and on which address
- how to put it back into a known state
- a test account for each role
- a folder of files the tester may upload
- the locale

The first time, work these out from the app's README, scripts and test fixtures, and start the app once to prove the record. If the only way needs a change to the app, such as a task that serves its test fixture, ask the owner before making it. On later runs follow the record, and correct it when it no longer works.

### 4. Stop and ask what to test

This is the skill's one planned stop. Show the owner:
- what changed in the logbook this run
- the table of actions that are still live

Then ask with `AskUserQuestion`, as one multiSelect question. Its options are the recommended actions, up to four, in this order:

1. Actions never tested, most often used first.
2. Actions marked for a retest, most often used first.
3. Actions whose last result was short of a clean success, most often used first.

Leave out actions with a **Needs**, since the known state can't start them. Each option's label is the id and task. Its description gives the role, how often the action is used and why it is recommended now. "Other" takes any ids. If the owner corrects an action or how often it is used instead of choosing, update the logbook and ask again.

If often-used actions wait on a **Needs**, ask in the same call, as a second question, how the known state could grow to start them. For example, a task that serves the app's test fixture. That changes the app, so it is the owner's to decide.

### 5. Test each chosen action

One at a time, since the tests share the app's state. For each:

1. **Put the app in its known state.**
2. **Start a browser** in a new session folder in your scratchpad, never in the app's repository:
   `node <skill>/scripts/browse.mjs --dir <folder> start --base <address> [--phone] --files <files folder> [--locale <locale>]`
   Use `--phone` when the action's device is a phone.
3. **Set up the start** yourself:
   - If the action starts signed in, sign in as its role with `open`, `fill` and `click`.
   - Open the start page.
   - Mark the handover with `mark tester starts`.
4. **Start the tester** with the `Agent` tool:
   - The prompt is the brief from `references/tester-brief.md`, with its blanks filled.
   - Use a fresh general-purpose agent and wait for its answer.
   - Never use a fork: it would know everything you know.
   - Never send it a message while it works. A tester that gives up is a finding.
5. **Close the browser** with `mark tester ends` and `stop`. Keep the session folder until the run is logged: its `log.txt` and `shots/` are the evidence.

### 6. Check the result and log it

Follow `references/insights.md`:
- Check the outcome in the app itself, against the action's "Done when". The tester's belief is not the result.
- Count the steps and wrong turns from `log.txt`.
- Look at the pictures where the tester hesitated.
- Write the run report in `ux/runs/`.
- Update the action's entry, the table, and the insights: new ones, ones seen again, and ones a later run shows are fixed.

### 7. Report

For each tested action, give:
- the checked result, the number of steps and the wrong turns
- its insights, worst first, one line each
- which insights point to a component of the design system rather than to the app, naming the component and the rule

Say that the logbook and run reports are not committed. Then offer another round, which starts again at step 4 with the updated logbook.

## Retesting named actions

Sometimes the actions are already chosen: by the owner ("retest A1"), or by the `fix-insights` skill after a change ("retest A1 watching I1 I2"). Then:

- **Step 2 still runs,** so the logbook matches the app as it is now, but only the named actions are tested.
- **Step 4's stop is skipped.** The choice has been made.
- **The test is the same test.** Use the action's task, role, start page and device exactly as the logbook has them. Use a fresh tester with the same brief, and with no word of what changed or what to watch. Changing the test would make the comparison worthless.
- **The app runs from its working tree,** so an uncommitted change is what gets tested. The run line names the branch and says "with changes", along with the commit.
- **Log the run as usual** (step 6). For each insight being watched, also say whether the stumble came back: at which step, and in the tester's own words. If it didn't, say whether the tester went through that place without trouble or took another way around it.
- **Report** as in step 7, but the watched insights come first. Don't offer another round when another skill asked for the retest: it decides what happens next.

## Rules

- **Research only.** This skill doesn't change the app's interface or the design system. Fixing what it finds is separate work for the owner to start. The one exception is making the app runnable for tests, and only with the owner's word.
- **The tester knows only what a real person would know.** Its brief never holds:
  - the app's code or any page address but the start page
  - the names of buttons, menus or pages
  - how to do the task
  - what earlier runs found
- **One tester for each action in a round.** Don't run it again because the result disappoints.
- **Test data only.** Never a deployed copy, never real people's data, never email to anyone.
- **Don't commit.** The owner reads the logbook and commits it.
- **The design system's repository is public.** Nothing about the app goes into it from this skill. Insights that point to the design system go to the owner in the report, and the owner decides whether they become design system work.
