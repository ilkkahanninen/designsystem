# Where to find UX evidence

A map of where UX evidence is published, so later work knows where to look and how much weight each kind of source carries. The level hints use the rubric in [README.md](README.md): **Normative**, **A** (meta-analysis, systematic review, much-replicated finding), **B** (single peer-reviewed study), **C** (practitioner research with a stated method), **D** (expert guidance or convention).

Every link was checked on 2026-12-12. Links marked † are on sites that block automated requests (Cloudflare or publisher bot checks); they were confirmed through web-search results showing the same page, not by fetching. Sites here are not cited sources: a source used in a topic file gets its own entry and its own id.

## Academic databases & search

| Resource | What it is good for | Level hint |
|---|---|---|
| [ACM Digital Library](https://dl.acm.org/) † | Full text and metadata for CHI, UIST, CSCW, DIS, MobileHCI, ASSETS, IUI, W4A and TOCHI. The primary home of HCI research; many recent papers are open access. | Finds A–B |
| [Google Scholar](https://scholar.google.com/) | Broadest coverage, including theses, preprints and book chapters; "Cited by" chains are the fastest way to find replications and rebuttals. Metadata is noisy, so confirm DOIs elsewhere. | Finds A–D (unfiltered) |
| [Semantic Scholar](https://www.semanticscholar.org/) | Citation graph with abstracts and open-access PDF links; its API is handy for checking abstracts but rate-limits anonymous use. | Finds A–B |
| [OpenAlex](https://help.openalex.org/) | Open catalogue of works with an API (`api.openalex.org/works`); `cited_by_count` helps spot seminal papers. Anonymous use shares a small daily budget per IP address. | Finds A–B |
| [Crossref Metadata Search](https://search.crossref.org/) | Authoritative DOI metadata (exact title, authors, venue, pages); use the API (`api.crossref.org/works/<doi>`) to verify every citation. | Verification, not discovery |
| [arXiv cs.HC](https://arxiv.org/list/cs.HC/recent) | Preprints in human-computer interaction, often the free version of a CHI/UIST paper. Check whether a peer-reviewed version exists before citing. | B once published; unreviewed otherwise |
| [DRS Digital Library](https://dl.designresearchsociety.org/) | Open proceedings of the Design Research Society: academic work on design methods, including recent conceptual work on design systems. | Mostly D (conceptual); some B |

## Key venues

Conferences (ACM SIGCHI and SIGACCESS). Use [SIGCHI's conference list](https://sigchi.org/conferences/) for the full set.

| Venue | What it is good for | Level hint |
|---|---|---|
| [CHI](https://chi2027.acm.org/) | The main HCI conference: controlled studies of interaction techniques, evaluation methods, questionnaires and large field studies. | B; occasional A |
| [UIST](https://uist.acm.org/) | Novel interaction techniques and tools, including input, pointing and expert interfaces; strongest on systems, weaker on long-term evaluation. | B |
| [CSCW](https://cscw.acm.org/2027/) | Collaboration and social computing; relevant for shared editing and multi-user tools. | B |
| [DIS](https://dis.acm.org/2027/) | Design process and practice, prototyping and design methods. | B–D |
| [MobileHCI](https://mobilehci.acm.org/) | Touch, mobile input and small-screen layout studies. | B |
| [ASSETS](https://www.sigaccess.org/assets/) | Accessibility research with disabled participants; the main peer-reviewed accessibility venue. | B |
| [W4A](https://www.w4a.info/) | Web accessibility specifically: evaluation tools, WCAG practice, assistive technology on the web. | B |
| [IUI](https://iui.acm.org/) | Intelligent and adaptive interfaces, including LLM-assisted tools and their evaluation. | B |

Journals:

| Journal | What it is good for | Level hint |
|---|---|---|
| [ACM Transactions on Computer-Human Interaction (TOCHI)](https://dl.acm.org/loi/tochi) † | Longer, more complete HCI studies and reviews than conference papers. | B; some A |
| [International Journal of Human-Computer Studies (IJHCS)](https://shop.elsevier.com/journals/international-journal-of-human-computer-studies/1071-5819) | Measurement and method papers (for example on usability measures) and cognitive HCI. | B; some A |
| [International Journal of Human–Computer Interaction (IJHCI)](https://www.tandfonline.com/journals/hihc20) † | Home of much questionnaire research (SUS reviews, the evaluator effect). | B; some A |
| [Human Factors](https://www.hfes.org/Publications/Publications/journals/human-factors) | Human-factors experiments on perception, motor control, workload and displays; classic sample-size work. | B; some A |
| [Behaviour & Information Technology](https://www.tandfonline.com/journals/tbit20) † | Applied HCI studies, including the CUE-4 comparative-evaluation study. | B |
| [Interacting with Computers](https://www.bcs.org/about-us/learned-publishing/interacting-with-computers/) | BCS/OUP HCI journal; mainly empirical work, including questionnaire development (UMUX). | B |
| [Ergonomics](https://www.tandfonline.com/journals/terg20) † | Physical and cognitive ergonomics; older but solid studies of displays, consistency and input. | B |
| [Applied Ergonomics](https://shop.elsevier.com/journals/applied-ergonomics/0003-6870) | Applied human-factors studies of workplaces, devices and interfaces. | B |
| [Journal of User Experience (formerly Journal of Usability Studies)](https://uxpajournal.org/index.php/jux) | UXPA's practitioner-oriented peer-reviewed journal. The old JUS archive URLs (for example the 2009 SUS adjective-scale paper) now return 404; find old papers through Google Scholar. | B–C |

## Standards & law

| Source | What it is good for | Level hint |
|---|---|---|
| [W3C Web Accessibility Initiative (WAI)](https://www.w3.org/WAI/) | Entry point to all W3C accessibility standards, with tutorials and the WCAG overview ([WCAG 2 overview](https://www.w3.org/WAI/standards-guidelines/wcag/)). | Normative (standards); D (tutorials) |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | The success criteria our apps must meet (Level AA), including the 2.2 additions such as target size (minimum), focus not obscured and accessible authentication. | Normative |
| [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) | Roles, states and properties for custom widgets. | Normative |
| [ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/) | Keyboard and ARIA patterns for widgets (combobox, grid, tree, dialog); the reference for component behaviour. | D (guidance, not normative) |
| [ISO 9241-11:2018](https://www.iso.org/standard/63500.html) † | The definition of usability (effectiveness, efficiency, satisfaction in a context of use). Paywalled. | Normative |
| [ISO 9241-110:2020](https://www.iso.org/standard/75258.html) † | Interaction principles (dialogue principles) for interactive systems. Paywalled. | Normative |
| [ISO 9241-210:2019](https://www.iso.org/standard/77520.html) † | Human-centred design process across the product life cycle. Paywalled. | Normative |
| [EN 301 549 V4.1.1 (2026-09)](https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf) | The European ICT accessibility standard, updated to WCAG 2.2 and mapped to the European Accessibility Act. Until it is cited in the EU Official Journal, [V3.2.1 (2021)](https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf) remains the cited version (per industry summaries, December 2026). | Normative |
| [European Accessibility Act, Directive (EU) 2019/882](https://eur-lex.europa.eu/eli/dir/2019/882/oj) | Accessibility requirements for products and services (including e-commerce and banking), applicable from 28 June 2025. | Normative (law) |
| [Web Accessibility Directive, Directive (EU) 2016/2102](https://eur-lex.europa.eu/eli/dir/2016/2102/oj) | Accessibility of public-sector websites and apps. | Normative (law) |
| [Finland: Act on the Provision of Digital Services 306/2019](https://www.finlex.fi/fi/lainsaadanto/2019/306) | Finnish law implementing the Web Accessibility Directive and, through its Chapter 3a, the EAA's service requirements. Products fall under [Act 102/2023](https://www.finlex.fi/fi/lainsaadanto/2023/102). | Normative (law) |
| [Traficom: accessibility requirements](https://www.saavutettavuusvaatimukset.fi/en) | The Finnish supervisor's guidance on what the digital-services law requires, accessibility statements and transition periods; see also its [FAQ on the new product and service requirements](https://www.traficom.fi/en/tv-and-radio/accessibility-audiovisual-content/frequently-asked-questions-about-new-accessibility-requirements-products-and-services). Traficom has supervised accessibility since 1 January 2025. | Normative (official guidance) |

## Practitioner research

| Source | What it is good for | Level hint |
|---|---|---|
| [Nielsen Norman Group articles](https://www.nngroup.com/articles/) | Large archive of usability and eye-tracking findings, with method notes on many studies. Many articles are opinion; check whether a study is described. | C (studies); D (opinion) |
| [Baymard Institute research](https://baymard.com/research) | Large-sample usability benchmarks of e-commerce flows: forms, checkout, search, filtering. Strong on form design. Much is paywalled. | B–C |
| [MeasuringU](https://measuringu.com/) † | Quantitative UX research from Jeff Sauro's firm: SUS, SEQ and UMUX-LITE norms, sample sizes, statistics for small studies. | C (often backed by peer-reviewed B work) |
| [WebAIM](https://webaim.org/) | Accessibility techniques plus measured data: the WebAIM Million and the screen reader user surveys. | C |
| [Smashing Magazine](https://www.smashingmagazine.com/) | Front-end and design-system implementation articles; useful for patterns, rarely for evidence. | D |
| [UXmatters](https://www.uxmatters.com/) | Practitioner essays on UX practice and research operations. | D |
| [A List Apart](https://alistapart.com/) | Long-standing web-design essays (progressive enhancement, responsive design, content). | D |
| [Laws of UX](https://lawsofux.com/) | **Index only.** A list of named principles with pointers to the primary sources. Never cite it in place of the primary study, and check each attribution. | Pointer, no level |

## Evidence-backed design systems

| System | What it is good for | Level hint |
|---|---|---|
| [GOV.UK Design System](https://design-system.service.gov.uk/) | Components with a "Research on this component" section reporting what was tested with users (example: [date input](https://design-system.service.gov.uk/components/date-input/)). The best public model for evidence-traced components, especially forms. Built on HTML-first [GOV.UK Frontend](https://frontend.design-system.service.gov.uk/). | C (research notes); D (guidance) |
| [GOV.UK Service Manual](https://www.gov.uk/service-manual) | How the UK government plans user research, accessibility and progressive enhancement. | D |
| [U.S. Web Design System (USWDS)](https://designsystem.digital.gov/) | Components plus a [research section](https://designsystem.digital.gov/about/research/) describing ongoing usability and manual accessibility testing of components, including with people with disabilities. | C–D |
| [NHS digital service manual](https://service-manual.nhs.uk/) | Health-service components with research notes per component (example: [date input](https://service-manual.nhs.uk/design-system/components/date-input)); strong on plain-language content. | C–D |
| [Carbon Design System (IBM)](https://www.carbondesignsystem.com/) | Mature enterprise system with dense data tables and admin patterns; framework-specific and web-component builds. | D |
| [Polaris (Shopify)](https://shopify.dev/docs/api/polaris) | Admin and CRUD patterns; Shopify now describes Polaris as a UI framework built on web components, a working example of framework-agnostic delivery. | D |
| [Atlassian Design System](https://atlassian.design/) | Productivity and collaboration tools; good token and content guidance. | D |
| [Material Design 3](https://m3.material.io/) | Android/web platform convention: tokens, motion, touch targets. Convention has value of its own on Android. | D |
| [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) | Platform conventions for iOS and macOS users (touch targets, gestures, keyboard shortcuts). | D |
| [Fluent 2 (Microsoft)](https://fluent2.microsoft.design/) | Windows and Office conventions; dense productivity UI and keyboard use. | D |
| [Microsoft Inclusive Design](https://inclusive.microsoft.design/) | Inclusive-design toolkit (permanent, temporary and situational disability). A method resource, not measured evidence. | D |

## Books

A short canonical shelf. Books are D-level as sources for design rules; the methods books are the standard reference for *how* to measure.

| Book | What it is good for | Level hint |
|---|---|---|
| [Sauro & Lewis, *Quantifying the User Experience*, 2nd ed. (Morgan Kaufmann, 2016)](https://shop.elsevier.com/books/quantifying-the-user-experience/sauro/978-0-12-802308-2) | Statistics for small-sample UX studies, sample-size tables, SUS norms. | D (summarises A–B work) |
| [Albert & Tullis, *Measuring the User Experience*, 3rd ed. (Morgan Kaufmann)](https://shop.elsevier.com/books/measuring-the-user-experience/albert/978-0-12-818080-8) | Practical guide to choosing and collecting UX metrics. | D |
| [Kohavi, Tang & Xu, *Trustworthy Online Controlled Experiments* (Cambridge UP, 2020)](https://www.cambridge.org/core/books/trustworthy-online-controlled-experiments/D97B26382EB0EB2DC2019A7A7B518F59) | The reference for A/B testing pitfalls, metrics and power. | D (industry experience, C-like) |
| [Nielsen, *Usability Engineering* (Academic Press / Morgan Kaufmann, 1993)](https://shop.elsevier.com/books/usability-engineering/nielsen/978-0-08-052029-2) | Origin of the usability-engineering life cycle, heuristics and response-time limits. | D |
| [Card, Moran & Newell, *The Psychology of Human-Computer Interaction* (1983; CRC reissue)](https://www.taylorfrancis.com/books/mono/10.1201/9780203736166/psychology-human-computer-interaction-stuart-card) | GOMS, the keystroke-level model, and the model human processor; foundation for expert-performance estimates. | D (theory built on B studies) |
| [Johnson, *Designing with the Mind in Mind*, 3rd ed. (Morgan Kaufmann)](https://shop.elsevier.com/books/designing-with-the-mind-in-mind/johnson/978-0-12-818202-4) | Perception and cognition explained for designers, with references. | D |
| [Norman, *The Design of Everyday Things*, revised ed. (Basic Books)](https://www.hachettebookgroup.com/titles/don-norman/the-design-of-everyday-things/9780465072996/?lens=basic-books) | Affordances, signifiers, mapping, feedback, error; shared vocabulary. | D |
| [Frost, *Atomic Design* (2016)](https://atomicdesign.bradfrost.com/) | Vocabulary for structuring a component library (atoms to pages). | D |

## Datasets & benchmarks

| Dataset | What it is good for | Level hint |
|---|---|---|
| [Rico](https://www.interactionmining.org/archive/rico) (Deka et al., UIST 2017, [doi:10.1145/3126594.3126651](https://doi.org/10.1145/3126594.3126651)) | Large corpus of Android app screens and interaction traces; for studying common layouts and component usage on mobile. | Dataset (B as a paper) |
| [WebUI](https://uimodeling.github.io/) (Wu et al., CHI 2023, [doi:10.1145/3544548.3581158](https://doi.org/10.1145/3544548.3581158)) | Web-page screenshots with DOM semantics; for web UI layout and element analysis. | Dataset (B as a paper) |
| [WebAIM Million](https://webaim.org/projects/million/) | Yearly automated accessibility scan of the top 1,000,000 home pages: the most common WCAG failures (contrast, alt text, labels). Automated checks only. | C |
| [WebAIM Screen Reader User Survey #10](https://webaim.org/projects/screenreadersurvey10/) | Which screen readers and browsers people actually use and how they navigate (headings, landmarks). Self-selected respondents. | C |
| [HTTP Archive Web Almanac: Accessibility 2025](https://almanac.httparchive.org/en/2025/accessibility) | Lighthouse/axe-based statistics on accessibility across millions of sites, by year ([2024 edition](https://almanac.httparchive.org/en/2024/accessibility)). | C |
| [Chrome UX Report (CrUX)](https://developer.chrome.com/docs/crux) | Real-user performance data (load, interaction latency, layout shift) for public sites; benchmarks for response-time budgets. | C |
