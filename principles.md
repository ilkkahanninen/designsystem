# Design principles

Thirteen principles for every app built on this design system. Each one is distilled from the [research map](research/README.md): every rule cites the sources behind it, and its strength follows from how good those sources are. Tokens, components and reviews cite these rules by id (`P2.3`), and the rules cite research by id (`[vance-2017]`).

## The thirteen

| | Principle | In one line |
|---|---|---|
| **P1** | [Accessible by construction](#p1-accessible-by-construction) | Every component meets WCAG 2.2 AA on its own, before any app uses it. |
| **P2** | [Never lose the user's work](#p2-never-lose-the-users-work) | Input, place and choices survive errors, swaps, interruptions and mistakes. |
| **P3** | [Fair by default](#p3-fair-by-default) | No pressure or tricks, including the quiet ones: defaults, prominence, friction. |
| **P4** | [Respond at the speed of perception, and show what changed](#p4-respond-at-the-speed-of-perception-and-show-what-changed) | Answer immediately, behave predictably, and point at what changed. |
| **P5** | [Easy to hit](#p5-easy-to-hit) | Size targets in motor space: generous hit areas, short paths, frequent things close. |
| **P6** | [Make the expert path visible, and keep things where they are](#p6-make-the-expert-path-visible-and-keep-things-where-they-are) | Daily users get faster every week: the novice path teaches the expert path, and nothing moves under their hands. |
| **P7** | [Structure before space](#p7-structure-before-space) | Make dense screens readable by grouping and labelling, not by emptying them. |
| **P8** | [Easy to read](#p8-easy-to-read) | Text and data are legible at a glance, in every theme, for every eye. |
| **P9** | [Say it briefly, where it's needed](#p9-say-it-briefly-where-its-needed) | Labels, hints and messages sit at the point of action, in the user's words. |
| **P10** | [Forms that forgive](#p10-forms-that-forgive) | Ask once, show the rules first, validate when the user is done. |
| **P11** | [Interrupt only for what matters](#p11-interrupt-only-for-what-matters) | Take attention only for decisions that can't wait, and let users resume. |
| **P12** | [Shared behaviour, own identity](#p12-shared-behaviour-own-identity) | Across apps the same thing works the same way; each app may still look like itself. |
| **P13** | [Beautiful through order and finish](#p13-beautiful-through-order-and-finish) | Calm, orderly, finished screens: beauty from structure and consistency, not decoration. |

## How to use them

**Rule strength** follows the evidence (levels as in the [rubric](research/README.md#evidence-rubric)):

| Strength | Meaning | Based on | Breaking it |
|---|---|---|---|
| **Must** | Required | A standard we must meet (Normative), A-level evidence of harm, or a project policy | Needs a written exception in the component's docs |
| **Should** | Expected | B or C evidence | Allowed if our own test shows otherwise; record why |
| **Default** | Our convention | D-level convention, or an inference no study has tested | Change it with a written reason, then apply the new choice everywhere |

**When principles conflict**, the higher item wins:
1. The accessibility and legal floor (P1, and every Normative rule elsewhere).
2. The user's work and data (P2).
3. Fairness (P3).
4. The needs of the screen's **most frequent user**. In a tool that is a daily expert, so P6 and P7 lean dense and fast. In a rarely used admin form it is a first-time visitor, so P9 and P10 lean explicit.
5. Consistency across apps (P12).
6. Visual identity and aesthetics.

Known tensions and how we resolve them:
- **Density vs cognitive accessibility.** Decide per app, when it first adopts the system: compact for expert tools, comfortable for occasional-use and public flows (P7.12).
- **Icon-only vs labels.** Decide by how often the screen's users use it (P6.9, P9.2).
- **Varied-looking warnings vs consistency.** Allow varied appearance only for rare, irreversible actions (P2.6).

**Open questions** that our own tests should settle are numbered as in [gaps.md](research/gaps.md#1-test-it-ourselves), for example *gap #5*.

## Decisions

These were decided by the system's owner, on 2026-12-12 unless a row gives another date. They are settled choices, not evidence; change one only by recording a new decision here.

| Decision | Choice | Rules |
|---|---|---|
| Delivery | CSS-first: tokens in DTCG JSON, emitted as CSS custom properties; components as server-renderable HTML and CSS, enhanced progressively. No framework wrappers or shadow-DOM components for now. | P12.5 |
| Default theme | Light by default. Dark is a complete theme the user chooses. | P8.4 |
| Density | Fixed per app: each app is either compact or comfortable, and users don't switch it. **Ask the app's owner which one when the design system is first integrated into an app** (see the README's integration checklist). Density changes spacing and control height only: UI text is 14 px in both. | P7.12 |
| Layout | Material Design 3's window-width classes, pane rules and layout values, adopted as our conventions. Desktop tools collapse panels instead of swapping them. Component CSS uses parent-owned spacing and logical properties. See the [review](research/material3-layout.md). | P7.13–P7.15, P2.8, P12.7 |
| Buttons | Three variants: primary, secondary and a rarely used destructive variant. | P2.10, P3.4 |
| Copy and restraint | Visible copy has no em dashes, semicolons or centre dots, doesn't explain the obvious, and speaks about the user's task in a literal voice. Tags and status dots only for exceptional states. Every flourish needs a job. Based on the owner's rules and a practitioner catalogue [birep-2026-ui-smells]. | P9.12–P9.15, P13.11–P13.15 |
| Icons | Tabler Icons, outline style, self-hosted, in every app. One icon per concept, listed in [`icons/README.md`](icons/README.md). Chosen in context from four sets that met the [criteria](tokens/icons.md). | P13.3 |
| Identity | Decided on 2026-12-13 from variants compared on a real app's pages. The page is a light grey tinted with the app's accent hue, and controls are near white. Headings are in Barlow Condensed. A control of one line is a pill. The header is a band of ink with the app's name. Short options in a row are chips that keep their tick box. A kind icon sits on a tile in the accent (in its complement since 2026-12-14). Accents stay vivid. The selection is a tint with no bar beside it, a step stronger than the tile's, and the build checks that it differs from every page grey in lightness. Since 2026-12-22 an edge goes with the tint only on what looks like a button before it is chosen, and that one is held down with a small shadow inside it. A picture to choose from draws no radio button. Not taken: a paper tone, a hue for each kind of record, sharp corners. | P13.4, P13.5, P13.15, P12.2, P8.7 |
| Markup | Decided on 2026-12-14. Components are written as semantic HTML: the element or ARIA role is the component, as in Pico CSS, and every bare element is styled on a page that loads the system. A class names only what HTML has no word for, without a prefix (`primary`, `fit`). `data-ds-off` keeps a region in the browser's look. A field's error is `strong`, a button named by `aria-label` is an icon button, a breadcrumb is `nav > ol`, a side column is a named `aside`. See the [review](research/semantic-html.md). | P12.8 |
| Status line | Decided on 2026-12-14. An empty status line takes no room and draws no rule. It shows while it holds a message or a background job's progress. The region stays in the page from load, so P1.5 holds. |
| Tables of controls | Decided on 2026-12-15, from a real app's admin tables. A control in a cell keeps the cell's padding, so its edge never meets the rules between rows. A missing value in an editable cell shows a dash. A column of tick boxes is centred under its header. Convention only: no study in the research covers column alignment. | P7.10, P13.1 |
| Breadcrumb of one item | Decided on 2026-12-15. Left out where the navigation shows every destination, which already shows the way up. | P7.7 |
| Dates and times | Decided on 2026-12-15. A time or a date is typed in the browser's own box (`input type="time"` or `"date"`), in every app: typed parts, the phone's own wheel and the user's own clock format. No picker of an app's own. Our research has no study on date or time entry, so this is convention. | P12.1, P12.8 |
| Conflict order | As listed above: floor, the user's work, fairness, the most frequent user, consistency, aesthetics. | — |
| Typefaces | Body and UI text: Fira Sans, a humanist sans, self-hosted, in every app, web and native. Headings of 20 px and up: Barlow Condensed, a narrow grotesque, for structure and identity. It replaced Barlow on 2026-12-13, which was too close to the body face to read as a second one. All candidates were measured against written criteria ([`tokens/typefaces.md`](tokens/typefaces.md)). Fira Sans was preferred, in context, over Noto Sans, which also passed. The system UI face, the first choice for native apps, missed the criteria on macOS. | P8.7, P12.2 |
| Neutral greys | Tinted with each app's accent hue, so every app looks coherent and slightly distinct. The tint is strong enough to read as a slate, not a grey. | P12.2, P8.13 |
| Palette | Colours are friendly, not corporate: greys tinted with the accent and clear tints, modelled on the Pico CSS palette (2026-12-13). One accent is the default, for apps that haven't chosen their own. The exact hues and ramps are not set here: they are in [`tokens/palette.config.json`](tokens/palette.config.json), which the palette editor edits and the build checks. The contrast floors are unchanged. Since 2026-12-14 a ramp's hue may drift a little with lightness, set ramp by ramp, so its tints and shades stay clean instead of turning muddy. On 2026-12-14 the owner removed the rule that kept accents clear of olive, brown and chartreuse, so an app may take any hue and the build no longer checks for them. | P12.2, P13.5, P8.1 |
| Complement | Decided on 2026-12-14, because screens in one accent looked monotonous. Each accent has a partner hue chosen by hand: start from the opposite hue and move only as far as the distance from the protected status colours requires. The pairs themselves are in [`tokens/palette.config.json`](tokens/palette.config.json). The accent keeps everything the user can act on. The complement marks what things are: the icon of a kind of record, the app's icon in the header, an empty state's icon, initials and a chart's second series. It is never an action, a state, the selection or a status. **Protected colours:** only the status colours that warn of something unexpected or dangerous, danger and warning, are protected. Neither the accent nor the complement may be taken for one. Every mark of the accent (text, fill, focus ring, selection line) and of the complement (text, fill) keeps a distance of 0.06 or more in OKLab from danger's and warning's text, fill and border, in both themes. The distance counts lightness, chroma and hue together, and is measured on the colours the marks actually show [css-color-4-2026] [szafir-2018]. 0.06 is three times what CSS Color 4 treats as just noticeable. History, all on 2026-12-14: the build first kept the complement's hue 25° from every status hue at one middle step. The owner took info off the list, because an info message matters less than a warning or an error and seldom asks the user to act. Then success and highlight came off, because neither warns of anything. The distance in OKLab replaced the hue rule, because hue alone ignored chroma and the drift of the lighter and darker steps, and the accent is now checked as well. The owner also removed the rule that kept the complement 60° from its accent, so an app may choose a complement near its accent's own hue. Variety from colour raised appreciation without lowering unity in [post-2017]. Not taken: a strict 180° partner, which often lands on a status hue, and one partner shared by every app. | P13.5, P13.2, P7.4, P12.2 |
| Pages of sections | One grid for a page's tables, each section's action beside its heading, short lists in a side column from 1600 px, and text as a sheet, two side by side from 1600 px. Icons for kinds of records take the accent (the complement since 2026-12-14). No hue for each kind and no counts beside headings (2026-12-13, chosen from Tablekeeper's pages with a full campaign). | P7.16, P13.5 |
| Visual quality | A thirteenth principle for looks: beauty through order and finish, backed by the [aesthetics research](research/topics/visual-aesthetics.md). Visual appeal is measured with VisAWI-S, with a target mean of 4.5 out of 7. | P13 |

## P1. Accessible by construction

> Every component meets WCAG 2.2 AA on its own, in every state and theme, before any app uses it. Accessibility is a property of the component, not a later audit.

**Why.** WCAG 2.2 AA is the legal floor through EN 301 549, the European Accessibility Act and Finland's Act 306/2019 [wcag22-2023] [en301549-2026] [eaa-2019] [fi-act306-2019]. Conformance isn't enough on its own:
- WCAG 2.0 covered only about half the problems blind users actually hit [power-2012].
- Automated tools find 14–38% of violations [vigo-2013].
- Frameworks don't provide accessibility for us [dasilva-2026].

**Rules**
- **P1.1 Must.** Components meet WCAG 2.2 AA in all states (hover, focus, disabled, error, loading) and all themes. [wcag22-2023]
- **P1.2 Must.** Make the six most common failures impossible by construction. Together they cause 96% of detected errors. [webaim-2026-million]
  - colour tokens are checked for contrast
  - IconButton requires an accessible name
  - Field always renders a label
  - links and buttons can't be empty
  - the base layout sets `lang`
- **P1.3 Must.** Use native HTML first. Use ARIA only where HTML has no equivalent, and only as complete APG patterns tested on each screen-reader and browser pair. Never use accessibility overlays. [wai-aria12-2023] [aria-apg-2026] [makati-2024]
- **P1.4 Must.** Every pointer action has a keyboard route, and every drag has a click or keyboard alternative. Single-character shortcuts work only inside the focused component, or can be turned off or remapped. [wcag22-2023]
- **P1.5 Must.** Dynamic updates (htmx swaps, autosave, background jobs) are announced through one persistent live region per page:
  - it is present and empty from page load, and only its text changes
  - `role="status"` for confirmations; `role="alert"` only for blocking errors
  - focus moves only when the user's context really changes

  [wcag22-2023] [wai-aria12-2023] [ohara-2022]
- **P1.6 Must.** Components survive user text settings: 200% text resize and the WCAG 1.4.12 spacing overrides. Pages reflow to 320 CSS px with only vertical scrolling, except declared 2D regions (grids, canvases, maps). No fixed heights on text containers. [wcag22-2023]
- **P1.7 Must.** Honour `prefers-reduced-motion`. Nothing flashes more than three times a second, including tempo and step indicators. [mediaqueries5-2026] [wcag22-2023] [fisher-2005]
- **P1.8 Must.** Data views (charts, waveforms, maps) have a keyboard-reachable table or text alternative. Screen-reader users were 61% less accurate on web visualisations without one. [wcag22-2023] [sharif-2021]
- **P1.9 Should.** Every page, panel and dialog has a correct heading hierarchy, and tabular data uses table markup. Headings are the first strategy for about 70% of screen-reader users. [webaim-2024-srsurvey]
- **P1.10 Should.** Prefer adaptation to a separate "accessible mode": adjustable timing and motion, and text that scales. Density is fixed per app (P7.12). [wobbrock-2011] [coga-2021]
- **P1.11 Must (policy).** A component is marked stable only when it has passed automated checks *and* a manual keyboard and screen-reader checklist. Composite widgets (Grid, Combobox, Tree, canvas editors) are also tested by experienced screen-reader users doing real tasks. An automated pass is never reported as "accessible". [vigo-2013] [power-2012]

*Open:* how htmx swaps are announced in practice (gap #5); ARIA references across shadow DOM (gap #19).

## P2. Never lose the user's work

> What the user typed, where they were and what they chose survive validation errors, partial swaps, interruptions and their own mistakes.

**Why.**
- Frequent confirmations are habituated within days [vance-2017]. WCAG accepts "reversible" as a way to protect deletions [wcag22-2023].
- Slips are best designed out with structure rather than caught with messages [norman-1983] [sellen-1992].
- Interrupted people need cues to resume [iqbal-2007] [altmann-2002].

**Rules**
- **P2.1 Must.** Never clear what the user entered: not on a validation error, an htmx swap or a session refresh. Never ask again for information already given in the same process. [wcag22-2023] [seckler-2014] [govuk-error-message-2026]
- **P2.2 Must.** Never swap out the focused element or input in progress. Swap the content around it, and update status text only. [ohara-2022] [wai-aria12-2023]
- **P2.3 Should.** Routine destructive actions (delete a module, row or layer; unlink) can be undone and don't ask for confirmation. [wcag22-2023] [raskin-2000] [vance-2017]
- **P2.4 Default.** One undo step is one user intention: a whole drag, a run of typing, one command. Each editor defines how undo behaves with collaborators and background jobs. [abowd-1992]
- **P2.5 Should.** Ask for confirmation only before what can't be undone. The dialog:
  - names the action and the object ("Delete 3 patches")
  - uses buttons named for the outcome, never Yes/No
  - puts initial focus on the safe option

  [nielsen-2018-confirmation] [apg-dialog-2026] [akhawe-2013]
- **P2.6 Should.** Rare, high-stakes, irreversible actions (deleting a project, a bulk delete) get a confirmation that can't be answered on autopilot: type the name, or make the decisive fact salient. This is the only place where a deliberately different look is allowed. [brustoloni-2007] [bravo-lillo-2013]
- **P2.7 Should.** Design slips out:
  - keep destructive controls away from frequent ones
  - avoid modes
  - make unavoidable modes spring-loaded (held by a key) and always visible

  [sellen-1992] [norman-1983]
- **P2.8 Should.** Keep the user's place. Selection, cursor, scroll position, open panels and pane widths survive dialogs, swaps, reopening and changes of window size. [iqbal-2007] [altmann-2002] [material3-layout-2026]
- **P2.9 Should.** Editors and long forms autosave, with the save state visible. A failed save is visually distinct and stays until it is resolved. [coga-2021] [rensink-1997]
- **P2.10 Default.** The destructive Button variant is only for actions with serious consequences that can't be undone (P2.5, P2.6). Routine deletes that can be undone use the ordinary styles. [govuk-button-2026]

*Open:* undo versus confirmation in practice (gap #6).

## P3. Fair by default

> Never pressure or trick users, including the quiet ways: defaults, visual prominence and asymmetric friction.

**Why.**
- Mild dark patterns doubled sign-ups to a dubious service without any user backlash [luguri-2021].
- Removing "Reject" from a consent banner's first layer raised consent by 22–23 points [nouwens-2020].
- Explaining a pattern doesn't neutralise it [lupianez-villanueva-2022].
- The GDPR applies to internal tools too [gdpr-2016].

**Rules**
- **P3.1 Must (policy).** Nothing from the prohibited list:
  - hidden information or trick wording
  - preselected opt-ins
  - confirmshaming
  - obstruction in cancel, delete or withdraw flows
  - nagging re-prompts
  - fake urgency, scarcity or social proof

  Name the patterns with the shared ontology in reviews. [luguri-2021] [gray-2024] [mathur-2021]
- **P3.2 Must.** For consent and data-sharing choices:
  - Accept and Reject sit on the first layer with equal visual weight
  - optional purposes are off by default
  - withdrawing is as easy as giving consent

  [nouwens-2020] [utz-2019] [gdpr-2016] [edpb-2023]
- **P3.3 Must (policy).** Flows are symmetric. Leaving, cancelling, deleting or exporting takes no more steps than joining, creating or importing. A recorded choice is not asked again. [dsa-2022] [dfa-2026]
- **P3.4 Should.** Keep the primary/secondary button hierarchy for ordinary task actions. Use equal prominence where one option benefits the service at the user's possible expense (consent, data sharing, upsell, notification opt-in). [utz-2019] [mathur-2021]
- **P3.5 Default.** Defaults serve the user: telemetry is opt-in, and bulk actions default to the narrowest scope. The test is whose interest the default serves. [mathur-2021]
- **P3.6 Should.** Remove a manipulative pattern; don't explain it with a tooltip or footnote. [lupianez-villanueva-2022]

Protective friction (P2.6) isn't obstruction: it serves the user's interest, not the service's [mathur-2021].

## P4. Respond at the speed of perception, and show what changed

> The interface answers immediately, behaves predictably, and points at what changed rather than making the user search for it.

**Why.**
- About 60 ms of lag is noticeable in continuous mouse input [forch-2017]. At 75 ms, pointing already takes about 16% longer [mackenzie-1993].
- Server delays under about 0.5 s went unnoticed [bai-2017].
- Predictable delays beat faster but variable ones [weber-2013].
- Changes made in place go unnoticed [rensink-1997].

**Rules**
- **P4.1 Should.** Continuous manipulation (drag, knob, pan, typing) gives feedback within a frame or two, under about 60 ms end to end. [mackenzie-1993] [forch-2017] [schmid-2023]
- **P4.2 Should.** Discrete controls show a visible state change within 100 ms. The web acceptance target is INP ≤ 200 ms at the 75th percentile. [mcquade-2020] [miller-1968]
- **P4.3 Should.** Indicators for server round trips:
  - none before about 0.5 s; always one by 1 s
  - operations over about 10 s, or of variable length (uploads, imports, exports), get a determinate ProgressBar that doesn't stall near the end

  [bai-2017] [myers-1985] [harrison-2007]
- **P4.4 Should.** Prefer predictable to fast-on-average. The same action shouldn't be instant one time and slow the next. [weber-2013]
- **P4.5 Should.** Mark in-place changes (htmx swaps, recalculation, autosave, other users' edits) with a brief local highlight, and announce them (P1.5). [rensink-1997]
- **P4.6 Should.** Motion orients; it doesn't explain or decorate. Animate spatial changes: pan, zoom, view switches, moved items. Never animate trends in analysis views; use small multiples. [bederson-1999] [klein-2005] [heer-2007] [robertson-2008] [tversky-2002]
- **P4.7 Should.** Motion never blocks input. Frequent expert actions show their result at once with a fading highlight, not a transition. [baudisch-2006]
- **P4.8 Default.** Durations:
  - a short scale of about 100–300 ms for UI, longer only for large travel
  - entering elements decelerate, leaving elements accelerate
  - incoming content appears early

  [material3-motion-2026] [chang-1993] [huhtala-2010]
- **P4.9 Should.** Use skeleton screens only to hold a known layout stable, not to make pages "feel faster". [mejtoft-2018]
- **P4.10 Default.** A control may move a little when its own state changes (owner decision 2026-12-12). It is a small dose of pleasure in use, kept inside these limits:
  - The new state shows from the first frame. The motion is only how it arrives, and it never delays a result or blocks the next press (P4.7).
  - It stays in place, on the control that was acted on, and nothing around it moves (P11.7).
  - It lasts 200 ms at most. Colour changes take 100 ms.
  - Arriving may have a little life: a pressed button rises with a small spring, a tick draws in, a focus ring tightens. Leaving is at once.
  - Menus, tooltips, dialogs and content still open at once, and items stepped through with the arrow keys take no motion (P4.7).
  - Nothing moves on load or at rest (P13.12), and movement stops under reduced motion (P1.7).

  No source in the map tests this. It is identity (P12.2), bounded by the rules above. [baudisch-2006] [bartram-2003]
- **P4.10 Default.** Optimistic updates only for low-risk actions that are easy to reverse. This is inferred from the latency evidence; no study tests it. [bai-2017] [dabrowski-2011]

*Open:* skeletons versus spinners (gap #11); motion durations (gap #15).

## P5. Easy to hit

> Size and place targets in motor space: generous hit areas, short paths, frequent things close to the pointer.

**Why.**
- Pointing time follows target size and distance [fitts-1954] [soukoreff-2004]. The clickable size is what counts, not the drawn size [usuba-2018].
- Finger error rates climb steeply below about 7 mm [bi-2013] [parhi-2006].

**Rules**
- **P5.1 Must.** Every target's hit area is at least 24×24 CSS px, or spaced so that 24 px circles around targets don't overlap (`--ds-target-min`). [wcag22-2023]
- **P5.2 Should.** Coarse pointers get 44–48 px targets (`--ds-target-touch` under `@media (pointer: coarse)`). [parhi-2006] [bi-2013] [apple-hig-2025] [android-a11y-2026]
- **P5.3 Should.** Size the hit area, not the visual. Small icons, 1 px splitters and cable ports keep a thin look but get a padded or overlay hit box, plus hover feedback. [usuba-2018] [grossman-2005]
- **P5.4 Should.** Canvas editors (ports, cables, vertices, tracker cells) hit-test to the nearest target within a radius. [grossman-2005]
- **P5.5 Should.** Small adjacent targets have a gap between them (`--ds-target-gap`). [yamanaka-2018] [wcag22-2023]
- **P5.6 Should.** Keep steering paths short and wide:
  - submenus open on click or with a forgiving hover intent
  - at most one level of cascade
  - drag lanes such as sliders and scrub bars are wide

  [accot-1997] [ahlstrom-2005]
- **P5.7 Should.** Frequent commands are large and close to where the pointer already is. Review layouts with Fitts's law before testing. [fitts-1954] [soukoreff-2004]
- **P5.8 Should.** On touch, precision editing (map vertices, knob handles) gets zoom, a magnified callout or an offset handle instead of a tiny control under the finger. [vogel-2007] [holz-2010]
- **P5.9 Should.** On mobile:
  - primary actions sit low and central
  - destructive actions sit outside the easiest reach
  - nothing essential depends on one assumed grip

  [bergstrom-lehtovirta-2014] [parhi-2006]

*Open:* the minimum size and spacing for mouse targets in dense UIs (gap #2).

## P6. Make the expert path visible, and keep things where they are

> Daily users should get faster every week. The novice path rehearses the expert path, and nothing moves under their hands.

**Why.**
- Even experienced users rarely switch to shortcuts on their own [lane-2005] [tak-2013] [cockburn-2014].
- Showing bindings while a modifier key is held reached 94% hotkey use, against 35% with tooltips [malacria-2013-exposehk].
- Stable positions turn visual search into recall [cockburn-2007] [scarr-2013-spatial].

**Rules**
- **P6.1 Should.** Show the shortcut wherever a command appears (menu item, tooltip, palette result), and give every frequent command one. [lane-2005] [tak-2013] [cockburn-2014]
- **P6.2 Should.** In desktop tools, holding the modifier key shows the bindings on the controls themselves. [malacria-2013-exposehk]
- **P6.3 Should.** Nudge, don't force. Never disable the pointer path or add delays. After a pointer selection, show the binding briefly and without a dialog. [grossman-2007] [malacria-2013-skillometers]
- **P6.4 Must.** Keep positions stable:
  - never reorder menus by recency or frequency
  - when a panel resizes, scale or clip it; don't reflow its items
  - toolbar, panel and column positions stay fixed across views and releases

  [cockburn-2007] [scarr-2013-spatial] [findlater-2004] [wolfe-2017]
- **P6.5 Should.** A "recent" or "pinned" section sits beside the stable list and never rearranges it. [sears-1994] [findlater-2008]
- **P6.6 Should.** An expert method never replaces its visible equivalent; the menu stays. [kurtenbach-1994]
- **P6.7 Should.** The CommandPalette is built for re-finding:
  - recent commands first
  - prefix and near-miss matching
  - synonyms and outcome words indexed
  - the shortcut shown beside each result
  - commands run straight from the list

  [bota-2018]
- **P6.8 Should.** Novice aids (onboarding hints, inline explanations) can be dismissed and fade with use. [sweller-2019]
- **P6.9 Should.** Icon-only controls only for frequent, learned actions in dense expert toolbars, always with an accessible name and a focusable tooltip (P9.1, P9.3). [wiedenbeck-1999] [leung-2011]
- **P6.10 Should.** If we build radial or marking menus: at most 8 items and 2 levels, for a few frequent canvas commands. [kurtenbach-1993] [kurtenbach-1994]
- **P6.11 Must.** A control never moves while the user adjusts its value. What the adjustment changes goes where it moves nothing the user is working with:
  - Results that come and go, such as a check, a count or a list of problems, go after the controls or in room that is always kept for them. Never put them above or before the control.
  - A readout beside a control keeps its width as its value grows: tabular figures and a minimum width.
  - A message that goes away while the user is still in the field keeps its room until they leave it. So does a list that gets shorter.
  - Validation messages appear when the user leaves the field (P10.3). The field may move then, because the user's hands have left it.

  Owner decision 2026-12-14. [cockburn-2007] [scarr-2013-spatial]

*Open:* icon-only versus labels for experts (gap #7); command palettes and shortcut discovery in the browser (gap #9).

## P7. Structure before space

> Make dense screens readable by grouping and labelling, not by emptying them.

**Why.**
- Labelled groups were searched in about 44% less time than unlabelled ones [hornof-2001].
- Dense but well-organised screens have beaten paged ones in expert work [tullis-1983].
- Grouping comes first from proximity, then from shared regions and connections [wagemans-2012].

**Rules**
- **P7.1 Should.** Group with the spacing scale: spacing inside a group is clearly smaller than spacing between groups. Where proximity is ambiguous, add a shared region (panel, band) or a rule. [wagemans-2012]
- **P7.2 Should.** Panel, Fieldset and Section have a visible heading by default. [hornof-2001] [tullis-1983]
- **P7.3 Should.** Things used together sit together: a value with its unit and readout, help with its field. Don't duplicate content in two places. [halverson-2011] [sweller-2019]
- **P7.4 Should.** Anything that must be found at a glance (error rows, the selection, unsaved state) gets one unique feature reserved for that meaning. Keep salient accents scarce. [treisman-1980] [wolfe-2017]
- **P7.5 Should.** Keep visible whatever must be compared or carried forward: selection summaries, sticky headers, source values beside the fields that need them. Never make users copy a code from one screen to another. [cowan-2001]
- **P7.6 Should.** Prefer broad, grouped menus and navigation to deep trees. There is no seven-item cap. [paap-1986] [larson-1998] [miller-2004]
- **P7.7 Should.** Primary navigation stays visible on desktop. On mobile, show the top destinations and hide only the rest. [pernice-2016]
- **P7.8 Should.** Primary content and the main action path go top and left. The right column holds secondary context. Never put errors or critical status only in a right-hand inspector. [buscher-2009]
- **P7.9 Should.** Key status and primary actions sit in the first viewport; long pages are allowed. [fessenden-2018]
- **P7.10 Should.** DataTable is designed around four tasks: find, compare, view or edit one row, and act on records. That means:
  - a sticky header
  - visible filter state
  - columns that can be hidden and reordered
  - inline editing that doesn't cover neighbouring rows

  [laubheimer-2022]
- **P7.11 Should.** Admin and public pages use a familiar shell (header, navigation, content) and low visual complexity. [tuch-2012-complexity] [reinecke-2013]
- **P7.12 Default.** Density is fixed per app: compact or comfortable, set through tokens and chosen with the app's owner when the app first adopts the system. Users don't switch it, and it doesn't change with window size. Density changes spacing and control height, never text size. A compact app still meets P5.1 and P8.1. [tullis-1983] [coga-2021] [material3-layout-2026]
- **P7.13 Default.** Layout follows the width of the window, or of a pane through container queries. Never lay out by device or user agent.
  - Every app shares the same five width classes, and uses only those it needs:

    | Class | Window width | Panes |
    |---|---|---|
    | Compact | under 600 px | 1 |
    | Medium | 600–839 px | 1; 2 only for low-density content such as settings |
    | Expanded | 840–1199 px | 2 |
    | Large | 1200–1599 px | 2 |
    | Extra-large | 1600 px and up | 2, at most 3 |

  - Layouts change only at these widths. Media queries write them in `em` (37.5, 52.5, 75 and 100 em), so a user with large default text gets the narrower layout sooner. The build checks every width query.
  - At narrower widths, desktop tools collapse their navigation and panels rather than swapping them for other components, and keep them in place (P6.4). Mobile and public pages may swap a bottom navigation bar for a side rail.

  [material3-layout-2026] [cockburn-2007]
- **P7.14 Default.** Persistent tool panels (inspector, properties, layers) sit beside the content, never over it. Only temporary tasks float (dialogs, popovers) or dock to an edge (a bottom sheet on a compact window).
  - The window keeps `--ds-layout-margin` at its edges.
  - Panes are `--ds-layout-spacer` apart with a divider between them, or edge to edge in compact apps. A pane is never a card (P13.14).
  - A fixed pane is `--ds-pane-width-fixed` wide.
  - A resizable pane has a splitter built as the APG window splitter (P1.4, P5.3) and remembers its width (P2.8).

  [material3-layout-2026] [cowan-2001] [aria-apg-2026]
- **P7.15 Default.** List-detail and supporting-pane layouts behave the same in every app:
  - **List-detail** (customers and a customer, files and a file):
    - The back button appears only when one pane shows. The selected state appears only when both show.
    - With nothing selected, the detail pane shows an empty state.
    - When the window changes class, keep the selection, each detail view's scroll position and the view the user was on. Going from two panes to one shows the detail, or the list when several items are selected.
  - **Supporting pane** (inspector, comments):
    - From expanded up, it sits on the trailing side of the main content (P7.8), at the fixed pane width.
    - Below that, it moves under the main content or into a bottom sheet.

  [material3-layout-2026] [cowan-2001]
- **P7.16 Should.** A page of several sections sits on one grid:
  - **Shared edges.** Blocks that follow each other start and end at the same edges. Tables down a page are all as wide as their column, and the column that names the row has one width in every table. A different width for every table gives the page a ragged edge, which reads as disorder. [vangeert-2020] [miniukovich-2014] [altaboli-2011]
  - **Data near its name.** Inside a table the columns are as wide as their content and sit beside the names. Don't spread a few short columns over a wide page (P7.1).
  - **No half-empty window.** When the content of a long page fills less than half the width of an extra-large window, use the width: put short lists in a side column, or two sections of text side by side. Don't shrink content to make white space. [coursaris-2012] [fessenden-2018]
  - **The side column is secondary.** It sits on the trailing side at the fixed pane width, and holds short lists and other secondary sections, never the page's main content, an error or the only copy of a status (P7.8, P7.15). [buscher-2009]
  - **Places stay put.** A section belongs to one column and keeps its place as its content grows. Don't balance columns by moving sections (P6.4). [halverson-2011]
  - **The markup's order is the reading order.** One column shows the sections in that order. Columns never reorder what a screen reader or the Tab key meets. [lazar-2007]
  - **Every section keeps its heading,** with its own action at the end of the heading's line (P7.2, P7.3). [hornof-2001]
  - **Text keeps the measure, and forms keep one column** (P8.6, P10.1).

  The sources support order, balance and a window that is not half empty. None of them tests a side column or two columns as such (gap #26).

*Open:* how dense experts want it (gap #3); one primary action per panel in multi-panel tools (gap #13). The width classes and pane rules are convention, not evidence ([Material 3 review](research/material3-layout.md)).

## P8. Easy to read

> Text and data are legible at a glance, in every theme, for every eye.

**Why.**
- Dark-on-light text wins on legibility, more so for small text and in dark rooms [piepenbrock-2013-size] [dobres-2017].
- About 8% of European men have a red-green colour deficiency [birch-2012].
- Reading speed peaks only above a critical text size [legge-2011].
- The best font varies from person to person [wallace-2022].

**Rules**
- **P8.1 Must.** Contrast, checked on token pairs:
  - text 4.5:1, large text 3:1
  - states and meaningful graphics 3:1
  - a boundary that is the only thing identifying a control 3:1: the outline of a text box, a select, a checkbox or a radio
  - a boundary that isn't: no minimum. A button's label identifies it, so its edge may be quiet. It keeps a visible edge all the same, which helps people recognise controls, and the strong outline returns under `prefers-contrast: more` and in forced-colours mode (P13.2).

  [wcag22-2023] [wcag22-understanding-nontext-2026]
- **P8.2 Should.** Small or thin text in dense tools aims for 7:1. [wcag22-2023] [piepenbrock-2013-size]
- **P8.3 Must.** Never convey meaning by hue alone. Status colours, meter zones and cable or track colours differ in lightness and carry a second cue: an icon, text, shape or pattern. [wcag22-2023] [birch-2012]
- **P8.4 Should.** Light is the default for reading- and detail-heavy surfaces. Dark is a full theme the user chooses in the app's settings, with larger minimum text size and weight tokens. Remember the choice. Don't switch themes on `prefers-color-scheme` by default (owner decision, 2026-12-12). An app used in the dark as much as in daylight may start from the device's setting when its owner decides so, with `data-theme="device"`. Its settings still offer light and dark, and the choice is remembered (owner decision, 2026-12-13). [piepenbrock-2013-age] [piepenbrock-2013-size] [dobres-2017] [while-2024] [xie-2024]
- **P8.5 Should.** Prose is at least 16 px (18 px for long help). Dense labels may go smaller; paragraphs never do. [legge-2011] [rello-2016]
- **P8.6 Should.** The prose measure is about 50–75 characters (66ch by default, 80 at most), with line height about 1.4–1.5. [dyson-2004] [rello-2016] [bringhurst-1992]
- **P8.7 Should.** Choose typefaces against written, measured criteria, not by category: x-height, apertures, stroke contrast, distinct I/l/1 and O/0, tabular figures, and rendering at the smallest size token on 1× displays ([`tokens/typefaces.md`](tokens/typefaces.md)). A second face may set headings of 20 px and up, for identity; all smaller text stays in the body face. The reading font is a token users can override. [dobres-2016] [legge-2011] [arditi-2005] [wallace-2022] [sheedy-2005]
- **P8.8 Default.** No all caps for sentences or multi-word text. If capitals are used, apply them with `text-transform` so users can override them. [perea-2017] [arditi-2007]
- **P8.9 Should.** No "dyslexia font"; ship size and spacing controls instead. [kuster-2017] [rello-2015]
- **P8.10 Should.** Use colour coding only where users search by that attribute. No decorative colour on dense screens. [christ-1975] [rosenholtz-2007]
- **P8.11 Should.** In charts:
  - the key comparison is on position along a common scale
  - no rainbow colormaps
  - sequential ramps are ordered by lightness
  - diverging ramps have a neutral midpoint

  [cleveland-1984] [heer-2010] [liu-2018] [borland-2007]
- **P8.12 Should.** Test palettes with a colour-vision simulator that covers anomalous trichromacy, not only dichromacy. [machado-2009]
- **P8.13 Default.** Build palettes in OKLCH and verify them in WCAG terms. APCA is advisory only. [css-color-4-2026] [somers-2022] [wcag3-draft-2026]
- **P8.14 Default.** Pixel fonts render at their native size or whole multiples. [sheedy-2005] [boyarski-1998]

*Open:* the smallest text in dense tools (gap #1); dark versus light in our tools (gap #8).

## P9. Say it briefly, where it's needed

> Labels, hints and messages sit at the point of action, in the user's words. Working screens have no explanatory prose.

**Why.**
- People rarely read help [novick-2006]. A hint at the field raised correct answers from 45% to 96% [christian-2007].
- Concise, scannable text more than doubled measured usability [morkes-1997].
- Icons alone cost novices time at first [wiedenbeck-1999].

**Rules**
- **P9.1 Must.** Every control has a visible label or, if icon-only, an accessible name. `title` is never the only label. [wcag22-2023] [whatwg-html-2026]
- **P9.2 Should.** Icon plus text label by default (icon-only per P6.9). On touch, never depend on hover. [wiedenbeck-1999] [harley-2014] [leung-2011]
- **P9.3 Should.** The Tooltip component:
  - opens on hover *and* focus
  - can be dismissed, can be hovered, and stays until dismissed
  - for unfamiliar functions in complex tools, may carry a description

  [wcag22-2023] [grossman-2010]
- **P9.4 Should.** Icons:
  - one icon per concept, used the same way everywhere
  - simple, clearly distinct shapes
  - a new icon passes an open-ended "what does this mean?" test, or ships with a label

  [isherwood-2007] [mcdougall-2000] [byrne-1993] [iso9186-1-2014]
- **P9.5 Must.** Where input has rules, state them at the field ("MM YYYY", "8–64 characters"). [wcag22-2023] [christian-2007]
- **P9.6 Should.** No taglines, explanatory paragraphs or promotional text on working screens. Help pages can be searched in users' own words. [novick-2006] [morkes-1997]
- **P9.7 Should.** An error message says what went wrong and how to fix it, in the question's own words, next to the problem. No generic text, blame or codes. [govuk-error-message-2026] [wcag22-2023]
- **P9.8 Default.** Buttons name the outcome with a verb ("Delete file"). Never Yes/No/OK for a consequential choice. [govuk-button-2026] [nielsen-2018-confirmation]
- **P9.9 Default.** Sentence case throughout. [govuk-style-guide-2026]
- **P9.10 Should.** Plain language is the content standard. Readability formulas are at most a smoke test. [iso24495-1-2023] [kincaid-1975] [redish-2000]
- **P9.11 Should.** Navigation items and commands are named by their content, in users' words, and tree-tested. [miller-2004] [pirolli-1999]
- **P9.12 Should.** Copy is about the user's task, never about the system. Say what a thing means for the person:
  - no tech stack, architecture, build tool or where the processing happens
  - no server states ("in the queue", "not processed yet")
  - no database field or internal name used as a label

  [birep-2026-ui-smells] [morkes-1997]
- **P9.13 Should.** No marketing voice anywhere in a product. Use literal nouns and verbs: "Assign bugs and track progress", never "Supercharge your team's velocity".
  - no slogans, and no "it's not just X, it's Y"
  - none of: elevate, supercharge, unleash, streamline, empower, seamless, intuitive
  - a screen's heading names what is on it ("Projects"), not a greeting

  Objective text scored 27% higher on usability than promotional text. [morkes-1997] [birep-2026-ui-smells]
- **P9.14 Should.** Don't explain the obvious.
  - No hint that repeats its control. If a label needs a sentence to explain it, fix the label.
  - A button keeps its own label when it is unavailable. The reason goes beside it (P10.9), never into the label.
  - No text that explains how the interface works where the layout can show it.

  [birep-2026-ui-smells] [novick-2006]
- **P9.15 Default.** Punctuation in visible copy (owner decision 2026-12-12):
  - no em dashes, and no spaced en dash used as one
  - no semicolons
  - no centre dots as separators

  Write two sentences, or use a comma or a colon. Separate items with layout. An en dash in a range ("8–64 characters") stays. `scripts/check-copy.mjs` checks pages for these.

## P10. Forms that forgive

> Ask once, show the rules before the user needs them, validate when they're done, and never punish a mistake.

**Why.**
- A tested set of form guidelines made real forms faster, with fewer failed submissions [seckler-2014].
- Errors shown while people are still filling in a form get ignored [bargas-avila-2007].
- Every source that looked at it rated validating mid-typing as the worst option [wroblewski-2009] [scott-2024-inline].

**Rules**
- **P10.1 Should.** The baseline Field layout:
  - the label sits above the input, in a single column
  - the input width matches the expected answer
  - rules are stated before submission
  - errors appear at the field, and values are kept

  [seckler-2014]
- **P10.2 Should.** Validate on submit:
  - re-render with an ErrorSummary that receives focus, plus an ErrorMessage at each field
  - always validate on the server as well
  - the flow works without JavaScript and as an htmx swap

  [bargas-avila-2007] [govuk-validation-2026] [wcag22-2023]
- **P10.3 Should.** Live validation only for rules users can't guess:
  - it runs when the user leaves the field, never on focus or the first keystroke
  - the error clears on the keystroke that fixes it, but keeps its room until the user leaves the field (P6.11)
  - trivial fields get no success ticks

  [wroblewski-2009] [scott-2024-inline]
- **P10.4 Should.** Input widths are set in character units, as an instruction. [christian-2007] [seckler-2014]
- **P10.5 Should.** Required or optional status is marked at the field with text, not colour alone. [pauwels-2009] [wcag22-2023]
- **P10.6 Should.** Short single-choice lists use a RadioGroup, not a Select. Long lists use a type-ahead combobox. [couper-2004] [healey-2007]
- **P10.7 Should.** One-question-per-page only for linear, branching, rarely used flows. Elsewhere, including on mobile, use a scrolling form. [mavletova-2014] [mavletova-2015] [govuk-form-structure-2016]
- **P10.8 Should.** Dense multi-column property panels may put labels to the left of inputs. [das-2008] [penzo-2006]
- **P10.9 Default.** Disable submit only while a request is in flight. Otherwise leave actions enabled and say why one isn't available. [govuk-button-2026] [seckler-2014]

*Open:* validation timing (gap #4); label placement in inspectors (gap #10).

## P11. Interrupt only for what matters

> Attention belongs to the user. Take it only for decisions that can't wait, and let the user pick up where they left off.

**Why.**
- After an alert, people took about 10 minutes on the diversion and 10–15 more to get back to focused work [iqbal-2007].
- Interrupting at task boundaries cut annoyance sharply [adamczyk-2004].
- Habituation to routine notifications carries over to warnings that look like them [vance-2025].

**Rules**
- **P11.1 Should.** Default to non-modal notifications (status bar, badge, activity list). Use a modal only for decisions that can't wait. [mcfarlane-2002] [fessenden-2017-modal]
- **P11.2 Should.** Background jobs (export, render, sync) report completion in a status area without taking focus. [iqbal-2007] [mark-2008]
- **P11.3 Should.** Hold non-urgent messages until a task boundary: after a save, when idle, or on leaving a mode. [adamczyk-2004] [mehrotra-2016]
- **P11.4 Must.** A modal dialog moves focus inside, keeps Tab inside, closes on Escape, and returns focus to the control that opened it. [wcag22-2023] [apg-dialog-2026]
- **P11.5 Should.** Critical warnings look and behave differently from routine notifications, and routine notifications stay few. [vance-2025] [pielot-2014]
- **P11.6 Must.** Anything that moves, blinks or updates automatically for more than 5 seconds can be paused, stopped or hidden. [wcag22-2023]
- **P11.7 Should.** Reserve motion for status changes that need notice. Use small motion anchored in place, never motion that travels across the screen. [bartram-2003]
- **P11.8 Default.** Prefer persistent status regions to toasts. A message that contains an action or must be read never disappears on its own. [wcag22-2023]
- **P11.9 Default.** Banners are used sparingly, one per page, and never for validation errors. [govuk-notification-banner-2026]

*Open:* toasts versus status regions (gap #12).

## P12. Shared behaviour, own identity

> Across our apps the same thing works the same way. Each app may still look like itself.

**Why.**
- Consistent procedures and syntax transfer between applications [polson-1986] [satzinger-1998].
- In one study a distinct look per app *improved* accuracy [satzinger-1998].
- Consistency is a default, not a law [grudin-1989].

**Rules**
- **P12.1 Should.** These are identical across apps:
  - shortcuts for shared commands
  - how undo works
  - CommandPalette behaviour
  - the order of form steps and the error flow

  [polson-1986] [satzinger-1998]
- **P12.2 Should.** Each app has its own identity (accent, header, icon, typeface where it's justified) on the shared token base. [satzinger-1998] [grudin-1989]
- **P12.3 Should.** Consistency rules are defaults with documented, task-driven exceptions. [grudin-1989]
- **P12.4 Should.** Concentrate consistency work on forms and destructive actions, where it reduces errors most. [ozok-2000]
- **P12.5 Default.** Deliver framework-agnostically:
  - tokens in the DTCG format, emitted as CSS custom properties
  - components as server-renderable HTML and CSS first, enhanced progressively

  This serves React, Svelte, Solid, plain HTML and Kotlin/htmx alike. [dtcg-format-2025] [css-variables-1-2022] [govuk-2024-progressive]
- **P12.6 Should.** Take the first components from the existing apps. Spend maintenance effort on behaviour: keyboard, focus, states. [lamine-2022]
- **P12.7 Default.** Component CSS follows two conventions, so components compose without surprises:
  - **Containers own their spacing:** a container sets `padding` and `gap`, and its children set no outer margins. Prose is the exception: margins between paragraphs are fine.
  - **Logical properties:** use `padding-inline`, `margin-block-start`, `inset-inline-end` and so on, never left and right. Our apps are left-to-right, so this is insurance for a right-to-left language, at no cost.

  [material3-layout-2026]
- **P12.8 Default.** Write the HTML element or ARIA role that says what a thing is, and the system styles it: a `<button>` is a button, a `<table>` a table, `role="menu"` a menu. A class names only what HTML has no word for, such as a variant (`primary`, `fit`), the shell or the icon. A state is the attribute that assistive technology reads (`aria-pressed`, `aria-invalid`, `aria-current`), so what is shown and what is announced can't drift apart. A region that must keep the browser's look, such as a third-party widget, is marked `data-ds-off`. Owner decision, 2026-12-14. [pico-2026] [myers-2022] [wai-aria12-2023] [html-aam-2026]

*Open:* whether a distinct look per app helps users who switch between them (gap #14).

## P13. Beautiful through order and finish

> Every screen should look calm, orderly and finished. Beauty comes from structure and consistency, not decoration.

**Why.**
- Attractive interfaces are used slightly better, and never worse: g = 0.29 across 31 studies [schlamann-2026].
- People read trust and usability from the look of a screen within a glance. The same content is trusted less when it looks unstyled [lindgaard-2011] [robins-2008] [fogg-2003].
- In work tools, the beauty that goes with perceived usability is the classical kind: clear, orderly and consistent [lavie-2004] [moshagen-2010] [seckler-2015].
- Looks don't rescue poor usability. After real use, a hard-to-use interface is also rated less beautiful [hamborg-2014] [tuch-2012-aesthetics]. That is why aesthetics comes last in the conflict order. Most of the time the two point the same way.

**Rules**
- **P13.1 Should.** Order first. Put visual effort into alignment to one grid, consistent spacing steps, balanced frames and a clear reading sequence. P7.16 says how for a page of several sections. On work screens, prefer classical treatments (clean, clear, orderly) to expressive ones. Expressive touches belong on marketing pages, empty states and onboarding. [lavie-2004] [moshagen-2010] [seckler-2015] [altaboli-2011] [reber-2004]
- **P13.2 Should.** Cut noise, not content. On dense screens, remove low-level visual noise first:
  - stacked borders, or gridlines plus stripes plus fills together
  - decorative icons and ornaments
  - more than one colour for actions in a region. The accent's complement may share the region, on what things are, never on what can be done (P13.5).

  Keep the content (P7). More white space is not the goal. [pieters-2010] [miniukovich-2014] [tuch-2009] [vangeert-2020] [coursaris-2012]
- **P13.3 Should.** Keep the whole system unified, applied through tokens and shared components, with no one-off variants:
  - one text face and one heading face (P8.7)
  - one icon set in one style
  - one radius scale

  [post-2017] [reber-2004] [moshagen-2010]
- **P13.4 Should.** Round corners as far as the shape allows: every component gets its radius from one of three roles (`--ds-radius-control`, `--ds-radius-box`, `--ds-radius-panel`).
  - A control of one line is a pill: a button, a text box, a select, a chip, an item in a menu.
  - A control or popup of several lines takes half a control's height, so its corner has the curve of the pill beside it: 16 px at comfortable density and 12 px at compact. Dialogs and messages take 20 px.
  - Never square corners on interactive controls. A tick box keeps 4 px, so it can't be taken for a radio button.
  - A pane, a table and a row in a pane stay square (P13.13, P13.14).

  Radius is for friendliness and coherence. It doesn't raise clicks. The sources support rounded over sharp and find no preference for pills. They don't set a size, so the values are identity (P12.2). The owner chose pills on 2026-12-13, replacing the quarter-height corners of 2026-12-12. It is a choice of identity, and the sources neither support nor oppose it. [chuquichambi-2022] [bar-2006] [zhuo-2025] [gleichauf-2025] [kohavi-2026]
- **P13.5 Should.** Use colour as a spotlight:
  - Large surfaces stay light and low in chroma. Saturated colour goes on small key elements: the primary action, the selection, focus and status.
  - The page is a light grey with a little of the app's accent hue, and what the user types into or presses is near white, so controls stand out as objects without heavier edges (owner decision 2026-12-13).
  - Combine colours by shared hue with clear lightness steps, not complementary hues over large areas.
  - Each accent has a complement, a second hue for small marks of content and identity: what a thing is, never what can be done with it, and never a state or a status. It brings variety to screens of one accent without new shapes or faces, which is how [post-2017] raised variety without lowering unity (owner decision 2026-12-14, P7.4).
  - An icon that stands for a kind of record, beside the record's name, takes the complement, on a small tile in the complement's tint. Every kind takes the same one complement, and the shape tells the kinds apart, never the hue (P8.3, P13.2). Colour was the one lever that raised variety without lowering unity in [post-2017].

  [palmer-2010] [schloss-2011] [ou-2018] [valdez-1994] [wilms-2018] [cyr-2010]
- **P13.6 Should.** Finish the typography:
  - kerning and standard ligatures always on
  - real characters: an en dash in a range, ellipses, quotes and multiplication signs (– … ’ ×). No em dashes (P9.15).
  - figures set for their job: tabular in columns
  - a clear heading hierarchy

  The benefit shows in lower workload and in preference, not in reading speed. Personality goes in the heading face and the wording, not the text face. [larson-2007] [hazlett-2013] [shaikh-2016]
- **P13.7 Should.** Finish every surface. All of these carry the system's type, spacing and colour:
  - server error and maintenance pages
  - emails
  - empty and first-run states
  - pages before JavaScript loads

  [robins-2008] [fogg-2003] [lindgaard-2011]
- **P13.8 Should.** Friendly means calm. Match the alarm to the situation:
  - red only for danger and errors (P8.3)
  - no shouting text (P9.9)
  - no pressure tactics (P3)

  Fear and anxiety narrow thinking, and stressful flows must be usable first. [baas-2008] [norman-2002] [wilms-2018]
- **P13.9 Should.** Judge looks with users, not only in design review. Design experts don't share common visual preferences, and how usable a screen looks follows its beauty and familiarity, not its measured usability. Test at the fidelity you ship. [chuquichambi-2022] [kurosu-1995] [sonderegger-2010]
- **P13.10 Default.** Measure visual appeal. After usability sessions on key screens, ask the four VisAWI-S items. The target is a mean of at least 4.5 out of 7. Report it next to SUS or UMUX-Lite and track it between releases (owner decision 2026-12-12). [moshagen-2013] [hirschfeld-2015] [moshagen-2010]
- **P13.11 Should.** Every flourish has a job. An animation, gradient, shadow, border or colour is there to show a state, a hierarchy or where to act. "It looked too plain without it" is not a reason.
  - no decorative gradients, glows, background blur or parallax
  - one gradient has a job (owner decision 2026-12-14): a very gentle sheen, one colour fading in, on a control that can be pressed (a button, a chip, a select). With the small shadow it shows the control stands up from the page, lit from above. It goes when the shadow goes, and a label keeps its contrast at both ends.
  - a flat colour wherever one works
  - a shadow has three jobs only (owner decision 2026-12-12):
    - A large one shows that a surface floats over the page: a menu, a tooltip, a dialog.
    - A small one (`--ds-shadow-control`) shows that a control can be pressed: a button, a select, a checkbox, a radio. It goes when the control is pressed, on or unavailable.
    - A small inner one (`--ds-shadow-well`) shows that a box is typed into: a text box. It goes when the box is unavailable or read-only.

    Panes, sections and rows have none.

  [birep-2026-ui-smells] [pieters-2010] [bartram-2003]
- **P13.12 Should.** Tags, badges and status dots mark only states that are exceptional or changing: "Disconnected", "Error", "Syncing, 3 items left". A normal, permanent state shows nothing: no "Active", "Verified", "Live" or "Ready". Only a process in flight may animate. Routine markers also dull attention to the real warnings (P7.4, P11.5). [birep-2026-ui-smells] [vance-2025] [wolfe-2017]
- **P13.13 Should.** No decorative furniture:
  - no eyebrow labels above headings: small uppercase or monospace kickers, section numbers, "//"
  - no emoji in controls, headings or navigation
  - no icon that adds only colour (P9.4)
  - monospace only for code, identifiers and terminal output
  - no accent line on one edge of a rounded shape: the corners bend its ends into a "fingernail". Whatever is selected, current or on takes no bar at all: its mark is a tint that differs from every page grey in lightness, with a heavier name where it has one (P8.3, owner decision 2026-12-13). An edge all the way round goes only on what looks like a button before it is chosen: a toggle button or a chip that is on, which is also held down by a small shadow inside it. A tool in use, a chosen picture and the active row of a popup never looked like buttons, so they take the tint alone (owner decision 2026-12-22).

  [birep-2026-ui-smells] [post-2017]
- **P13.14 Should.** Structure with space and type before boxes. Separate content with spacing, a divider or the type hierarchy (P7.1).
  - A pane, a section or a group of fields is not a card: it has no border, no corner radius and no background of its own.
  - A border on all four sides is for things that are objects: a control, a message that needs attention, a surface that floats over the page.
  - Don't nest boxes in boxes, and don't lay a screen out as rows of identical bordered cards.
  - The main workspace gets the most room.

  [birep-2026-ui-smells] [wagemans-2012]
- **P13.15 Should.** The look fits the domain, not a trend. That rules out the generic template look (violet gradients, rounded cards in a three-column grid) and equally its fashionable opposite (cream paper, an editorial serif, terracotta). An app's identity comes from its accent and the accent's complement, the greys tinted with the accent, its name and icon in the ink header, on the shared base (P12.2). [birep-2026-ui-smells]

*Open:* whether order makes our dense tool screens look good without removing content (gap #21); a VisAWI-S baseline for our existing apps (gap #22). Nearly all the evidence comes from websites and phone prototypes ([visual-aesthetics](research/topics/visual-aesthetics.md)).

## How we check

The principles are only as good as our evidence that we follow them. See [evaluation-methods](research/topics/evaluation-methods.md).

- **Small test rounds.** Test in repeated rounds of about 5 users per user group. Before a shared component is declared done, test with 10–20, because any one 5-user set can miss almost half the problems. [faulkner-2003] [nielsen-1993-problems]
- **Independent reviewers.** Heuristic reviews use 3–5 independent reviewers, and test sessions at least two analysts. Never rely on one person's judgement. [hertzum-2001] [nielsen-1990-heuristic]
- **Three separate measures.** Measure effectiveness, efficiency and satisfaction separately, because they correlate weakly. Use SUS or UMUX-Lite for the whole system, and a single ease question (SEQ) after each task. [hornbaek-2007] [iso9241-11-2018] [lewis-2018-sus] [lewis-2013-umuxlite] [sauro-2009]
- **Visual appeal.** After the same sessions, ask the four VisAWI-S items on key screens. The target is a mean of 4.5 out of 7 (P13.10). Ask representative users, at the fidelity you ship. A design team's taste is not a substitute (P13.9). [moshagen-2013] [hirschfeld-2015]
- **Restraint review.** Before a screen ships, a reviewer asks of each flourish, tag and sentence what job it does (P13.11–P13.15, P9.12–P9.14), and `node scripts/check-copy.mjs` checks the punctuation and voice of the copy (P9.13, P9.15). [`docs/restraint.js`](docs/restraint.js) finds boxes inside boxes and rows of identical boxes (P13.14) and one-edge lines on rounded shapes (P13.13) on a rendered page. [birep-2026-ui-smells]
- **Visual quality review.** Before a screen ships, a reviewer goes through [`checklists/visual-quality.md`](checklists/visual-quality.md) on rendered captures in each theme and width class: alignment, spacing, balance, type, colour, shape, states and surfaces (P13.1–P13.7). [`docs/grid.js`](docs/grid.js) finds boxes off whole pixels. It checks order and finish. Appeal is still measured with users (P13.9).
- **A/B tests.** Only on high-traffic flows, which most of our apps don't have (gap #17). [kohavi-2009]
- **LLM reviews.** At most one extra reviewer whose findings a person triages. Never treat one as user evidence. [duan-2024] [guerino-2025]

## What the next phase builds

These rules imply the first tokens and components. The tokens are built: see [`tokens/README.md`](tokens/README.md) for the full set and what the build checks. The foundation, form, layout and tool components are built as drafts. Each README section lists what it leaves unbuilt.

| Kind | Items | From |
|---|---|---|
| Tokens: targets (built) | `--ds-target-min` (24 px hit area), `--ds-target-touch` (44 px), `--ds-target-gap` (4 px, 8 px on touch), `--ds-control-height` per density | P5.1, P5.2, P5.5 |
| Tokens: type (built) | `--ds-text-size-prose` (16 px), `--ds-text-measure-prose` (66ch), `--ds-text-line-prose` (24 px, 1.5 times the size), a whole-pixel line height for every text size, sizes in `rem`, `--ds-text-size-caption` larger in dark; Fira Sans for body and UI text, Barlow for headings of 20 px and up | P1.6, P8.4–P8.7 |
| Tokens: colour (built) | OKLCH ramps whose hue drifts with lightness, with accent-tinted neutrals and a complement for each accent; `--ds-color-*` roles for a light and a dark theme; text and UI pairs checked against WCAG 2 in the build; status solids that differ in lightness; a complement kept clear of the status hues | P8.1–P8.4, P8.13, P13.5 |
| Tokens: space and density (built) | `--ds-gap-related`, `--ds-gap-group` (at least twice as large) and `--ds-gap-section`; compact and comfortable sets, each app picking one, with the same text sizes | P7.1, P7.12 |
| Tokens: layout (built) | Breakpoints 600, 840, 1200 and 1600 px (in `tokens.json`; written in `em` in queries); `--ds-layout-margin` (16 px, 24 px from medium), `--ds-layout-spacer` (24 px), `--ds-pane-width-fixed` (360 px, 412 px from large) | P7.13, P7.14 |
| Tokens: motion (built) | `--ds-motion-duration-*` (100–300 ms), `--ds-motion-easing-*`, `--ds-motion-delay-indicator`; `settle` with a small spring for a control's own state change; a reduced-motion mode | P4.3, P4.8, P4.10, P1.7 |
| Components: foundations (built, drafts) | A base stylesheet with typographic finish, Icon (the Tabler sprite), Button (primary, secondary, destructive), Icon button (name required), Tooltip (hover and focus), Status region (the page's live region). See [`components/README.md`](components/README.md). | P1.5, P9.1–P9.3, P3.4, [existing-conventions](research/existing-conventions.md) |
| Components: forms (built, drafts) | Form and Field with hint and error message, text box, textarea and select, Error summary, Radio group and Checkbox, Combobox, and a forms script for the summary's focus, opt-in live validation and one submit at a time. See [`components/README.md`](components/README.md). | P10 |
| Components: tools (built, drafts) | Shortcuts and the shortcut overlay, Menu and Context menu, Toolbar, Dialog and Confirm dialog, Command palette, Data table, Panel, Progress bar. See [`components/README.md`](components/README.md). | P5, P6, P7.10, P4.3, P2.5 |
| Components: layout (built, drafts) | App shell (header, navigation by width class, status line, safe areas, skip link) as a page or a tool, Panes, Splitter (the APG window splitter, with remembered sizes), List-detail, Supporting pane. See [`components/README.md`](components/README.md). | P7.13–P7.15, P2.8, P5.3 |
