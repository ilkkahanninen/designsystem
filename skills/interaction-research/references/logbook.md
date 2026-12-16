# The logbook

One file in the app's repository, `ux/logbook.md`, with one report for each test in `ux/runs/`. It is read by the owner and by later runs of this skill, so it says plainly what was tested, what happened and what is still open.

## Its form

```markdown
# Interaction research logbook

This is Partyboi, a demoparty competition and info screen management system.

Surveyed at `5065c5e` on 2026-12-15.

## Running it for a test

- **Start:** `./gradlew run`, then http://127.0.0.1:8124/
- **Known state:** how to put the app back to it, and what it holds (a party with six compos, 40 entries, voting closed)
- **Accounts:**

  | Role | User | Password |
  |---|---|---|
  | Participant | `alice` | `password` |
  | Organiser | `admin` | `password` |

- **Files for uploads:** `ux/files/`, which holds a demo, an image and a file that is too large
- **Locale:** en-GB
- **Email:** off, because …

## Roles

| Role | Who they are | Starts |
|---|---|---|
| Visitor | Heard of the party and opened its site | Signed out |
| Participant | At the party, with an account | Signed in as `alice` |
| Organiser | Runs the compos and the big screen | Signed in as `admin` |

## Actions

| Id | Role | Task | How often | Device | Last tested | Result | Open insights |
|---|---|---|---|---|---|---|---|
| A1 | Visitor | Create yourself a user account. | 4 | Phone | 2026-12-16 | With trouble | 2 |
| A2 | Participant | … | 5 | Phone | | Untested | |

### A1. Create yourself a user account

- **Task:** Create yourself a user account. Use the name "Sanna".
- **Role:** Visitor. **Starts at:** `/`, signed out. **Device:** phone.
- **How often:** 4. Every attendee does it once, on arrival.
- **Done when:** a user named "Sanna" exists, and the browser is signed in as her.
- **Touches:** `/register`, `/login`, `src/main/kotlin/…/UserRoutes.kt`
- **Needs:** only when the known state can't start it, such as "a party with compos open for entries"
- **Status:** tested

**Runs**

- 2026-12-16 at `5065c5e`: success with trouble, 14 commands, 2 wrong turns. [Report](runs/2026-12-16-A1.md)

**Insights**

- **I1. The way to register hides behind the sign-in form.** Severity 3, open, seen in 1 of 1 runs.
  - *What happened:* the tester looked for "sign up" on the front page, opened the menu, then tried to sign in with a name it didn't have (steps 2 to 5).
  - *Why:* the only link to registering is a small line under the sign-in button.
  - *Change:* offer "Create an account" beside "Sign in" in the header.
  - *Belongs to:* app flow.
  - *Attempts:* 2026-12-18 on `ux-I1`: a "Create an account" link beside "Sign in". Retest 2026-12-18: the tester found it at once. The owner called it resolved.

## Removed actions

- **A7. Print your vote key.** Removed on 2027-01-10: vote keys are no longer printed. Its runs and insights stay in git history.
```

An insight's status is open, fixed or won't fix. Only the owner moves it out of open. One closed as fixed that a later run sees again is open again, as `insights.md` says under "Repeats and closing". *Attempts* is there once someone has tried to fix it, usually through the `fix-insights` skill. It has one line for each try: the date and branch, the solution, the retest and the owner's verdict. A later try reads it, so that what failed isn't offered again.

The table at the top is a summary that is rewritten every run. The sections below it hold the facts, and nothing in them is deleted. When an action is removed, it moves whole to "Removed actions".

## Surveying an app the first time

Change nothing in the app. Read:
- the README
- the routes or pages, and the navigation
- what each kind of user is allowed to do: sign-in checks, roles, admin guards
- the forms
- the test fixtures, and the end-to-end tests, whose steps are flows the app supports

### Roles

A role is a kind of person with their own goals and their own view of the app. Include each kind of user the app tells apart, and also the people it serves without an account, such as a visitor, or a voter with only a key. Give each role:
- who that person is, in a phrase
- how they start: signed out, or signed in as which test account

### Actions

An action is one goal that a person in a role brings to the app. They can finish it in one sitting, and its end is something the app records or shows. Aim for the main goals of every role, usually 10 to 30 actions in all, and not every setting.

- **Write the task in the person's words.** It's a goal in the second person ("Create yourself a user account."). Never use the interface's words: no button, page or menu names, because a tester that is handed the label only has to find it. The words of the person's own world are fine. A demoparty attendee knows what a compo is.
- **Give the details the person would have:** the name they use, the file they send, the time they want. That way the tester doesn't invent them, and the result can be checked: "Send your demo 'Cube Dance' (cubedance.zip in your files) to the demo compo."
- **Include getting out of trouble:** "You forgot your password. Get back into your account." These are rare, and they matter most when they happen.
- **The device** is where the person is when they do it. That's a phone for an attendee at the party, and a desktop for an organiser at a laptop. A desktop window is 1300 × 900. A phone is 390 × 844, with touch.
- **"Done when"** is something you can check in the app's state, not on the tester's last screen.
- **"Touches"** lists the routes, pages and source files the action goes through. Later runs use it to see which actions a change reached.
- **"Needs"** is there only when the known state can't start the action, such as voting when the known state has no compos. It says what is missing. Such an action is listed but not recommended until the known state can start it.

### How often

Each action gets a number from 5 to 1 and a reason. The recommendations follow it.

| | Means |
|---|---|
| 5 | Most users, many times each |
| 4 | Most users, once or a few times each, such as once a party |
| 3 | Most users once ever, or some users often |
| 2 | Some users, now and then |
| 1 | Few users, rarely, such as a setup or a recovery |

Judge it from the app's purpose and say why. The owner corrects it at the stop.

## Updating it on a later run

1. Read what changed since the surveyed commit: `git log --oneline <commit>..HEAD` and `git diff --stat <commit>..HEAD`. Then read the changed routes and pages.
2. Look for actions whose "Touches" a change reached:
   - **The goal changed:** edit the task, its details and its "Done when".
   - **Only the way there changed:** keep the task.

   Either way, set **Status** to `retest:` and what changed.
3. **A new feature** gets a new action, with the next free id.
4. **A feature that is gone** moves its action to "Removed actions", with the date and the reason. Ids are never reused.
5. **A change that may fix an open insight** leaves the insight open, and sets the action to `retest: may fix I3`. Only a run can close an insight.
6. **Set "Surveyed at"** to the new commit, and check that "Running it for a test" still works.

Keep a list of what you changed. The stop in step 4 of the skill shows it to the owner.
