---
name: integrate-design-system
description: Brings this design system into an existing app from start to finish. It surveys the app, asks the owner's decisions, wires the files in, adds visual tests, moves the pages a slice at a time, fixes gaps in the design system itself, keeps the integration log and commits the work. Use this whenever someone asks to integrate, apply, adopt, bring in or move an app to the design system, to restyle or rebuild an app's UI with it, to plan such a move, to "do the next app", or to carry on an integration that is under way, even if they never say "skill" or "integration".
---

# Integrate the design system into an app

An integration moves an app's screens onto the design system's components, and makes the design system better on the way. Both halves matter. An app that works around the system gains a look and loses the point: the next app would meet the same gap.

## Find the design system and read the playbook

This skill's folder is `skills/integrate-design-system/` inside the design system's repository, possibly reached through a link. Resolve its real path and go up two folders. That folder holds `integrations/README.md`. If it doesn't, ask where the design system's working copy is.

The living documents are there, and they are the source. This skill says how to work, and they say what is true today:

| Read | When |
|---|---|
| `integrations/README.md`, the playbook | Now, in full, before anything else. It holds the steps, the traps and the lessons of every earlier app |
| The integration section of `README.md` | Before wiring: what an app serves, in which order, and the rule for the app's own stylesheet |
| `components/README.md` | Before using a component. Read its section before using it in a way you haven't yet |
| `checklists/visual-quality.md` | Before looking at screenshots |
| The logs in `integrations/` | For an app of the same kind as this one, to see what it met |

The playbook is corrected after every app. Where it and this file disagree, the playbook is right, and this file needs the same correction.

## The work, in order

### 1. Survey the app, changing nothing

Follow `references/survey-and-plan.md`. You need to know how the app makes its pages, how it is built, tested, shipped and deployed, what screens and states it has, and whether its repository is private. Most of the later trouble in earlier apps came from something a survey would have shown: a branch that deploys by itself, a deploy that leaves out folders by name, a page that draws its own picture.

### 2. Ask the owner, once, with options

These are the owner's to decide, and guessing them costs a redo. Ask them together, each with two to four options and your recommendation first:

- **Density:** compact or comfortable.
- **Accent,** from the hues the system has.
- **Theme:** light, light with dark in the app's settings, or following the device.
- **Where the work lands.** A branch, if the app's main branch deploys by itself.
- **May the design system's public log name this app?** If not, the log describes it by what it does and nothing in the design system names it, its hosts or its addresses.
- **What stays out:** prints, emails and other surfaces with their own typography.
- **What the survey turned up for this app:** a look of its own it may want to keep (a typeface, colour schemes), whether phone width matters for a desktop tool, which confirmations stay.

### 3. Write the plan and show it

The form is in `references/survey-and-plan.md`. The plan is where the owner can still change the direction cheaply.

### 4. The first slice proves the wiring

Add the visual tests first and run them on the app as it is: keep those pictures. Then wire the files in, as the playbook's steps 2 and 3 say, and compare every screen with the pictures from before (`audit/compare.mjs`). A screen that has not moved must not change. Then move one small real page.

An app with one screen and no addresses has no page to move. Its first slice moves one small region, and the playbook's section "An app with one screen" says what else differs.

The wiring changes how the app is built and shipped, so prove all of that now, while one page has moved and little can be wrong. The playbook lists these proofs under step 2: build what the app ships as and fetch a page from it, run the deploy as a dry run, run the app's CI on the branch, finish one task with scripts off, run the narrow screens as touch screens, compare the screens and any print view with the run from before. Earlier apps did these last and found a broken deploy command after the final slice. Mapmaker's comparison found its old editor shrunk to half the window and its print grown from 7 pages to 15, on screens the audit passed.

Add the app to the design system's `apps.local.json`, so later changes to the system are checked against it.

### 5. Stop and let the owner try it

