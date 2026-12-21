# Survey and plan

## The survey

Read, run nothing that changes the app, and write down what you find. Each question is here because an earlier integration was slowed by not knowing the answer.

### How pages are made

- **Server templates, or a bundle that draws the pages in the browser?** This decides the wiring. The playbook has a section for each kind, and the main README shows both sets of imports.
- **Pages with addresses, or one screen whose parts are always there?** A tool or an editor is often the second kind. Then a region stands where the playbook says "page", and its section "An app with one screen" says what changes: no second layout, the audit enforced region by region, and a different proof with scripts off.
- **Which framework and which build tool.** A framework that sets a control from script fires no event, and components that listen for events show the old value. Plan to set a select from script and look at it in the first slice.
- **Where the stylesheets are,** how many rules they hold, and whether styles also live in component files. Style blocks in component files are the app's own stylesheet too.
- **Where scripts are needed.** A page that saves by itself must still be savable with scripts off.

### Screens

- **Every page a user can reach,** with its route.
- **Every state that matters on each:** a refused form, an open menu, a dialog, an empty list, a saved field, a search with results, signed out, not yet set up, an error from the server.
- **Its busiest pages.** They hold most of the gaps, and they go late in the order.
- **Its own drawings:** a map, a chart, a timeline, a canvas. A colour that is data stays inline and gets one named exception in the audit. Everything drawn round it uses tokens.
- **What it has that the system may lack.** Start from the playbook's list "What the system does not have yet", then compare the app's controls with the table of components at the top of `components/README.md`. Name the likely gaps in the plan, so the owner sees where the system will grow.
- **What of its own look the app carries:** a typeface, colour schemes, a scale setting, a logo. The system gives an app its identity through accent, header and icon. Anything beyond that is the owner's decision, so it becomes a question.
- **What floats over a drawing of its own:** a bar of tool options, a palette, tips. The system puts nothing over the content (P7.14), so they move into the inspector. Note what the inspector shows when a tool is picked while something is selected, and whether a tool selects what it makes. Where they go is a question for the owner.
- **Which window sizes it supports.** A desktop tool may have no phone layout. Then the narrowest picture is its smallest supported window, and whether phones matter is a question for the owner.
- **Its keys and dialogs.** Shortcuts of one key, key-up handlers and keys by position, where they are handled, and which questions it asks through the browser's own `confirm` and `alert`. Read `components/keys.js` and `components/dialog.js` against them. Two plans written without this file found three faults that way, by file and line, before any screen had moved.
- **Surfaces with their own typography:** prints, emails, exports.

### Icons and words

- **Which icon set it uses, and where icon names are stored.** Names in data need renaming, and whoever keeps that data needs telling.
- **Where visible copy is written.** Templates, components, and also the server: a list of events shows sentences the server wrote.

### Build, test, ship

- **How it is built and run for development,** and on which port.
- **Its tests,** and how its fixture can be started from one command. The visual tests are a config for the design system's `audit/visual.mjs`, in any app: the command starts the app with its fixed content on the port it is given, and the config lists the sign-ins and screens. Don't write a browser suite of the app's own.
- **Fixed content for tests:** a fixture, an importer, a stand-in for an outside service, a way to fix the clock. The visual tests need the same content on every run, and as much of it as real use has.
- **CI:** what runs on a branch and what runs on the main branch.
- **Does the main branch deploy by itself?** If so, the work lands on a branch and nothing reaches the main branch without the owner's word.
- **How it ships:** an image, a package, a copy to a server. Read the build's ignore file and the deploy command for folders left out by a bare name such as `dist` or `fonts`. They leave out the design system's folders of that name too.
- **A deploy with no command to run,** such as a workflow that publishes on a push. Then the dry run is a reading: which branch or event starts it, whether its checkout fetches the pinned folder, what it copies. Find out whether starting the workflow by hand on a branch would publish that branch.
- **What else reads the app's folder.** A test runner, a linter or a type checker that takes every file will take the pinned folder's files too, unless it is told not to.
- **A content security policy.** One that allows no inline script refuses the one-line theme script, which then has to be a file.
- **Is the repository private?** Ask if it is not clear.

### The apps that came before

Read the log of the earlier app most like this one. Say in the plan what this app will exercise that no app has. The playbook's "What to check first next time" lists what is still untried.

## The plan's form

Write it for the owner to read in five minutes.

```markdown
# Bringing the design system into <app, or what it does if it is private>

## What the app is
Two or three sentences: what it does, how its pages are made, how it ships.

## Decisions for you
Each with options and a recommendation. Say which answers the rest assumes.

## Wiring
How the design system's files reach the app, the switch for a working copy,
the second layout beside the old one, and the styles test.

## Visual tests
The server and fixed content, the screens and their states as a table,
the widths (one per width class, 1700 px and a touch run included),
and the exceptions with their reasons.

## Proofs in the first slice
The build, the deploy dry run, CI on the branch, scripts off, touch.

## Slices
In order, each with its pages or regions and the gaps it will likely find in the system.

## Traps found in the survey
What would have gone wrong without the survey: a branch that deploys, a folder
left out by name, a test runner that reads the pinned folder.

## What this app will teach the system
What no earlier app has exercised.

## What stays out
```

Say once, in the wiring or the slices, that a gap in a component is fixed in the design system and never in the app's stylesheet. The owner should read it in the plan, not only in the styles test.

Mark what you have read and not run. A plan states many things about how a tool behaves: what the audit skips, what a build names a file, whether a script accepts a key. Where you have not run it, write "to verify" beside it and put the check in the first slice. One dry run stated as fact that the audit measures a moved view alone. It reads every stylesheet on the page, and the plan's first slice would have failed.

Keep the table of screens complete. A state that has no screen is a state nobody looks at.

Count the pictures the table leads to, since every one of them is read in every slice. Take each screen's plain state at every width, and its other states at the one or two widths where they differ. Dark and touch runs repeat the screens that show most, not all of them.

Keep the plan to what the owner decides and what the first slice does. Code for later slices belongs to those slices. Two plans written without this file ran to nearly 700 lines, most of it code for the first slice that the wiring section of the main README already gives.
