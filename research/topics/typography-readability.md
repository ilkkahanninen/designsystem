# Typography and readability

> Scope: type size, line length, line and letter spacing, typeface choice, letter case, pixel fonts, dyslexia and user text overrides, for reading on screens. Related: [color-contrast-theming](color-contrast-theming.md) · [layout-hierarchy-density](layout-hierarchy-density.md) · [accessibility-inclusive](accessibility-inclusive.md) · [content-microcopy](content-microcopy.md) · [data-tables-dataviz](data-tables-dataviz.md)

## What the evidence supports
- **Size type by visual angle, and keep prose larger than tool chrome.** Reading speed is at its maximum only above a critical print size of about 0.2° x-height. On Wikipedia, comprehension was better at 18 and 26 pt than at smaller sizes. Use `--font-size-prose` ≥ 16px (18px for long-form help and docs). Let dense-tool labels go smaller, but never paragraphs. [legge-2011] (A) [rello-2016] (B)
- **Cap the prose measure at about 50–75 characters.** For example, `--measure: 66ch`, with a hard ceiling of 80 characters for blocks of text. On screen, long lines are not read more slowly, but comprehension and comfort favour moderate lines. [dyson-2004] (B) [wcag22-2023] (Normative) [bringhurst-1992] (D)
- **Use middling line height and never lock text boxes.** Ship line height around 1.4–1.5 for prose. Line spacing of 0.8 and 1.8 both hurt readability. Every component must survive user overrides of line height 1.5, paragraph spacing 2×, letter spacing 0.12em and word spacing 0.16em, and 200% text resize, without clipping or overlap. That rules out fixed heights on text containers and px-only type tokens. [wcag22-2023] (Normative) [rello-2016] (B) [wcag22-understanding-spacing-2026] (D)
- **Pick the typeface on x-height, aperture and rendering, not on serif vs sans.** Serifs make no reliable difference. A humanist sans was more legible at a glance than a square grotesque, especially for older readers. Reading speed was 35% higher with the fastest font than with the slowest, and the best font varied from person to person. Make the reading font a theme token that users can override where reading is long. [arditi-2005] [dobres-2016] [wallace-2022] (B)
- **Avoid all caps for sentences and multi-word text. Single-word labels are a style choice, not a readability rule.** All-caps sentences cost about 5% reading time once letter width is controlled; older 10–14% figures were confounded by width. At equal font size, capitals are *more* legible at threshold. One app's "no all-caps labels" rule is safe but stricter than the evidence requires. If caps are used, apply them with CSS `text-transform`, not typed capitals, so users can override them (the WCAG 3 draft lists capitalization as a user-adjustable text style). [perea-2017] [arditi-2007] (B) [wcag3-draft-2026] (D)
- **Do not ship a "dyslexia font". Ship size and spacing controls instead.** Specialist fonts showed no benefit. Larger text and +7–14% letter spacing made readers with and without dyslexia faster. [kuster-2017] [rello-2015] (B)
- **Render pixel fonts at native size or whole multiples (thin evidence).** Pixel height and smoothing mode change small-text legibility, and hand-drawn bitmap screen fonts did well in the CRT era. No study tests non-integer scaling of bitmap fonts, so Retrotracker's rule rests on rendering logic and convention. [sheedy-2005] [boyarski-1998] (B, indirect)

## Sources

### Size and visual angle

