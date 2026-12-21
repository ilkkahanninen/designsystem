# Design system

A shared design system for my existing and future apps. The goal is UX that holds up under evidence, not taste.

The apps it serves use several stacks:
- React: gridelle (a Tauri desktop app), mapmaker, partyboi-theme-studio, the client of a private game
- Svelte: a private app
- Solid: retrotracker
- plain Vite
- server-rendered Kotlin: partyboi (kotlinx.html) and tablekeeper (Pebble + htmx)

In priority order, it must work for:
1. **data-dense desktop tools**, used with mouse and keyboard
2. **forms and admin flows**
3. **mobile / touch**

## Status

1. **Evidence base: done.** [`research/`](research/) maps 312 UX papers, studies, standards and practitioner sources. Each has an evidence level and a note on what it means for the system.
2. **Design principles: drafted.** [`principles.md`](principles.md) sets out 13 principles and 142 rules, plus the owner's decisions, (Must / Should / Default by evidence strength). Each rule cites research ids, and each has its own id (`P2.3`) for later phases to cite.
3. **Tokens: built.** [`tokens/`](tokens/) holds DTCG token files: OKLCH palettes with 8 accents, each with a complement for content marks, light and dark themes, compact and comfortable densities, window-width classes with layout tokens, and touch and reduced-motion modes. Fira Sans sets body text and Barlow Condensed sets large headings ([`tokens/typefaces.md`](tokens/typefaces.md) records how they were chosen). The build writes CSS custom properties to [`dist/`](dist/). It checks 2,096 contrast pairs, how far each complement keeps from the status hues, 15 rules from the principles and every media query's width, and that every token cites its source. The [palette editor](palette-editor/) (`node scripts/palette-editor.mjs`) edits the palette with the same checks as you go, previews it on the components, and saves and rebuilds. See [`tokens/README.md`](tokens/README.md).
4. **Components: built, as drafts.** [`components/`](components/) holds the foundations (a base stylesheet, Icon, Button, Icon button, Tooltip, a Status region), the forms (Form and Field, Error summary, Radio group, Checkbox, Combobox), the layout (an App shell, Panes, Splitter, List-detail, Supporting pane) and the tools (shortcuts with a shortcut overlay, Menu and Context menu, Toolbar, Dialog and Confirm dialog, Command palette, Data table, Panel, Progress bar), as server-renderable HTML and CSS with thirteen small scripts. The icons are Tabler, chosen against measured criteria ([`tokens/icons.md`](tokens/icons.md)). They stay drafts until a person has run the manual checklist at the end of [`components/README.md`](components/README.md).
5. **Reference: built.** [`docs/index.html`](docs/index.html) is one page with every token, icon and component: live examples, markup and rules together. `node scripts/build-docs.mjs` generates it from the READMEs, which stay the source. Open it through a local web server, for example `python3 -m http.server`.
6. **First app: moved.** Tablekeeper, a server-rendered app of forms and tables, is built from the design system alone, with the audit run on its 70 screens at up to four widths. The work found 105 things to settle, and the system gained from most of them. The owner's first look at the moved app led to rule P7.16, a page of several sections on one grid. [`integrations/tablekeeper.md`](integrations/tablekeeper.md) is the log, and [`integrations/README.md`](integrations/README.md) the playbook for the next app.
7. **Second app: moved.** A private single-page app that schedules lights, the first whose pages are drawn in the browser and the first to follow the device's theme. All five of its pages run on the system, its old layout is deleted, and it is deployed. The system gained a test runner for apps on Node, touch runs of the audit, a theme that follows the device, a note, a slider and a Save bar that stays in view. [`integrations/light-schedule.md`](integrations/light-schedule.md) is the log.
8. **Integration skill: drafted.** [`skills/integrate-design-system/`](skills/integrate-design-system/SKILL.md) tells a coding agent how to take an app through the playbook: survey, the owner's decisions, wiring, visual tests, slices, the log and the commits. After dry runs on two apps it took a whole one through, [Mapmaker](integrations/mapmaker.md), a map editor of one screen.
9. **Identity: a first pass.** After two apps the owner chose a look from variants set on a real app's pages: a page of grey tinted with the app's accent, headings in Barlow Condensed, pills for every control of one line, an ink header with the app's name, chips, and kind icons on tiles. A selection is a tint with no bar beside it. The choices are in the decisions table of [`principles.md`](principles.md#decisions).
10. **Interaction research skill: drafted.** [`skills/interaction-research/`](skills/interaction-research/SKILL.md) tests whether people can get things done in an app. A tester agent that has never seen the app tries one action at a time in a real browser and thinks aloud. What it meets becomes insights in a logbook that lives in the app's repository, and the next run starts from that logbook.
11. **Fixing skill: drafted.** [`skills/fix-insights/`](skills/fix-insights/SKILL.md) acts on that logbook. It ranks the open insights, offers solutions that follow the principles, and builds the one the owner picks on a branch of its own. Then it retests the action with a fresh tester, and asks the owner whether the problem is gone.

