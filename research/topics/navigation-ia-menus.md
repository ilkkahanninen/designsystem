# Navigation, information architecture and menus

> Scope: menu breadth and depth, menu selection performance, cascading and adaptive menus, information scent, card sorting, breadcrumbs, hidden navigation, tabs and menu semantics, search UIs. Related: [foundations-cognition](foundations-cognition.md) · [input-targets-pointing](input-targets-pointing.md) · [expert-use-keyboard](expert-use-keyboard.md) · [content-microcopy](content-microcopy.md) · [evaluation-methods](evaluation-methods.md) · [accessibility-inclusive](accessibility-inclusive.md).

## What the evidence supports
- Prefer broad, well-grouped menus and navigation lists over deep hierarchies, and do not cap them at about seven items. With grouping, the optimal breadth per panel is far above 8; very deep trees hurt, and so does one giant flat list. [paap-1986] [larson-1998] [miller-2004] (B)
- Spend design effort on labels before hierarchy shape. Label quality decides which structure works, and labels are the scent users follow. Name nav items and menu commands by their content, in users' words, and tree-test them. [miller-2004] [pirolli-1999] [larson-1998] (B)
- Keep menu item order and position stable everywhere: menubar, context menu and command palette. Static menus beat system-adaptive menus on desktop; if a "frequent" section is wanted, make it fixed or user-pinned. On mobile, an accurate "recent" strip can help, but the full stable list stays below it. [sears-1994] [findlater-2004] [cockburn-2007] [findlater-2008] (B)
- Allow at most one level of cascading submenu in ContextMenu and menubar menus, and keep a submenu open while the pointer moves diagonally toward it. Cascades add a steering cost on top of pointing. [ahlstrom-2005] [bailly-2016] (B)
- Keep primary navigation visible on desktop; no hamburger menus in desktop layouts. On mobile, show the top destinations and hide only the rest. Hidden navigation was used about half as often on desktop and made tasks at least 39% slower. [pernice-2016] (C)
- Treat breadcrumbs as an optional secondary aid, never the only way back up a level. In the one recent test, 2 of 19 participants used them. [falcone-2024] (C)
- Use role="menu" only for application command menus (patch editor, map maker). Admin and site navigation is a list of links with disclosure buttons. Tabs activate on focus only when the panel renders without noticeable delay; htmx-loaded panels use manual activation. [apg-tabs-menu-2026] (Normative)
- Card-sort with about 15–20 participants, then validate with tree tests or usability tests; base search UI patterns on widely deployed designs. [nielsen-2004-cardsort] [hearst-2009] (C for card sorting, B for search)

## Sources