#### [legge-2011] Does print size matter for reading? A review of findings from vision science and typography
- **Source:** Legge, G. E., & Bigelow, C. A. (2011). *Journal of Vision*, 11(5), 8. doi:[10.1167/11.5.8](https://doi.org/10.1167/11.5.8)
- **Type / level:** review (with new survey data) · **A** · open
- **Findings:** Readers with normal vision reach maximum reading speed over a 10-fold range of print size: x-heights from about 0.2° to 2°, or 1.4–14 mm at 40 cm. Below the critical print size of ~0.2°, reading slows. Tinker's 1963 data, converted to visual angle, peak at 0.21° x-height and decline at 0.15–0.19°. Print sizes in books and newspapers fall within the fluent range.
- **For the design system:** Define type tokens by x-height and expected viewing distance. By our own arithmetic (not the paper's), a CSS reference pixel is ≈0.0213° at the nominal 71 cm viewing distance. On that basis, 16px text with a 0.5 x-height ratio gives ≈0.17°, 18px ≈0.19° and 12–13px ≈0.13–0.14°. Small UI text is therefore below the critical print size for continuous reading. Use it for glanced labels and cell values, not for paragraphs, and prefer a UI face with a large x-height.
- **Caveats:** Narrative review centred on print. The critical print size is a reading-speed criterion for continuous text, not a legibility floor for single words. Real viewing distances and pixel densities vary. Low-vision readers need much larger sizes.

#### [rello-2016] Make It Big!
- **Source:** Rello, L., Pielot, M., & Marcos, M.-C. (2016). Make It Big! The Effect of Font Size and Line Spacing on Online Readability. *Proceedings of CHI 2016*, 3637–3648. doi:[10.1145/2858036.2858204](https://doi.org/10.1145/2858036.2858204)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** In an eye-tracking study, 104 participants read Wikipedia articles in Arial at 10–26 pt with line spacing of 0.8–1.8. Mean fixation duration (their readability measure) improved significantly with font size. Comprehension was significantly better at 18 and 26 pt. Line spacing had only marginal effects; the two extremes (0.8 and 1.8) impaired readability.
- **For the design system:** Reading surfaces (help, docs, release notes, long form text in admin apps) get a larger `--font-size-prose` than tool UI, and keep line height within the middle of the tested range.
- **Caveats:** One typeface on one site, in a lab. The abstract does not say how pt maps to CSS px on their setup. Larger type costs density, which dense tools cannot always afford ([tullis-1983]).

### Line length and spacing

#### [dyson-2004] How physical text layout affects reading from screen
- **Source:** Dyson, M. C. (2004). *Behaviour & Information Technology*, 23(6), 377–393. doi:[10.1080/01449290410001715714](https://doi.org/10.1080/01449290410001715714)
- **Type / level:** review · **B** · open
- **Findings:** A critical review of screen-reading studies of line length, columns, window size and line spacing. The number of characters per line (cpl) is the key variable. On screen, long lines (~100 cpl) were often read as fast as short lines, or faster. Dyson & Haselgrove (2001, *IJHCS* 54(4), doi:10.1006/ijhc.2001.0458) found better comprehension at 55 cpl than at 100 cpl, with 25 cpl in between. In other studies readers rated ~55 cpl easiest even when it was not the fastest.
- **For the design system:** A `--measure` token in the ~50–75ch range balances comprehension, comfort and scrolling. Very narrow columns bring no benefit.
- **Caveats:** A narrative, not systematic, review. The studies are small and CRT-era, and speed, comprehension and preference disagree. Findings of the 2001 paper are taken from this review because its own abstract was not accessible.

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C (2023). W3C Recommendation, 5 October 2023; current edition 12 December 2024. [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** 1.4.4 Resize Text (AA): text can be resized to 200% without loss of content or function. 1.4.12 Text Spacing (AA): no loss when users set line height to 1.5×, paragraph spacing to 2×, letter spacing to 0.12× and word spacing to 0.16× the font size. 1.4.8 Visual Presentation (AAA): a mechanism exists for user-chosen colours, width ≤80 characters, no justified text, line spacing ≥1.5 and paragraph spacing ≥1.5× line spacing.
- **For the design system:** Type tokens in `rem`, so that the user's browser font-size setting applies (this is a browser behaviour, not a WCAG requirement). No fixed `height` on text-bearing components (Button, Badge, Tab, table cells). Add a text-spacing override test in component CI. Default `text-align: start`, never `justify`, for prose.
- **Caveats:** These are minimums. 1.4.12 requires that overrides do not break the layout; it does not require shipping those values.

#### [wcag22-understanding-spacing-2026] Understanding Success Criterion 1.4.12: Text Spacing
- **Source:** W3C WAI (updated 16 November 2026). Understanding WCAG 2.2. [w3.org/WAI/WCAG22/Understanding/text-spacing.html](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
- **Type / level:** standard (informative companion) · **D** · open
- **Findings:** The metrics are said to rest mainly on McLeish (2007), a study of letter spacing in young readers with low vision. Reading speed rose from 0.04 to 0.25 em of extra spacing and flattened near 0.20 em. Wayne Dick translated the results into the adopted values. Roughly 480 languages and scripts were checked.
- **For the design system:** Treat the 1.4.12 values as stress-test overrides for components, not as shipped defaults.
- **Caveats:** Informative. The research base for the exact numbers is one small low-vision study plus expert translation.

#### [bringhurst-1992] The Elements of Typographic Style
- **Source:** Bringhurst, R. (1992; 2nd ed. 1996; v4.0 2012). Hartley & Marks. Library record: [Internet Archive, 1996 edition](https://archive.org/details/isbn_9780881791327)
- **Type / level:** book · **D** · book
- **Findings:** Rule 2.1.2, "Choose a comfortable measure": 45–75 characters is widely regarded as satisfactory for a single-column page set in a serif text face at text size. The 66-character line is "widely regarded as ideal", and 40–50 characters suits multi-column work.
- **For the design system:** This is the convention behind a ~66ch `--measure`. It agrees with [dyson-2004]'s comprehension results and WCAG 1.4.8's 80-character ceiling.
- **Caveats:** A print convention with no cited experiments. The quote was checked against webtypography.net §2.1.2, which reproduces the text.

### Typeface and individual differences

#### [arditi-2005] Serifs and font legibility
- **Source:** Arditi, A., & Cho, J. (2005). *Vision Research*, 45(23), 2926–2933. doi:[10.1016/j.visres.2005.06.013](https://doi.org/10.1016/j.visres.2005.06.013)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Lower-case fonts differing only in serif size (0%, 5% or 10% of cap height) were tested for size thresholds and reading speed. 5% serifs were slightly more legible at threshold, less than the added spacing would predict. RSVP and continuous reading speeds showed no effect of serifs.
- **For the design system:** Serif vs sans is not a readability decision. Choose the UI face on x-height, width, spacing and small-size rendering.
- **Caveats:** Constructed fonts in a lab, not real font families as rendered on screen.

#### [dobres-2016] Utilising psychophysical techniques to investigate the effects of age, typeface design, size and display polarity on glance legibility
- **Source:** Dobres, J., Chahine, N., Reimer, B., Gould, D., Mehler, B., & Coughlin, J. F. (2016). *Ergonomics*, 59(10), 1377–1391. doi:[10.1080/00140139.2015.1137637](https://doi.org/10.1080/00140139.2015.1137637)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Glance legibility was measured as stimulus-duration thresholds in a lexical decision task with an adaptive staircase. A humanist sans was significantly more legible than a square grotesque, and black-on-white beat white-on-black. Typeface interacted with age, with larger differences in harder conditions.
- **For the design system:** For text read in glances (toolbars, status bars, tracker cells, map labels), prefer a humanist sans with open apertures over squared or condensed "technical" faces.
- **Caveats:** Only two typefaces, in an automotive glance context.

#### [wallace-2022] Towards Individuated Reading Experiences: Different Fonts Increase Reading Speed for Different Individuals
- **Source:** Wallace, S., Bylinskii, Z., Dobres, J., Kerr, B., Berlow, S., Treitman, R., Kumawat, N., Arpin, K., Miller, D. B., Huang, J., & Sawyer, B. D. (2022). *ACM Transactions on Computer-Human Interaction*, 29(4), 1–56. doi:[10.1145/3502222](https://doi.org/10.1145/3502222)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Crowdsourced studies with hundreds of adults reading short passages, with font size normalised by perception. Reading speed was 35% higher with the fastest font than with the slowest, with no loss of comprehension. High variability across fonts led the authors to conclude that "one font does not fit all".
- **For the design system:** There is no universally best reading font. Make the prose font family a theme token, and consider a user font setting in reading-heavy apps. Effort spent on size and spacing defaults pays off more than hunting for one optimal face.
- **Caveats:** Short "interlude" reading on participants' own devices. UI labels were not studied.

### Letter case

#### [arditi-2007] Letter case and text legibility in normal and low vision
- **Source:** Arditi, A., & Cho, J. (2007). *Vision Research*, 47(19), 2499–2505. doi:[10.1016/j.visres.2007.06.010](https://doi.org/10.1016/j.visres.2007.06.010)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** One unaltered font was shown in all upper, all lower and mixed case to normally sighted and visually impaired readers. Lower-case size thresholds were ~0.1 log unit higher than upper case. Upper case was read faster than mixed case at twice acuity size; the advantage disappeared at larger sizes.
- **For the design system:** All caps is not intrinsically less legible: at the same font size, capitals are physically larger. Tiny uppercase labels are defensible on legibility grounds.
- **Caveats:** A threshold-size task, not natural reading of UI labels. In direction it seems to conflict with [perea-2017], which measured sentence reading at normal sizes.

#### [perea-2017] Where is the locus of the lowercase advantage during sentence reading?
- **Source:** Perea, M., Rosa, E., & Marcet, A. (2017). *Acta Psychologica*, 177, 30–35. doi:[10.1016/j.actpsy.2017.04.007](https://doi.org/10.1016/j.actpsy.2017.04.007)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 20 Spanish-speaking students read 120 sentences in a monospaced font while their eyes were tracked, half in lower case and half in upper case. Upper-case sentences took about 4.6% longer, with more fixations. The cost showed in gaze durations, not first fixations. Tinker & Paterson's (1928) larger 10–14% figure was confounded, because their uppercase text took 35% more horizontal space.
- **For the design system:** No all caps for sentences, messages, tooltips or multi-word buttons. If a style uses caps for short labels, implement it with `text-transform: uppercase` on the component.
- **Caveats:** Small sample. A monospaced font removes the width confound but is atypical. 1–2 word labels were not tested.

### Pixel fonts and rendering

#### [sheedy-2005] Text Legibility and the Letter Superiority Effect
- **Source:** Sheedy, J. E., Subbaram, M. V., Zimmerman, A. B., & Hayes, J. R. (2005). *Human Factors*, 47(4), 797–815. doi:[10.1518/001872005775570998](https://doi.org/10.1518/001872005775570998)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Threshold legibility of letters and words was measured across 6 fonts, 3 font-smoothing modes, 4 sizes, 10 pixel heights and 4 stroke widths. Pixel height, font, stroke width and smoothing all had significant effects. Optimal legibility was reached at 9 pixels (reported as 10 points). Verdana and Arial were most legible, Times New Roman and Franklin least. ClearType helped some fonts, and bold helped only at the thinnest stroke. Lowercase words needed to be 10–20% larger than single letters to be equally legible.
- **For the design system:** Rendering and pixel height matter at small sizes. Test the UI face at the smallest size token on 1x displays, and keep small sizes on whole pixels. This is consistent with Retrotracker showing its pixel font only at 11px or whole multiples, though the study does not test that rule.
- **Caveats:** Threshold legibility, not reading speed or comfort. 2005 LCDs and Windows rasterisers. The abstract does not let us map "pixel height" onto an 11px bitmap face.

#### [boyarski-1998] A study of fonts designed for screen display
- **Source:** Boyarski, D., Neuwirth, C., Forlizzi, J., & Regli, S. H. (1998). *Proceedings of CHI '98*, 87–94. doi:[10.1145/274644.274658](https://doi.org/10.1145/274644.274658)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** A study of the readability of, and preferences for, fonts designed for screens. The abstract reports that two new binary (bitmap) screen fonts performed well, and that their attributes should inform default screen fonts.
- **For the design system:** Thin support that a hand-drawn bitmap font, shown at its design size, reads as well as outline fonts.
- **Caveats:** 1998, CRT at low resolution. Only the brief abstract could be read. Scaling was not tested.

### Dyslexia and user adjustments

#### [rello-2015] How to present more readable text for people with dyslexia
- **Source:** Rello, L., & Baeza-Yates, R. (2015, online; print 2017). *Universal Access in the Information Society*, 16(1), 29–49. doi:[10.1007/s10209-015-0438-8](https://doi.org/10.1007/s10209-015-0438-8)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** An eye-tracking study with 92 Spanish speakers (46 with dyslexia, 46 controls) varied colours, font size (14–26 pt), column width and character, line and paragraph spacing. Larger sizes (18–26 pt) and wider character spacing (+7% to +14%) made both groups read significantly faster. Black on white and white on black were preferred over grey variants.
- **For the design system:** Never apply negative tracking to body text. Expose size and letter-spacing settings in reading-heavy views. These changes help readers without dyslexia too.
- **Caveats:** Spanish is a transparent orthography, so the results may not transfer to English. The colour results are preferences, not performance.

#### [kuster-2017] Dyslexie font does not benefit reading in children with or without dyslexia
- **Source:** Kuster, S. M., van Weerdenburg, M., Gompel, M., & Bosman, A. M. T. (2017). *Annals of Dyslexia*, 68(1), 25–42. doi:[10.1007/s11881-017-0154-6](https://doi.org/10.1007/s11881-017-0154-6)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** In experiment 1, 170 children with dyslexia read text in Dyslexie or Arial. In experiment 2, 102 children with and 45 without dyslexia read word lists in Dyslexie, Arial and Times New Roman. Dyslexie gave no gain in speed or accuracy. Most children preferred Arial or Times, and preference was unrelated to performance.
- **For the design system:** Don't offer a "dyslexia font" as an accessibility feature. Put the effort into size, spacing and user overrides ([rello-2015], WCAG 1.4.12).
- **Caveats:** Children rather than adults. A study of OpenDyslexic (Wery & Diliberto, 2016) also found no benefit.

## Contested / thin evidence
- **How small can dense-tool text be?** The evidence covers continuous reading ([legge-2011], [rello-2016]) or threshold legibility ([sheedy-2005]). Neither directly tests 11–13px labels and cell values read in glances during expert work. This is a gap to test on our own apps.
- **Line length on screen:** speed, comprehension and preference disagree. Long lines can be fast, while ~55 cpl reads best for comprehension and comfort ([dyson-2004]). Bringhurst's 66 is a print convention ([bringhurst-1992]).
- **All caps:** the "all caps is much slower" belief traces to Tinker's 10–14%, which was confounded by text width. The controlled cost is ~5% for sentences ([perea-2017]). At small sizes capitals can be *more* legible ([arditi-2007]). No study found tests short UI labels, so that app's rule is a style choice with weak evidence either way.
- **Pixel fonts and non-integer scaling:** we found no empirical study. Support is indirect ([sheedy-2005]) or CRT-era ([boyarski-1998]). The case for whole-multiple scaling rests on rendering logic: non-integer nearest-neighbour scaling makes stroke widths uneven, and smoothing blurs the glyphs. That logic is sound, but it is D-level.
- **Spacing values:** WCAG 1.4.12's numbers rest on one low-vision study translated by an expert ([wcag22-understanding-spacing-2026]). Rello's +7–14% spacing gain is for Spanish readers ([rello-2015]). Other work cited in [perea-2017] reports a reading *cost* for extra letter spacing, so more spacing is not uniformly better for typical readers.
- **"Dyslexia fonts":** popular, but controlled studies show no benefit ([kuster-2017]).
- **Individual differences** in font speed ([wallace-2022]) are larger than most typeface-level effects. This argues for user settings over a single optimised default, which conflicts with the convention-first approach of a fixed design system.
