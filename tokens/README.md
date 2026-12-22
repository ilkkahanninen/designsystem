# Tokens

The design tokens are written in the [DTCG format](https://www.designtokens.org/tr/2025.10/format/) (2025.10) in this folder. `scripts/build-tokens.mjs` turns them into CSS custom properties in [`dist/`](../dist/) ([P12.5](../principles.md#p12-shared-behaviour-own-identity)). Every token cites the principle rule or research source behind it. The build refuses to write anything if a contrast pair, a numeric rule or a citation fails.

To see them all, open the [reference page](../docs/index.html) through any local web server, for example `python3 -m http.server` in the repository root. It has switches for theme, density and accent.

## Using them in an app

```html
<html lang="fi" data-density="compact">
<head>
  <link rel="stylesheet" href="fonts/fonts.css">            <!-- Fira Sans and Barlow Condensed -->
  <link rel="stylesheet" href="dist/tokens.css">
  <link rel="stylesheet" href="dist/accents/green.css">     <!-- the app's accent -->
```

Copy `dist/` and `fonts/` into the app for now. A package can come later.

Each app chooses its options with attributes on `<html>`:

| Attribute | Values | Default | Who sets it |
|---|---|---|---|
| `data-density` | `comfortable`, `compact` | comfortable | The app, once, decided with its owner at integration. Users never switch it ([P7.12](../principles.md#p7-structure-before-space)). |
| `data-theme` | `light`, `dark`, `device` | light | The user, in the app's settings. Remember the choice and set it before first paint. `device` follows the device's own light or dark setting, with no script. An app starts there only when its owner decides so ([P8.4](../principles.md#p8-easy-to-read)). |
| `data-motion` | `reduced` | not set | The app's own "reduce motion" setting. The OS setting applies anyway, through `prefers-reduced-motion` ([P1.7](../principles.md#p1-accessible-by-construction)). |

Three things apply automatically:

- **Coarse pointer:** `@media (pointer: coarse)` raises `--ds-control-height` to 44 px and `--ds-target-gap` to 8 px in either density ([P5.2](../principles.md#p5-easy-to-hit), P5.5).
- **Reduced motion:** `prefers-reduced-motion: reduce` sets movement durations to zero but keeps fades.
- **Window width:** from 600 px, `--ds-layout-margin` widens from 16 to 24 px. From 1200 px, `--ds-pane-width-fixed` widens from 360 to 412 px ([P7.13](../principles.md#p7-structure-before-space), P7.14).

Set the theme before the first paint, so the page doesn't flash light first:

```html
<script>try { document.documentElement.dataset.theme = localStorage.getItem("theme") ?? "light"; } catch {}</script>
```

Server-rendered apps (partyboi, tablekeeper) can write the attribute straight from the user's saved setting.

**An accent the app's users choose.** `dist/accents.json` lists every accent in the palette's order, with `default` naming the default. Each has its `name`, a `label` to show, its `stylesheet` under `dist/`, and its `solid` and `text` colours in `light` and `dark`, for what is drawn outside the page, such as a logo or a favicon. An app that offers a choice of accent reads its options from this file, so a hue added to `palette.config.json` reaches the app's setting when the app's pin moves.

An app whose owner chose to follow the device writes `data-theme="device"` in its markup, and the same script with `?? "device"` applies a choice the user has saved. A page that follows the device never flashes: the stylesheet itself picks the theme.

Where to put the attributes:

- `data-theme` and `data-density` also work on part of a page, such as a dark preview panel. The build re-declares every token that depends on a mode, so `var()` chains resolve again below that element.
- Put `data-motion` on `<html>`.

## Naming

A CSS name is `--ds-` followed by the token path, with dashes for dots. For example, `color.accent.solid` becomes `--ds-color-accent-solid`. The prefix keeps the tokens apart from the apps' own variables, such as retrotracker's `--fs`.

| Layer | Groups | Use in components? |
|---|---|---|
| Raw palette | `palette.accent`, `palette.complement`, `palette.neutral`, `palette.danger`, `.warning`, `.success`, `.info`, `.highlight` | **No.** These are fixed-lightness OKLCH steps. Themes map them to roles. |
| Scales | `font.size`, `font.weight`, `space`, `duration`, `easing`, `radius`, `border.width` | Rarely. Prefer the role tokens below. |
| Breakpoints | `breakpoint.medium`, `.expanded`, `.large`, `.extra-large` (600, 840, 1200, 1600 px) | **Only in `dist/tokens.json`.** CSS can't use custom properties in media queries, so these aren't emitted as CSS. Write them in `em` (see the rules below). |
| Roles | `color.*`, `text.*`, `gap.*`, `pad.*`, `control.*`, `target.*`, `layout.*`, `pane.*`, `motion.*`, `shadow.*`, `focus.ring.*`, `radius.control`, `radius.panel` | **Yes.** These change with theme, density, pointer, window width and accent. |

The colour roles:

| Role | Tokens | Guarantee (checked by the build) |
|---|---|---|
| Backgrounds | `color.bg.canvas`, `.surface`, `.raised`, `.sunken`, `.input` | Not a check: these are the backgrounds that the text and boundary checks run against. |
| Interaction | `color.state.hover`, `.active` | Translucent layers that work on any background. Text stays at 7:1 or above, or 4.5:1 or above for muted text, on top of them. |
| Text | `color.fg.default`, `.muted`, `.disabled` | Default is 7:1 or more and muted 4.5:1 or more, on every background ([P8.1](../principles.md#p8-easy-to-read), P8.2). Disabled text has no contrast requirement. |
| Boundaries | `color.border.control`, `.button`, `.divider` | `border.control` outlines text boxes, selects, checkboxes and radios, where the outline identifies the control: 3:1 or more. `border.button` is the quiet edge of a labelled button, one step stronger than a divider, with no minimum (P8.1). Dividers are decorative. |
| Accent | `color.accent.fg`, `.solid`, `.solid-hover`, `.solid-active`, `.on-solid`, `.subtle` | `on-solid` is 4.5:1 or more in every state. `solid` is 3:1 or more against the page. Its text, fill, focus ring and selection line keep a distance of 0.06 in OKLab from danger's and warning's text, fill and border. |
| Complement | `color.complement.fg`, `.solid`, `.on-solid`, `.subtle` | `fg` is 4.5:1 or more on every page background and on `subtle`. `solid` is 3:1 or more against the page, and `on-solid` 4.5:1 or more on it. Its text and fill keep a distance of 0.06 in OKLab from danger's and warning's text, fill and border. It has no hover or pressed step, because nothing in it can be pressed. |
| Focus | `color.focus.ring` | 3:1 or more against every background. |
| Selection | `color.selected.bg`, `.indicator` | The indicator is 3:1 or more. Always use both ([P7.4](../principles.md#p7-structure-before-space), P8.3). |
| Change | `color.highlight.bg` | Fades out over `--ds-motion-duration-highlight` (P4.5). |
| Status | `color.{danger,warning,success,info}.fg`, `.bg`, `.border`, `.solid`, `.on-solid`, and also `color.danger.solid-hover` and `.solid-active` for destructive buttons | `fg` is 4.5:1 or more on the page and on its own `bg`. The solids differ in lightness, not only in hue (P8.3). |
| Overlay | `color.scrim`, `shadow.raised`, `shadow.overlay` | None. |
| Pressable and typed in | `shadow.control`, `shadow.well`, `shadow.pressed`, `color.sheen.top`, `.bottom` | None. `shadow.control` is the small shadow under buttons, selects, checkboxes and radios. `shadow.well` is the small inner shadow of a text box. `shadow.pressed` is the inner shadow of a toggle button or a chip that is on, held down, a step stronger than the well so the two don't look alike (owner decision 2026-12-22). Each control keeps its edge, so nothing depends on the shadow (P13.11). The sheen is a very gentle gradient from `sheen.top` to `sheen.bottom` over the fill of a button, a chip, a file button and a select: one colour fading in, darker toward the bottom in light and lighter toward the top in dark, as if lit from above (owner decision 2026-12-14). Every label is checked on both ends of it. |

## Specimens

The reference page draws the live values under each heading here. They follow its theme, density and accent switches.

### Colour roles

What components use. The ratio beside each is measured against `bg.canvas`. The build checks every pair in `contrast.json` in both themes and all accents.

<!-- example: roles -->

### Palette

Raw steps. Components use the roles above, never these directly.

<!-- example: palette -->

### Type

<!-- example: type -->

### Spacing

The gap tokens come from the density, and `gap.group` is at least twice `gap.related` (P7.1).

<!-- example: spacing -->

### Layout

Window-width classes and layout tokens (P7.13, P7.14). The class and the values change only at the breakpoints.

<!-- example: layout -->

### Motion

<!-- example: motion -->

## Rules for component authors

- **Height:** use `min-height: max(var(--ds-target-min), var(--ds-control-height))`, never `height`. Text must be able to grow ([P1.6](../principles.md#p1-accessible-by-construction), P5.1).
- **Focus ring:** draw it outside the control, with `outline: var(--ds-focus-ring-width) solid var(--ds-color-focus-ring); outline-offset: var(--ds-focus-ring-offset)`.
- **Hover and press:**
  - On transparent controls, use `color.state.hover` and `color.state.active`.
  - On filled controls, use the `solid-hover` and `solid-active` tokens.
- **Selection:** a selected row, list item or destination takes `selected.bg` and nothing else: no bar on an edge. The tint is a step stronger than `accent.subtle`, and the build checks that it differs from every page grey by at least 0.045 in OKLCH lightness, so the mark doesn't rest on hue (P8.3). A control that is on (a toggle, a chip, the active option of a popup) adds an edge all the way round in `selected.indicator`.
- **Status:** colour plus an icon plus text, never colour alone (P8.3).
- **Changed content:** show `highlight.bg` and fade it out over `motion.duration.highlight`. Announce the change too (P4.5, P1.5).
- **Busy indicators:** wait for `motion.delay.indicator` (500 ms) before showing one, and always show one by 1 s ([P4.3](../principles.md#p4-respond-at-the-speed-of-perception-and-show-what-changed)).
- **Headings:** use `--ds-text-family-heading-N`, `--ds-text-size-heading-N` and `--ds-text-weight-heading` together. Levels 1 and 2 are set in Barlow Condensed, and level 3 (panel headings) in Fira Sans. Never use `--ds-font-family-heading` below 20 px ([`typefaces.md`](typefaces.md)).
- **Typographic finish:** keep kerning and common ligatures on (`font-kerning: normal; font-variant-ligatures: common-ligatures`). Use real characters, such as the en dash in 8–64, the ellipsis … and the apostrophe ’, and no em dashes ([P13.6](../principles.md#p13-beautiful-through-order-and-finish)).
- **Icons:** size them with `--ds-icon-size` (or `--ds-icon-size-lg` when an icon stands alone) and leave the stroke to `--ds-icon-stroke`. See [`icons/README.md`](../icons/README.md).
- **Corners:** a control of one line uses `--ds-radius-control` and is a pill. A control or popup of several lines uses `--ds-radius-box`, half a control's height. Dialogs and messages use `--ds-radius-panel`. Interactive controls are never square. Never use a raw step such as `--ds-radius-lg` (P13.4). A drawing of the app's own, such as a track with a scale under it, is no control of one line however low it is: it takes `--ds-radius-box`, because a pill's end cuts a label set at its start.
- **Surfaces:** the page (`bg.canvas`) is a light grey tinted with the accent. What the user types into takes `bg.input` and what they press takes `bg.raised`, both near white, so controls stand out from the page. Bands such as the navigation take `bg.surface` (P13.5).
- **Colour as a spotlight:** large surfaces use the neutral `bg.*` roles. Accent, complement and status colours go only on small key elements (P13.5).
- **Accent or complement:** the accent marks what the user can act on: the primary action, links, focus, the selection and a control that is on. The complement marks what a thing is: the icon of a kind of record on its tile, the app's icon in the header, an empty state's icon, a person's initials, a chart's second series. Never put the complement on a control, a state or the selection, and never use it for a status (P7.4, owner decision 2026-12-14). The complement may share a region with the accent, as kind icons beside a primary button do, but never a job (P13.2).
- **Numbers:** use `font-variant-numeric: tabular-nums` wherever numbers sit in columns or update in place: tables, totals, timers, counters. Fira Sans figures are proportional by default.
- **Line heights:** every text size has a line height of its own, `--ds-text-line-<role>`, and the two are always set together: `font-size: var(--ds-text-size-ui); line-height: var(--ds-text-line-ui)`. Each is a whole number of pixels on the 4 px grid (20 px for 14 px UI text, 16 px for captions, 24 px for prose), so every box and rule lands on a whole pixel (P13.1). The build checks this. Don't write a ratio such as `1.35`: it puts everything below it at a fraction of a pixel.
- **Prose:** use `font-size: var(--ds-text-size-prose); line-height: var(--ds-text-line-prose); max-inline-size: var(--ds-text-measure-prose)`.
- **Spacing:** inside a group use `gap.related`, and between groups use `gap.group` (P7.1). Don't pick raw `space.*` steps for these.
- **Containers own their spacing:** a container sets `padding` and `gap`, and its children set no outer margins. Prose is the exception (P12.7).
- **Logical properties:** `padding-inline`, `margin-block-start`, `inset-inline-end` and so on, never left and right (P12.7).
- **Window layout:**
  - Change the page layout only at the breakpoints, written in `em`: `(min-width: 37.5em)` medium, `52.5em` expanded, `75em` large, `100em` extra-large. The build rejects any other width in a media query, and any width in `px` (P7.13).
  - A component that adapts to its own space uses a container query on its pane instead. Container queries are free.
- **Panes:**
  - Keep `--ds-layout-margin` at the window's edges, and put `--ds-layout-spacer` between panes. A compact app may put panes edge to edge with a divider.
  - A fixed pane is `--ds-pane-width-fixed` wide. Tool panels sit beside the content, never over it (P7.14).
  - List-detail and supporting panes follow P7.15.
- **Motion:**
  - Movement uses `motion.duration.move` or `.move-large`, so it stops under reduced motion.
  - A control settling after its own state changed uses `motion.duration.settle` (200 ms) with `motion.easing.settle`, a small spring. It also stops under reduced motion. Use it only on the control that was acted on, and only for arriving: leaving a state is at once (P4.10).
  - Colour and opacity changes use `motion.duration.feedback`.

## Files

| Path | What it is |
|---|---|
| `palette.config.json` | Hues, peak chroma and lightness steps for every ramp. Input to `scripts/gen-palette.mjs`. |
| `color/accent-*.tokens.json`, `color/status.tokens.json` | Generated ramps: one file per accent, each with its complement and with neutrals tinted by that accent (owner decisions 2026-12-12 and 2026-12-14). Azure is the default and is built into `dist/tokens.css`. Don't edit by hand. |
| `base/*.tokens.json` | Type, spacing, sizes, layout and motion: shared by every app and mode. |
| `theme/light.tokens.json`, `theme/dark.tokens.json` | Colour roles, shadows and the smallest text size per theme. Both files must define the same tokens. |
| `density/comfortable.tokens.json`, `density/compact.tokens.json` | Control height, gaps and padding. Text sizes are the same in both, and the build checks it (P7.12). Both files must define the same tokens. |
| `modes/*.tokens.json` | Overrides for a coarse pointer, reduced motion, and windows from 600 px (`width-medium`) and from 1200 px (`width-large`). |
| `typefaces.md` | The typeface criteria, how they are measured, and the results for every candidate. |
| `icons.md` | The icon set criteria, how they are measured, the results for every candidate, and the icon tokens. |
| `contrast.json` | The colour pairs and lightness groups the build checks. |
| `../scripts/lib/palette.mjs` | The ramps computed from `palette.config.json`, and the checks of its shape. Used by `gen-palette.mjs` and the palette editor. |
| `../scripts/lib/palette-checks.mjs` | The hue rules, used by `build-tokens.mjs`, and the contrast checks as the palette editor runs them while you edit. |
| `../scripts/palette-editor.mjs`, `../palette-editor/` | The palette editor: its server, its page, its quick preview and the gallery of components it previews. |

## Changing tokens

```sh
node scripts/palette-editor.mjs     # the palette editor, at http://127.0.0.1:4174/palette-editor/
node scripts/gen-palette.mjs        # after editing palette.config.json by hand
node scripts/build-tokens.mjs       # check everything, then write dist/
node scripts/build-tokens.mjs --check
```

- **The palette editor** edits `palette.config.json`. It needs Node 22 or later and no packages.
  - **Ramps:** each accent's hue, peak chroma and drift, with its complement and its neutrals. A status ramp's hue, peak and drift. Under "Every ramp": the lightness steps, the chroma curve, the neutrals' tint and the gamut headroom.
  - **Steps:** a step's chroma or hue can be set by hand in its ramp's table of steps. A step's lightness can't, so the same step keeps the same contrast in every hue.
  - **Checks:** the editor runs the build's contrast, lightness and hue checks on every edit, in both themes and for every accent. What fails is listed under Checks, after the ramp’s controls, so the list never pushes a slider while you drag it (P6.11). The status line says when the count changes. They are the same rules as the build's: `scripts/test-palette-checks.mjs` checks that both find the same failures.
  - **Saving** writes the file, then runs `gen-palette`, `build-tokens` and `build-docs`. The file is always saved. `dist/` is rebuilt only when every check passes. If something else changed the file after the editor read it, the editor asks before replacing it.
  - **Quick preview:** a pane beside the ramp being edited shows every colour role together, light above dark, and follows each edit. It needs a window of 1200 px or more, where three panes fit, and it can be put away.
  - **Preview:** for the final proofing, the components, the example screens and both themes, in the palette being edited, without a rebuild.
  - **Unsaved changes** are kept on the device and offered back on the next visit. Every change can be undone.
  - Opened without its server, as by `scripts/test-components.mjs`, the editor only reads.

- **Commit `dist/` with its source.** Apps use the built files.
- **Add an accent:** in the palette editor, or add it to `accents` in `palette.config.json` and rerun both scripts. The build checks it in both themes, including its distance from danger and warning, so an accent can't be taken for a warning. The counts of pairs under "What the build checks" are written by hand: update them when the number of accents changes. A warm accent can give its neutrals their own hue and a weaker tint with `neutral: { hue, strength }`, so the greys don't turn brown (P13.5).
- **Give it a complement:** every accent needs `complement: { hue, peak, drift }`. Start from the opposite hue (the accent's plus 180°) and move it until its text and fill are far enough from danger's and warning's: 0.06 or more in OKLab, which counts lightness, chroma and hue together. A muted colour needs more hue between it and a status than a vivid one, and a ramp's drift can bring its lighter or darker steps nearer, so there is no fixed range of open hues. Use Suggest in the palette editor, or watch its checks as you move the hue. Info, success and highlight are not protected: they warn of nothing (owner decisions 2026-12-14). It may also sit near the accent's own hue: nothing checks the distance between the two. Judge the pair by eye on the [layout screen](../docs/examples/layout.html) in both themes.
- **Steps:** `steps: { "700": { "chroma": 0.11, "hue": 250 } }` in a ramp sets that step's chroma or hue by hand, where the formula isn't quite right. The chroma is still capped to the gamut, and the lightness never changes.
- **Drift:** `drift: [light, dark]` turns a ramp's hue by that many degrees at its lightest and darkest step, from step 500. Warm ramps turn toward yellow as they lighten and toward red as they darken (orange `[24, -10]`, warning `[22, -24]`), so no dark step goes olive. Blue ramps turn a few degrees toward cyan as they lighten, so their tints don't go lavender. Pink turns toward rose as it darkens.
- **Cite a source:** every token needs a rule id (`P8.1`) or a research id (`[dobres-2016]`) in its own `$description` or a group's. Each cited id must exist in `principles.md` or `research/references.json`.
- **New colour pairs:** add them to `contrast.json` when a component puts a new foreground on a new background.

## What the build checks

On the current tokens:

- **Contrast:**
  - 2,288 WCAG 2 contrast pairs: 286 per accent, in both themes, for all 8 accents and their complements. The 8-bit sRGB values shipped in the CSS are what get checked.
  - The tightest pairs are 3.14:1 for `border.control` on `bg.sunken` (light theme, teal accent, needs 3:1), and 4.53:1 for `accent.on-solid` on `accent.solid` (light theme, green accent, needs 4.5:1).
- **Lightness:** the four status solids differ by at least 0.06 in OKLCH lightness in both themes, so status survives colour-vision deficiency and greyscale (P8.3). The selection's tint differs from each page grey (`bg.canvas`, `bg.surface`, `bg.raised`, `bg.sunken`, `bg.input`) by at least 0.045, so a selection never rests on hue.
- **Distances:** 576 pairs, 72 per accent. Each mark of an accent (text, fill, focus ring, selection line) and of its complement (text, fill) is 0.06 or more in OKLab from each of danger's and warning's text, fill and border, in both themes (P7.4). The steps compared are read from the theme files, so drift and per-step nudges count. Info, success and highlight are not checked, and since 2026-12-14 neither is any band of olive, brown or chartreuse, nor the complement's distance from its accent. `scripts/test-palette-checks.mjs` plants a complement and an accent on a protected hue, and one complement step set by hand onto danger's hue, and the build reports each.
- **Rules turned into numbers:** 14 checks.
  - P5.1, P5.2 and P5.5: target sizes and gaps.
  - P7.1: `gap.group` is at least twice `gap.related`.
  - P7.12: every text size is the same in both densities.
  - P7.13: the breakpoints are 600, 840, 1200 and 1600 px, and layout values never shrink in a wider class.
  - P8.4: dark captions are larger and no lighter than light ones.
  - P8.5 and P8.6: prose size, line height and measure.
  - P4.3 and P4.8: indicator delay and durations.
  - P8.7: the heading face is used only at 20 px and up.
  - P1.7: reduced motion stops all movement.
  - P13.4: a control of one line is a pill, and `radius.box` is half the control height and smaller than `radius.panel`.
- **Structure:**
  - DTCG names, types and value shapes.
  - Alias targets and alias cycles.
  - Each mode overrides only tokens that exist.
  - Generated hex values still match their OKLCH components.
- **Width queries:** every `@media` width condition in the modes, the component CSS, the reference page's stylesheet and the example screens uses a breakpoint in `em` (P7.13).
- **Traceability:** 594 token definitions cite a rule or source, and every cited id exists.

To confirm the checks can fail, I planted five faults in a copy: a dark muted colour at 3.5:1, a broken alias, a radius group without citations, a citation of a nonexistent `P99.1`, and a compact `gap.group` smaller than twice `gap.related`. The build reported all five and exited with status 1. A second copy tested the layout checks with five faults: compact density shrinking UI text, a moved breakpoint, and three media queries (one in `px`, one off the breakpoints, one using `var()`). All five were reported, plus the width mode that no longer matched the moved breakpoint, and the build exited with status 1.

## Provisional values and open items

| Item | Current value | Status |
|---|---|---|
| Smallest text (`text.size.caption`) | 12 px light, 13 px and medium weight in dark | Test it: [gap #1](../research/gaps.md) |
| Width classes, margins, spacer, fixed pane widths | Classes at 600, 840, 1200 and 1600 px. Margins 16 or 24 px. Spacer 24 px. Fixed panes 360 or 412 px. | Material Design 3 convention, not evidence (P7.13, P7.14). See [the review](../research/material3-layout.md). |
| Change highlight duration | 1 s fade | Test it: gap #20 |
| Filled controls in dark | Light step with dark text, the same pattern for accent and danger | Convention. It keeps `solid` at 3:1 or more against the dark page in every state. |
| Radii and shadows | Pills for controls of one line, half a control's height for those of several lines (16 px comfortable, 12 px compact), 20 px dialogs and messages, 4 px checkboxes, two soft shadows for floating surfaces, a small one for pressable controls, a small inner one for text boxes and a slightly stronger inner one for a toggle or chip that is on | Rounding is supported by evidence (P13.4). The exact values and the shadows are identity (P12.2). Apps may change them, but controls stay rounded. |
| Palette character | Azure default (hue 243), slate neutrals with chroma up to 0.045, ramps fullest from step 400 to 600, hues that drift with lightness | Identity (P12.2), owner decision 2026-12-13, modelled on the Pico CSS palette. The drift (2026-12-14) follows how hand-tuned palettes such as Tailwind's turn warm hues toward yellow in tints and toward red in shades. The sizes of the turns were judged by eye. Contrast is checked the same as before. |
| Complement pairs | One per accent, in `palette.config.json` | Owner decision 2026-12-14: a partner per accent for content marks, as near the opposite hue as the distance from danger and warning allows. The pairs were chosen by eye on a mock screen in both themes. On websites, colourfulness raised perceived variety without lowering unity, and variety raised appreciation two to three times as much as unity did [post-2017]. No source tests a second hue in work tools, so check it with users (P13.9). |
| Selection tint | Accent step 200 in light and 900 in dark, at least 0.045 in OKLCH lightness from every page grey | Owner decision 2026-12-13: the tint is the mark, with no bar. The size of the step is a judgement made by eye, not evidence |
| Colour-vision simulation (P8.12) | Not automated | The lightness check covers the status colours. Chart palettes (P8.11) need a simulator check when DataViz components arrive. |
| APCA | Not computed | Advisory only (P8.13). WCAG 2 is the gate. |
