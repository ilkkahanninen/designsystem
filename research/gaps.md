# Gaps, contested questions and myths

This file lists the places where the evidence is contested, thin or missing. It collects the "Contested / thin evidence" sections of the topic files, and each item goes one of four ways:

1. **Test it ourselves**: it matters for the design system, and a small study on our own apps could settle it.
2. **Decide by convention**: evidence is unlikely to settle it. Pick something, write down that it's a convention, and move on.
3. **Stop citing it**: popular figures that turned out to be wrong, misattributed or overstated.
4. **Watch it**: standards and laws that are still moving.

The last section lists sources to add once they can be verified.

## 1. Test it ourselves

The "default until tested" column is what the design system should do now, given the evidence we have. The priorities follow the system's focus: dense desktop tools, then forms and admin flows, then mobile.

| # | Question | Why it's open | Default until tested | Test in |
|---|---|---|---|---|
| **High priority** | | | | |
| 1 | How small can label and cell text be in dense tools? | The evidence covers continuous reading or threshold legibility, not glanced 11–13 px labels [legge-2011] [sheedy-2005] | Prose ≥ 16 px; dense labels may go smaller but are tested on 1× displays [rello-2016] | patch editor inspector, tracker, admin tables |
| 2 | What is the minimum mouse target, and what spacing, in dense UIs? | No study fixes a desktop minimum; spacing rests on one study [yamanaka-2018] | 24 CSS px hit area; the visual may be smaller [wcag22-2023] [usuba-2018] | toolbars, splitters, port handles |
| 3 | How much density do expert users want? | Web-aesthetics studies favour low complexity [tuch-2012-complexity] [reinecke-2013]; grouped density helps search [hornof-2001] | Dense but clearly grouped and labelled; density fixed per app, chosen when it adopts the system (see [principles](../principles.md) P7.12) [wobbrock-2011] | tracker, patch editor, admin grids |
| 4 | Validate forms on submit or on blur? | Both have support from different eras and field types [bargas-avila-2007] [wroblewski-2009] [scott-2024-inline] | Validate on submit with an error summary and inline errors, always on the server too; blur only for rules users can't guess [govuk-validation-2026] | a real tablekeeper or partyboi form (moderated test, see #17) |
| 5 | How do screen readers announce htmx swaps? | No peer-reviewed study; practitioner tests date from 2022 [ohara-2022] | One persistent, empty live region per page, updated by text [wcag22-2023] | NVDA+Firefox/Chrome, JAWS+Chrome, VoiceOver macOS/iOS × inline edit, form-error swap, list append, out-of-band status |
| 6 | Undo or confirmation for routine deletes? | No head-to-head study; the case rests on argument plus security-warning habituation [raskin-2000] [vance-2017] | Undo for routine actions, confirmation only for irreversible ones | gridelle delete module, tablekeeper unlink |
| 7 | Icon-only or icon plus label for daily expert use? | The only controlled study is from 1999, with novices [wiedenbeck-1999] | Icon plus label; icon-only only in dense expert views, with a name and a focusable tooltip | patch editor toolbar |
| 8 | Dark or light theme in our tools? | Performance favours light [piepenbrock-2013-size]; comfort sometimes favours dark [xie-2024]; individual optima vary [while-2024] | Light by default; dark as a user choice with a larger minimum text size | tracker, patch editor |
| **Medium priority** | | | | |
| 9 | Does a command palette help, and how do browser users discover shortcuts? | Palettes are essentially unstudied [bota-2018]; the overlay evidence comes from desktop apps [malacria-2013-exposehk] | Show bindings everywhere a command appears; prototype a ⌘-hold overlay | gridelle (browser build) |
| 10 | Label placement in dense inspector panels | Top-label evidence is weak [penzo-2006]; a small study favoured left labels in multi-column forms [das-2008] | Labels above fields by default; a horizontal layout for dense multi-column property panels [seckler-2014] | patch editor settings pane |
| 11 | Skeleton screens or spinners, and when to show a spinner | One null study [mejtoft-2018]; the show delay is inferred [bai-2017] | No indicator under ~0.5 s; delayed indicator from ~1 s | htmx swaps, theme studio loads |
| 12 | Toasts or persistent status regions | No research on toast timing; possible conflict with WCAG 2.2.1 [wcag22-2023] | Persistent status region; no auto-dismissing messages that contain actions | admin flows |
| 13 | One primary action per panel in multi-panel tools? | The convention and the evidence address single pages [wroblewski-2007] [govuk-button-2026] | At most one primary per panel, decided per panel | gridelle, mapmaker |
| 14 | Does a distinct look per app help users who switch apps? | One old study found that inconsistent *appearance* improved accuracy [satzinger-1998] [polson-1986] | Share behaviour and components; let each app keep its own look | users of two or more of our apps |
| **Low priority** | | | | |
| 15 | Motion durations | Optima are task-specific [klein-2005] [heer-2007]; platform values are convention [material3-motion-2026] | A short token scale, honouring reduced motion [mediaqueries5-2026] | any |
| 16 | Is LLM-assisted heuristic review reliable? | Two studies disagree [duan-2024] [guerino-2025] | Use it only alongside human review | side-by-side on one app |
| 17 | Can any of our apps run A/B tests? | The power requirements in [kohavi-2009] suggest most can't | Moderated tests: about 5 users per iterative round, 10–20 for components every app inherits [faulkner-2003] | none |
| 18 | Card-sort and tree-test sample sizes | They rest on one dataset [nielsen-2004-cardsort] | 15–20 participants for card sorts, then a tree test | navigation of any larger app |
| 19 | Do ARIA ID references work across shadow DOM? | Not verified; custom elements carry no semantics [html-custom-elements-2026] [dasilva-2026] | No shadow DOM for form components until checked | engineering spike |
| 20 | How long should the change highlight last? | Change blindness shows that a change needs a visible transient to be noticed [rensink-1997]; no study gives a duration | A 1 s fade (`--ds-motion-duration-highlight`, P4.5) | tablekeeper htmx swaps, gridelle recalculation |
| 21 | Does order make dense tool screens look good without removing content? | Complexity splits into amount, organisation and noise [miniukovich-2014] [pieters-2010], but no study tests expert tools; nearly all aesthetics evidence is websites [schlamann-2026] | Cut noise, not content; align to one grid (P13.1, P13.2) | gridelle, retrotracker: VisAWI-S on a noisy vs an ordered version of the same screen |
| 22 | How do our existing apps score on visual appeal? | No baseline; the 4.5 target comes from websites [hirschfeld-2015] | Target 4.5 out of 7 on VisAWI-S (P13.10) | each app's next usability round |
| 23 | How long should a tooltip wait before opening? | No source in the map sets a delay; [grossman-2010] studied content, not timing | 500 ms on hover, none on keyboard focus, none for the next tooltip within 300 ms ([Tooltip](../components/README.md#tooltip)) | gridelle, retrotracker toolbars |
| 24 | Do the command palette's matching rules find what experts type? | [bota-2018] shows re-finding dominates; no source sets how prefix, keyword and near-miss matches should rank | Start of name, start of a word, part of a word, keyword, letters in order, one letter wrong, with recent commands first on a tie ([Command palette](../components/README.md#command-palette)) | gridelle, retrotracker: log the queries that end without a run |
| 25 | Do buttons with a quiet edge and a small shadow stay easy to recognise as buttons? | [wcag22-understanding-nontext-2026] says a labelled button needs no boundary and that one can help some users; the map holds no controlled study of edges or shadows as cues for pressing | A quiet edge, the lightest fill and a small shadow on buttons and selects; the strong outline under `prefers-contrast: more` ([Button](../components/README.md#button)) | each app's next usability round: watch for missed buttons |
| 26 | Does a side column of short lists, or two sections side by side, serve users better than one long column on a wide window? | [coursaris-2012] and [fessenden-2018] speak for using the width, [buscher-2009] says the right side is looked at later. No source in the map tests a side column or two columns as such | Short lists in a side column from 1600 px, two sheets side by side from 1600 px, one column below that (P7.16) | each app's next usability round: time to find a section, and whether the side column is missed |
| 27 | Can a first-time user tell which picture or tool is chosen from a tint and a heavier name alone, and does a toggle held down with a shadow inside read as on? | The toggle studies judged one toggle at a time [giwa-2026] [kuric-2022], and design systems disagree on drawing a radio button on cards [salt-selectable-card-2026] [patternfly-card-2026] | Quiet items take a tint and a heavier or darker name, and button-like ones a tint, an edge and a shadow inside (P13.13) | mapmaker's Objects palette and tool rail, with interaction research |

## 2. Decide by convention

No study found settles these, and none is likely to soon. Pick a value, record it as a convention (level D) in the decision log, and keep it stable.

- **Sentence case** for UI text [govuk-style-guide-2026].
- **The spacing scale.** The 8 px grid is convention, not evidence [google-2026-grids].
- **Numbers in tables:** right or decimal alignment, tabular figures [ehrenberg-1977].
- **Zebra striping:** optional. No consistent benefit in the one peer-reviewed study [enders-2007]; small gains under time pressure in follow-ups [enders-2008].
- **Tooltip show and hide delays:** no primary evidence.
- **Marking fields required or optional:** only colour versus asterisk has been tested [pauwels-2009].
- **Input masks and `inputmode`:** no peer-reviewed evidence.
- **Error message tone.** GOV.UK bans "sorry" and "please" [govuk-error-message-2026]; older form guidelines advise politeness [seckler-2014].
- **Disabling submit.** Disable it only while a request is in flight; otherwise prefer explaining why an action isn't available [govuk-button-2026] [seckler-2014].
- **The contrast gate.** The WCAG 2 ratio is the enforceable measure; it is a derivation, not an experimental optimum [wcag22-understanding-contrast-2026]. Treat APCA as information only: it has no independent validation [somers-2022], and WCAG 3 hasn't chosen an algorithm [wcag3-draft-2026].
- **What "reduced motion" removes:** remove movement, keep opacity fades [mediaqueries5-2026].
- **The palette colour space.** Build palettes in OKLCH; its benefits for UI are argued, not measured [css-color-4-2026].
- **Filled controls in the dark theme** use a light step with dark text, for accent and danger alike. That keeps them at 3:1 against the dark page in every state (P8.1).
- **Corner radii and shadows** are part of each app's identity, not evidence (P12.2).
- **Typeface thresholds.** The aperture, stroke-contrast, distinctness and squareness thresholds in [`tokens/typefaces.md`](../tokens/typefaces.md) sit at gaps in our own measurements. The heading pairing (a humanist body face with a squarish grotesque for large headings) is a judgement about identity, not a research finding (P8.7, P12.2).
- **One-thing-per-page forms.** GOV.UK's rationale is reasoning without published data [govuk-form-structure-2016], and survey experiments found no breakoff gain from paging [mavletova-2015]. Decide per flow.

## 3. Stop citing these

| Claim | What the evidence says | See |
|---|---|---|
| "Menus should have 7±2 items" | Miller's paper is about absolute judgement and immediate memory span, not menus. Pure capacity is about 4 chunks. Grouped, broad menus beat deep ones. | [miller-1956] [cowan-2001] [larson-1998] [paap-1986] |
| "Attention span is 8 seconds, less than a goldfish" | No traceable research behind it. | [maybin-2017] |
| "Doherty threshold: 400 ms" | The cited 1982 IBM brochure doesn't contain the number. | [doherty-1982] |
| "0.1 / 1 / 10 s are measured thresholds" | They are expert synthesis from one line of sources. For continuous input, about 60 ms is perceptible. | [miller-1968] [card-1991] [nielsen-1993-response] [forch-2017] |
| "It takes 23 minutes to refocus after an interruption" | Not a result of the study usually cited, and no primary source was verified. | [mark-2008] |
| "40% of interrupted tasks are never resumed" | Quoted in this paper from earlier work; not its own result. | [czerwinski-2004] |
| "Users decide in 50 ms and leave" | The 50 ms study measured visual-appeal ratings, not trust or leaving. | [lindgaard-2006] |
| "Users read only 20–28% of the words" | An upper bound reanalysed from time on page, not measured reading. | [weinreich-2008] |
| "Lay pages out in an F-pattern" | The F-pattern is a failure mode of unformatted text, not a template. | [pernice-2017] |
| "All caps is 10–14% slower" | That figure was confounded by text width. The controlled cost is about 5% for sentences, and short labels aren't affected. | [perea-2017] [arditi-2007] |
| "35% of adults have vestibular disorders" | The figure comes from a balance test in US adults aged 40 and over, not from sensitivity to screen motion. | [agrawal-2009] |
| Green/yellow/red thumb-zone heatmaps as measured data | They are practitioner illustrations. Measured reach depends on hand size, device and grip. | [hoober-2013] [bergstrom-lehtovirta-2014] |
| "Dyslexia fonts help" | Controlled studies found no benefit. Size and spacing help. | [kuster-2017] [rello-2016] |
| "Design systems make teams 47% faster" | The figure comes from 8 developers at one consultancy. | [sparkbox-2021] |
| "97% of sites use dark patterns" | That was a sample of 75 popular sites and apps. A crawl found them on a minority of about 11K shopping sites. | [lupianez-villanueva-2022] [mathur-2019] |
| "Icons must reach 67% / 85% comprehension (ISO)" | ISO 9186-1 leaves pass scores to the committees. The quoted values weren't verified. | [iso9186-1-2014] |
| "5 users find 85% of problems" | That is an average. A given set of 5 users found 55–99%. | [nielsen-1993-problems] [faulkner-2003] |
| "4.5:1 contrast was derived experimentally" | It is 3:1 × 1.5, from expert reasoning. | [wcag22-understanding-contrast-2026] |

## 4. Watch these

- **WCAG 3 contrast.** The algorithm is still "to be determined" in the September 2026 draft [wcag3-draft-2026].
- **EN 301 549 V4.1.1** (September 2026) aligns with WCAG 2.2. Whether it has been cited in the EU Official Journal wasn't checked [en301549-2026].
- **The Digital Fairness Act.** The Commission's proposal COM(2026)1100 (11 November 2026) would ban interfaces that distort consumer behaviour. It is in the early stages in Parliament [dfa-2026].
- **WebAIM surveys.** Screen-reader market share shifts between waves: JAWS was 41% of primary use in early 2024 [webaim-2024-srsurvey] and 55% in Survey #11 (2026). Pick the test matrix from our own users.
- **Living guidance pages** (GOV.UK, ARIA APG, Apple HIG, Material) change without version numbers. Re-verify an entry before using it for a new decision.

## 5. Sources to add once verified

**No abstract or full text could be read, so these were left out:**

| Topic | Sources |
|---|---|
| Navigation | Kiger 1984 (*IJMMS* 20(2), doi:10.1016/s0020-7373(84)80018-8); Tullis & Wood 2004 (card-sort sample size, UPA); Rogers & Chaparro 2003 (breadcrumbs) |
| Expert use | Carroll & Rosson 1987 (paradox of the active user); Scarr et al. 2011 (dips and ceilings / Blur); Scarr 2012 |
| Response time | Ng et al. 2012; Jota et al. 2013; Deber et al. 2015 (touch latency); Bi & Zhai 2016; Attig 2017 |
| Typography | Beier & Larson 2010, *Design improvements for frequently misrecognized letters* (*Information Design Journal* 18(2), doi:10.1075/idj.18.2.03bei; the DOI resolves, but the publisher returned 403). It would back the distinct-characters criterion in [`tokens/typefaces.md`](../tokens/typefaces.md) |
| Layout | Parush et al. 1998; Ngo et al. 2003; Miniukovich & De Angeli 2015; Tuch et al. 2009; Bernard et al. 2003; Dyson & Haselgrove 2001 (reported here through [dyson-2004]); Cockburn, Karlson & Bederson 2009, *A review of overview+detail, zooming, and focus+context interfaces* (*ACM Computing Surveys* 41(1), doi:10.1145/1456650.1456652; verified on Crossref, but the abstract reports no results, and the evidence for list-detail layouts is in the full text) |
| Evaluation | Tullis et al. 2002 (lab vs remote); Bangor et al. 2009 (SUS adjective scale) |
| Visual aesthetics | Metadata confirmed, abstract not readable: Minge & Thüring 2018 (halo effects, doi:10.1016/j.ijhcs.2017.07.007); Ngo, Teo & Byrne 2003 (layout aesthetics measures, doi:10.1016/S0020-0255(02)00404-8); Bauerly & Liu 2006 (doi:10.1016/j.ijhcs.2006.01.002); Tuch, Bargas-Avila & Opwis 2010 (symmetry, doi:10.1016/j.chb.2010.07.016); Bonnardel, Piolat & Le Bigot 2011 (website colour, doi:10.1016/j.displa.2010.12.002); Labrecque & Milne 2012 (doi:10.1007/s11747-010-0245-y); Hurlbert & Ling 2007 (doi:10.1016/j.cub.2007.06.022); Song & Schwarz 2008 (font fluency, doi:10.1111/j.1467-9280.2008.02189.x). Not found or not readable: Grishin & Gillan 2019 (*Journal of Usability Studies* 14(2), repeated use); Larson & Picard 2005; Brumberger 2003. |
| Consistency | Kellogg 1987; Polson 1988 |
| Interruptions and warnings | Bailey & Konstan 2006; Egelman et al. 2008; Anderson et al. 2015/2016; Shneiderman 1982 |
| Microcopy | Trudeau 2012; Deniz & Durdu 2018 |
| Books (confirmed to exist, not read) | Tinker 1963, *Legibility of Print*; Ware, *Information Visualization*; Jarrett & Gaffney, *Forms that Work* |

**Verified but cut for length (easy to add):** Chi et al. 2001 (information scent); Landauer & Nachbar 1985; Thomas & Calder 2001; Munzner 2014; Few 2012; Bösch et al. 2016; Conti & Sobiesk 2010; Czaja et al. 2019; Findlater et al. 2013 (doi:10.1145/2470654.2470703, touch narrows the age gap in pointing); Fogg et al. 2003 (doi:10.1145/997078.997097, credibility cues); Hartman & Gorichanaz 2026 (doi:10.1145/3805689.3812259, accessibility overlays); Microsoft Inclusive Design toolkit.