### Breadth, depth and labels
#### [paap-1986] The Optimal Number of Menu Options per Panel
- **Source:** Paap, K. R., & Roske-Hofstrand, R. J. (1986). *Human Factors*, 28(4), 377–385. doi:[10.1177/001872088602800401](https://doi.org/10.1177/001872088602800401)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** Extends Lee and MacGregor's (1985) search-time analysis, which put the optimal number of options per menu panel at 4–8 when users must search a panel exhaustively. When users can restrict their search through experience with the panel or through grouping of the options, the optimal number of alternatives on a single panel rises to 16–78 across the same parameter range.
- **For the design system:** Do not cap Menu, ContextMenu or side-navigation lists at about seven items. Prefer one broad panel with labelled groups and separators over extra levels of nesting.
- **Caveats:** Analytic model, not a new experiment; assumes good grouping. Text-menu era. Agrees with [larson-1998] and [miller-2004] that breadth wins only when items are organised and labelled well.

#### [larson-1998] Web page design: implications of memory, structure and scent for information retrieval
- **Source:** Larson, K., & Czerwinski, M. (1998). *CHI '98 Proceedings*, 25–32. doi:[10.1145/274644.274649](https://doi.org/10.1145/274644.274649)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Search experiment on web structures with the same content arranged at different depths and breadths, designed for good information scent at every level. Greater depth harmed search performance, but a medium combination of depth and breadth outperformed the broadest, shallowest structure overall.
- **For the design system:** For admin-app navigation trees, aim for two levels with moderately broad lists. Avoid three or more levels, and avoid one huge flat list.
- **Caveats:** Abstract only: participant numbers and exact structures not checked. 1998 web pages. The best shape depends on label quality [miller-2004].

#### [miller-2004] Modeling Information Navigation: Implications for Information Architecture
- **Source:** Miller, C. S., & Remington, R. W. (2004). *Human–Computer Interaction*, 19(3), 225–271. doi:[10.1207/s15327051hci1903_2](https://doi.org/10.1207/s15327051hci1903_2)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** Earlier menu and web studies gave conflicting advice on the optimal number of selections per page. A computational model that simulates users navigating a site showed that the optimal structure depends on the quality of the link labels; this accounts for the earlier conflicting results. Additional empirical data supported the model.
- **For the design system:** Fix label clarity before tuning hierarchy shape: tree-test navigation labels for admin apps first, then decide depth and breadth.
- **Caveats:** Model plus validation data; abstract only. The direction of the label-quality effect (which shape wins with poor labels) was not checked in the full text.

#### [pirolli-1999] Information foraging.
- **Source:** Pirolli, P., & Card, S. (1999). *Psychological Review*, 106(4), 643–675. doi:[10.1037/0033-295x.106.4.643](https://doi.org/10.1037/0033-295x.106.4.643)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** Sets out information foraging theory, which borrows from optimal foraging theory in biology. The theory is developed through (a) an adaptation (rational) analysis of information foraging problems, covering information patch models and information scent models, and (b) a detailed process model (ACT-IF). In Pirolli and Card's usage, information scent is the imperfect perception of the value, cost or access path of an information source, obtained from proximal cues such as links.
- **For the design system:** Treat every nav item, link, menu label and breadcrumb as a scent cue. Name destinations by their content in users' words, and avoid generic labels such as "More", "Tools" or "Resources" in navigation and menus.
- **Caveats:** Only part of the abstract could be read (via search-result snippets), so findings are limited to the theory's structure. The theory has been applied widely, but this entry is the theory paper, not a test of a design rule.

### Menu selection performance and adaptive menus
#### [cockburn-2007] A predictive model of menu performance
- **Source:** Cockburn, A., Gutwin, C., & Greenberg, S. (2007). *CHI '07 Proceedings*, 627–636. doi:[10.1145/1240624.1240723](https://doi.org/10.1145/1240624.1240723)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** Model of menu selection time combining Fitts' law pointing, visual search time for novices, Hick–Hyman decision time for experts, and the transition from novice to expert. Predictions for traditional menus, recency- and frequency-based split menus and a morphing adaptive menu matched empirical measurements closely.
- **For the design system:** Experts get faster only when items stay where they learned them. Keep item order and position stable across sessions and contexts (same order in the menubar, context menu and command palette).
- **Caveats:** Desktop mouse menus. Abstract only. Uses the same laws covered in input-targets-pointing.

#### [sears-1994] Split menus: effectively using selection frequency to organize menus
- **Source:** Sears, A., & Shneiderman, B. (1994). *ACM Transactions on Computer-Human Interaction*, 1(1), 27–51. doi:[10.1145/174630.174632](https://doi.org/10.1145/174630.174632)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Placing a few high-frequency items at the top of a menu (a split menu) cut selection times by 17–58% in two in-situ usability studies, depending on site and menu. In a controlled experiment split menus were significantly faster than alphabetic menus and were preferred. Selection time fitted a logarithmic model for familiar (high-frequency) items and a linear model for unfamiliar ones.
- **For the design system:** Long pickers (the synth editor's module list, font or symbol lists) may have a fixed "frequent" section above a divider. Keep that section stable: chosen by design or pinned by the user.
- **Caveats:** The split section was stable, not continuously adaptive. Contrast [findlater-2004]. Pull-down menus with mouse.

#### [findlater-2004] A comparison of static, adaptive, and adaptable menus
- **Source:** Findlater, L., & McGrenere, J. (2004). *CHI '04 Proceedings*, 89–96. doi:[10.1145/985692.985704](https://doi.org/10.1145/985692.985704)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Lab study, 27 participants. Split menus whose top four items were static, adaptable (set by the user) or adaptive (frequency and recency based). The static menu was significantly faster than the adaptive one; the adaptable menu was faster than the adaptive one under some conditions. Most participants preferred the adaptable menu.
- **For the design system:** Do not reorder menu items automatically. A shortcut section should be fixed or user-controlled (pin/unpin).
- **Caveats:** Desktop, single lab session. On small screens a highly accurate adaptive menu helped more [findlater-2008].

#### [findlater-2008] Impact of screen size on performance, awareness, and user satisfaction with adaptive graphical user interfaces
- **Source:** Findlater, L., & McGrenere, J. (2008). *CHI '08 Proceedings*, 1247–1256. doi:[10.1145/1357054.1357249](https://doi.org/10.1145/1357054.1357249)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Study with 36 participants comparing adaptive interfaces on small and desktop-sized screens. High-accuracy adaptive menus improved performance and satisfaction even more when screen space was constrained, but they reduced users' awareness of the full set of items, which may make it harder to discover features.
- **For the design system:** On mobile, a "recent" or "suggested" strip can help when its predictions are accurate. Keep the full, stably ordered list reachable below it.
- **Caveats:** Benefit depends on prediction accuracy; low-accuracy adaptation is not supported. Lab tasks; abstract only.

#### [ahlstrom-2005] Modeling and improving selection in cascading pull-down menus using Fitts' law, the steering law and force fields
- **Source:** Ahlström, D. (2005). *CHI '05 Proceedings*, 61–70. doi:[10.1145/1054972.1054982](https://doi.org/10.1145/1054972.1054982)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Selection times in cascading pull-down menus were modelled by combining Fitts' law and the steering law (r² > 0.90) for mouse, trackpoint and touchpad. Adding "force fields" that pull the cursor toward the side that opens the submenu cut selection times by 18% on average.
- **For the design system:** Cascades add a steering cost. In ContextMenu and menubar menus, allow at most one submenu level, make submenu rows full height, and keep the submenu open while the pointer moves diagonally toward it (open/close delay or a safe area).
- **Caveats:** The delay/safe-area rule is our inference; the paper tested force fields. Indirect pointing devices only; not touch.

#### [bailly-2016] Visual Menu Techniques
- **Source:** Bailly, G., Lecolinet, E., & Nigay, L. (2016). *ACM Computing Surveys*, 49(4), 1–41. doi:[10.1145/3002171](https://doi.org/10.1145/3002171)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** Survey of menu research. Proposes a taxonomy of menu properties, a list of quality criteria for menu performance, and a review of analytical and empirical methods for evaluating menus.
- **For the design system:** Use as the reference map before inventing a new menu type (command palette, radial or marking menu for the patch editor): check which properties and quality criteria the design trades off.
- **Caveats:** A taxonomy and narrative review, not a quantitative synthesis. Open-access copy exists on HAL but was not read.

### Navigation patterns and semantics
#### [pernice-2016] Hamburger Menus and Hidden Navigation Hurt UX Metrics
- **Source:** Pernice, K., & Budiu, R. (2016). *Nielsen Norman Group*. [nngroup.com/articles/hamburger-menus](https://www.nngroup.com/articles/hamburger-menus/)
- **Type / level:** industry study · **C** · open
- **Findings:** Quantitative remote study, 179 participants, tasks on 6 live websites on desktop and smartphone. On desktop, people used hidden navigation in 27% of cases versus 48% for visible and 50% for combo (partly visible) navigation; on mobile, 57% hidden versus 86% combo. Content discoverability fell by more than 20% with hidden navigation, task-difficulty ratings rose 21% versus visible, and tasks took at least 39% longer on desktop and 15% longer on mobile.
- **For the design system:** Desktop layouts keep primary navigation visible: no hamburger. Mobile layouts show the top destinations (tab bar or partly visible nav) and hide only the rest behind a labelled menu button.
- **Caveats:** Different live sites, so navigation style is confounded with site design. A fully visible condition was not tested on phones. 2015 data, consumer sites rather than tools.

#### [falcone-2024] Mobile Survey Design Research - Experiment 27: Breadcrumb Trail
- **Source:** Falcone, B., Feuer, S., & Wang, L. (2024). *U.S. Census Bureau Working Paper* rsm2024-01. [census.gov/library/working-papers/2024/adrm/rsm2024-01.html](https://www.census.gov/library/working-papers/2024/adrm/rsm2024-01.html)
- **Type / level:** industry study · **C** · open
- **Findings:** Usability experiment on a smartphone survey, 37 participants, with versus without a breadcrumb trail. Only 2 of the 19 participants in the breadcrumb group used the trail. Task completion did not differ; participants moved through pages faster without breadcrumbs in one task type but not the other.
- **For the design system:** Treat Breadcrumbs as a secondary aid. On mobile, never make them the only way back up a level.
- **Caveats:** A linear survey rather than a hierarchical site; small sample. Little other recent evidence on breadcrumbs was found.

#### [apg-tabs-menu-2026] ARIA Authoring Practices Guide (APG): Tabs Pattern; Menu and Menubar Pattern
- **Source:** W3C Web Accessibility Initiative (living document). W3C WAI, *ARIA Authoring Practices Guide*, Working Group Note. [w3.org/WAI/ARIA/apg/patterns/tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
- **Type / level:** standard · **Normative** · open
- **Findings:** Tabs pattern: arrow keys move focus between tabs and Tab moves into the panel; it recommends that tabs activate automatically on focus as long as their panels are displayed without noticeable latency (otherwise activate with Enter or Space). Menu and menubar pattern: menus offer actions or functions and behave like desktop application menus. The APG's disclosure navigation example states that typical site navigation does not use the menu role because it lacks the functionality assistive technologies expect from a menu.
- **For the design system:** Tabs component: automatic activation when the panel is already rendered; manual activation when the panel loads over the network (htmx). Use role="menu" only for command menus in the desktop tools; admin and site navigation is a list of links with disclosure buttons.
- **Caveats:** The APG is a non-normative W3C note that applies the normative WAI-ARIA spec; it defines expected keyboard behaviour, not usability evidence. Menu pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
#### [wai-aria-12-2023] Accessible Rich Internet Applications (WAI-ARIA) 1.2
- **Source:** W3C Accessible Rich Internet Applications Working Group (2023). W3C Recommendation, 6 June 2023. [w3.org/TR/wai-aria-1.2](https://www.w3.org/TR/wai-aria-1.2/)
- **Type / level:** standard · **Normative** · open
- **Findings:** aria-current "Indicates the element that represents the current item within a container or set of related elements." The value page "Represents the current page within a set of pages", and aria-current="page" "can be used in a navigation tree to indicate which page is currently displayed".
- **For the design system:** Links between the views of one record, each at its own address, are a navigation whose current link carries aria-current="page", not ARIA tabs, which show panels within one page [apg-tabs-menu-2026].
- **Caveats:** A specification of semantics, not usability evidence.


### IA research methods and search
#### [nielsen-2004-cardsort] Card Sorting: How Many Users to Test
- **Source:** Nielsen, J. (2004). *Nielsen Norman Group*. [nngroup.com/articles/card-sorting-how-many-users-to-test](https://www.nngroup.com/articles/card-sorting-how-many-users-to-test/)
- **Type / level:** practitioner article · **C** · open
- **Findings:** Reports Tullis and Wood's (2004) study: 168 participants card-sorted, and random subsets were compared with the full result. Similarity scores correlated with the full set at 0.75 for 5 users, 0.90 for 15, 0.95 for 30 and 0.98 for 60. Tullis and Wood recommended 20–30 participants; Nielsen recommends 15, or 30 for large, well-funded projects.
- **For the design system:** Card sorts for admin-app navigation: plan 15–20 participants, read their comments, then check the resulting structure with tree tests or usability tests.
- **Caveats:** One dataset and one card set. The Tullis and Wood (2004) UPA paper itself could not be retrieved, so its figures come through this summary.

#### [hearst-2009] Search User Interfaces
- **Source:** Hearst, M. A. (2009). Cambridge University Press. doi:[10.1017/cbo9781139644082](https://doi.org/10.1017/cbo9781139644082)
- **Type / level:** book · **B** · book
- **Findings:** Monograph summarising academic research and commercial practice in search interface design, including the evaluation of search interfaces. It notes that of the many interface ideas proposed, only the most broadly acceptable make their way into major web search engines.
- **For the design system:** Reference for the Search field, autocomplete, results list and facet filters in admin apps. Prefer patterns that are widely deployed over novel ones.
- **Caveats:** 2009; predates semantic and LLM-based search. Content checked via the publisher's description only; the book is a research synthesis, not a single study.

## Contested / thin evidence
- **"Menus should have 7±2 items."** This misapplies Miller's memory-span paper [miller-1956]. Choosing from a visible menu is visual search and recognition, not recall. The menu studies point to broader panels when items are grouped: an optimum of 16–78 with grouping [paap-1986], and a medium breadth beating both deep and extremely broad structures [larson-1998]. No source found supports a seven-item cap.
- **Adaptive menus.** On desktop, static menus were faster than adaptive ones [findlater-2004]. On small screens, high-accuracy adaptive menus helped more, but reduced awareness of other items [findlater-2008]. Results depend on prediction accuracy, so any adaptive feature would need our own test.
- **Hidden navigation.** The main quantitative evidence is one practitioner study on six consumer sites from 2015, where navigation style is confounded with everything else about each site, and visible navigation was not tested on phones [pernice-2016]. No peer-reviewed replication was found.
- **Breadcrumbs.** Peer-reviewed evidence is scarce. The recent study is a 37-person mobile *survey* rather than a hierarchical site [falcone-2024]. Older Wichita State Usability News studies (e.g., Rogers & Chaparro 2003) could not be retrieved, so they were not used.
- **Card sorting and tree testing.** The common sample-size advice rests on one dataset (Tullis & Wood 2004, reported via [nielsen-2004-cardsort]); the original UPA paper could not be retrieved. No peer-reviewed evidence on tree-testing sample size or validity was found; tree tests are a good candidate for our own method checks (see gaps.md).
- **Tabs versus other patterns.** Beyond keyboard semantics [apg-tabs-menu-2026], little empirical work compares tabs with alternatives (accordions, segmented lists) for admin forms.
- **Kiger (1984)**, the classic depth/breadth study (*International Journal of Man-Machine Studies* 20(2), 201–213, doi:10.1016/s0020-7373(84)80018-8), is often cited as showing that search time grows with menu depth. No abstract or full text was accessible, so it is not used as an entry here.
