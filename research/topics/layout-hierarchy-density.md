# Layout, hierarchy and density

> Scope: how people scan screens, visual hierarchy and grouping, density and clutter for expert tools, first impressions and visual complexity, above-the-fold attention, responsive and small-screen layout, spacing grids. Related: [typography-readability](typography-readability.md) · [color-contrast-theming](color-contrast-theming.md) · [data-tables-dataviz](data-tables-dataviz.md) · [navigation-ia-menus](navigation-ia-menus.md) · [foundations-cognition](foundations-cognition.md) · [forms-validation](forms-validation.md)

## What the evidence supports
- **Control density by grouping with labels, not by emptying the screen.** Labeled groups were searched much faster than unlabeled ones (1.7 s vs 3.1 s with six groups). Dense but well-organised single screens have beaten paged layouts in clinical and process-control work. Panel, Fieldset and Section components carry a visible heading by default. [hornof-2001] (B) [tullis-1983] (B)
- **Put things used together next to each other, and keep positions stable.** People's eyes go to nearby objects next, and only coarse location survives between fixations. In the patch editor and tracker, place related parameters and their readouts adjacently, and don't reflow panels when state changes. [halverson-2011] (B)
- **Judge dense screens on overall density, local density, grouping and layout complexity, and measure clutter rather than guessing.** Add AIM or a feature-congestion clutter score to design review of dense screens. Drop the "fill no more than 30% of the screen" rule of thumb. [tullis-1983] [rosenholtz-2007] (B) [oulasvirta-2018] (C)
- **In LTR layouts, primary content and the main action path go top-left / centre-left. The right column holds secondary context.** The right side above the fold was first fixated only after 2–3 s and held little attention. Don't put errors or critical status only in a right-hand inspector. [buscher-2009] (B) [nielsen-2006] (C)
- **Format for scanning, because the F-pattern is a symptom, not a template.** Use clear headings, front-loaded labels, bold key terms, bullets and visible grouping. That affects the content components and the admin page template. [pernice-2017] [nielsen-2006] (C)
- **Keep key status and primary actions in the first viewport, but allow long pages.** About 57% of viewing time is above the fold and 74% within the first two screenfuls. [fessenden-2018] (C)
- **For admin and public pages, follow familiar layouts and keep visual complexity low.** Complexity and prototypicality shape appeal within 17–50 ms. Low-complexity, conventional layouts are judged most appealing, which is a reason to reuse a standard header/nav/content shell. [tuch-2012-complexity] [reinecke-2013] (B)
- **Reflow to 320 CSS px with only vertical scrolling, except declared 2D regions** (data grids, canvases, maps, toolbars). Phones carry easy text as well as desktops do, but difficult content reads slower, so use progressive disclosure on mobile. Use a 4px base / 8px-step spacing scale for consistency with platform convention; there is no evidence that 8 itself matters. [wcag22-2023] (Normative) [moran-2016] (C) [google-2026-grids] (D)

## Sources

### Visual search, grouping and density

