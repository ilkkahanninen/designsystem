# Tablekeeper

The first app to take the design system into use. Tablekeeper is a prep tool for tabletop game masters: server-rendered pages (Kotlin, Ktor, Pebble, htmx), many forms, tables of records per campaign.

## Decisions

| Decision | Choice | By |
|---|---|---|
| Density | Comfortable | Owner |
| Accent | Violet | Owner |
| Theme | Light only for now. The app has no theme setting. | Claude, to be confirmed |
| Delivery | A git submodule pinned to one commit of the public repository | Owner |
| Visual checks | The audit on every screen at 500, 900 and 1300 px in CI. Screenshots are saved, not compared. | Owner |
| Prints (PDF) | Unchanged. Paper has its own typography. | Claude, to be confirmed |

## Findings

### Before the app was touched: the audit on the design system's own pages

Writing the audit and running it on the reference page and the two example screens found faults in the design system itself.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Reference page | 19 tables of rules were plain tables with the page's own styles, not the table component | Fault | The markdown renderer writes `ds-table`. New variants `ds-table--wrap` (cells wrap and align to the top) and `ds-table--flush` (no outer padding, for running text). The page's table styles are deleted. |
| Reference page | Code inside a caption was 11.25 px, under the 12 px caption size (P8.5) | Fault | `code, kbd, samp, pre` never go under the caption size (`components/base.css`) |
| Reference page | The page restyled a component: `.ref-switch .ds-select { inline-size: auto }` | Gap | New `ds-select--auto`: a select as wide as its longest option |
| Reference page | The current width class was marked with the page's own row tint | Gap | A table row with `aria-current="true"` looks like a selected row |
| Reference page | Two captions ran to about 125 characters a line (P8.6) | Fault | Captions keep to the 80 character measure |
| Layout screen | The app title link was 20 px tall beside other targets (P5.1) | Fault | `ds-shell__title` is a 24 px target |
| Layout screen | The edge-to-edge splitter is 9 px across, under the 24 px of P5.1 | App decision | Kept, as the convention of desktop tools, with the arrow keys as the other route. Recorded in the splitter's rules. The audit asks for 8 px under a mouse and 24 px under a coarse pointer. |

### Wiring and the visual test suite

Nothing yet.

### Slices

Nothing yet.
