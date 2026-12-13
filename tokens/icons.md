# Icons

One icon set in one style for every app (P13.3). This file:

- writes down the criteria
- shows how each criterion is measured
- gives the results for every candidate
- records what was decided

The measurements and the side-by-side comparison were made with a page, `docs/icons.html`, which was removed once the decision was made. To re-run them, take it and `docs/icons/candidates.js` from commit `4182f0a`.

**Decided on 2026-12-12 by the owner: Tabler,** outline style, in every app. The icons are self-hosted in [`icons/`](../icons/README.md).

How we got there:

1. The criteria left four sets. Tabler and Lucide came out level on the measurements.
2. Compared in context in that page, the owner chose Tabler over the recommended Lucide.
3. Three apps used Lucide before the decision. [`icons/README.md`](../icons/README.md#concepts) maps each of their icons to its Tabler replacement.

## Criteria

| Characteristic | Criterion | How it is measured | Why |
|---|---|---|---|
| Licence | A standard permissive open-source licence; self-hostable | The licence file in the package | Apps bundle the icons, including native builds. |
| Format | Plain SVG files that take their colour from `currentColor` | The package contents | Components are server-renderable HTML and CSS (P12.5). Icon fonts are out: they need a font load and carry no shape when it fails. |
| Coverage | Every icon the design system's own components need (60 concepts); reported for the apps' concepts (112 in all) | Each concept is mapped by hand to the set's nearest icon | One icon per concept, used the same way everywhere [isherwood-2007]. A missing concept forces a second style, which lowers unity [post-2017]. |
| Stroke weight | At 16 px, between the Fira Sans stems at weights 400 and 500 at 14 px: 1.30–1.80 px | Thickness of the set's minus icon, and the stem of `l`, both from 20× renderings | Icons sit next to labels. A matching weight keeps the two looking like one system [post-2017]. This is a design judgement about unity, not a research finding. |
| Sharpness at 16 px | Reported, not gated | Share of an icon's ink that lands on fully covered pixels, at 1× and 2× | Pixel-level rendering is the strongest factor in screen legibility of text [sheedy-2005]. No icon study was found, so this is a proxy. |
| Simplicity | Reported, not gated | "Detail": the average number of strokes a horizontal or vertical line through the icon crosses | Simple, few-feature icons are found faster [byrne-1993] [mcdougall-2000]. |
| Style | One outline style with round caps and joins | The package, and by eye | Unity (P13.3) and modest rounding (P13.4) [chuquichambi-2022]. |
| Maintenance | A release within the last year | The npm registry | New concepts keep arriving; an abandoned set forces a second style later. |
| Rendering | Checked by eye at 16, 20 and 24 px, in both themes and densities | The comparison page (removed, see above) | P13.9: measurements are proxies. |

The concept list comes from the icons that a private game, retrotracker and tablekeeper use today, plus what the components in [`principles.md`](../principles.md#what-the-next-phase-builds) need. It was written with Lucide's names, because all three apps use Lucide. That favours Lucide on coverage by construction.

## Screening

Six sets were checked on licence, format and coverage. Versions are the latest on npm on 2026-12-12.

| Set | Licence | Icons | Core concepts | All concepts | Result |
|---|---|---|---|---|---|
| Lucide 1.91.0 | ISC | 2,509 | 60 of 60 | 112 of 112 | Compared |
| Tabler 3.57.0 | MIT | 5,561 | 60 of 60 | 112 of 112 | Compared |
| Phosphor 2.1.1 | MIT | 1,512 | 60 of 60 | 111 of 112 | Compared |
| Material Symbols 0.51.0 (Rounded) | Apache-2.0 | 3,949 | 60 of 60 | 109 of 112 | Compared |
| Remix Icon 4.9.1 | Remix Icon License v1.0, a custom licence since January 2026 | 1,539 | 60 of 60 | 107 of 112 | Out: not a standard open-source licence |
| Heroicons 2.2.0 | MIT | 324 | 54 of 60 | 81 of 112 | Out: misses 6 core concepts (drag handle, spinner, sidebar, save, pin, keyboard) |

Missing concepts in the compared sets:

- **Phosphor:** crossed swords.
- **Material Symbols:** sword, ghost and atom. Sword and ghost are two of tablekeeper's 23 type icons.

## Results

Measured in Chrome on macOS from the 108 concepts that every compared set has. Fira Sans stems at 14 px: 1.30 px at weight 400, 1.80 px at 500 and 2.00 px at 600. Phosphor and Material Symbols are measured at two weights each.

| Set | Stroke at 16 px | ÷ Fira Sans 400 stem | Sharp ink at 1× | Sharp ink at 2× | Live area | Detail | Filled variants | Last release |
|---|---|---|---|---|---|---|---|---|
| Lucide | 1.33 px | 1.03 | 41% | 73% | 92% | 1.65 | None | 2026-12-12 |
| Tabler | 1.33 px | 1.03 | 40% | 73% | 83% | 1.49 | 1,373 icons | 2026-12-10 |
| Phosphor Bold | 1.53 px | 1.18 | 41% | 71% | 85% | 1.53 | Every icon | 2024-03-29 |
| Material Symbols Rounded 600 | 1.33 px | 1.03 | 39% | 69% | 85% | 1.47 | Every icon | 2026-12-11 |
| Phosphor Regular | **1.00 px** | 0.77 | 28% | 72% | 81% | 1.56 | Every icon | 2024-03-29 |
| Material Symbols Rounded 400 | **1.00 px** | 0.77 | 25% | 66% | 82% | 1.45 | Every icon | 2026-12-11 |

Bold marks a value outside its criterion.

What the numbers say:

- **Weight.** Lucide, Tabler and Material Symbols 600 match the 400 stem of Fira Sans almost exactly. Phosphor Bold sits between the 400 and 500 stems. The default weights of Phosphor and Material Symbols are too light.
- **Sharpness.** At 16 px on a 1× display, no set is crisp: at best 41% of the ink lands on full pixels. The 1 px strokes of the light weights are the blurriest. At 2× the sets are level.
- **Simplicity.** The sets differ little. Lucide draws slightly more detail (1.65) than the others (1.45–1.56).

The page loads Tabler from `icons/` and the other candidates from jsDelivr at the versions above.
- **Size in the box.** Lucide's shapes fill 92% of the icon box; the others 81–85%. At the same nominal size Lucide's icons look larger.
- **Maintenance.** Phosphor's last release was in March 2024, which misses the criterion. The other three were released this week.

What only Lucide and Tabler can do: they are drawn as strokes, so the stroke weight is a CSS value. One token can tune it for every icon, and can keep it constant when an icon is shown larger. Phosphor and Material Symbols are filled shapes: each weight is a separate set of files.

By eye, in the comparison page:

- Lucide and Tabler look alike. Tabler is a little smaller and quieter.
- Phosphor Bold pairs well with the medium-weight labels of buttons, and looks heavy next to regular text.
- Material Symbols mixes outline shapes with filled parts (save, settings), and its corners are squarer than the other sets'.

## The choice between Tabler and Lucide

Both meet every criterion, cover all 112 concepts and have a stroke that matches Fira Sans and stays adjustable.

| | Tabler (chosen) | Lucide |
|---|---|---|
| Icons in the set | 5,561 | 2,509 |
| Filled variants | 1,373 | None |
| Detail | 1.49 | 1.65 |
| Size in the icon box | 83% | 92% |
| Apps already using it | None | a private game, retrotracker, tablekeeper |

What Tabler costs: the three apps re-map their icons when they adopt the design system. The recommendation before the comparison in context was Lucide, for that reason alone.

## Tokens

| Token | Value | Why |
|---|---|---|
| `--ds-icon-size` | 1rem (16 px); 1.25rem under a coarse pointer | Beside 14 px text; grows with the user's text size (P1.6). |
| `--ds-icon-size-lg` | 1.5rem (24 px) | Stand-alone icons. The size the icons are drawn at. |
| `--ds-icon-stroke` | 2 | Tabler's own weight: 1.33 px at 16 px, against a 1.30 px stem. |