After the first slice, report and ask the owner to open the app. This is one of two planned stops. The owner's hands and eyes find what no check does, and it is cheapest to hear it now. Give the exact command that runs the app against the right copy of the design system.

Some proofs need a push: CI on the branch, and any build that fetches the pinned commit from where the design system is published. Ask for those pushes here, the design system first, and run the proofs as soon as the answer is yes. Until then, say in the report that they are owed.

### 6. Move the rest, a slice at a time

For each slice, the loop:

- **Build the screens from components only.** Write no rule in the app for what a component should do.
- **Where the system lacks or gets something wrong, stop and fix it there,** with its rules, an example on the reference page and tests. Then use it in the app.
- **When the design system part of the slice is done, start `node scripts/check-apps.mjs` in the background** and carry on with the screens, the pictures and the log. A rule made for this app can be wrong for another, and narrowing it can change this app's screens, so hear it before those screens are reviewed. The run uses a copy of the design system, so you can keep changing it. Don't run an app's own checks in its folder while the run is there: they share the build folder, the port and the database.
- **Run the audit until the slice's screens are clean, then enforce them.**
- **Look at every screenshot,** as `references/eye-review.md` says. A clean audit is not a good page, and a sample of the pictures is not a review. Every earlier slice had one to three faults that only an eye caught.
- **A fault the eye finds becomes an audit check,** with the fault planted on `audit/faults.html`. If the check would fire on screens that are right as they are, it becomes a line in the checklist instead.
- **Log every finding** in `integrations/<app>.md` as it happens, in the form the playbook gives. Findings remembered at the end are fewer and vaguer.

### 7. Commit each slice

When a slice's checks pass, commit it without asking, in this order. The order exists because the app must never be committed against design system files that no commit holds:

1. Run the design system's own checks: the four builds with `--check`, the citation check, the copy check and `node scripts/test-components.mjs`.
2. In the design system: `node scripts/check-apps.mjs --if-changed`. It returns at once when the background run covered the working copy as it is now, and otherwise runs the apps it doesn't cover. A change made for this app reaches the others too. Fix what it breaks, or note for that app what it rightly found.
3. Commit the design system locally.
4. Point the app's pin at that commit, fetching it from the local working copy.
5. `node scripts/check-apps.mjs --checked <app>`. If it says the pinned app is what step 2 checked, go on, and don't run it again. Otherwise run the app's whole check against the pinned copy.
6. Commit the app to its local branch.

Run this round once a slice, after gathering the fixes. While working, run only what a change touches: one example page's tests, the planted faults for an audit change, the slice's own screens. Running the full round after every fix is where most of an early slice's time went.

Then carry on with the next slice. `references/working-rules.md` says what needs the owner's word first: every push, every merge into a branch that deploys, every deploy.

### 8. Clean up, write the log up, correct the playbook

The playbook's steps 7 and 8. Delete the old layout in the slice that moves the last page. End the log with what the system gained and what was left open. Then change the playbook, and this skill, where the order was wrong or a trap was new. That last step is why the third app was easier than the first.

### 9. Stop and report

The second planned stop. Report as `references/working-rules.md` describes and ask for the pushes: the design system first, since the app's pin must exist where others can fetch it, then the app.

## Carrying on an integration that has begun

Read the app's log in `integrations/`, its branch and its visual test report. The log's sections say which slices are done, the report says which screens are still report-only, and "Left open" says what was put off. Start at the loop in step 6.

## When asked only for a plan

Do steps 1 to 3 and stop. Where you would ask the owner, and can't, write the questions into the plan with their options and your recommendation, and say which answers the plan assumes.

## Reference files

- `references/survey-and-plan.md`: what to find out about the app, and the plan's form.
- `references/working-rules.md`: what to do alone and what to ask first, privacy, and the report's form.
- `references/eye-review.md`: how to go through every screenshot.

The `evals/` folder holds test cases for this skill itself. It is not part of the work.
