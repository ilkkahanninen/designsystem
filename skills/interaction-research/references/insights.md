# From a report to insights

A tester's report tells what it believed and felt. The app's state and the browser's log tell what happened. An insight needs both: the stumble a person would meet, and its cause in the interface.

## 1. Check the result

Check the action's "Done when" in the app itself. Use:
- the database
- the app's own pages, seen as an organiser in a browser session of your own
- or its API

Never use the tester's last screen.

| Result | When |
|---|---|
| **Success** | Done, with no wrong turn and no error met |
| **Success with trouble** | Done, but with wrong turns, an error message met, or a long hesitation |
| **Failed** | Not done, and the tester knew it or gave up |
| **False success** | The tester believed it was done, and it was not. The worst result: a person leaves thinking it worked |

Doing something other than the task, such as a second account instead of signing in, is failed if the tester noticed and false success if it didn't.

## 2. Read the path

The session's `log.txt` holds every command after `=== tester starts`, what the browser answered and which picture each look saved.
- **Count the commands,** and the wrong turns. A wrong turn is a command that led away from the way to the goal and had to be undone or left: going back, closing what was opened by mistake, a page that didn't help, a field filled again after an error.
- **Check that the tester used only the browser.** If its report or the log suggests it read files or guessed addresses, the run doesn't count. Say so in the report, and run the action again in a later round.
- **Open the pictures** at each hesitation and wrong turn, and at the end. What the tester says it saw and what the picture shows can differ.

## 3. Find the insights

Each hesitation, wrong turn, misunderstood word and error is a candidate. Keep it as an insight when the cause is in the interface and a person would meet it too. Leave it out, and list it under "Tester artefacts" in the run report, when it came from:
- the tester itself, such as a misread picture
- its tools, such as a browser error or no hover on a phone
- a gap in the test data

Something a person sees but that the list lacks, so that the tester needed `click-at`, is an insight of its own: a control that is not a real control is out of reach of keyboards and screen readers too.

Write each insight with:
- **A title** that states the problem: "The way to register hides behind the sign-in form".
- **What happened:** what the tester saw and did, with the steps.
- **Why:** the cause in the interface. Give the words, the place, or what was missing.
- **Change:** one concrete suggestion, not a redesign.
- **Severity:**

  | | Means |
  |---|---|
  | 4, blocker | Stops the task, or leads to a false success |
  | 3, major | Several wrong turns, a real risk of a mistake, or most people would need help |
  | 2, minor | A hesitation or one wrong turn, quickly recovered |
  | 1, cosmetic | Noticed, but cost nothing |

- **Belongs to:**
  - *app copy:* words, labels or messages
  - *app flow:* order, place, or what is on which page
  - *design system:* a component that looked or behaved in a way that misled. Name the component and its section in the design system's `components/README.md`, and the rule in `principles.md` it breaks or that would have prevented it, by id (P5.2). The test: would the same stumble happen in another app with the same component? If it would, it belongs to the design system.

## 4. Repeats and closing

- **The same cause as an open insight** adds to that insight: "seen in 2 of 3 runs". Don't write a new one. Raise its severity if this run shows it costs more.
- **An insight whose step a later run passes without trouble,** after a change that addressed it, is reported as "likely fixed" and stays open. Only the owner closes an insight: as fixed, usually when `fix-insights` asks after a retest, or as won't fix.
- **An insight closed as fixed that a later run sees again,** with the same cause, is open again. Don't write a new one: it keeps its id, its attempts and its count, which the new run adds to. Its status says what happened: "open again: called fixed on 2026-12-16 ([run](runs/…)), then seen in a later run". Add the new run's words to *What happened*, so the next fix sees what the last one didn't settle. In the report it comes first among the insights, and the owner decides again whether it stays open, is closed as won't fix, or is fixed after all.
- **An insight closed as won't fix that a later run sees again** stays closed, and only its count rises. If the new run shows it costs more than its severity said, it is open again as above, since the owner decided on less.
- Insight ids run through the whole logbook (I1, I2, …) and are never reused.

Then update the action's runs, its status (tested), the summary table and the count of open insights.

## 5. The run report

Write it to `ux/runs/<date>-<action id>.md`, in text only. The pictures stay in the session folder, out of the repository.

```markdown
# A1 on 2026-12-16: Create yourself a user account

App at `5065c5e`, on a phone.

**Result:** success with trouble. The tester said: done with trouble.
**Commands:** 14, with 2 wrong turns.
**Checked:** user "Sanna" exists in the database, and the session's last page shows her signed in.

## What the tester was told

The introduction, who, task and device, as given.

## The tester's report

Its answer, word for word.

## Path

The commands from log.txt, one line each, with the page each led to. Leave out the passwords the tester typed: the log has them, and the report goes into the repository.

## Insights

- I1 (new): the way to register hides behind the sign-in form. Severity 3.
- I2 (seen again): …

## Watched

Only in a retest: for each insight being watched, whether the stumble came back, with the step and the tester's words.

- I1: didn't come back. At step 2 the tester saw "Create an account" beside "Sign in" and took it.

## Tester artefacts

- Step 7: it read "Register" as "Registry" in the picture. The list had it right.
```
