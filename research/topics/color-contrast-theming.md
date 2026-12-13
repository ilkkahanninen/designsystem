# Colour, contrast and theming

> Scope: contrast ratios and where they come from, APCA and the WCAG 3 drafts, light vs dark polarity, colour vision deficiency, colour as a carrier of meaning, and perceptual colour spaces for building palettes. Related: [typography-readability](typography-readability.md) · [accessibility-inclusive](accessibility-inclusive.md) · [data-tables-dataviz](data-tables-dataviz.md) · [layout-hierarchy-density](layout-hierarchy-density.md) · [icons-labels-imagery](icons-labels-imagery.md)

## What the evidence supports
- **WCAG 2.2 AA ratios are the floor, checked on tokens.** Text needs 4.5:1, and large text (≥18pt, i.e. 24px, or ≥14pt bold, i.e. ~18.7px) needs 3:1. States, meaningful graphics and the boundaries that identify a control (a text box's outline, a checkbox) need 3:1. A labelled button's edge needs none ([wcag22-understanding-nontext-2026]). For small or thin text in dense tools, aim for the AAA 7:1. The 4.5:1 figure comes from 3:1 (ISO/ANSI) × 1.5 for 20/40 acuity: engineering reasoning, not a screen-reading experiment. [wcag22-2023] (Normative) [wcag22-understanding-contrast-2026] (D)
- **Don't gate on APCA or any "WCAG 3 contrast" yet.** The September 2026 WCAG 3 draft says the contrast algorithm is "yet to be determined". APCA is published by its author and has no independent peer-reviewed validation that we found. Use it as an advisory second check, mainly for dark themes, and keep the contrast function swappable in the theme studio. [wcag3-draft-2026] [somers-2022] (D)
- **Make light (dark-on-light) the default for reading- and detail-heavy surfaces.** In proofreading and legibility tasks, positive polarity beats negative for younger and older adults. The gap widens as text gets smaller and is largest in dark rooms. It appears to come from higher screen luminance (smaller pupils), not from polarity as such. [piepenbrock-2013-age] [piepenbrock-2013-size] [buchner-2009] [dobres-2017] (B, replicated across studies)
- **Ship dark as a full, user-selected theme, not as the default and not as an afterthought.** The best polarity varies by person and often differs from the preferred one. Dark mode lowered measured visual fatigue in one lab study. Persist the user's choice, respect `prefers-color-scheme`, and in dark themes raise the minimum text size/weight tokens instead of copying the light-theme scale. [while-2024] [xie-2024] [piepenbrock-2013-size] (B)
- **Never encode meaning by hue alone.** About 8% of European men (0.4% of women) and 4–6.5% of Chinese and Japanese men have red-green deficiency. Status colours (error/success/warning), meter zones and cable/track colours must differ in lightness and carry a second cue: icon, text, shape or pattern. [wcag22-2023] (Normative) [birch-2012] (A)
- **Test palettes with a CVD simulator that covers anomalous trichromacy, not only dichromacy.** Build the check into the theme studio. [machado-2009] (B)
- **Use colour coding where users search by that attribute, and nowhere else on dense screens.** Colour codes beat achromatic codes in some search and identification tasks and hurt in others. Decorative colour competes with meaningful codes and adds clutter. [christ-1975] (A) [rosenholtz-2007] (B)
- **Build ramps in OKLCH, then verify contrast in WCAG terms.** OkLCh has better hue linearity and lightness uniformity than HSL or CIE LCH, so even L steps make predictable tone scales (`--gray-100…900`). But OkLCh L is not WCAG relative luminance, so every text/background pair still needs a ratio check. [css-color-4-2026] (D)

## Sources

### Contrast requirements and their basis

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C (2023). W3C Recommendation, 5 October 2023; current edition 12 December 2024. [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** 1.4.1 Use of Color (A): colour is not the only visual means of conveying information, indicating an action, prompting a response or distinguishing an element. 1.4.3 Contrast (Minimum) (AA): 4.5:1 for text; 3:1 for large-scale text (≥18 pt, or ≥14 pt bold). 1.4.6 Contrast (Enhanced) (AAA): 7:1 and 4.5:1. 1.4.11 Non-text Contrast (AA): 3:1 against adjacent colours for the visual information needed to identify UI components and their states, and for graphical objects needed to understand content.
- **For the design system:** Every semantic colour pair (`--text-*` on `--surface-*`, `--border-control` on `--surface-*`, focus ring on all surfaces) gets an automated ratio test in both themes. Disabled components are exempt under the SC, but they still need to be recognisable.
- **Caveats:** WCAG sets minimums. Computed ratios ignore font weight and anti-aliasing, so thin fonts can pass on paper and still read faint.

#### [wcag22-understanding-contrast-2026] Understanding Success Criterion 1.4.3: Contrast (Minimum)
- **Source:** W3C WAI (updated 16 November 2026). Understanding WCAG 2.2. [w3.org/WAI/WCAG22/Understanding/contrast-minimum.html](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- **Type / level:** standard (informative companion) · **D** · open
- **Findings:** Explains where the ratios come from. 3:1 is the minimum recommended by ISO 9241-3 and ANSI/HFES 100-1988 for standard vision. 4.5:1 multiplies that by 1.5, for the contrast-sensitivity loss associated with 20/40 acuity (citing Arditi & Faye). 7:1 applies the same logic to 20/80. Contrast is luminance-based, so hue is excluded. Computed values must not be rounded (4.499:1 fails). Thin fonts can render fainter than their CSS colour because of anti-aliasing.
- **For the design system:** Treat 4.5:1 as a hard floor, and add margin (target ≥7:1) for text under ~14px or weights below 400.
- **Caveats:** The ratios are derived from older standards and one acuity–contrast relationship. No screen-reading experiment validates 4.5:1, and the document says nothing specific about dark themes.

#### [wcag22-understanding-nontext-2026] Understanding Success Criterion 1.4.11: Non-text Contrast
- **Source:** W3C WAI. Understanding WCAG 2.2. [w3.org/WAI/WCAG22/Understanding/non-text-contrast.html](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- **Type / level:** standard (informative companion) · **D** · open
- **Findings:** Explains what the 3:1 for user interface components covers. The criterion "does not require that controls have a visual boundary indicating the hit area". A control with visible content, such as a button's text or icon, needs no border, and a button with text and no boundary is given as a pass. A boundary needs 3:1 when it is what identifies the control: a text input's border or underline, or an input set apart only by its background. Inactive components are exempt. Authors are still encouraged to delineate all controls, to help people with cognitive disabilities recognise them, and a contrasting border "can nevertheless make the button easier for some users to identify".
- **For the design system:** Hold the outlines of text boxes, selects, checkboxes and radios to 3:1 (`border.control`). A labelled button's edge has no minimum and can be quiet (`border.button`). Keep some visible edge on buttons, and restore the strong outline under `prefers-contrast: more` and in forced-colours mode.
- **Caveats:** Informative. The page cites no study for the encouragement to keep boundaries, and the map holds no controlled study of button borders and recognition. Read through a fetch that returned the first two thirds of the page verbatim. The quotes are from that part.

#### [wcag3-draft-2026] W3C Accessibility Guidelines (WCAG) 3.0
- **Source:** W3C (2026). W3C Working Draft, 10 September 2026. [w3.org/TR/wcag-3.0](https://www.w3.org/TR/wcag-3.0/)
- **Type / level:** standard (draft) · **D** · open
- **Findings:** "Text contrast sufficient (minimum)" is at Developing status and reads "meets @@[contrast measure to be determined]". The editor's note says the algorithm is yet to be determined and is assumed to include a size/weight factor. A separate requirement may be needed if red/green CVD is not handled. The draft also includes "Hue not relied on" and "Graphical object contrast sufficient".
- **For the design system:** Do not adopt any contrast method as "WCAG 3 compliant". Structure the theme studio so the contrast function can be replaced when WCAG 3 settles.
- **Caveats:** A working draft: the draft says it is "inappropriate to cite as other than a work in progress".

#### [somers-2022] APCA in a Nutshell
- **Source:** Somers, A. (Myndex Perception Research) (2022). APCA documentation. [git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html)
- **Type / level:** practitioner article (method author's documentation) · **D** · open
- **Findings:** APCA outputs a lightness contrast Lc (0 to ~105), described as perceptually uniform and polarity-aware. Suggested minimums:
  - Lc 90 preferred for body text, and Lc 75 the minimum for body columns.
  - Lc 60 for other readable text, and Lc 45 for large or heavy text and detailed icons.
  - Lc 30 for placeholder or disabled text and large solid icons.
  - Lc 15 for dividers.

  Each level is tied to size/weight pairs (e.g. Lc 75 at 18px/400). The page claims WCAG 2 overstates contrast for dark colours and "cannot be used for guidance designing dark mode", and calls APCA "the candidate contrast method for the future WCAG 3".
- **For the design system:** A useful advisory check for dark themes. Its size/weight lookup is a good model for binding colour tokens to type tokens.
- **Caveats:** Self-published by the method's author. The current WCAG 3 draft does not name it ([wcag3-draft-2026]). A W3C Silver issue ([w3c/silver#574](https://github.com/w3c/silver/issues/574), Dec 2021) asked for an independent validation process, and the author replied that peer review would follow completion. We found no independent peer-reviewed validation.

### Polarity: light vs dark

#### [buchner-2009] The advantage of positive text-background polarity is due to high display luminance
- **Source:** Buchner, A., Mayr, S., & Brandt, M. (2009). *Ergonomics*, 52(7), 882–886. doi:[10.1080/00140130802641635](https://doi.org/10.1080/00140130802641635)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Polarity and overall display luminance were varied independently. With overall luminance equal, there was no positive-polarity advantage. Only luminance mattered: brighter displays gave better performance.
- **For the design system:** The light-mode advantage comes from emitted light, not from dark-on-light as such. Dark themes are at their worst with small, thin, low-luminance text.
- **Caveats:** One short experiment on 2009 LCDs. Earlier work by the same group (Buchner & Baumgartner, 2007) found the polarity effect held in both dark and office lighting.

#### [piepenbrock-2013-age] Positive display polarity is advantageous for both younger and older adults
- **Source:** Piepenbrock, C., Mayr, S., Mund, I., & Buchner, A. (2013). *Ergonomics*, 56(7), 1116–1124. doi:[10.1080/00140139.2013.790485](https://doi.org/10.1080/00140139.2013.790485)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Younger and older adults did an acuity test and a proofreading task in black-on-white or white-on-black. Positive polarity gave better performance in both age groups. Lens scatter in older eyes did not reverse the effect.
- **For the design system:** Default to dark-on-light for proofreading-like work: form review, code, tables, patch parameter lists.
- **Caveats:** Pure black/white, with no ambient-light manipulation.

#### [piepenbrock-2013-size] Positive Display Polarity Is Particularly Advantageous for Small Character Sizes
- **Source:** Piepenbrock, C., Mayr, S., & Buchner, A. (2013, online; print 2014). *Human Factors*, 56(5), 942–951. doi:[10.1177/0018720813515509](https://doi.org/10.1177/0018720813515509)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Proofreading in black-on-white or white-on-black at 8, 10, 12 and 14 pt (0.22°–0.34°). Positive polarity was better, and the advantage grew linearly as characters got smaller. The authors advise against negative polarity with small fonts.
- **For the design system:** Dense tools with small text benefit most from a light theme. In a dark theme, raise `--font-size-min` and avoid weights below 400.
- **Caveats:** Pure black/white. Modern dark themes use grey surfaces and off-white text, which was not tested.

#### [dobres-2017] Effects of ambient illumination, contrast polarity, and letter size on text legibility under glance-like reading
- **Source:** Dobres, J., Chahine, N., & Reimer, B. (2017). *Applied Ergonomics*, 60, 68–73. doi:[10.1016/j.apergo.2016.11.001](https://doi.org/10.1016/j.apergo.2016.11.001)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Glance legibility thresholds were measured for two text sizes, both polarities and two ambient lights (near-dark vs daylight-like). Negative polarity in dark surroundings was worst. Positive polarity in the dark, and all conditions in bright light, were significantly better. The authors attribute this to pupil constriction under brighter light.
- **For the design system:** Do not justify dark mode as "more legible at night". It is the condition where it loses most. Pair dark themes with larger sizes.
- **Caveats:** Automotive glance task (lexical decision). Conflicts with Buchner & Baumgartner (2007) on whether ambient light matters.

#### [gazit-2025] The dark side of the interface: examining the influence of different background modes on cognitive performance
- **Source:** Gazit, T., Tager-Shafrir, T., Zhong, H.-X., Hung, P. C. K., & Cheung, V. (2025). *Ergonomics*, 69(5), 828–841. doi:[10.1080/00140139.2025.2483451](https://doi.org/10.1080/00140139.2025.2483451)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 173 participants online answered 16 non-verbal reasoning items, half in light mode and half in dark mode (counterbalanced versions). Scores were higher in light mode (4.92 vs 4.55 out of 8; ηp² = .05). Younger adults outperformed older adults in light mode, and most women preferred light mode.
- **For the design system:** Recent support for light as the default for problem-solving screens.
- **Caveats:** Uncontrolled devices, brightness and lighting. Visual puzzles, not reading. Snowball sample and a small effect.

#### [while-2024] Dark Mode or Light Mode? Exploring the Impact of Contrast Polarity on Visualization Performance Between Age Groups
- **Source:** While, Z., & Sarvghad, A. (2024). *2024 IEEE Visualization and Visual Analytics (VIS)*, 211–215. doi:[10.1109/vis55277.2024.00050](https://doi.org/10.1109/vis55277.2024.00050)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** 134 crowdsourced participants (69 under 60, 66 aged 60+) did analysis tasks on bar, line and scatter charts in both polarities. The better polarity varied by individual, with comparable proportions benefiting from each, and it often did not match the preferred one. Polarity affected time about as much as chart type (~36% average difference). The pattern did not change with age.
- **For the design system:** Charts, meters and data grids must be designed and tested in both themes with equal care.
- **Caveats:** Short paper, online, uncontrolled displays.

#### [xie-2024] Effects of Screen Color Mode and Color Temperature on Visual Fatigue under Different Ambient Illuminations
- **Source:** Xie, X., Yu, S., & Chen, D. (2024). *International Journal of Human–Computer Interaction*, 41(2), 821–833. doi:[10.1080/10447318.2024.2305982](https://doi.org/10.1080/10447318.2024.2305982)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** 36 participants viewed light vs dark mode at 2800/4500/6500 K colour temperature under 450 lux and 3 lux. Measures were blink rate, pupil size and ratings. Dark mode gave lower visual fatigue at both light levels, and 2800 K was most fatiguing.
- **For the design system:** Supports offering dark mode for long sessions and dim rooms on comfort grounds.
- **Caveats:** Fatigue measures, not task performance. Short sessions and a small sample. Points the opposite way to the performance studies above.

### Colour vision deficiency and colour as meaning

#### [birch-2012] Worldwide prevalence of red-green color deficiency
- **Source:** Birch, J. (2012). *Journal of the Optical Society of America A*, 29(3), 313–320. doi:[10.1364/josaa.29.000313](https://doi.org/10.1364/josaa.29.000313)
- **Type / level:** review of population surveys · **A** · abstract only
- **Findings:** Large random population surveys put inherited red-green deficiency at about 8% of European Caucasian men and 0.4% of women, and 4–6.5% of men of Chinese and Japanese ethnicity. Prevalence appears to be rising in men of African ethnicity and in areas settled by migrants.
- **For the design system:** Expect about 1 in 12 male users to be red-green deficient. Red/green-only distinctions (clip on/off, error/success, VU meter zones) need a lightness difference plus a non-colour cue.
- **Caveats:** Inherited red-green only. Tritan and acquired deficiencies (more common with age) are excluded.

#### [machado-2009] A Physiologically-based Model for Simulation of Color Vision Deficiency
- **Source:** Machado, G. M., Oliveira, M. M., & Fernandes, L. A. F. (2009). *IEEE Transactions on Visualization and Computer Graphics*, 15(6), 1291–1298. doi:[10.1109/tvcg.2009.113](https://doi.org/10.1109/tvcg.2009.113)
- **Type / level:** peer-reviewed experiment (model + validation) · **B** · abstract only
- **Findings:** A CVD simulation based on stage theory and electrophysiological data. It is the first model to handle normal vision, anomalous trichromacy and dichromacy in one framework. It was validated experimentally with colour-vision-deficient and normal observers.
- **For the design system:** Use a Machado-based simulator, at several severities, in the theme studio's palette check and in visual regression snapshots.
- **Caveats:** Simulation shows what is discriminable, not what people experience. Sample sizes are not in the abstract. Brettel, Viénot & Mollon (1997) is the older dichromat-only model.

#### [christ-1975] Review and Analysis of Color Coding Research for Visual Displays
- **Source:** Christ, R. E. (1975). *Human Factors*, 17(6), 542–570. doi:[10.1177/001872087501700602](https://doi.org/10.1177/001872087501700602)
- **Type / level:** quantitative literature review · **A** · abstract only
- **Findings:** Analysed 42 studies (1952–1973) comparing colour codes with achromatic codes for visual search and identification. Colour "may be a very effective performance factor under some conditions" but "can be detrimental under others". The review derives tentative conditions and a design guide.
- **For the design system:** Reserve hue for attributes users actually search or filter by (status, track/layer type, selection). Keep chrome neutral so those codes stand out.
- **Caveats:** Old displays and tasks. The specific conditions are in the paywalled full text.

### Building palettes

#### [css-color-4-2026] CSS Color Module Level 4
- **Source:** Atkins Jr., T., Lilley, C., & Verou, L. (eds.) (2026). W3C Candidate Recommendation Draft, 7 December 2026. [w3.org/TR/css-color-4](https://www.w3.org/TR/css-color-4/)
- **Type / level:** standard (browser spec) · **D** · open
- **Findings:** Defines `lab()`/`lch()` (CIE) and `oklab()`/`oklch()` (Oklab, Ottosson 2020). It states that Oklab was produced by numerical optimisation over a large dataset of visually similar colours, and has better hue linearity, hue uniformity and chroma uniformity than CIE LCH. It shows that equal HSL hue steps look unequal, while OkLCh steps are closer to even.
- **For the design system:** Author tone ramps in `oklch()` with evenly spaced L, and generate dark-theme ramps by remapping L. Then run the WCAG ratio test on every pair, because OkLCh L and WCAG relative luminance differ.
- **Caveats:** A specification, not evidence. Uniformity claims come from colour-science datasets, not UI studies.

## Contested / thin evidence
- **Is 4.5:1 right?** The ratio is a derivation ([wcag22-understanding-contrast-2026]), not an experimental optimum. APCA claims WCAG 2 overstates contrast for dark pairs ([somers-2022]), but no independent validation exists, and WCAG 3 has not chosen an algorithm ([wcag3-draft-2026]). For now WCAG 2 remains the only enforceable measure.
- **Dark mode:** performance studies mostly favour light: [piepenbrock-2013-age], [piepenbrock-2013-size], [dobres-2017], [gazit-2025]. Some comfort measures favour dark ([xie-2024]). Per-person optima vary ([while-2024]). Most performance studies used pure black/white at fixed luminance, unlike modern grey-on-charcoal dark themes. A good candidate for our own tests in the tracker and patch editor.
- **Ambient light:** [dobres-2017] found negative polarity worst in the dark. Buchner & Baumgartner (2007) found the polarity effect independent of ambient light. [buchner-2009] says luminance, not polarity, drives it.
- **CVD simulation fidelity:** models approximate discriminability ([machado-2009]). Validation samples are small, and acquired or tritan deficiencies are poorly covered ([birch-2012] covers only inherited red-green).
- **Perceptual colour spaces:** OKLCH's advantages are documented by its spec and author ([css-color-4-2026]). We found no UI-specific evaluation showing better palettes or outcomes.
- **Colour coding:** the 42-study review ([christ-1975]) shows benefits are conditional. Modern evidence on how many categorical colours a dense tool can carry belongs with [data-tables-dataviz](data-tables-dataviz.md).
