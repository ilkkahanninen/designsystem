# Motion and animation

> Scope: whether animation helps (mental maps, change perception), durations and easing, animated transitions, perceived waiting time, attention and distraction, motion sensitivity and vestibular disorders, reduced motion, flashing thresholds. Related: [response-time-feedback](response-time-feedback.md) · [accessibility-inclusive](accessibility-inclusive.md) · [data-tables-dataviz](data-tables-dataviz.md) · [dialogs-notifications](dialogs-notifications.md) · [design-systems-research](design-systems-research.md).

## What the evidence supports
- Use motion to keep people oriented during spatial changes: pan and zoom, scroll jumps, view switches and moved items. Animated viewpoint changes improved mental maps without slowing tasks, and animated scrolling improved speed and accuracy. [bederson-1999] [klein-2005] [heer-2007] (B)
- Do not use animation to show trends or explain processes in analysis views. Static small multiples and traces were faster and more accurate than animated trends, and many apparent wins for animation came from unequal comparisons. [robertson-2008] [tversky-2002] (B)
- Keep UI motion short and never block input. For frequent actions in the expert tools, show the result at once and mark what changed (a fading highlight), rather than playing a transition. Chart data transitions are the exception and can run near 1 s, staged. [baudisch-2006] [apple-hig-motion-2026] [heer-2007] (B)
- Use a small duration scale (about 100–300 ms for UI, longer only for large travel). Ease in-out for on-screen moves, decelerate for entering, accelerate for exiting. This is convention rather than evidence. [material3-motion-2026] [chang-1993] [apple-hig-motion-2026] (D)
- For transitions between views, reveal the incoming content early; showing the next content sooner mattered more for perceived speed than the other transition variables tested. [huhtala-2010] (B)
- Motion captures attention strongly, especially in peripheral vision. Reserve it for status changes that need notice, use small anchored motion (no travelling or scrolling motion), and stop or allow pausing anything that moves for more than 5 s. [bartram-2003] [wcag22-2023] (B)
- Honour `prefers-reduced-motion`: replace movement with instant changes or fades. Nothing may flash more than three times per second over a significant area, including tempo and step indicators in the music tracker. [mediaqueries5-2026] [wcag22-2023] [fisher-2005] (Normative)

## Sources

