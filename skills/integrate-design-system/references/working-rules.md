# Working rules

## What to do alone, and what to ask first

The owner has chosen this split. It keeps the work moving between the two planned stops and keeps every step that others can see in the owner's hands.

**Do alone:**

- Read anything, run any test or build, start the app on a free port.
- Edit the app on its working branch and the design system in its working copy.
- Commit to a local branch in either repository, once the slice's checks pass, in the order the skill gives.

**Ask first, naming each action and its target in plain words:**

- **Any push,** in either repository. The design system's repository is public.
- **A merge into a branch that deploys,** and any deploy.
- **A change to a rule in `principles.md`,** or a choice between two looks. Show the variants side by side and let the owner pick.
- **Anything that deletes what you did not make.**

Ask for the pushes at the two planned stops: after the first slice, and at the end. Asking after every slice interrupts the owner for nothing they need to see.

When a decision is the owner's, ask with options and put your recommendation first. Carry on with whatever does not depend on the answer.

## Never work around the design system

The app's own stylesheet places components and lays out pages, with tokens only. It holds no colour, font, text size or radius, it restyles none of the system's elements, and it names none of its own elements with a class the system reserves (`dist/classes.json`). When a component can't do what the app needs, that is a finding: fix the component, or add the variant, in the design system.

The reason is the next app. A workaround in one app's stylesheet teaches the system nothing, and the same gap waits for everyone after.

## Two habits that prevent wrong fixes

- **Before calling a difference between browsers or systems a fault, check the platform's own convention.** A key that does nothing on one system may have a different key there. An earlier integration "fixed" a shortcut that was the platform's way, and had to undo it.
- **Before using a component in a new way, read its section in `components/README.md`.** The rules already say when a dialog is destructive and when a button may be unavailable. Rereading them takes a minute, and breaking them costs a slice.

## Private apps

The design system's repository is public. If the owner said the app may not be named:

- Describe it by what it does: "a private app that schedules lights". Never write its name, its repository, a host name, an address or how it works inside.
- The log records what was found in the interface and nothing else.
- Before every design system commit, scan what git would publish, with `git grep` after `git add -N` for new files. A plain search of the folder also reads files git ignores, such as `apps.local.json`, which rightly holds the app's folder.
- Show the owner what the log says about the app before a push.

## Checks before a commit

In the design system: the four builds with `--check`, `node scripts/verify-references.mjs --offline`, `node scripts/check-copy.mjs`, `node scripts/test-components.mjs`, and `node scripts/check-apps.mjs --if-changed`, which a run started in the background earlier in the slice has usually covered.

In the app: its whole check against the pinned copy, with every screen that has moved enforced and clean. When `node scripts/check-apps.mjs --checked <app>` says the pinned app is exactly what the cross-app run checked, that run counts, and the report says so.

Say what failed with its output. A check that was skipped is reported as skipped.

## The report at a stop

The owner reads this instead of the diff. Lead with what is true now, and keep each part to what they need.

```markdown
One sentence: what moved, and that nothing is pushed.

**Checks**
- App, against the pinned copy: tests, type check, visual runs, each with its number.
- Design system: self-test runs and checks, each with its number.

## The app
What changed for someone using it.

## What the design system gained
Components, rules, audit checks, checklist lines.

## Calls I made
Each decision you took alone that the owner might have taken otherwise.

## Not checked
How many screenshots were read out of how many. States no screen shows.
What needs hands: a phone, a screen reader.

The question, in its own paragraph: each push, merge or deploy and its target.
```

"Not checked" is the part earlier reports got most use from. Write it even when it is short.

## Commit messages

Say what changed and why in the first lines, then the numbers the checks gave. For the design system, say which app's slice the change came from, without naming a private app.