## Layout

| Path | Contents |
|---|---|
| [`principles.md`](principles.md) | The 13 design principles and their rules, with rule ids and citations |
| [`research/README.md`](research/README.md) | How the research map works: evidence rubric, entry template, how to add a source |
| [`research/topics/`](research/topics/) | One file per design concern: what the evidence supports, the sources, what is contested |
| [`research/references.json`](research/references.json) | Machine-readable index of every source |
| [`research/where-to-find.md`](research/where-to-find.md) | Where UX evidence lives |
| [`research/existing-conventions.md`](research/existing-conventions.md) | UX rules already in my apps, checked against the evidence |
| [`research/gaps.md`](research/gaps.md) | Open and contested questions |
| [`tokens/`](tokens/) | Design token sources (DTCG JSON) and how to use them |
| [`dist/`](dist/) | Built tokens: `tokens.css`, one CSS file per accent in `accents/`, the list of accents in `accents.json`, and resolved values in `tokens.json`; the icon sprite `icons.svg`; the component stylesheet `components.css`. Generated: don't edit. |
| [`fonts/`](fonts/) | Self-hosted Fira Sans and Barlow Condensed (OFL), declared in `fonts/fonts.css` |
| [`components/`](components/) | The components: CSS, twenty-two behaviour scripts, and their markup and rules |
| [`icons/`](icons/) | Self-hosted Tabler icons (MIT), one per concept, built into the sprite `dist/icons.svg` |
| [`docs/index.html`](docs/index.html) | The reference: every token, icon and component with live examples, markup and rules, and switches for theme, density and accent. Generated from the three READMEs. It carries a self-test (`?test=1`). |
| [`docs/examples/`](docs/examples/) | Two example screens built from the components, each with its self-test: the layout components as a small app, and the tool components as one screen of a tool |
| [`checklists/visual-quality.md`](checklists/visual-quality.md) | A checklist for reviewing how a screen looks: alignment, spacing, balance, type, colour, restraint, states and surfaces. Written to be turned into skills. |
| [`audit/audit.js`](audit/audit.js) | The page audit: one script that measures a rendered page of any app against the rules a script can judge (whole pixels, boxes in boxes, copy, contrast, token use, component use, targets, overflow, names, type, shared edges, balance). [`audit/faults.html`](audit/faults.html) plants one fault for each check. |
| [`audit/visual.mjs`](audit/visual.mjs), [`audit/runner.mjs`](audit/runner.mjs) | An app's visual tests from a config file: start the app with its fixture, sign in, open each screen at each width, run the audit, write the report. [`integrations/visual.example.mjs`](integrations/visual.example.mjs) is one to copy |
| [`scripts/verify-references.mjs`](scripts/verify-references.mjs) | Checks every DOI and URL, and every `[id]` citation |
| [`scripts/build-tokens.mjs`](scripts/build-tokens.mjs), [`scripts/gen-palette.mjs`](scripts/gen-palette.mjs) | Build and check the tokens; generate the palettes |
| [`palette-editor/`](palette-editor/), [`scripts/palette-editor.mjs`](scripts/palette-editor.mjs) | The palette editor and its server |
| [`scripts/build-icons.mjs`](scripts/build-icons.mjs) | Builds and checks the icon sprite |
| [`scripts/build-components.mjs`](scripts/build-components.mjs) | Builds and checks the component stylesheet |
| [`scripts/build-docs.mjs`](scripts/build-docs.mjs) | Builds the reference page from `tokens/README.md`, `icons/README.md`, `components/README.md` and their example fragments, and checks every link |
| [`scripts/test-components.mjs`](scripts/test-components.mjs) | Runs the self-tests of the reference page, the example screens and the palette editor in headless Chrome, at several window sizes |
| [`scripts/check-apps.mjs`](scripts/check-apps.mjs) | Runs the checks of every app that uses the design system against this working copy, before a change is published. The apps run side by side, with only their enforced screens, against a copy of the design system taken at the start, so work can go on while they run. `--if-changed` runs only the apps the last passing run doesn't cover. `--checked` says whether an app's commit and the design system it pins are exactly what a passing run checked. The apps are named in `apps.local.json`, which is not committed. [`integrations/apps.example.json`](integrations/apps.example.json) shows its form |
| [`scripts/check-copy.mjs`](scripts/check-copy.mjs) | Checks the visible copy of the reference page, the example screens and the palette editor for em dashes, semicolons, centre dots, straight quotes, emoji and marketing voice |
| [`skills/`](skills/) | Skills for Claude Code. [`integrate-design-system`](skills/integrate-design-system/SKILL.md) takes an app through the playbook. [`interaction-research`](skills/interaction-research/SKILL.md) tests an app's usability with a tester that has never seen it, and its [`browse.mjs`](skills/interaction-research/scripts/browse.mjs) is the tester's browser: a picture of the window and a numbered list of what is on screen. [`fix-insights`](skills/fix-insights/SKILL.md) fixes what that research found, one insight at a time, and retests each fix |

