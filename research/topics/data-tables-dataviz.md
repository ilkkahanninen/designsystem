# Data tables and data visualization

> Scope: graphical perception and chart choice, colormaps for data, small and dense charts, data tables (striping, sorting, filtering, editing), number formatting. Related: [color-contrast-theming](color-contrast-theming.md) · [layout-hierarchy-density](layout-hierarchy-density.md) · [typography-readability](typography-readability.md) · [motion-animation](motion-animation.md) · [accessibility-inclusive](accessibility-inclusive.md).

## What the evidence supports
- Put the comparison that matters on position along a common scale (dot, bar and line charts). Position beats length, and angle and area are less accurate than position. Use pies or donuts only for rough part-to-whole impressions; between the two, accuracy is the same. [cleveland-1984] [heer-2010] [skau-2016] (A)
- Choose encodings by task. Colour-coded categories work for looking up individual points but not for comparing category summaries as categories multiply; facet or aggregate instead. Use overview first, filter, then details on demand for data-heavy screens. [kim-2018] [shneiderman-1996] (B)
- Never use rainbow colormaps. Use perceptually ordered sequential ramps that vary in lightness, diverging ramps with a neutral midpoint, and qualitative palettes for categories. Check discriminability on the actual mark type and background: dark ends on white and thin marks are the weak spots. [liu-2018] [borland-2007] [harrower-2003] [szafir-2018] (B)
- Colour is never the only encoding (add direct labels, markers or dashes), and marks needed to read a chart reach 3:1 contrast against their background. [wcag22-2023] (Normative)
- Size small charts by physical size. Line sparklines of about 24 px (≈7 mm) support value comparison, with two-band horizon graphs for smaller rows. For value reading, about 80 px of plot height is enough, with gridlines at least 8 px apart. [heer-2009] [heer-2010] (B)
- Design DataTable around four tasks: find records, compare, view or edit one row, act on records. That means a sticky header (and optionally the first column), visible active-filter state, column hide/reorder, and editing that does not cover neighbouring rows. [laubheimer-2022] (C)
- Zebra striping is optional, not required. Its benefit is small and inconsistent, appearing mainly under time pressure, and single-colour striping is the style people prefer. Default to subtle single striping or row rules plus a hover highlight. [enders-2007] [enders-2008] (B)
- Format numbers for comparison: show only the digits that vary, put figures to be compared in a column, and offer sorting by value. Right or decimal alignment with tabular numerals follows, but is untested. [ehrenberg-1977] (D)

## Sources

