# Typefaces

We choose typefaces by measured characteristics, not by category (P8.7). This file:

- writes down the criteria
- shows how each criterion is measured
- gives the results for every candidate
- records what was decided

The measurements were made with a page, `docs/typefaces.html`, which was removed once the decision was made. To re-run them, take it from commit `4182f0a` (`git show 4182f0a:docs/typefaces.html`).

**Decided on 2026-12-12 by the owner:**

- **Body and UI text:** Fira Sans in every app, web and native.
- **Headings of 20 px and up:** Barlow. Replaced on 2026-12-13 by Barlow Condensed, its narrow cut (see [Heading face](#heading-face)).

How we got there:

1. The criteria left two body faces: Noto Sans and Fira Sans.
2. Compared in context in the token specimen of the time, the owner preferred Fira Sans, for its more contemporary feel.
3. The system UI face, the first choice for native apps, is out: on macOS it misses four of the body criteria (see the results).

## Roles

| Role | Face | Where it is used | Tokens |
|---|---|---|---|
| Body and UI | Fira Sans 400, 500, 600 and 700, with italics at 400 and 700 | All text below 20 px: prose, labels, controls, tables, menus, captions, and panel headings (`heading-3`) | `--ds-font-family-ui`, `--ds-font-family-prose`, `--ds-text-family-heading-3` |
| Headings | Barlow Condensed 600 | `heading-1` (32 px), `heading-2` (24 px) and the app's name in the header (20 px) | `--ds-text-family-heading-1`, `--ds-text-family-heading-2`, `--ds-text-weight-heading` |
| Code and identifiers | The platform's monospace | Code, and IDs where every character must be unambiguous | `--ds-font-family-mono` |

Why two faces:

- **The body face** is a humanist sans, for reading comfort and legibility at a glance.
- **The heading face** is a squarish grotesque, for structure and identity. Squarish grotesques lose legibility at small sizes and in short glances [dobres-2016], so we use one only from 20 px up, where that cost is small. The build enforces the 20 px floor (rule check P8.7).

The pairing itself is a design judgement about identity (P12.2), not a research finding. It aims to make the products feel both approachable and technically capable. Apps may override the heading face for their own identity, but not the body face.

## Criteria for the body face

| Characteristic | Criterion | How it is measured | Why |
|---|---|---|---|
| x-height | At least 0.52 em; larger is better | Height of `x` ÷ font size | Reading speed depends on x-height in visual angle, and slows below the critical print size [legge-2011]. Pixel height is the strongest factor in screen legibility [sheedy-2005]. At the 13 px compact UI size, each 0.01 em adds 0.13 px of x-height. |
| Apertures | `c` at least 0.40, `e` at least 0.20 | Longest run of rows with no ink in the right 30% of the glyph, ÷ the glyph's height | A humanist sans was more legible at a glance than a square grotesque. The difference grew in harder conditions, such as older readers and light text on dark [dobres-2016]. |
| Stroke contrast | At most 1.5 | Thickest ÷ thinnest stroke of `o` | Stroke width affects legibility on screens [sheedy-2005]. Thin hairlines fade at small sizes and on dark backgrounds. |
| Distinct characters | `I` vs `l`, `l` vs `1` and `O` vs `0` each at least 0.15 | 1 − overlap of the two glyph shapes, aligned on their left edge and baseline (0 means identical) | IDs, codes, amounts and table cells mix these characters. |
| Figures | Tabular lining figures, by default or through `tnum` | Widths of the ten digits | Columns of numbers must align [ehrenberg-1977]. |
| Spacing and proportions | Reported, not gated: `n` width ÷ x-height, and side-bearing share | From the renderings | Wider character spacing made reading faster [rello-2015]. The WCAG 1.4.12 spacing values come from low-vision reading research [wcag22-understanding-spacing-2026]. Whatever its default spacing, the face must survive the user's spacing overrides (P1.6). |
| Coverage | Finnish, Swedish and Northern Sámi letters | For each character, the rendered width is compared under two different fallback fonts; equal widths mean the face has the glyph | Our apps are written in these languages. |
| Weights and styles | 400–700, with italics | Font files | Needed for hierarchy and emphasis. |
| Rendering | Checked by eye at 12–14 px on a 1× display | The measurement page (removed, see above) | P8.7 [sheedy-2005] |
| Licence | Open Font License, self-hostable | The licence file | Apps bundle the fonts, including native builds. |

Two things we don't do:

- **No "dyslexia font"** (P8.9): one showed no benefit [kuster-2017].
- **No single face forced on every reader:** readers differ in which font they read fastest [wallace-2022]. The reading face stays a token users can override.

## Criteria for the heading face

- **Visibly squarer than the body face:** the squareness of `o` is at least 0.825. Fira Sans scores 0.815, and Noto Sans 0.818. Squareness is the share of the `o`'s bounding box that its outline fills: a circle is 0.785 and a square 1.0.
- **Distinct numbers:** `l` vs `1` and `O` vs `0` are at least 0.15, because headings carry dates, amounts and IDs.
- **Tabular figures** are available, for figures in headings such as key numbers.
- **The same language coverage** as the body face, weights 500–700, and the Open Font License.
- **Not held to the x-height and aperture criteria.** Those matter at small sizes and in short glances [dobres-2016] [legge-2011], and the heading face is used only from 20 px up.
- **Sentence case.** Never set headings in capitals for style (P8.8).

## Results

Measured on 2026-12-12 in Chrome on macOS, from 200 px renderings at regular weight. Values are accurate to about ±0.005. Bold marks a value that misses a criterion for the face's role.

| Face | Role | x-height (em) | c aperture | e aperture | Stroke contrast | Squareness of o | I vs l | l vs 1 | O vs 0 | Tabular figures | Sámi |
|---|---|--:|--:|--:|--:|--:|--:|--:|--:|---|---|
| Noto Sans | body | 0.54 | 0.616 | 0.259 | 1.13 | 0.818 | 0.897 | 0.95 | 0.681 | by default | yes |
| Source Sans 3 | body | **0.49 ✗** | 0.559 | 0.245 | 1.21 | 0.8 | **0.148 ✗** | 0.917 | 0.69 | by default | yes |
| Fira Sans | body | 0.53 | 0.573 | 0.218 | 1.33 | 0.815 | 0.171 | 0.952 | 0.643 | with `tnum` | yes |
| Atkinson Hyperlegible Next | body | **0.5 ✗** | 0.456 | 0.214 | 1.2 | 0.807 | 0.872 | 0.95 | 0.591 | with `tnum` | **no ✗** |
| Inter | body | 0.55 | **0.372 ✗** | **0.159 ✗** | 1.13 | 0.811 | **0.053 ✗** | 0.935 | 0.617 | with `tnum` | yes |
| Verdana | body | 0.55 | 0.474 | 0.226 | 1.18 | 0.813 | 0.911 | 0.913 | 0.653 | by default | yes |
| system-ui (macOS) | body | **0.51 ✗** | **0.33 ✗** | **0.151 ✗** | 1.13 | 0.815 | **0.105 ✗** | 0.94 | 0.621 | with `tnum` | yes |
| Space Grotesk | heading | 0.49 | 0.212 | 0.135 | 1.13 | **0.808 ✗** | 0.001 | 0.946 | 0.218 | with `tnum` | yes |
| Archivo | heading | 0.53 | 0.236 | 0.109 | 1.2 | 0.842 | 0.049 | 0.912 | 0.674 | with `tnum` | yes |
| Barlow | heading | 0.51 | 0.324 | 0.171 | 1.15 | 0.831 | 0.001 | 0.959 | 0.447 | with `tnum` | yes |
| IBM Plex Sans | heading | 0.52 | 0.417 | 0.167 | 1.2 | **0.809 ✗** | 0.885 | 0.909 | 0.62 | by default | yes |
| Schibsted Grotesk | heading | 0.53 | 0.291 | 0.145 | 1.36 | **0.808 ✗** | 0.885 | 0.932 | 0.662 | with `tnum` | yes |
| Saira | heading | 0.515 | 0.689 | 0.292 | 1.21 | 0.906 | 0.074 | 0.944 | 0.302 | with `tnum` | yes |
| Chivo | heading | 0.515 | 0.196 | 0.093 | 1.47 | **0.813 ✗** | 0.79 | 0.906 | 0.516 | by default | yes |

### Body face

- **Two faces pass every criterion: Noto Sans and Fira Sans.**
  - Noto Sans has the largest x-height of the faces with open apertures, tabular figures by default, and serifs on the capital I, so I, l and 1 are all distinct.
  - Fira Sans was chosen, as a judgement made after both passed the criteria.
- **What choosing Fira Sans over Noto Sans costs, and how we make up for it:**
  - **x-height:** slightly smaller, 0.53 against 0.54 em. Still above the 0.52 criterion.
  - **Stroke contrast:** higher, 1.33 against 1.13. Still under 1.5.
  - **I vs l:** only just distinct, 0.171 against 0.897. IDs and codes where every character matters go in the monospace face.
  - **Figures:** proportional by default. Numbers in columns use `font-variant-numeric: tabular-nums` (see [`README.md`](README.md#rules-for-component-authors)).
  - **In its favour:** Fira Sans is narrower, so more fits on a line (n width ÷ x-height 0.755 against 0.843). It is also more loosely spaced (side-bearing share 0.317 against 0.264), and wider spacing helped reading [rello-2015].
- **Comparing again:** the Body font switch that offered Noto Sans side by side went with the old token specimen. `docs/tokens.html` at commit `4182f0a` still has it. Noto Sans is no longer in `fonts/`.
- **Verdana passes,** but we can't self-host it.
- **Inter and the macOS system face are neo-grotesques.** Both have closed apertures and an I that looks like an l.

### Heading face

- **Only three candidates are measurably squarer than the body faces:** Saira (0.906), Archivo (0.842) and Barlow (0.831), against 0.815 for Fira Sans and 0.818 for Noto Sans. Space Grotesk, IBM Plex Sans, Schibsted Grotesk and Chivo are grotesques, but no squarer than the body face, so they wouldn't create the intended contrast.
- **The owner chose Barlow.** It is DIN-like, slightly rounded and narrow, so headings stay compact in narrow panels.
- **Barlow's I and l are identical bars.** That's acceptable because headings are words read in context. IDs inside headings should still use the monospace face.
- **On 2026-12-13 the owner replaced it with Barlow Condensed.** On real pages Barlow at 600 was too close to Fira Sans to read as a second face. Six candidates were set as the title, the section headings and the app's name on an app's own pages: Barlow, Barlow Semi Condensed, Barlow Condensed, Bricolage Grotesque, Zilla Slab and Fraunces. The owner chose Barlow Condensed. Its width sets it apart from the body face at every size.
- **The headings grew with it,** because a narrow face reads smaller: the page title from 24 px to 32 px, and a section heading from 20 px to 24 px.
- **This choice was made by eye.** Barlow Condensed was not run through the measurements above. It is the same design as Barlow in a narrower cut, so its I and l are the same bars.

## Caveats

- **The measurements are proxies.** They rank faces on the features that type designers describe in words. They don't predict reading speed.
- **The thresholds are ours.** The thresholds for apertures, stroke contrast, distinctness and squareness were set at the gaps between groups in these measurements, not taken from studies. The x-height threshold is also a choice, informed by [legge-2011].
- **The distinct-characters criterion is a convention for now.** The study that would support it is Beier and Larson (2010), *Design improvements for frequently misrecognized letters*, Information Design Journal 18(2), doi:10.1075/idj.18.2.03bei. Its abstract couldn't be read, so it is listed in [gaps.md](../research/gaps.md) under sources to add.
- **Only macOS rendering was measured.** Windows (ClearType) and Linux (FreeType) render small text differently, so re-run the specimen there. The system-ui row covers macOS only. On Windows that face is Segoe UI, a humanist sans.
- **Barlow was measured at 400 but is used at 600.**

## Files

- **`fonts/fonts.css`** declares both families. Every app loads it, and native apps bundle `fonts/` so nothing is downloaded at run time.
- **`fonts/fira-sans/`**: weights 400, 500, 600 and 700, plus italic 400 and 700, in latin and latin-ext subsets: 332 KB in all. Browsers download only the files a page uses. For Finnish text that is about 17 KB per weight and style.
- **`fonts/barlow-condensed/`**: weights 500, 600 and 700, latin and latin-ext, 72 KB in all, about 15 KB per weight for Finnish.
- **Licences:** each folder's `OFL.txt` (SIL Open Font License 1.1).