## Integrating into an app

The step-by-step playbook is [`integrations/README.md`](integrations/README.md). Each app that has been through it has a log there of what the design system gained from it.

**With a coding agent:** [`skills/integrate-design-system/`](skills/integrate-design-system/SKILL.md) is a skill for Claude Code that follows the playbook. Link the folder into your personal skills (`ln -s "$PWD/skills/integrate-design-system" ~/.claude/skills/`), open the app's folder and ask to bring the design system into it. The skill commits to local branches by itself and asks before every push, merge into a deploying branch and deploy.

**Testing its usability:** [`skills/interaction-research/`](skills/interaction-research/SKILL.md) is a second skill. Link it the same way (`ln -s "$PWD/skills/interaction-research" ~/.claude/skills/`), open the app's folder and ask for a usability test. The first run writes `ux/logbook.md` in the app: what it is, its roles and the actions each role can do. Then it asks which actions to test, and runs a tester with no knowledge of the app on each of them.

**Fixing what it found:** [`skills/fix-insights/`](skills/fix-insights/SKILL.md) is the third skill, linked the same way (`ln -s "$PWD/skills/fix-insights" ~/.claude/skills/`). Ask it to fix the app's UX insights. It asks you which insight to fix and which solution to build. It builds the solution on a local branch, retests the action, and commits only when you call the problem resolved.

**Decide with the app's owner first:**

