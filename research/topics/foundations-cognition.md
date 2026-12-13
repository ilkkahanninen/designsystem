# Foundations: perception and cognition

> Scope: perception, Gestalt grouping, preattentive features, attention and change blindness, working memory, cognitive load, choice time, first impressions and the aesthetics–usability relation, heuristic sets. Related: [layout-hierarchy-density](layout-hierarchy-density.md) · [navigation-ia-menus](navigation-ia-menus.md) · [expert-use-keyboard](expert-use-keyboard.md) · [color-contrast-theming](color-contrast-theming.md) · [data-tables-dataviz](data-tables-dataviz.md) · [motion-animation](motion-animation.md) · [evaluation-methods](evaluation-methods.md).

## What the evidence supports
- **Grouping comes from the spacing scale first.** Spacing inside a group must be clearly smaller than spacing between groups. Where proximity alone is ambiguous (dense inspectors, long forms), add common region (panel, card, tinted band) or connectedness (rule, shared border). The exact ratio is ours to test. [wagemans-2012] (A)
- **Anything that must be found at a glance gets one unique feature.** Error rows, current selection and unsaved state should differ from their surroundings in a single feature (hue, a distinct shape or icon), and that feature stays reserved for that meaning. Avoid states that are only a combination of features other items share. Keep salient accents scarce. [treisman-1980] [wolfe-2017] (A)
- **Stable layouts are a search aid.** Learned positions guide where people look, so panel, toolbar and column positions stay fixed across views and releases. [wolfe-2017] (A)
- **Assume in-place changes go unnoticed.** For htmx swaps, live recalculation, autosave and changes made by others, mark the changed element locally with a short highlight or motion, and announce it to assistive technology. A reload or full re-render does not tell users what changed. [rensink-1997] (B)
- **Design for about four new things in mind, not seven.** Keep what users must compare or carry forward visible: selection summaries in multi-step flows, sticky table headers, source values beside the fields that need them. Never make users copy a code from one page to another. [cowan-2001] [miller-1956] (A)
- **Don't cap menus at "7±2".** Prefer fewer levels with well-grouped, well-labelled items over deep trees. Hick–Hyman reasoning (choice time grows with the log of the number of options) applies to well-learned choices such as hotkeys and palette results, not to menus people scan. [larson-1998] (B) [hick-1952] [proctor-2018] (A)
- **Put related information physically together, and let novice aids fade.** Units sit next to values, and help and labels next to their field. Don't duplicate content in two forms. Onboarding hints and inline explanations must be dismissible, because they become a cost as users gain expertise. [sweller-2019] (A, by analogy from instructional design)
- **Polish matters, but it is not a usability substitute.** Visual appeal is judged within about 50 ms, and attractive interfaces can be rated as more usable. Poor usability also drags perceived beauty down after use, so labels, structure and feedback come before decoration. Use the usability heuristics as a review checklist, not as evidence. [lindgaard-2006] [tractinsky-2000] [tuch-2012-aesthetics] [nielsen-1994] (B)

## Sources

### Perception and grouping