#### [tullis-1983] The Formatting of Alphanumeric Displays: A Review and Analysis
- **Source:** Tullis, T. S. (1983). *Human Factors*, 25(6), 657–682. doi:[10.1177/001872088302500604](https://doi.org/10.1177/001872088302500604)
- **Type / level:** literature review with proposed metrics · **B** · abstract only
- **Findings:** Surveys guidelines and empirical studies on formatting computer-generated alphanumeric displays. Describes four format characteristics (overall density, local density, grouping and layout complexity), proposes objective measures for each, and applies them to two display formats. The measures could evaluate a display without collecting performance data.
- **For the design system:** A review vocabulary for dense screens (inspector panels, tracker pattern view, admin tables). How much is filled? How crowded is each item's neighbourhood? Do items form clear groups? How regular is the alignment?
- **Caveats:** 1983 character-based displays. Effect sizes are in the paywalled full text. Later GUI-era evidence is thinner.

#### [hornof-2001] Visual search and mouse-pointing in labeled versus unlabeled two-dimensional visual hierarchies
- **Source:** Hornof, A. J. (2001). *ACM Transactions on Computer-Human Interaction*, 8(3), 171–197. doi:[10.1145/502907.502908](https://doi.org/10.1145/502907.502908)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 16 adults searched layouts of 1–6 groups of items, with or without one label per group, then clicked the target. Labeled layouts were searched much faster: 1503 vs 2113 ms with four groups, 1740 vs 3090 ms with six. Pointing with distractors present was slower than standard Fitts' law estimates predict. The literature review contrasts Galitz's "use ≤30% of the screen" guideline, and studies where density raised search time, with Staggers (1993) and Burns (2000). In those two studies, dense but well-organised single screens improved performance.
- **For the design system:** Group controls and give each group a short, visible heading (Panel/Fieldset/Section). This makes density workable for experts.
- **Caveats:** The target's group label was known in advance, and items had no semantic content.

#### [halverson-2011] A Computational Model of "Active Vision" for Visual Search in Human–Computer Interaction
- **Source:** Halverson, T., & Hornof, A. J. (2011). *Human–Computer Interaction*, 26(4), 285–314. doi:[10.1080/07370024.2011.625237](https://doi.org/10.1080/07370024.2011.625237)
- **Type / level:** computational model validated with eye-tracking experiments · **B** · abstract only
- **Findings:** An EPIC-based model of "active vision", built and validated with eye-tracking data from three experiments. Items nearer the point of gaze are more likely to be perceived, and features are sometimes misidentified. The eyes move once the fixated item has been processed, and tend to go to nearby objects. Only coarse spatial information is kept between fixations.
- **For the design system:** Place parameters, their values and their controls adjacently. Keep layout stable across modes, and avoid scattering related status across the screen.
- **Caveats:** Simple search tasks. Applying it to complex tool screens is extrapolation.

#### [rosenholtz-2007] Measuring visual clutter
- **Source:** Rosenholtz, R., Li, Y., & Nakano, L. (2007). *Journal of Vision*, 7(2), 17. doi:[10.1167/7.2.17](https://doi.org/10.1167/7.2.17)
- **Type / level:** peer-reviewed experiment (measures + validation) · **B** · abstract only
- **Findings:** Presents three image-based clutter measures: Feature Congestion, Subband Entropy and Edge Density. All correlate well with visual search performance on complex imagery, both in earlier search-in-clutter datasets and in new experiments. Colour variability, captured only by Feature Congestion, also contributes to clutter.
- **For the design system:** Compare dense layout variants with a clutter score. Cutting colour variety is a direct lever for reducing clutter.
- **Caveats:** Validated on images and maps, not interactive tool UIs.

### Where people look

#### [buscher-2009] What do you see when you're surfing?
- **Source:** Buscher, G., Cutrell, E., & Morris, M. R. (2009). What do you see when you're surfing? Using eye tracking to predict salient regions of web pages. *Proceedings of CHI 2009*, 21–30. doi:[10.1145/1518701.1518705](https://doi.org/10.1145/1518701.1518705)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 20 users viewed 361 web pages under eye tracking, in information-foraging and page-recognition tasks. In the first second, the centre-left and top-left regions drew the most and earliest attention. The whole right side above the fold was largely neglected: first fixations came after ~3 s (foraging) or ~2 s (recognition), and median fixation impact was 0.
- **For the design system:** In LTR layouts, the main work area and primary actions sit left and centre. Right-hand inspectors hold secondary detail. Errors and critical status must appear where the user's attention is, not only in a side panel.
- **Caveats:** 2009 websites. The pattern partly reflects layout conventions users had learned. Desktop only.

#### [nielsen-2006] F-Shaped Pattern For Reading Web Content (original eyetracking research)
- **Source:** Nielsen, J. (2006, 16 April). Nielsen Norman Group. [nngroup.com/articles/f-shaped-pattern-reading-web-content-discovered](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content-discovered/)
- **Type / level:** industry study · **C** · open
- **Findings:** Eyetracking of 232 users on thousands of web pages. The dominant pattern for reading content was two horizontal sweeps near the top, then a vertical scan down the left edge (an F), with E and inverted-L variants.
- **For the design system:** The first words of headings, labels and list items carry the most weight, so front-load them.
- **Caveats:** Method summarised, not peer-reviewed. Text-heavy web pages. See [pernice-2017] for how it is misread.

#### [pernice-2017] F-Shaped Pattern of Reading: Misunderstood, But Still Relevant
- **Source:** Pernice, K. (2017, 12 November). Nielsen Norman Group. [nngroup.com/articles/f-shaped-pattern-reading-web-content](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)
- **Type / level:** industry study · **C** · open
- **Findings:** Newer eyetracking on desktop and phones finds other common patterns:
  - layer-cake: reading headings only
  - spotted: jumping between specific items
  - marking: holding the eyes in place while scrolling, more common on mobile
  - bypassing: skipping repeated first words
  - commitment: reading everything

  F-scanning happens when text lacks formatting, the user wants efficiency, and the user is not committed. The article calls the F-pattern bad for users, and lists remedies: important points first, informative headings, bold key phrases, visual grouping, bullets.
- **For the design system:** F-scanning is a symptom of unformatted text. It is not a layout to design for.
- **Caveats:** Practitioner article. Sample sizes for the newer studies are not given.

#### [fessenden-2018] Scrolling and Attention
- **Source:** Fessenden, T. (2018, 15 April). Nielsen Norman Group. [nngroup.com/articles/scrolling-and-attention](https://www.nngroup.com/articles/scrolling-and-attention/)
- **Type / level:** industry study · **C** · open
- **Findings:** Over 130,000 fixations from 120 participants on a 1920×1080 screen across many sites. About 57% of page-viewing time was above the fold and 74% within the first two screenfuls (to 2160px). NN/g's 2010 data on 1024×768 screens showed 80% above the fold.
- **For the design system:** Admin page templates keep the page title, primary action and key status in the first viewport. Long forms and lists are fine, but put the important rows first.
- **Caveats:** Websites, not app-like tools. The 2010→2018 change mixes screen size with design trends.

### Visual complexity and first impressions

#### [tuch-2012-complexity] The role of visual complexity and prototypicality regarding first impression of websites: Working towards understanding aesthetic judgments
- **Source:** Tuch, A. N., Presslaber, E. E., Stöcklin, M., Opwis, K., & Bargas-Avila, J. A. (2012). *International Journal of Human-Computer Studies*, 70(11), 794–811. doi:[10.1016/j.ijhcs.2012.06.003](https://doi.org/10.1016/j.ijhcs.2012.06.003)
- **Type / level:** peer-reviewed experiment · **B** · open (preprint)
- **Findings:** In study 1, 119 website screenshots varying in visual complexity (low/medium/high) and prototypicality (low/high) were shown for 50, 500 or 1000 ms. Study 2 used 17, 33 and 50 ms. Both factors affected aesthetic ratings within 17 ms, and prototypicality grew as influential as complexity with longer exposure. Low-complexity, highly prototypical sites were rated most appealing.
- **For the design system:** Admin/CRUD apps use a conventional shell (header, left nav, content) and avoid novelty in page structure.
- **Caveats:** Aesthetic judgements, not usability. University sample.

#### [reinecke-2013] Predicting users' first impressions of website aesthetics with a quantification of perceived visual complexity and colorfulness
- **Source:** Reinecke, K., Yeh, T., Miratrix, L., Mardiko, R., Zhao, Y., Liu, J., & Gajos, K. Z. (2013). *Proceedings of CHI 2013*, 2049–2058. doi:[10.1145/2470654.2481281](https://doi.org/10.1145/2470654.2481281)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 548 volunteers online rated the colourfulness, visual complexity and appeal of 450 websites. Computational models of perceived complexity and colourfulness, combined with demographics such as age and education, explained about half of the variance in appeal ratings after a 500 ms view.
- **For the design system:** Complexity and colourfulness of public and admin pages can be estimated by computer before user testing. Preferences differ between demographic groups.
- **Caveats:** First-impression appeal of websites, not task performance in expert tools.

#### [oulasvirta-2018] Aalto Interface Metrics (AIM)
- **Source:** Oulasvirta, A., De Pascale, S., Koch, J., Langerak, T., Jokinen, J., Todi, K., Laine, M., Kristhombuge, M., Zhu, Y., Miniukovich, A., Palmas, G., & Weinkauf, T. (2018). Aalto Interface Metrics (AIM): A Service and Codebase for Computational GUI Evaluation. *Adjunct Proceedings of UIST 2018*, 16–19. doi:[10.1145/3266037.3266087](https://doi.org/10.1145/3266037.3266087)
- **Type / level:** peer-reviewed tool paper · **C** · abstract only
- **Findings:** An online service and codebase that pools 17 empirically validated models and metrics of perception and attention, from visual clutter to visual learnability. It evaluates a GUI from a URL and reports breakdowns, visualisations and statistical comparisons.
- **For the design system:** Run AIM (interfacemetrics.aalto.fi) on component showcase pages and key screens as a cheap regression check on clutter, colourfulness and grid alignment.
- **Caveats:** Each metric's validity comes from its own source study, mostly on web pages.

### Responsive, mobile and grids

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C (2023). W3C Recommendation, 5 October 2023; current edition 12 December 2024. [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** 1.4.10 Reflow (AA): content works without two-dimensional scrolling at 320 CSS px wide (vertical scrolling content), which equals a 1280px viewport at 400% zoom. Exceptions are parts that need 2D layout: images, maps, diagrams, video, games, presentations, data tables (not individual cells) and interfaces that must keep toolbars in view. 1.4.4 Resize Text (AA): text resizes to 200% without loss.
- **For the design system:** Every admin and form layout reflows to one column at 320px. Dense tools mark their canvas, grid and toolbar regions as 2D regions and make everything around them reflow.
- **Caveats:** Sets a minimum. It does not tell us how to lay out dense tools on phones.

#### [moran-2016] Reading Content on Mobile Devices
- **Source:** Moran, K. (2016, 11 December). Nielsen Norman Group. [nngroup.com/articles/mobile-content](https://www.nngroup.com/articles/mobile-content/)
- **Type / level:** industry study · **C** · open
- **Findings:** 276 participants read easy (~404 words, 8th-grade level) and hard (~988 words, 12th-grade) articles on a phone or a computer. Comprehension was about 3 percentage points higher on mobile (95% CI 1–5), which is not practically significant. Hard articles were read more slowly on mobile, about 30 ms more per word.
- **For the design system:** Mobile layouts can carry the same text, but difficult content and comparisons cost more on phones. Single-column reflow plus progressive disclosure suits complex admin content on mobile.
- **Caveats:** Linear article reading only, with no navigation or data entry. A 2010 University of Alberta study found lower comprehension on small screens.

#### [google-2026-grids] Grids and units
- **Source:** Google (last updated 9 December 2026). Android Developers, Mobile design guides. [developer.android.com/design/ui/mobile/guides/layout-and-content/grids-and-units](https://developer.android.com/design/ui/mobile/guides/layout-and-content/grids-and-units)
- **Type / level:** platform guideline · **D** · open
- **Findings:** "Android UI utilizes an 8 dp grid for layout, components, and spacing." Icons, type and some elements within components align to a 4 dp grid. No research is cited.
- **For the design system:** A `--space-*` scale on a 4px base with 8px steps, for consistency with platform convention.
- **Caveats:** Convention only. The benefit is consistency and clean scaling at 1.5x/2x densities, not a measured performance effect.

#### [material3-layout-2026] Layout (Material Design 3)
- **Source:** Google (layout section updated May 2026). Material Design 3, Foundations: Layout. [m3.material.io/foundations/layout](https://m3.material.io/foundations/layout/layout-overview/overview)
- **Type / level:** design-system guidance · **D** · open
- **Findings:**
  - **Structure:** screens are built from bars, rails and 1–3 panes, at least one of them flexible.
  - **Breakpoints:** five window widths: compact under 600 dp, medium 600–839, expanded 840–1199, large 1200–1599, extra-large 1600 and up. One pane is recommended up to medium, two from expanded, and three only at extra-large.
  - **Layout values:** margins are 16 dp at compact and 24 dp above. Panes are 24 dp apart. A fixed pane is 360 dp at expanded and 412 dp from large.
  - **Canonical layouts:** list-detail, supporting pane and feed. Each has rules for selection, back buttons and keeping state when the pane count changes.
  - **Resizing:** resized pane widths persist.
  - **Density:** it changes spacing, not text size, and doesn't change automatically with the window size.
  - No research is cited.
- **For the design system:** The most complete public convention for window-size classes and multi-pane layouts. What we take and what we don't is in [material3-layout.md](../material3-layout.md).
- **Caveats:** Convention only, made for Android first. Its 48 dp default target and 40–60 characters per line conflict with better-evidenced rules of ours ([wcag22-2023], [dyson-2004]).

## Contested / thin evidence
- **Density vs emptiness:** web aesthetics studies favour low complexity ([tuch-2012-complexity], [reinecke-2013]), and some guidelines cap screen fill at 30%. But dense, well-organised single screens have helped experts ([hornof-2001] review), and grouping beats whitespace for search. Modern controlled evidence for expert desktop tools is thin. A candidate for our own tests (tracker, patch editor).
- **The F-pattern** is widely misused as a layout template. Its own authors describe it as a failure mode of unformatted text ([pernice-2017], [nielsen-2006]).
- **"Users don't scroll" / the fold:** above-fold attention fell from 80% (2010) to 57% (2018) ([fessenden-2018]). Treat figures as era- and screen-dependent.
- **Right-side neglect** ([buscher-2009]) comes from 2009 web layouts. In tools with a persistent right inspector, learned expectations may differ. Untested.
- **Mobile comprehension:** NN/g's 2016 result ([moran-2016]) contradicts a 2010 academic study. Neither tested interactive or dense content.
- **The 8pt grid** has no published evidence; it is convention ([google-2026-grids]).
- **Breakpoints and pane counts** are convention too ([material3-layout-2026]). No study we found compares one-, two- and three-pane layouts by window width. The nearest evidence is about keeping things to compare in view ([cowan-2001]).
- **Aesthetic metrics** ([oulasvirta-2018], [reinecke-2013], [rosenholtz-2007]) are validated mostly on websites and images. Using them to rank dense tool layouts is an assumption.
