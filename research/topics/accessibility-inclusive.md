# Accessibility and inclusive design

> Scope: the legal and normative floor (WCAG 2.2, WAI-ARIA, EN 301 549, EAA, Finland's Act 306/2019), what conformance does and does not cover, the problems screen-reader users actually hit, automated testing, dynamically swapped (htmx) content, cognitive access, older adults, and ability-based and situational design. Related: [input-targets-pointing](input-targets-pointing.md) · [expert-use-keyboard](expert-use-keyboard.md) · [color-contrast-theming](color-contrast-theming.md) · [forms-validation](forms-validation.md) · [dialogs-notifications](dialogs-notifications.md) · [data-tables-dataviz](data-tables-dataviz.md) · [evaluation-methods](evaluation-methods.md) · [motion-animation](motion-animation.md).

## What the evidence supports
- **Build every component to WCAG 2.2 AA as the floor.** Turn the 2.2 additions into token and component rules: `--target-min` of at least 24px, a click or keyboard alternative for every drag, focused elements never fully hidden under sticky toolbars, and no re-entry of data already given. EN 301 549 V4.1.1 now aligns with WCAG 2.2, and both the EAA and Finland's Act 306/2019 point to that standard. [wcag22-2023] [en301549-2026] [eaa-2019] [fi-act306-2019] (Normative)
- **Treat conformance as necessary but not sufficient.** Before a composite component (Grid, Combobox, Tree, the patch editor) is marked stable, test it with experienced screen-reader users doing real tasks. WCAG 2.0 covered only about half of the problems blind users hit, and unlabelled forms and confusing reading order are long-standing top frustrations. [power-2012] [lazar-2007] [webaim-2024-srsurvey] (B)
- **Gate CI on automated checks (axe, WAVE), but never report a pass as "accessible".** Tools cover at most half the success criteria and find 14–38% of violations. Ship a manual keyboard and screen-reader checklist with each component. [vigo-2013] [webaim-2026-million] (B)
- **Make the six most common web failures impossible by construction.** Use contrast-checked color tokens, require an accessible name on IconButton, make Field always render a label, and set `lang` in the base layout. Low contrast, missing alt text, missing labels, empty links, empty buttons and missing language cause 96% of detected errors. [webaim-2026-million] (B)
- **Use native HTML first, ARIA second, overlays never.** Pages with ARIA carry more detected errors. APG patterns must be implemented completely and tested on each screen reader and browser pair. Overlays conflict with screen readers. [wai-aria12-2023] [aria-apg-2026] [webaim-2026-million] [makati-2024] (Normative for ARIA semantics; B for the overlay and error evidence)
- **Plan htmx partial updates for screen-reader users.** Render one persistent, empty polite live region (plus one for errors) in the base layout and update its text. Use `role=status` for confirmations and `role=alert` only for blocking errors. Keep results next to the control that triggered them. Move focus only when the user's context really changes. "Screens or parts of screens that change unexpectedly" is a top-four screen-reader complaint. [wcag22-2023] [wai-aria12-2023] [ohara-2022] [jay-2013] [webaim-2024-srsurvey] (Normative for SC 4.1.3; D for the live-region technique)
- **Structure every view for heading navigation.** Each page, panel and dialog gets a correct heading hierarchy, and tabular data uses real table markup. Headings are the first strategy on long pages for about 70% of screen-reader users, and nearly 90% find heading levels useful. [webaim-2024-srsurvey] (C)
- **In data-dense tools, provide data alternatives and adaptation.** Give every chart, waveform or map view a keyboard-reachable table or text alternative. Support adjustable density, target size, timing and motion rather than a separate "accessible mode". Screen-reader users were 61% less accurate and took 211% longer on web visualisations. [sharif-2021] [wobbrock-2011] [coga-2021] [hawthorn-2000] (B for the visualisation gap; C/D for the adaptation approach)

## Sources

### Normative baseline

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** Campbell, A., Adams, C., Bradley Montgomery, R., Cooper, M., & Kirkpatrick, A. (2023). *W3C Recommendation, 5 October 2023; current edition 12 December 2024*. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open access
- **Findings:** Testable success criteria at levels A, AA and AAA. New in 2.2: 2.4.11 Focus Not Obscured (Minimum, AA), 2.5.7 Dragging Movements (AA, single-pointer alternative to every drag), 2.5.8 Target Size (Minimum, AA, 24x24 CSS px or spacing/equivalent exceptions), 3.2.6 Consistent Help (A), 3.3.7 Redundant Entry (A), 3.3.8 Accessible Authentication (Minimum, AA); 4.1.1 Parsing is obsolete. 4.1.3 Status Messages (AA) requires status messages to be programmatically determinable so assistive technology can present them without moving focus. The abstract itself says WCAG gives only 'some accommodation for learning disabilities and cognitive limitations' and 'will not address every user need'.
- **For the design system:** Make WCAG 2.2 AA the acceptance floor for every component. Concretely: a --target-min of at least 24px (or the spacing exception); a click or keyboard alternative for every drag interaction (patch cables, map editing, tracker selection); scroll-padding so sticky headers and toolbars never fully cover the focused element; role=status for htmx status updates.
- **Caveats:** Conformance is a floor, not proof of usability: [power-2012] found WCAG 2.0 criteria covered only half of the problems blind users met. Coverage of cognitive disabilities is weak (see [coga-2021]). WCAG 3.0 is still a Working Draft (10 September 2026) and cannot be used for conformance.

#### [wai-aria12-2023] Accessible Rich Internet Applications (WAI-ARIA) 1.2
- **Source:** Diggs, J., Nurthen, J., Cooper, M., & MacLeod, C. (2023). *W3C Recommendation, 6 June 2023*. [https://www.w3.org/TR/wai-aria-1.2/](https://www.w3.org/TR/wai-aria-1.2/)
- **Type / level:** standard · **Normative** · open access
- **Findings:** Defines roles, states and properties exposed to assistive technology. Live regions (aria-live, aria-atomic, aria-relevant, aria-busy) mark content that updates while focus is elsewhere. role=status and role=log are implicitly polite; role=alert is implicitly assertive and atomic. The spec says assertive updates 'could potentially clear the speech queue' and that authors 'SHOULD NOT use the assertive value unless the interruption is imperative'.
- **For the design system:** Status components (save confirmations, 'N rows updated', loading done) default to role=status (polite); only blocking errors use role=alert. Prefer native HTML elements (button, dialog, details, output) and add ARIA only where HTML has no equivalent.
- **Caveats:** The spec defines what authors may declare, not how well browsers and screen readers support it; support varies (see [ohara-2022], [aria-apg-2026]). ARIA 1.3 is a Working Draft (4 June 2026), so 1.2 is the current Recommendation. [webaim-2026-million] finds pages with more ARIA have more detected errors.

#### [en301549-2026] EN 301 549 V4.1.1 (2026-09): Accessibility requirements for ICT products and services
- **Source:** ETSI, CEN, & CENELEC (2026). *Harmonised European Standard, ETSI/CEN/CENELEC, September 2026*. [https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf](https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf)
- **Type / level:** standard · **Normative** · open access
- **Findings:** Version 4.1.1 was prepared under standardisation request C(2022) 6456 as a means of conforming to the European Accessibility Act (Directive (EU) 2019/882); Annex ZB maps its clauses to the Act. Clauses 9 (web), 10 (non-web documents) and 11 (software) 'have all been updated to align with the WCAG 2.2 recommendation'. Its foreword says compliance gives a presumption of conformity once the standard is cited in the Official Journal. The previous version, V3.2.1 (2021-03), aligned with WCAG 2.1 and serves the Web Accessibility Directive (EU) 2016/2102.
- **For the design system:** Treat WCAG 2.2 AA plus EN 301 549's software and documentation clauses (for example, clause 11 for any desktop or packaged builds) as the compliance target for public-facing apps.
- **Caveats:** Not checked here: whether V4.1.1 has been cited in the Official Journal yet. Until it is, legal presumptions may still refer to V3.2.1 (https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf). The practical difference for the web is mainly the WCAG 2.2 additions.

#### [eaa-2019] Directive (EU) 2019/882 of the European Parliament and of the Council of 17 April 2019 on the accessibility requirements for products and services (European Accessibility Act)
- **Source:** European Parliament & Council of the European Union (2019). *Official Journal of the European Union, L 151, 7.6.2019, p. 70*. [https://eur-lex.europa.eu/eli/dir/2019/882/oj](https://eur-lex.europa.eu/eli/dir/2019/882/oj)
- **Type / level:** standard · **Normative** · open access
- **Findings:** Applies to listed products placed on the market, and to listed services provided to consumers, after 28 June 2025. The services include e-commerce, consumer banking, e-books, electronic communications, and passenger-transport websites and apps. Article 4(5): 'Microenterprises providing services shall be exempt' from the accessibility requirements. Recital 4 extends the concept of 'persons with functional limitations' to age-related, temporary and other impairments.
- **For the design system:** Any consumer-facing e-commerce or banking-like flow built on the design system must meet the harmonised standard ([en301549-2026]). Internal admin tools and B2B tools are outside the services list, but shared components should not fork by audience, so build to the same floor.
- **Caveats:** Scope depends on national transposition and on who the users are. EUR-Lex blocks automated fetches, so the text was read from the EU Publications Office copy of the Official Journal (CELEX 32019L0882).

#### [fi-act306-2019] Laki digitaalisten palvelujen tarjoamisesta 306/2019 (Act on the Provision of Digital Services)
- **Source:** Parliament of Finland (2019). *Finlex, statute 306/2019, consolidated text (consulted 2026-12-12)*. [https://www.finlex.fi/fi/lainsaadanto/2019/306](https://www.finlex.fi/fi/lainsaadanto/2019/306)
- **Type / level:** standard · **Normative** · open access
- **Findings:** Transposes the Web Accessibility Directive (EU) 2016/2102. It covers authorities, public-law bodies, organisations at least half publicly funded, and the public-facing digital services of banks, payment institutions, insurers and water, energy, transport and postal operators. Section 7 requires content to be perceivable, understandable, operable and robust according to the harmonised standards referenced in the Official Journal. Section 9 requires an accessibility statement listing non-conforming content, alternative access, a feedback contact and a link to the supervisory authority. Workplace intranets and extranets for a limited group are excluded, except authorities' intranets fully renewed on or after 23 September 2019. Only the title has an English translation on Finlex.
- **For the design system:** For any app delivered to a public-sector or regulated client, ship an accessibility statement and a feedback channel as standard page templates, and design admin tools for authorities to the same WCAG AA floor, since their renewed intranets are in scope.
- **Caveats:** The law has been amended several times (latest tracked change 813/2026). Read the consolidated Finnish text for current scope; this summary is not legal advice.

### W3C guidance beyond conformance

#### [aria-apg-2026] ARIA Authoring Practices Guide (APG)
- **Source:** W3C Web Accessibility Initiative, A. A. P. T. F. (2026). *W3C WAI, living Working Group Note (consulted 2026-12-12)*. [https://www.w3.org/WAI/ARIA/apg/](https://www.w3.org/WAI/ARIA/apg/)
- **Type / level:** standard · **D** · open access
- **Findings:** Design patterns with keyboard interaction models and example code for composite widgets (menu, menubar, tabs, combobox, grid, treegrid, dialog, listbox, toolbar). Its 'Read Me First' page states 'No ARIA is better than Bad ARIA', that 'a role is a promise' of the matching keyboard behaviour, that the examples deliberately do not work around browser and assistive technology support gaps, that implementations must be tested 'with each browser and assistive technology combination that is relevant', and that the guide does not yet cover mobile and touch.
- **For the design system:** Use APG keyboard models as the spec for Menu, Tabs, Combobox, Grid (spreadsheet-like tables in the tracker and admin lists), Tree and Dialog components, and test each against the screen reader and browser pairs our users have. Do not use role=menu for site navigation.
- **Caveats:** Informative W3C guidance, not normative, and the patterns are not usability-tested with disabled users as far as the guide states. [webaim-2026-million] reports that 22% of role=menu implementations on home pages introduced barriers, which suggests half-implemented APG patterns are a common failure.

#### [coga-2021] Making Content Usable for People with Cognitive and Learning Disabilities
- **Source:** Seeman-Horwitz, L., Bradley Montgomery, R., Lee, S., & Ran, R. (2021). *W3C Working Group Note, 29 April 2021*. [https://www.w3.org/TR/coga-usable/](https://www.w3.org/TR/coga-usable/)
- **Type / level:** standard · **D** · open access
- **Findings:** Eight objectives (help users understand what things are; find what they need; clear content; avoid and correct mistakes; help users focus; do not rely on memory; provide help; support adaptation and personalisation) with 58 design patterns. Examples: 'Ensure Controls and Content Do Not Move Unexpectedly', 'Avoid Data Loss and Timeouts', 'Do Not Rely on Users Calculations or Memorizing Information', 'Limit Interruptions'. The note states it is 'supplemental guidance beyond the requirements of WCAG' that addresses barriers not included in WCAG 2.x.
- **For the design system:** Adopt COGA patterns as design-review checks for forms and admin flows: visible persistent labels, no silent timeouts (autosave drafts), stable layout after htmx swaps, and no copying codes between screens.
- **Caveats:** Expert consensus with user stories and personas; the patterns are not individually validated by controlled studies. 'Cognitive disability' covers very different needs, and some patterns (for example, simplification) may conflict with expert density in data-dense tools.

### What disabled users actually hit

#### [webaim-2026-million] The WebAIM Million: The 2026 report on the accessibility of the top 1,000,000 home pages
- **Source:** WebAIM (2026). *WebAIM, Utah State University; data collected February 2026*. [https://webaim.org/projects/million/](https://webaim.org/projects/million/)
- **Type / level:** dataset report · **B** · open access
- **Findings:** An automated WAVE scan of the rendered DOM of 1,000,000 home pages (Tranco list). 95.9% had detected WCAG 2 failures (up from 94.8% in 2025), with an average of 56.1 errors per page. Six error types account for 96% of errors: low-contrast text (83.9% of pages), missing alt text (53.1%), missing form labels (51%), empty links (46.3%), empty buttons (30.6%) and missing document language (13.5%). 33.1% of form inputs were unlabelled. Pages with ARIA averaged 59.1 errors, against 42 for pages without; 22% of role=menu uses introduced barriers.
- **For the design system:** Make these six errors impossible by construction. Contrast-checked color tokens; a required accessible-name prop on IconButton; a Field component that always renders a programmatic label; a lang attribute in the base layout. Add lint rules for empty links and buttons.
- **Caveats:** Automated detection only. The report notes that 'absence of detected errors does not indicate that a page is accessible', so real failure rates are higher (see [vigo-2013]). The ARIA-error association is correlational and confounded by page complexity. Home pages, not apps.

#### [webaim-2024-srsurvey] Screen Reader User Survey #10 Results
- **Source:** WebAIM (2024). *WebAIM; survey run December 2023 to January 2024, results updated 22 February 2024*. [https://webaim.org/projects/screenreadersurvey10/](https://webaim.org/projects/screenreadersurvey10/)
- **Type / level:** industry study · **C** · open access
- **Findings:** 1,539 valid responses. JAWS (41%) and NVDA (38%) were the main desktop screen readers, and 91.3% also used a mobile screen reader. On a long page, 71.6% navigate by headings first and 3.7% by landmarks; 88.8% find heading levels useful. Ranked most problematic items: CAPTCHA; interactive elements (menus, tabs, dialogs) that 'do not behave as expected'; links or buttons that do not make sense; 'screens or parts of screens that change unexpectedly'; lack of keyboard accessibility; then alt text, complex forms, headings, too many links, complex data tables. The ranking is 'largely unchanged over the last 14 years'. 85.9% say better websites would help more than better assistive technology.
- **For the design system:** Every page and panel gets a real heading hierarchy; composite widgets follow [aria-apg-2026]; htmx swaps must not change content away from the user's point of focus without an announcement; data tables get proper th/scope and captions.
- **Caveats:** Self-selected online sample, skewed to experienced users. A follow-up, Survey #11 (July to August 2026, n=1,780, https://webaim.org/projects/screenreadersurvey11/), did not repeat the problem ranking. It reports JAWS at 55% primary use and heading-first navigation at 67.8%, so screen-reader market shares shift between waves.

#### [lazar-2007] What Frustrates Screen Reader Users on the Web: A Study of 100 Blind Users
- **Source:** Lazar, J., Allen, A., Kleinman, J., & Malarkey, C. (2007). *International Journal of Human-Computer Interaction, 22(3), 247–269*. doi:[10.1080/10447310709336964](https://doi.org/10.1080/10447310709336964)
- **Type / level:** peer-reviewed field study · **B** · abstract only
- **Findings:** 100 blind users kept time diaries of frustrations while browsing. Top causes: page layout causing confusing screen-reader feedback; conflicts between the screen reader and the application; poorly designed or unlabelled forms; missing alt text; then misleading links, inaccessible PDFs and screen-reader crashes. Users reported losing 30.4% of their time to these situations, and tended to keep trying rather than give up.
- **For the design system:** Supports forcing programmatic labels in the Field component and a reading order that matches visual layout in multi-column tool layouts (panels, inspectors).
- **Caveats:** Pre-ARIA, pre-smartphone era (2007), US sample. Specific barriers have shifted, but the categories match the 2024 ranking in [webaim-2024-srsurvey].

#### [power-2012] Guidelines are only half of the story: accessibility problems encountered by blind users on the web
- **Source:** Power, C., Freire, A., Petrie, H., & Swallow, D. (2012). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '12), 433–442*. doi:[10.1145/2207676.2207736](https://doi.org/10.1145/2207676.2207736)
- **Type / level:** peer-reviewed field study · **B** · abstract only
- **Findings:** 32 blind users did tasks on 16 websites, yielding 1,383 problem instances. Only 50.4% of the problems were covered by WCAG 2.0 success criteria. For problems that were covered, on 16.7% of websites the recommended WCAG techniques had been implemented but did not solve the problem.
- **For the design system:** WCAG conformance alone is not the acceptance criterion. Each new composite component (Grid, Combobox, PatchCable editor) needs a task-based test with at least one experienced screen-reader user before it is marked stable.
- **Caveats:** WCAG 2.0 era, blind users only; WCAG 2.1 and 2.2 added criteria since. Website tasks, not app-like tools.

#### [sharif-2021] Understanding Screen-Reader Users’ Experiences with Online Data Visualizations
- **Source:** Sharif, A., Chintalapati, S. S., Wobbrock, J. O., & Reinecke, K. (2021). *Proceedings of the 23rd International ACM SIGACCESS Conference on Computers and Accessibility (ASSETS '21), 1–16*. doi:[10.1145/3441852.3471202](https://doi.org/10.1145/3441852.3471202)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** A qualitative study with 9 screen-reader users, then a quantitative study with 36 screen-reader and 36 non-screen-reader users. Screen-reader users extracted information from online visualisations 61.48% less accurately and took 210.96% more time. Visualisations were often not discoverable at all, and participants asked for tabular and textual representations.
- **For the design system:** Every Chart, Sparkline, waveform or map view component exposes a keyboard-reachable data table or text summary (for example, a 'view as table' toggle). Canvas or SVG views get an accessible name and description.
- **Caveats:** Static web charts, not interactive editing canvases (synth patching, map editing), where evidence is even thinner.

### Testing, tools and overlays

#### [vigo-2013] Benchmarking web accessibility evaluation tools: measuring the harm of sole reliance on automated tests
- **Source:** Vigo, M., Brown, J., & Conway, V. (2013). *Proceedings of the 10th International Cross-Disciplinary Conference on Web Accessibility (W4A '13), 1–10*. doi:[10.1145/2461121.2461124](https://doi.org/10.1145/2461121.2461124)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Six automated tools were compared against expert WCAG 2.0 audits. At most 50% of success criteria were covered at all. Completeness (share of real violations found) ranged from 14% to 38%. Tools with higher completeness had lower correctness (66–71%) because of false positives.
- **For the design system:** Run axe or a similar tool in CI as a regression gate, but report it as 'automated checks passed', never as 'accessible'. Pair it with a manual keyboard and screen-reader checklist per component in the docs site.
- **Caveats:** Tools have improved since 2013, but no newer peer-reviewed benchmark was found here. The 2017 GDS audit (https://alphagov.github.io/accessibility-tool-audit/), not included as an entry, found the best of 13 tools detected 40% of 142 planted barriers. That is consistent with this paper.

#### [makati-2024] The Promise and Pitfalls of Web Accessibility Overlays for Blind and Low Vision Users
- **Source:** Makati, T., Tigwell, G. W., & Shinohara, K. (2024). *Proceedings of the 26th International ACM SIGACCESS Conference on Computers and Accessibility (ASSETS '24), 1–12*. doi:[10.1145/3663548.3675650](https://doi.org/10.1145/3663548.3675650)
- **Type / level:** peer-reviewed survey · **B** · abstract only
- **Findings:** An online survey and interviews with blind and low-vision users of assistive technology. Overlays 'often fail to deliver on their promises' and in many cases increase difficulties; participants frequently reported overlays conflicting with their assistive technology, leading to reduced functionality and frustration.
- **For the design system:** The design system will not ship or recommend accessibility overlay widgets. Fix accessibility in components instead.
- **Caveats:** Self-report with a small sample; only the abstract was read. A measured study (Hartman & Gorichanaz 2026, FAccT, doi:10.1145/3805689.3812259) found the same direction: overlays fixed some alt-text and label errors, but severe errors remained even when an overlay reported '100% compliant'.

### Dynamic content (htmx swaps, live regions)

#### [jay-2013] Predicting whether users view dynamic content on the world wide web
- **Source:** Jay, C., Brown, A., & Harper, S. (2013). *ACM Transactions on Computer-Human Interaction, 20(2), 1–33*. doi:[10.1145/2463579.2463580](https://doi.org/10.1145/2463579.2463580)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** An eye-tracking study on live websites. Whether sighted users looked at a dynamic update was predicted with about 80% accuracy by how the update was initiated (user action or automatic), its size and its duration (the CHAID-based DUV model). The authors apply it to deciding which updates should be voiced for screen-reader users.
- **For the design system:** For htmx swaps, place the result near the triggering control and keep it on screen. For updates the user did not trigger, or small transient ones, add an explicit announcement (role=status) and a persistent visual change. Do not rely on a brief flash.
- **Caveats:** Sighted users' visual attention; the application to audio presentation is the authors' proposal, not a tested intervention. 2013-era Web 2.0 widgets.

#### [ohara-2022] Are we live?
- **Source:** O'Hara, S. (2022). *scottohara.me (blog), published 5 February 2022, updated 22 August 2022*. [https://www.scottohara.me/blog/2022/02/05/are-we-live.html](https://www.scottohara.me/blog/2022/02/05/are-we-live.html)
- **Type / level:** practitioner article · **D** · open access
- **Findings:** Test cases across browsers and screen readers show that dynamically injecting a live-region element, or switching it from display:none, is 'consistently the least supported way' to get an announcement outside macOS VoiceOver. An empty live region that is present in the DOM from page load and then filled with text was the most robust. The author also advises keeping live regions to a minimum and avoiding several firing at once.
- **For the design system:** The base layout renders one persistent, empty polite live region (and one assertive region for errors) at page load. htmx responses update its text, for example via an out-of-band swap of its contents, instead of swapping in new aria-live elements. Swaps must not replace the live-region element itself.
- **Caveats:** Expert practitioner testing with no published protocol. Behaviour changes as browsers and assistive technology update, so re-test on the JAWS/NVDA + Chrome and VoiceOver + Safari pairs. No peer-reviewed study of htmx-style partial page updates was found (see Contested).

### Ability, age and situational impairment

#### [wobbrock-2011] Ability-Based Design: Concept, Principles and Examples
- **Source:** Wobbrock, J. O., Kane, S. K., Gajos, K. Z., Harada, S., & Froehlich, J. (2011). *ACM Transactions on Accessible Computing, 3(3), 1–27*. doi:[10.1145/1952383.1952384](https://doi.org/10.1145/1952383.1952384)
- **Type / level:** peer-reviewed theory · **C** · open access
- **Findings:** Proposes shifting accessible design 'from disability to ability'. It gives seven principles (for example, systems should adapt to users rather than users to systems, and should be measurable against what users can do) drawn from earlier projects. It treats situational impairments, such as walking with a phone or cold hands, as part of the same continuum.
- **For the design system:** Supports user-adjustable density, target size and timing settings (a density token scale, adjustable key-repeat and double-click timing in tools) instead of one fixed 'accessible mode'.
- **Caveats:** Conceptual framework illustrated by research prototypes. It does not show that adaptive interfaces outperform well-designed static ones at scale.

#### [hawthorn-2000] Possible implications of aging for interface designers
- **Source:** Hawthorn, D. (2000). *Interacting with Computers, 12(5), 507–528*. doi:[10.1016/S0953-5438(99)00021-1](https://doi.org/10.1016/S0953-5438(99)00021-1)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** A review of findings on age-related changes in vision, hearing, motor control, attention, memory and learning, translated into suggestions for interface design. The author notes there was then 'almost no research on what makes an interface usable for older adults'.
- **For the design system:** Supports defaults that help older users without hurting others: body text at or above 16px equivalent, strong contrast tokens, generous targets on touch, no time limits, and stable layouts that do not rely on remembering previous screens.
- **Caveats:** The underlying ageing effects are well replicated, but the design suggestions were not tested, and the review predates touchscreens. A later controlled study (Findlater et al. 2013, CHI, doi:10.1145/2470654.2470703, not an entry here) found touch cut older adults' movement time by 35% compared with the mouse.

## Contested / thin evidence
- **How should htmx partial swaps be announced?** No peer-reviewed study of partial page replacement with current screen readers was found. The guidance rests on the spec [wai-aria12-2023], WCAG SC 4.1.3 [wcag22-2023], and expert testing [ohara-2022] that dates from 2022 and changes as browsers update. There is also no comparative evidence on moving focus to swapped content versus announcing it. Candidate for our own test matrix (NVDA + Chrome/Firefox, JAWS + Chrome, VoiceOver + Safari on macOS and iOS), using our actual htmx patterns: inline row edit, form-error swap, infinite list append, out-of-band toast.
- **How much do automated checks catch?** The only peer-reviewed benchmark found is from 2013 (14–38% of violations, at most 50% of criteria) [vigo-2013]. Tool vendors publish higher coverage figures, but those were not checked here. WebAIM notes that zero detected errors does not mean accessible [webaim-2026-million].
- **Does ARIA cause errors?** Pages with ARIA average 59.1 detected errors against 42 without [webaim-2026-million], but that is a correlation confounded by page complexity. It supports "native first" but does not prove harm.
- **Cognitive access and expert density pull in opposite directions.** WCAG admits partial coverage of cognitive disabilities, and COGA patterns ("avoid too much content", "support simplification") are expert consensus without controlled validation [coga-2021]. They can conflict with the information density that expert tools need (see [expert-use-keyboard](expert-use-keyboard.md) and [layout-hierarchy-density](layout-hierarchy-density.md)). A user-selectable density setting [wobbrock-2011] is the plausible compromise, but it is untested for our tools.
- **Older adults.** The main design review [hawthorn-2000] predates touchscreens and its suggestions were not tested. Newer controlled work (for example, Findlater et al. 2013, doi:10.1145/2470654.2470703) suggests touch narrows the age gap in pointing. Evidence for older adults in dense desktop tools is thin.
- **Legal scope for our apps is uneven.** Finland's law excludes workplace intranets and extranets for a limited group, except authorities' intranets renewed since September 2019 [fi-act306-2019]. The EAA covers listed consumer services and exempts microenterprises providing services [eaa-2019]. Whether EN 301 549 V4.1.1 has been cited in the Official Journal was not checked [en301549-2026]. Because components are shared, the recommendation is one AA floor for everything rather than separate standards per audience.
- **Screen-reader market share shifts between survey waves.** JAWS was 41% of primary use in early 2024 [webaim-2024-srsurvey] and 55% in the 2026 survey. Set the test matrix from our own users and clients, not from one survey.
- **Target size.** WCAG AA sets 24×24 CSS px [wcag22-2023], while AAA (2.5.5) and platform guidelines ask for about 44–48 px. Which to adopt for touch is settled in [input-targets-pointing](input-targets-pointing.md).
- **Overlays.** The evidence points one way, but the samples are small and self-reported [makati-2024]. One measured study (Hartman & Gorichanaz 2026, doi:10.1145/3805689.3812259) agrees. The evidence is enough to rule out overlays; it does not measure the size of the harm.