### Does animation help?
#### [tversky-2002] Animation: can it facilitate?
- **Source:** Tversky, B., Morrison, J. B., & Betrancourt, M. (2002). *International Journal of Human-Computer Studies*, 57(4), 247–262. doi:[10.1006/ijhc.2002.1017](https://doi.org/10.1006/ijhc.2002.1017)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** Review of research on animated versus static graphics. Where animation seemed superior, the animated and static versions were usually not equivalent: the animation carried more information or involved interactivity. Animations are often too complex or too fast to be perceived accurately, and many continuous events are thought of as sequences of discrete steps. Animation may be more effective for real-time reorientation in time and space.
- **For the design system:** Use motion for orientation (pan, zoom, view changes, items that move), not to explain processes. For explanations prefer static step sequences or user-controlled stepping.
- **Caveats:** Narrative review, mostly of instructional animations for complex systems rather than UI transitions. [heer-2007] shows clear benefits for chart transitions.

#### [bederson-1999] Does animation help users build mental maps of spatial information?
- **Source:** Bederson, B. B., & Boltman, A. (1999). *InfoVis '99 Proceedings*, 28–35. doi:[10.1109/infvis.1999.801854](https://doi.org/10.1109/infvis.1999.801854)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Animating viewpoint changes in a spatial information system (a zoomable family tree) improved users' ability to reconstruct the information space afterwards, with no penalty on task time.
- **For the design system:** Map maker and patch editor: animate pan and zoom jumps (zoom to selection, go to node) instead of cutting, and disable this under reduced motion.
- **Caveats:** Single study; sample size not in the abstract.

#### [klein-2005] Benefits of animated scrolling
- **Source:** Klein, C., & Bederson, B. B. (2005). *CHI '05 Extended Abstracts*, 1965–1968. doi:[10.1145/1056808.1057068](https://doi.org/10.1145/1056808.1057068)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Compared animated with non-animated scrolling at four animation speeds and three document types. Animated scrolling improved average task time by up to 5.3% with 300 ms animations for reading documents and by up to 24% with 500 ms for symbol documents, cut reading-task error rates by up to 54%, and improved satisfaction.
- **For the design system:** Animate programmatic jumps (page down, scroll to anchor, jump to row) with a short smooth scroll of about 300 ms; make it instant under reduced motion.
- **Caveats:** Extended abstract (short paper); paged jumps in 2005 documents, not free scrolling.

#### [heer-2007] Animated Transitions in Statistical Data Graphics
- **Source:** Heer, J., & Robertson, G. (2007). *IEEE Transactions on Visualization and Computer Graphics*, 13(6), 1240–1247. doi:[10.1109/tvcg.2007.70539](https://doi.org/10.1109/tvcg.2007.70539)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Two experiments with 24 participants: animated transitions (1.25 s and 2 s in the trials) between bar, pie, donut and scatter charts significantly improved object tracking and value-change estimation compared with static transitions in most chart types, and staged animation was significantly preferred. Design principles: keep transitions simple, stage complex ones (for example, axis rescaling before value changes), and make them as long as needed but no longer, with about 1 s cited from earlier work.
- **For the design system:** Chart components animate data updates and chart-type changes with staged transitions near 1 s, longer than UI micro-interactions; trivial updates change instantly.
- **Caveats:** Participants watched passively; durations are for complex chart changes, not routine UI.

#### [robertson-2008] Effectiveness of Animation in Trend Visualization
- **Source:** Robertson, G., Fernandez, R., Fisher, D., Lee, B., & Stasko, J. (2008). *IEEE Transactions on Visualization and Computer Graphics*, 14(6), 1325–1332. doi:[10.1109/tvcg.2008.125](https://doi.org/10.1109/tvcg.2008.125)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Compared animated trends (Gapminder Trendalyzer style) with static trace overlays and small multiples, for analysis and for presentation. Animation was fastest for presentation and enjoyed, but led to many errors. For analysis it was the least effective: both static depictions were significantly faster, and small multiples were more accurate.
- **For the design system:** Dashboards and analysis views show change over time with small multiples or traces; animation belongs only in presentation modes.
- **Caveats:** Specific to trend animation of many moving items.

#### [baudisch-2006] Phosphor: explaining transitions in the user interface using afterglow effects
- **Source:** Baudisch, P., et al. (2006). *UIST '06 Proceedings*, 169–178. doi:[10.1145/1166253.1166280](https://doi.org/10.1145/1166253.1166280)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Animated transitions help users notice changes but make them wait. Phosphor objects show the end state instantly and explain the change afterwards with an afterglow trace (for example, a slider leaves a trail showing how its knob moved). Two user studies found significant performance benefits for phosphor objects.
- **For the design system:** For frequent actions in the expert tools, show the result at once and mark what changed (a fading highlight on a moved node or changed cell) instead of a blocking animation.
- **Caveats:** Effect sizes not in the abstract.

### Attention, timing and perceived speed
#### [bartram-2003] Moticons: detection, distraction and task
- **Source:** Bartram, L., Ware, C., & Calvert, T. (2003). *International Journal of Human-Computer Studies*, 58(5), 515–545. doi:[10.1016/s1071-5819(03)00021-1](https://doi.org/10.1016/s1071-5819(03)00021-1)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Icons with simple motions (moticons) were often detected and identified better than colour and shape codes, especially in peripheral vision. In a later experiment across text-editing and game tasks, motion type dominated distraction ratings: blinking was rated least distracting, then linear, zooming, and travelling motion most distracting; a slow blink was the least reliably detected cue.
- **For the design system:** Motion is a strong attention signal on dense screens. Reserve it for status changes that need notice (a background job finished), use small anchored motion, never travelling motion, and stop after a few cycles.
- **Caveats:** Lab detection tasks with small samples (12 in the first experiment). Crossref lists the title as "Moticons:" only; the full title is taken from the article.

#### [huhtala-2010] Animated UI transitions and perception of time: a user study on animated effects on a mobile screen
- **Source:** Huhtala, J., Sarjanoja, A.-H., Mäntyjärvi, J., Isomursu, M., & Häkkilä, J. (2010). *CHI '10 Proceedings*, 1339–1342. doi:[10.1145/1753326.1753527](https://doi.org/10.1145/1753326.1753527)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** User study of animated transitions between two images on a mobile screen. Bringing up the next image earlier in the transition dominated the perception of a fast transition over the other variables examined.
- **For the design system:** Page and panel transitions should reveal incoming content early (a crossfade or short slide where the new content is visible almost at once) rather than animating the old content out first.
- **Caveats:** Short paper; perception of speed, not task performance; small mobile study.

#### [chang-1993] Animation: from cartoons to the user interface
- **Source:** Chang, B.-W., & Ungar, D. (1993). *UIST '93 Proceedings*, 45–55. doi:[10.1145/168642.168647](https://doi.org/10.1145/168642.168647)
- **Type / level:** peer-reviewed theory · **D** · abstract only
- **Findings:** Applied cartoon animation techniques to the Self user interface, arguing that static presentation conveys change poorly and that sudden screen events startle and confuse users. Techniques: attention to timing, motion blur for fast moves, objects that arrive and depart smoothly instead of materialising or vanishing, dissolves when raising overlapped objects, anticipation (a small contrary motion), and pacing the middle of a transition faster than its endpoints.
- **For the design system:** Origin of the slow-in/slow-out convention: on-screen moves use an ease-in-out curve (--ease-standard), and elements enter and leave with a short fade or scale rather than popping in.
- **Caveats:** Design paper; no controlled evaluation reported in the abstract, hence level D.

### Platform conventions for duration and easing
#### [material3-motion-2026] Easing and duration (Material Design 3)
- **Source:** Google (living document). *Material Design 3*. [m3.material.io/styles/motion/easing-and-duration/tokens-specs](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs)
- **Type / level:** design system guidance · **D** · open
- **Findings:** Defines 16 duration tokens from 50 ms (short1) to 1000 ms (extra-long4) in 50 ms steps up to 600 ms and 100 ms steps beyond, to be paired with easing tokens, and states that duration should increase with the area or distance an animation covers. Emphasized decelerate easing, cubic-bezier(0.05, 0.7, 0.1, 1), is for elements entering the screen; emphasized accelerate, cubic-bezier(0.3, 0, 0.8, 0.15), for elements leaving.
- **For the design system:** Adopt a short duration scale (for example --duration-fast 100 ms, --duration-base 200 ms, --duration-slow 300 ms; longer only for large travel), decelerate easing for entering and accelerate for exiting.
- **Caveats:** Convention, not evidence. The m3.material.io page renders client-side; token values were read from the Material Components for Android motion documentation, which mirrors it.

#### [apple-hig-motion-2026] Motion (Human Interface Guidelines)
- **Source:** Apple Inc. (living document). *Human Interface Guidelines*. [developer.apple.com/design/human-interface-guidelines/motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- **Type / level:** platform guideline · **D** · open
- **Findings:** Add motion purposefully; gratuitous or excessive animation can distract people and may make them feel disconnected or physically uncomfortable. Make motion optional and never the only way to communicate important information. Aim for brevity and precision in feedback animations. In apps, generally avoid adding motion to UI interactions that occur frequently. Let people cancel motion rather than wait for it to finish.
- **For the design system:** Motion tokens: short durations for feedback, none for high-frequency interactions (typing, row selection, toggling in the tracker), and animations must never block input.
- **Caveats:** Platform convention without published evidence; no numeric durations given. Page text read from Apple's published JSON for the page.

### Motion sensitivity, reduced motion and flashing
#### [mediaqueries5-2026] Media Queries Level 5 (W3C Working Draft, 19 February 2026), §12.1 prefers-reduced-motion
- **Source:** W3C CSS Working Group (2026). W3C, *Media Queries Level 5*, Working Draft. [w3.org/TR/mediaqueries-5](https://www.w3.org/TR/mediaqueries-5/)
- **Type / level:** standard · **Normative** · open
- **Findings:** Defines the prefers-reduced-motion media feature with values no-preference and reduce. reduce means the user has asked the system to minimise non-essential motion: an interface that removes or replaces the types of motion-based animation that trigger discomfort for people with vestibular motion sensitivity or distraction for people with attention deficits.
- **For the design system:** Every motion token gets a reduced-motion value: under reduce, movement (slide, zoom, parallax, smooth scroll) becomes an instant change or an opacity fade; non-motion feedback stays.
- **Caveats:** Working Draft status, although the feature is implemented in current browsers. It only helps users who set the OS preference; an in-app setting covers the rest.

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C Accessibility Guidelines Working Group (2023). W3C Recommendation (2023, updated 12 December 2024). [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** SC 2.2.2 (A): moving, blinking or scrolling content that starts automatically, lasts more than 5 s and is shown alongside other content needs a way to pause, stop or hide it; the same applies to auto-updating content. SC 2.3.1 (A): nothing flashes more than three times in any one-second period, unless the flashes are below the general and red flash thresholds: a general flash is a luminance change of 10% or more of maximum relative luminance (with the darker state below 0.80), and flashes pass if they cover no more than 25% of any 10° visual field, which WCAG approximates as a 341 × 256 px rectangle on a 1024 × 768 screen. SC 2.3.3 (AAA): motion animation triggered by interaction can be disabled unless essential.
- **For the design system:** Spinners and live indicators that run longer than 5 s next to other content need a pause or must stop; anything flashing faster than 3 Hz must stay small or low in luminance change; the reduced-motion mode is how we meet 2.3.3.
- **Caveats:** 2.3.3 is AAA, so it is not required for AA conformance; we adopt it through prefers-reduced-motion [mediaqueries5-2026].

#### [fisher-2005] Photic- and Pattern-induced Seizures: A Review for the Epilepsy Foundation of America Working Group
- **Source:** Fisher, R. S., Harding, G., Erba, G., Barkley, G. L., & Wilkins, A. (2005). *Epilepsia*, 46(9), 1426–1441. doi:[10.1111/j.1528-1167.2005.31405.x](https://doi.org/10.1111/j.1528-1167.2005.31405.x)
- **Type / level:** narrative review · **A** · abstract only
- **Findings:** Literature review for an expert consensus conference. Photosensitivity occurs in about 0.3–3% of the population; seizures from light stimuli in about 1 per 10,000 people (1 per 4,000 aged 5–24). Flash frequencies of 15–25 Hz are most provocative, with a range of 1–65 Hz; light-dark pattern borders and red colour also contribute.
- **For the design system:** Nothing in our apps flashes more than three times per second (see [wcag22-2023]). This covers loading indicators, alerts and especially step or beat indicators in the music tracker, which can exceed 3 Hz at fast tempos; keep such indicators small, low-contrast or non-flashing.
- **Caveats:** Review of mostly broadcast and video-game evidence; the web thresholds in WCAG are derived from broadcast guidance.

#### [agrawal-2009] Disorders of Balance and Vestibular Function in US Adults: Data From the National Health and Nutrition Examination Survey, 2001-2004
- **Source:** Agrawal, Y., Carey, J. P., Della Santina, C. C., Schubert, M. C., & Minor, L. B. (2009). *Archives of Internal Medicine*, 169(10), 938–944. doi:[10.1001/archinternmed.2009.66](https://doi.org/10.1001/archinternmed.2009.66)
- **Type / level:** peer-reviewed field study · **B** · abstract only
- **Findings:** Cross-sectional national survey (NHANES 2001–2004) of 5,086 US adults aged 40 and over. 35.4% had vestibular dysfunction on a modified Romberg balance test; odds rose with age, and participants with symptomatic dysfunction (dizziness) had 12-fold odds of falling.
- **For the design system:** This is the usual source of the "35% of adults over 40" figure in motion-accessibility guidance. It justifies a reduced-motion mode, but it does not say how many people are affected by on-screen motion.
- **Caveats:** Measures balance, not sensitivity to screen motion; US adults 40+.

## Contested / thin evidence
- **Specific durations.** No study establishes the "right" UI transition duration. Measured optima depend on the task: about 300–500 ms for animated scrolling [klein-2005] and 1–2 s for chart transitions that users must track [heer-2007]. The Material and Apple values are convention [material3-motion-2026] [apple-hig-motion-2026]. Our duration tokens are a design choice to check in our own tests.
- **"35% of adults have vestibular disorders."** This figure comes from a balance test in US adults aged 40 and over [agrawal-2009], not from sensitivity to on-screen motion. How many users are harmed by UI animation is unknown, and no peer-reviewed study of UI animation and vestibular symptoms was found. The case for a reduced-motion mode rests on the standards [mediaqueries5-2026] [wcag22-2023] and on user reports, not on prevalence data.
- **What "reduce" should remove.** The spec targets motion that triggers vestibular discomfort or distraction [mediaqueries5-2026]; WCAG 2.3.3 exempts essential motion [wcag22-2023]. Whether fades, colour changes and progress animations should remain is a judgment call; we propose keeping opacity fades and removing movement.
- **Does animation help at all?** The instructional-animation literature is sceptical [tversky-2002], while studies of spatial navigation and chart transitions show benefits [bederson-1999] [heer-2007]. The evidence fits "orientation yes, explanation no", but most studies are small and from 1999–2010.
- **Hedonic value.** Claims that animated transitions improve perceived quality are mostly untested. A 2016 CHI late-breaking pilot (Merz, Tuch & Opwis) planned such a study; no full study was found, so it is not used here.