### Graphical perception and chart choice
#### [cleveland-1984] Graphical Perception: Theory, Experimentation, and Application to the Development of Graphical Methods
- **Source:** Cleveland, W. S., & McGill, R. (1984). *Journal of the American Statistical Association*, 79(387), 531–554. doi:[10.1080/01621459.1984.10478080](https://doi.org/10.1080/01621459.1984.10478080)
- **Type / level:** peer-reviewed experiment · **A** · abstract only
- **Findings:** Identifies elementary perceptual tasks people carry out when extracting quantities from graphs, orders them by how accurately people perform them, and tests the ordering experimentally. Guideline: graphs should use tasks as high in the ordering as possible. Applied to bar, divided bar and pie charts and shaded maps, it recommends dot charts, grouped dot charts and framed-rectangle charts as replacements.
- **For the design system:** Chart components put the key comparison on position along a common scale (dot, bar, line). Stacked bars, pies and area or shade encodings are for rough part-to-whole impressions only.
- **Caveats:** Level A because the ranking has been replicated, including on the web [heer-2010]. Abstract only; the detailed ranking is in the full text.

#### [heer-2010] Crowdsourcing graphical perception: using mechanical turk to assess visualization design
- **Source:** Heer, J., & Bostock, M. (2010). *CHI '10 Proceedings*, 203–212. doi:[10.1145/1753326.1753357](https://doi.org/10.1145/1753326.1753357)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Replicated Cleveland and McGill's position–length study on Mechanical Turk (50 judgments per chart): the ranking held, with position significantly more accurate than length, and angle and circular area worse than position. Rectangular area judgments were as accurate as circular ones, and squares (aspect ratio 1) gave the worst estimates. Charts 40 px tall produced more error, with little benefit above 80 px on a 0–100 scale; gridlines improved accuracy and should be at least 8 px apart.
- **For the design system:** Charts where users read or compare values get a plot area of at least about 80 px tall, light gridlines spaced at least 8 px apart, and position encodings for the main comparison.
- **Caveats:** Pixel values from 2010 displays at unknown DPI; translate by physical size on HiDPI screens.

#### [kim-2018] Assessing Effects of Task and Data Distribution on the Effectiveness of Visual Encodings
- **Source:** Kim, Y., & Heer, J. (2018). *Computer Graphics Forum*, 37(3), 157–167. doi:[10.1111/cgf.13409](https://doi.org/10.1111/cgf.13409)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Measured performance across task types (comparing individual versus aggregate values) and data distributions for 12 encodings of trivariate data (one categorical, two quantitative fields) using x, y, colour, size and faceting. Example: coloured scatterplots (position for quantities, colour for categories) did well for comparing individual points but poorly for summary tasks as the number of categories grew.
- **For the design system:** Pick encodings by task: for comparisons of category aggregates, facet (small multiples) or aggregate rather than colour-coding many categories in one plot.
- **Caveats:** Crowdsourced; abstract only.

#### [skau-2016] Arcs, Angles, or Areas: Individual Data Encodings in Pie and Donut Charts
- **Source:** Skau, D., & Kosara, R. (2016). *Computer Graphics Forum*, 35(3), 121–130. doi:[10.1111/cgf.12888](https://doi.org/10.1111/cgf.12888)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Two studies: pie-chart variants that isolate arc length, central angle and area; and donut charts with inner radius varied from a full pie to a thin ring. Angle was the least important cue for reading both chart types, and donut charts were as accurate as pie charts.
- **For the design system:** If a part-to-whole chart is used, pie and donut are interchangeable for accuracy; for precise comparison use bars [cleveland-1984].
- **Caveats:** Single-slice reading tasks; abstract only.

#### [shneiderman-1996] The eyes have it: a task by data type taxonomy for information visualizations
- **Source:** Shneiderman, B. (1996). *Proceedings 1996 IEEE Symposium on Visual Languages*, 336–343. doi:[10.1109/vl.1996.545307](https://doi.org/10.1109/vl.1996.545307)
- **Type / level:** peer-reviewed theory · **D** · abstract only
- **Findings:** Proposes the visual information-seeking mantra (overview first, zoom and filter, then details on demand) and a taxonomy of seven data types (1-, 2- and 3-dimensional, temporal, multidimensional, tree, network) by seven tasks (overview, zoom, filter, details-on-demand, relate, history, extract).
- **For the design system:** Data-heavy screens (map maker, tracker, admin lists) start with an overview, keep filters next to the data, show details in a side panel or popover on demand, and support history (undo filter changes) and extract (export).
- **Caveats:** A framework from experience; the mantra is not tested in the paper, hence level D.

### Small and dense charts
#### [heer-2009] Sizing the horizon: the effects of chart size and layering on the graphical perception of time series visualizations
- **Source:** Heer, J., Kong, N., & Agrawala, M. (2009). *CHI '09 Proceedings*, 1303–1312. doi:[10.1145/1518701.1518897](https://doi.org/10.1145/1518701.1518897)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Compared line charts and horizon graphs across chart heights for estimating value differences. Error stayed stable at larger sizes while smaller charts were read faster; 24 px (6.8 mm on the test displays) was the best speed–accuracy trade-off for line charts and one-band mirrored charts. Below 24 px, two-band horizon graphs were more accurate. Mirroring negative values did not hurt; four or more bands increased time and error.
- **For the design system:** Sparklines in dense tables can be about 24 px (≈7 mm) tall for value comparison; for even smaller rows, a two-band horizon graph beats a squashed line chart.
- **Caveats:** 1024×768 laptop displays in 2009; use physical size, not CSS px, when translating.

### Colour for data
#### [liu-2018] Somewhere Over the Rainbow: An Empirical Assessment of Quantitative Colormaps
- **Source:** Liu, Y., & Heer, J. (2018). *CHI '18 Proceedings*, 1–12. doi:[10.1145/3173574.3174172](https://doi.org/10.1145/3173574.3174172)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Crowdsourced experiments in which participants judged relative distances among colour triplets drawn from four single-hue and five multi-hue colormaps (including viridis, magma, plasma, a diverging map and jet). Well-designed single- and multi-hue maps both supported accurate decoding, but single-hue maps had higher error over small value ranges. Dark regions against a white background gave much worse discrimination than colour-space models predict. The rainbow map (jet) performed worst.
- **For the design system:** Default sequential colormap is a perceptually uniform multi-hue ramp that varies in lightness (viridis-like). In the light theme, avoid putting important distinctions in the darkest end; test colormaps in both themes.
- **Caveats:** Triplet judgments on MTurk, uncontrolled displays; normal colour vision required.

#### [borland-2007] Rainbow Color Map (Still) Considered Harmful
- **Source:** Borland, D., & Taylor II, R. M. (2007). *IEEE Computer Graphics and Applications*, 27(2), 14–17. doi:[10.1109/mcg.2007.323435](https://doi.org/10.1109/mcg.2007.323435)
- **Type / level:** peer-reviewed theory · **D** · abstract only
- **Findings:** Viewpoint article restating the characteristics that make the rainbow colour map a poor choice, with examples showing the problems even on simple datasets, and recommending better colour maps for several categories of display.
- **For the design system:** No rainbow or jet colormap in Chart, Heatmap or map-layer components.
- **Caveats:** Expert argument; the empirical support is [liu-2018].

#### [harrower-2003] ColorBrewer.org: An Online Tool for Selecting Colour Schemes for Maps
- **Source:** Harrower, M., & Brewer, C. A. (2003). *The Cartographic Journal*, 40(1), 27–37. doi:[10.1179/000870403235002042](https://doi.org/10.1179/000870403235002042)
- **Type / level:** peer-reviewed theory · **D** · abstract only
- **Findings:** Describes ColorBrewer, a tool that helps choose colour schemes for thematic maps by number of data classes, the nature of the data (sequential, diverging or qualitative schemes) and the end-use environment (CRT, LCD, print, projection, photocopy).
- **For the design system:** Data-colour tokens come in three families chosen by data type: sequential, diverging (neutral midpoint) and qualitative, each with a limited number of classes.
- **Caveats:** Tool description; the schemes rest on earlier cartographic research not reviewed here.

#### [szafir-2018] Modeling Color Difference for Visualization Design
- **Source:** Szafir, D. A. (2018). *IEEE Transactions on Visualization and Computer Graphics*, 24(1), 392–401. doi:[10.1109/tvcg.2017.2744359](https://doi.org/10.1109/tvcg.2017.2744359)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Crowdsourced studies of colour-difference perception for points, bars and lines. People's ability to perceive colour differences varied significantly across mark types, so guidance based on large uniform colour patches can mislead; the resulting probabilistic models predict perceptibility for each mark type.
- **For the design system:** Check categorical and sequential palettes on the marks they will actually colour (thin lines, small points), not on swatches; a palette that works for bars may not work for line charts.
- **Caveats:** Abstract only; per-mark thresholds not extracted. Published online 2017.

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C Accessibility Guidelines Working Group (2023). W3C Recommendation (2023, updated 12 December 2024). [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** SC 1.4.1 (A): colour is not used as the only visual means of conveying information or distinguishing a visual element. SC 1.4.11 (AA): parts of graphics required to understand the content have a contrast ratio of at least 3:1 against adjacent colours. SC 1.1.1 (A): non-text content such as a chart has a text alternative that serves the equivalent purpose.
- **For the design system:** Chart series differ by more than colour (direct labels, markers or dash patterns); marks and gridlines needed to read the chart reach 3:1 against the background; each chart has a text summary or an accessible data table.
- **Caveats:** 1.4.11 applies to graphical objects required for understanding, so decorative gridlines can be lighter.

### Data tables and numbers
#### [laubheimer-2022] Data Tables: Four Major User Tasks
- **Source:** Laubheimer, P. (2022). *Nielsen Norman Group*. [nngroup.com/articles/data-tables](https://www.nngroup.com/articles/data-tables/)
- **Type / level:** practitioner article · **C** · open
- **Findings:** From usability testing, including eyetracking: tables should support four tasks — finding records that fit criteria, comparing data, viewing/editing/adding a single row, and taking actions on records. Recommends a human-readable first column, columns ordered by importance, frozen header row and first column, a clear indication that filters are active, and easy hiding and reordering of columns. Users were observed consulting other rows while editing one, so modals that cover the table hinder editing.
- **For the design system:** DataTable component: sticky header and optional sticky first column, visible active-filter state, column visibility menu, inline or side-panel editing rather than modal dialogs.
- **Caveats:** Qualitative observations; no measured comparisons.

#### [enders-2007] Zebra striping: does it really help?
- **Source:** Enders, J. (2007). *OZCHI '07 Proceedings*, 319–322. doi:[10.1145/1324892.1324958](https://doi.org/10.1145/1324892.1324958)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Online experiment: participants answered paired questions from a 15-row, 9-column table with and without zebra striping. In the A List Apart write-up, 244 people gave usable data; accuracy did not differ significantly, and although striped tables were faster on four of six questions, only one time difference was significant. Zebra striping did not consistently improve accuracy or speed.
- **For the design system:** Zebra striping is optional for small tables; it is not required for readability.
- **Caveats:** Short paper. Untimed tasks with low error rates may have hidden an effect; see the timed follow-up [enders-2008]. Details from the author's A List Apart summary (https://alistapart.com/article/zebrastripingdoesithelp/).

#### [enders-2008] Zebra Striping: More Data for the Case
- **Source:** Enders, J. (2008). *A List Apart*. [alistapart.com/article/zebrastripingmoredataforthecase](https://alistapart.com/article/zebrastripingmoredataforthecase/)
- **Type / level:** practitioner article · **C** · open
- **Findings:** Two follow-up studies. A timed online study (15 s per question, 2,276 clean sessions; plain, lined or striped table with blank cells and scrolling) found striping improved accuracy on 3 of 8 questions (a fourth near significance) and was no worse on the rest. A preference survey of about 1,200 Australian adults ranked single-colour, single-row striping best (31% first choice, 4% last), lined tables at 20%, and double or triple striping least.
- **For the design system:** DataTable default: subtle single-colour alternate-row shading or row rules, plus a row hover highlight, for long or wide tables.
- **Caveats:** Self-published; preference may reflect familiarity, as the author notes.

#### [ehrenberg-1977] Rudiments of Numeracy
- **Source:** Ehrenberg, A. S. C. (1977). *Journal of the Royal Statistical Society, Series A*, 140(3), 277–297. doi:[10.2307/2344922](https://doi.org/10.2307/2344922)
- **Type / level:** peer-reviewed theory · **D** · open
- **Findings:** Six rules for presenting tables, illustrated with worked examples: round to two significant or effective digits (digits that vary in the data); add row and column averages as a visual focus; put figures to be compared in columns, since they are easier to follow down a column than across a row; order rows and columns by size; use spacing and layout to guide the eye; choose between graphs and tables by purpose.
- **For the design system:** Number formatting in DataTable: show only the digits that vary (precision per column), arrange comparable figures in columns, and offer sort by value. Tabular numerals and right or decimal alignment follow from the column rule but are our inference.
- **Caveats:** Expert precepts, no experiments; level D.

## Contested / thin evidence
- **Zebra striping.** The one peer-reviewed study found no consistent benefit [enders-2007]. The self-published follow-ups found accuracy gains on 3 of 8 questions under time pressure, and a preference for single-colour striping that may reflect familiarity [enders-2008]. Benefits for very wide tables, dense admin grids or dark themes are untested.
- **Numeric alignment and tabular figures.** Right or decimal alignment and tabular numerals are standard advice (from Ehrenberg's column rule [ehrenberg-1977] and practitioner books such as Few's *Show Me the Numbers*), but no controlled study was found. Treat them as convention (D).
- **Row height and table density.** No empirical study of row height or cell padding against task performance in data tables was found here; see layout-hierarchy-density.
- **Pixel figures from older studies.** Thresholds such as 24 px [heer-2009] and 80 px or 8 px [heer-2010] were measured on 2009–2010 displays. They should be applied by physical size on HiDPI screens and rechecked in our own tests.
- **Pie charts.** The debate is about which cue people read: angle turned out to be the least important [skau-2016]. That does not change the ranking that puts position above angle and area [cleveland-1984] [heer-2010].
- **Multi-hue versus single-hue ramps.** Multi-hue ramps gave better resolution over small value ranges, but both types worked when well designed [liu-2018]. The case against rainbow maps is about uneven lightness and unordered hues, not about using more than one hue.