#### [wagemans-2012] A century of Gestalt psychology in visual perception: I. Perceptual grouping and figure–ground organization.
- **Source:** Wagemans, J., Elder, J. H., Kubovy, M., Palmer, S. E., Peterson, M. A., Singh, M., & von der Heydt, R. (2012). *Psychological Bulletin*, 138(6), 1172–1217. doi:[10.1037/a0029333](https://doi.org/10.1037/a0029333)
- **Type / level:** peer-reviewed theory · **A** · open
- **Findings:** Centennial review of grouping and figure–ground research. Grouping principles with modern experimental support include the classical ones (proximity, similarity, common fate, good continuation, closure, symmetry, parallelism) and newer ones (synchrony, common region, element connectedness and uniform connectedness). Figure–ground is also shaped by past experience and attention.
- **For the design system:** Build grouping into the spacing scale: spacing inside a group must be clearly smaller than spacing between groups. Use common region (a panel, card or tinted background) or connectedness (a line or shared border) when proximity alone is ambiguous, as in dense inspectors and forms.
- **Caveats:** Review of perception research. It does not give pixel ratios for 'clearly smaller', so the spacing ratio is ours to test. How grouping principles combine or compete in real layouts is still an open research question.

### Preattentive features and visual search

#### [treisman-1980] A feature-integration theory of attention
- **Source:** Treisman, A. M., & Gelade, G. (1980). *Cognitive Psychology*, 12(1), 97–136. doi:[10.1016/0010-0285(80)90005-5](https://doi.org/10.1016/0010-0285(80)90005-5)
- **Type / level:** peer-reviewed experiment · **A** · open
- **Findings:** In visual search (Experiment I, six adults), a target that differed from distractors by one feature (a colour or a shape) was found almost regardless of display size (about 3 ms per extra item on target-present trials). A target defined by a conjunction of colour and shape took about 60 ms per extra item, a pattern consistent with serial search. Separate features are registered in parallel; combining them needs focused attention.
- **For the design system:** For anything that must be found at a glance (error rows, selected item, unsaved state), make it differ from everything around it in one feature, such as hue or a distinct shape, and reserve that feature for that meaning. Do not encode critical states as a combination (for example 'red and italic') that other items partly share.
- **Caveats:** The strict parallel/serial split was later revised into guided search with graded efficiency [wolfe-2017]. Simple lab stimuli; colour-only coding also fails users with colour-vision deficiency (see accessibility-inclusive), so pair colour with a second single-feature cue.

#### [wolfe-2017] Five factors that guide attention in visual search
- **Source:** Wolfe, J. M., & Horowitz, T. S. (2017). *Nature Human Behaviour*, 1(3), 0058. doi:[10.1038/s41562-017-0058](https://doi.org/10.1038/s41562-017-0058)
- **Type / level:** peer-reviewed theory · **A** · open
- **Findings:** Review: we cannot recognise everything in view at once, so search directs attention to likely objects. That deployment is guided by five factors: bottom-up salience, top-down feature guidance, scene structure and meaning, the history of previous searches (over milliseconds to years), and the relative value of targets and distractors.
- **For the design system:** Search in our tools is guided by learned layout, not only by salience: keep panel, toolbar and column positions stable across views and releases, and use salience sparingly so it still works when it is needed (one accent per region, not many).
- **Caveats:** A synthesis of lab search research; it gives no UI thresholds. Value and history effects suggest expert users of a stable tool will search faster than lab numbers predict.

### Attention and change blindness

#### [rensink-1997] To See or not to See: The Need for Attention to Perceive Changes in Scenes
- **Source:** Rensink, R. A., O'Regan, J. K., & Clark, J. J. (1997). *Psychological Science*, 8(5), 368–373. doi:[10.1111/j.1467-9280.1997.tb00427.x](https://doi.org/10.1111/j.1467-9280.1997.tb00427.x)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Flicker paradigm: when a brief blank field separates alternating original and modified images of a scene, observers have great difficulty finding even large changes that repeat many times. A verbal cue makes identification much faster, so visibility is not the problem, and changes to objects of central interest are found faster than marginal ones. Attention is needed to perceive change.
- **For the design system:** When content changes in place (htmx swaps, live recalculation, autosave, a value changed by another user), assume users will not notice it. Mark the change locally with a brief highlight or motion at the changed element, and announce it to assistive technology; never rely on a reload or a full re-render to communicate what changed.
- **Caveats:** Lab study with static scenes; the blank interval mimics a page reload or a screen flash, which is when UI changes are most likely to be missed. The effect has been widely replicated, but no replication is entered here.

#### [maybin-2017] Busting the attention span myth
- **Source:** Maybin, S. (2017). *BBC News* (BBC World Service, More or Less), 10 March 2017. [https://www.bbc.com/news/health-38896790](https://www.bbc.com/news/health-38896790)
- **Type / level:** practitioner article · **D** · open
- **Findings:** Traces the claim that average human attention span fell from 12 seconds (2000) to 8 seconds, below a goldfish's 9. The figure appeared in a 2015 Microsoft Canada consumer-insights report but was cited there to 'Statistic Brain', not to Microsoft's own research; the sources Statistic Brain listed could find no supporting research. Attention researchers quoted say an 'average attention span' is not a meaningful, task-independent measure, and there is no evidence that goldfish have short attention spans.
- **For the design system:** Do not justify design decisions (truncating help text, auto-advancing content, shortening forms) with an 8-second attention span. Base content length and pacing on task research and our own testing.
- **Caveats:** Journalism, not peer-reviewed; included only to document the provenance of a widely repeated claim.

### Working memory and cognitive load

#### [miller-1956] The magical number seven, plus or minus two: Some limits on our capacity for processing information.
- **Source:** Miller, G. A. (1956). *Psychological Review*, 63(2), 81–97. doi:[10.1037/h0043158](https://doi.org/10.1037/h0043158)
- **Type / level:** peer-reviewed theory · **A** · abstract only
- **Findings:** A review of absolute-judgment and immediate-memory experiments. People reliably tell apart only about seven categories on a single stimulus dimension, and immediate memory holds about seven items. Recoding items into chunks stretches this bottleneck. Miller himself suspected the recurring 'seven' might be 'a pernicious, Pythagorean coincidence'.
- **For the design system:** Cite it for 'limited capacity, and chunking helps', not for a number. Do not use it to cap menu, tab or nav-item counts: those are scanned and recognised, not recalled.
- **Caveats:** Pre-HCI. The 'seven' is superseded by a central limit of about four chunks [cowan-2001]. The paper does not discuss menus or interfaces; the 'menus of 7±2 items' rule is a later misapplication, and menu-breadth experiments favour broader, shallower structures [larson-1998].

#### [cowan-2001] The magical number 4 in short-term memory: A reconsideration of mental storage capacity
- **Source:** Cowan, N. (2001). *Behavioral and Brain Sciences*, 24(1), 87–114. doi:[10.1017/S0140525X01003922](https://doi.org/10.1017/S0140525X01003922)
- **Type / level:** peer-reviewed theory · **A** · open
- **Findings:** A target-article review of a wide range of short-term memory data. When chunking and rehearsal are prevented, a single central capacity limit of about four chunks (range three to five) appears across paradigms. Miller's seven was 'more as a rough estimate and a rhetorical device than as a real capacity limit'.
- **For the design system:** Assume users can hold about four new, unrelated things in mind. Keep what they must compare or re-enter visible: show the selection summary in multi-step flows, keep table headers sticky, show source values next to the field that needs them, and never require copying a code from one page to another.
- **Caveats:** Applies to novel, unchunked material. Experts chunk domain material (a synth patch, a map layer stack), so their effective capacity for familiar structures is larger. Lab memory tasks, not UI tasks.

#### [sweller-2019] Cognitive Architecture and Instructional Design: 20 Years Later
- **Source:** Sweller, J., van Merriënboer, J. J. G., & Paas, F. (2019). *Educational Psychology Review*, 31(2), 261–292. doi:[10.1007/s10648-019-09465-5](https://doi.org/10.1007/s10648-019-09465-5)
- **Type / level:** peer-reviewed theory · **A** · open
- **Findings:** Review of 20 years of cognitive load theory: novel information passes through a capacity- and duration-limited working memory, and those limits disappear for information already organised in long-term memory. Replicated instructional effects include split attention (two mutually dependent sources, such as a diagram and its text, must be mentally integrated, which raises load; physically integrating them removes the cost), redundancy (showing the same information twice in two forms hurts), and expertise reversal (aids that help novices shrink, vanish and can reverse as expertise grows).
- **For the design system:** Put related information physically together: units next to values, labels and help next to the field, legends inside or beside charts. Don't repeat the same content in two places. Make novice aids (inline hints, onboarding callouts) dismissible or switchable, because they become a cost for experts.
- **Caveats:** Evidence comes from learning experiments in education, not from UI task performance; the transfer to interface design is by analogy. Measuring cognitive load directly is itself debated.

### Choice time and option counts

#### [hick-1952] On the Rate of Gain of Information
- **Source:** Hick, W. E. (1952). *Quarterly Journal of Experimental Psychology*, 4(1), 11–26. doi:[10.1080/17470215208416600](https://doi.org/10.1080/17470215208416600)
- **Type / level:** peer-reviewed experiment · **A** · abstract only
- **Findings:** Choice-reaction experiments with up to ten equally likely alternatives, plus a ten-choice experiment in which subjects traded errors for speed. Reaction time rose with the information content of the choice (log of the number of alternatives), at a roughly constant rate of about five bits per second.
- **For the design system:** Choice time grows with the logarithm of the number of options, not linearly, so one decision among many well-known options can beat several nested decisions among few. Use it for keyboard-driven and well-learned choices (command palette results, hotkeys), not as a reason to cut options from menus users scan visually.
- **Caveats:** Simple stimulus–response tasks with learned mappings. Unfamiliar menus need visual search, which grows roughly linearly with item count until positions are learned [cockburn-2007]. Practice and compatibility change the slope [proctor-2018].

#### [proctor-2018] Hick’s law for choice reaction time: A review
- **Source:** Proctor, R. W., & Schneider, D. W. (2018). *Quarterly Journal of Experimental Psychology*, 71(6), 1281–1299. doi:[10.1080/17470218.2017.1322622](https://doi.org/10.1080/17470218.2017.1322622)
- **Type / level:** peer-reviewed theory · **A** · abstract only
- **Findings:** Review of Hick's 1952 study and the research it started. Hick's law (choice reaction time rises with the number of stimulus–response alternatives, or uncertainty) is one of the few widely accepted laws in psychology. Known challenges and limits include stimulus–response compatibility, practice, very large set sizes and sequential dependencies. It is still treated as a basic law of interface design in HCI.
- **For the design system:** Use Hick–Hyman reasoning only where its conditions hold (well-learned choices). For interface decisions about option counts, rely on menu and navigation studies instead [larson-1998].
- **Caveats:** Narrative review; read as abstract only. Hyman (1953, 'Stimulus information as a determinant of reaction time') generalised the law from the number of alternatives to stimulus information; it has no separate entry here.

#### [larson-1998] Web page design: implications of memory, structure and scent for information retrieval
- **Source:** Larson, K., & Czerwinski, M. (1998). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '98)*, 25–32. doi:[10.1145/274644.274649](https://doi.org/10.1145/274644.274649)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 19 participants searched the same 512-item encyclopedia website organised as 8×8×8, 16×32 or 32×16. Mean search time was 36 s for 16×32, 46 s for 32×16 and 58 s for 8×8×8; the three-level structure was significantly slower than both two-level ones and had the most time-outs. Depth, not keeping each level within '7±2', drove performance; the 32-item top level showed a non-significant trend toward more users getting lost.
- **For the design system:** Do not cap menus or navigation lists at seven items. Prefer fewer levels with well-labelled, grouped items (16–32 per level was fine here) over deep trees.
- **Caveats:** Small sample, late-1990s web pages, one content domain. Earlier menu studies it reviews (Kiger 1984) found best performance with about eight items per level for 64 items, so the optimum depends on item count and grouping. See navigation-ia-menus for the fuller breadth/depth evidence.

### First impressions and the aesthetics–usability relation

#### [lindgaard-2006] Attention web designers: You have 50 milliseconds to make a good first impression!
- **Source:** Lindgaard, G., Fernandes, G., Dudek, C., & Brown, J. (2006). *Behaviour & Information Technology*, 25(2), 115–126. doi:[10.1080/01449290500330448](https://doi.org/10.1080/01449290500330448)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Three studies of how fast people judge web homepages. Visual-appeal ratings after 500 ms exposures were consistent across repeated phases and related to most of seven specific design dimensions. Ratings after 50 ms exposures correlated highly with ratings after 500 ms, so a visual-appeal judgement forms within about 50 ms.
- **For the design system:** The overall look of a screen (density, alignment, contrast, colour) is judged before any content is read, so first-run and empty states of our apps should look finished and orderly.
- **Caveats:** Measures visual appeal only, not usability, trust or the decision to leave. 2000s-era homepages. Does not show that users abandon a page after 50 ms.

#### [tractinsky-2000] What is beautiful is usable
- **Source:** Tractinsky, N., Katz, A. S., & Ikar, D. (2000). *Interacting with Computers*, 13(2), 127–145. doi:[10.1016/S0953-5438(00)00031-X](https://doi.org/10.1016/S0953-5438(00)00031-X)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Participants used a computerised ATM simulation whose aesthetics and actual usability were varied, and rated it before and after use. Perceived aesthetics and perceived usability correlated strongly before use and still did afterwards. The degree of aesthetics affected post-use perceived usability, while the degree of actual usability did not.
- **For the design system:** Visual quality is part of perceived quality: budget for polish in the base components (spacing, alignment, type) because it colours first judgements of usability. It is not a substitute for measured usability.
- **Caveats:** One ATM-like task; ratings, not task performance. Later work found the reverse direction (poor usability lowering perceived beauty) [tuch-2012-aesthetics], so the 'aesthetic-usability effect' is not a one-way law.

#### [tuch-2012-aesthetics] Is beautiful really usable? Toward understanding the relation between usability, aesthetics, and affect in HCI
- **Source:** Tuch, A. N., Roth, S. P., Hornbæk, K., Opwis, K., & Bargas-Avila, J. A. (2012). *Computers in Human Behavior*, 28(5), 1596–1607. doi:[10.1016/j.chb.2012.03.024](https://doi.org/10.1016/j.chb.2012.03.024)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** 80 participants used one of four versions of an online clothing shop (high/low aesthetics × high/low usability, usability varied only through labels and information architecture). Interface beauty did not change perceived usability. Poor usability lowered post-use ratings of beauty, which the authors link to the frustration it caused.
- **For the design system:** Treat usability as the thing that protects the brand impression over time: an attractive admin screen with confusing labels will be rated as uglier after use. Prioritise labels, structure and feedback over decoration.
- **Caveats:** Read via abstract and the authors' summary. One e-commerce task in a lab. Contradicts the direction reported by [tractinsky-2000]; both may hold under different manipulation strengths and exposure times.

### Heuristic sets

#### [nielsen-1994] Enhancing the explanatory power of usability heuristics
- **Source:** Nielsen, J. (1994). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '94)*, 152–158. doi:[10.1145/191666.191729](https://doi.org/10.1145/191666.191729)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** 101 heuristics from seven published sets were each rated for how well they explained 249 usability problems from 11 real projects. No small set of factors dominated: the seven largest factors explained only 30% of the variance, and 25 factors explained 62%. A set of nine heuristics with the broadest coverage was derived (visibility of system status, match with the real world, user control and freedom, consistency and standards, error prevention, recognition rather than recall, flexibility and efficiency of use, aesthetic and minimalist design, help users recover from errors); it is the basis of Nielsen's later list of ten.
- **For the design system:** Use the heuristics as a review checklist for components and flows (for example 'visibility of system status' for loading states, 'recognition rather than recall' for command palettes). Do not treat a heuristic as evidence that a specific design choice works.
- **Caveats:** One author rated all problems, from 11 early-1990s projects. The low variance explained shows the heuristics are broad categories, not a complete model. The heuristics are guidance (level D in use); this paper is the evidence for how they were chosen.

## Contested / thin evidence
- **"Miller's 7±2 means menus should have seven items."** This is a myth. Miller's paper reviews absolute judgement and immediate-memory span, and it says nothing about menus. Miller called the recurring seven a possible "Pythagorean coincidence", and the modern estimate of pure capacity is about four chunks. Menus are scanned and recognised, not recalled. In a direct test, two broad levels (16×32) beat three levels of eight (8×8×8). Older menu studies did find optima near eight items per level for small item sets, so breadth evidence depends on item count and grouping; see [navigation-ia-menus](navigation-ia-menus.md). [miller-1956] [cowan-2001] [larson-1998]
- **The "8-second attention span" (shorter than a goldfish's).** There is no traceable research behind it. The figure reached the press through a 2015 Microsoft Canada report, which cited a website (Statistic Brain) whose listed sources could not find it. Attention researchers say a single task-independent "attention span" is not a meaningful measure. Do not cite it. [maybin-2017]
- **Direction of the aesthetics–usability effect.** One study found that beauty raised perceived usability and actual usability did not. Another found the reverse: usability changed perceived beauty and beauty did not change perceived usability. Both are single lab studies with one task each, so treat the "aesthetic-usability effect" as a tendency in first impressions, not a law. [tractinsky-2000] [tuch-2012-aesthetics]
- **What the 50 ms first impression means.** The study measured visual-appeal ratings of homepages. It did not measure trust, usability or abandonment, and does not show users leave within 50 ms. [lindgaard-2006]
- **Hick's law as a UI rule.** "Fewer options = faster" holds for well-learned choices among equally likely options. Practice, stimulus–response compatibility and very large sets change the relation. Unfamiliar menus need visual search, which grows roughly linearly with item count until positions are learned, so Hick's law alone cannot settle option counts. [hick-1952] [proctor-2018] [cockburn-2007]
- **Cognitive load theory in interface design.** The replicated effects (split attention, redundancy, expertise reversal) come from learning experiments, and their transfer to task performance in tools is by analogy. We found no UI-specific controlled studies to enter here. [sweller-2019]
- **Feature-integration theory's strict serial/parallel split** has been revised into graded guidance of attention. The design rule (one unique feature for must-find items) survives the revision. [treisman-1980] [wolfe-2017]
- **Heuristic sets are broad categories, not a validated model.** In the study that produced Nielsen's set, the seven largest factors explained only 30% of the variance in real usability problems, and a single author did all the ratings. [nielsen-1994]
- **Mental models** have no entry. The concept is widely used in design writing, but we found no quantified, design-ready evidence for this cluster. Consistency and "match with the real world" are covered only as heuristics. [nielsen-1994]