1. **Density: compact or comfortable.** This is fixed per app and users don't switch it ([P7.12](principles.md#p7-structure-before-space)). Compact suits expert tools used daily. Comfortable suits occasional-use, admin and public flows.
2. **Identity on the shared tokens:** accent, header, icon ([P12.2](principles.md#p12-shared-behaviour-own-identity)). Load one of `dist/accents/*.css`, or add a hue to `tokens/palette.config.json`. An app that lets its users pick the accent reads the list from `dist/accents.json` (each accent's name, label, stylesheet and its solid and text colours in both themes), so an accent added here reaches the app without a change in it.
3. **Theme.** Light is the default. If the app offers dark, put it in the app's settings, remember the choice, and set `data-theme` before first paint. An app used in the dark as much as in daylight may start from the device's setting with `data-theme="device"`, when its owner decides so. See [`tokens/README.md`](tokens/README.md#using-them-in-an-app).

**What an app serves.** Three folders, with their relative layout kept: `dist/`, `fonts/` and `components/` (only its `.js` files are needed). The build fails if anything in them refers outside them. An app pins one commit of this repo, as a git submodule or a copy, and never edits the files.

```html
<html lang="en" data-theme="light" data-density="comfortable">
<link rel="stylesheet" href="/ds/dist/tokens.css">
<link rel="stylesheet" href="/ds/dist/accents/violet.css">
<link rel="stylesheet" href="/ds/fonts/fonts.css">
<link rel="stylesheet" href="/ds/dist/components.css">
<link rel="stylesheet" href="/app.css">
<script type="module" src="/ds/components/all.js"></script>
```

Native apps, such as Tauri builds, bundle the same folders so that nothing is downloaded at run time.

**An app with a bundler** (Vite and the like) imports the same files in the same order from its entry script, through an alias to the pinned folder, and the bundler carries the fonts along:

```js
import "@ds/dist/tokens.css";
import "@ds/dist/accents/green.css";
import "@ds/fonts/fonts.css";
import "@ds/dist/components.css";
import "./app.css";
import "@ds/components/all.js";
import sprite from "@ds/dist/icons.svg?no-inline"; // then <use href={`${sprite}#trash`}>
```

- Markup the app renders later is picked up as it arrives: the scripts watch the document.
- The scripts carry their types in JSDoc. A TypeScript app reads them with `allowJs` and a `paths` entry for the alias.
- Styles in a component file are the app's own stylesheet too, and the same rule holds for them.

**Write plain HTML** ([P12.8](principles.md#p12-consistent-and-standard)). A `<button>`, `<select>`, `<table>` or `<dialog>` takes the system's look with no class, and roles and states (`role="menu"`, `aria-invalid`, `aria-current`) carry what HTML has no element for. A class names only what HTML has no word for, such as `primary`, `fit` or `icon`. [`components/README.md`](components/README.md) gives each component's markup.

**The app's own stylesheet** places components and lays out the page, with `--ds-*` tokens only. It holds no colour, font, text size or radius values, and it restyles none of the system's elements. The class names the system uses are reserved: [`dist/classes.json`](dist/classes.json) lists them, and an app gives its own elements names of its own. A region that must keep the browser's look, such as a third-party widget, carries `data-ds-off`.

**The audit.** [`audit/audit.js`](audit/audit.js) measures a rendered page against the rules a script can judge. A browser test in the app opens every screen at one width per width class, runs it and fails on any finding:

```js
const { audit, report } = await import("/ds-audit/audit.js"); // or inject the file: it then sets globalThis.dsAudit
const result = audit({ allow: [{ check: "contrast", selector: ".map svg text", reason: "…" }] });
if (!result.ok) throw new Error(report(result));
```

An exception is `data-ds-audit-skip="reason"` on an element, or an entry in `allow`. Each needs a reason, and each is listed in the result.

An app needs no browser library for this, whatever it is written in. [`audit/visual.mjs`](audit/visual.mjs) reads a config file in the app, starts the app with its fixed content, signs in, opens each screen at each width, runs the audit and writes the screenshots and a report. [`integrations/visual.example.mjs`](integrations/visual.example.mjs) is one to copy. An app whose tests run on Node can call [`audit/runner.mjs`](audit/runner.mjs) itself instead. Windows up to 600 px wide run as touch screens, and a screen can ask for a dark device.

**The loop.** The design system should be better after every app:

1. **The app never works around the design system.** No override, no one-off component.
2. **A gap is fixed here.** When a screen needs a component, variant, token, icon or rule that is missing, it is added here with its tests and its reference entry, and the app then uses it.
3. **A fault found by eye becomes a check.** If a script could have caught it, the audit gains the check, and [`audit/faults.html`](audit/faults.html) gains a planted fault that proves it fires.
4. **Everything is logged** in `integrations/<app>.md`: what was found, on which screen, and how it was settled.
5. Check the app's existing UI rules against [`research/existing-conventions.md`](research/existing-conventions.md). If it has none written down yet, add it there.

## Building the tokens

```sh
node scripts/palette-editor.mjs        # edit the palette in the browser: it saves and rebuilds
node scripts/gen-palette.mjs           # after editing tokens/palette.config.json by hand
node scripts/build-tokens.mjs          # check contrast, rules and citations, then write dist/
node scripts/build-tokens.mjs --check  # checks only
```

## Checking the references

```sh
node scripts/verify-references.mjs            # DOIs via Crossref, URLs via HTTP, [id] citations in every .md vs references.json
node scripts/verify-references.mjs --offline  # citation consistency only, no network
```
