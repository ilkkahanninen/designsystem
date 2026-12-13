# Trust, ethics and deceptive (dark) patterns

> Scope: taxonomies of deceptive design, how common it is, measured effects on users' choices, consent and privacy-choice interfaces, and the EU and US rules that govern them. Related: [forms-validation](forms-validation.md) · [errors-undo-confirmation](errors-undo-confirmation.md) · [dialogs-notifications](dialogs-notifications.md) · [content-microcopy](content-microcopy.md) · [accessibility-inclusive](accessibility-inclusive.md).

## What the evidence supports
- **Keep a "prohibited patterns" list in the design system and check flows against it in review.** Name the patterns with the shared ontology. The list: hidden information, trick wording, preselected opt-ins, confirmshaming, obstruction in cancel, delete or withdraw flows, nagging re-prompts, and fake urgency, scarcity or social proof. Mild dark patterns doubled sign-ups to a dubious service (11.3% to 25.8%) without user backlash, and 95–97% of popular apps and sites in manual audits used at least one dark pattern. [luguri-2021] [lupianez-villanueva-2022] [digeronimo-2020] [gray-2024] [brignull-2010] (B)
- **Give consent and data-sharing choices equal weight and safe defaults.** Show Accept and Reject on the first layer with equal visual weight, leave every optional purpose off by default, and make withdrawal as easy as giving consent. Removing Reject from the first layer raised consent by 22–23 points. Preselection led about 30% of mobile users to accept all third parties, against under 0.1% with opt-in. [nouwens-2020] [utz-2019] [gdpr-2016] [edpb-2023] (Normative; B)
- **Make flows symmetric.** Cancelling, deleting an account or unsubscribing takes no more steps than signing up, and a recorded choice is not asked again. DSA Article 25(3) names both practices, and they are central to the Digital Fairness Act proposal and the FTC's enforcement examples. [dsa-2022] [dfa-2026] [ftc-2022] (Normative; D for FTC)
- **Remove a manipulative pattern; do not explain it away.** Transparency remedies did not reduce dark-pattern effects in an EU experiment with 7,430 people, and most users do not recognise dark patterns unaided. A tooltip or footnote is not a fix. [lupianez-villanueva-2022] [digeronimo-2020] (B)
- **Keep primary and secondary button hierarchy for ordinary task actions.** Use equal prominence only where one option benefits the service at the user's possible expense: consent, data sharing, upsell, notification opt-in. Highlighting "Accept" alone raised acceptance by roughly 6–12 points. Where to draw this line is our reading of DSA Article 25(3)(a) and the EDPB guidelines, not a tested rule. [utz-2019] [dsa-2022] [edpb-2023] [mathur-2021] (B; Normative)
- **Treat time-pressured users as the vulnerable case.** That includes busy admin operators. Susceptibility to dark patterns was higher under time pressure and among less-educated participants, so a pattern that "works on nobody careful" still harms real users. [lupianez-villanueva-2022] [luguri-2021] (B)

## Sources

### Taxonomies and definitions

#### [gray-2018] The Dark (Patterns) Side of UX Design
- **Source:** Gray, C. M., Kou, Y., Battles, B., Hoggatt, J., & Toombs, A. L. (2018). *Proceedings of the 2018 CHI Conference on Human Factors in Computing Systems (CHI '18), 1–14*. doi:[10.1145/3173574.3174108](https://doi.org/10.1145/3173574.3174108)
- **Type / level:** peer-reviewed field study · **C** · open access
- **Findings:** A content analysis of a corpus of 118 practitioner-identified dark-pattern artifacts (from blogs, news, social media and the authors' own product use). It found five strategies: nagging, obstruction, sneaking, interface interference and forced action. Practitioners lumped a wide range of ethical issues under 'dark patterns', with a shared worry that UX designers easily become complicit in manipulative practices.
- **For the design system:** Use the five strategies as review prompts in the design-system contribution checklist, for example: does this component make one path artificially harder (obstruction) or repeatedly re-ask (nagging)?
- **Caveats:** Descriptive taxonomy from a convenience corpus. It does not measure effects on users. Superseded as a vocabulary by [gray-2024].

#### [mathur-2021] What Makes a Dark Pattern... Dark?: Design Attributes, Normative Considerations, and Measurement Methods
- **Source:** Mathur, A., Kshirsagar, M., & Mayer, J. (2021). *Proceedings of the 2021 CHI Conference on Human Factors in Computing Systems (CHI '21), 1–18*. doi:[10.1145/3411764.3445610](https://doi.org/10.1145/3411764.3445610)
- **Type / level:** peer-reviewed theory · **C** · abstract only
- **Findings:** Reviews the dark-pattern literature and finds no single concern or consistent definition, only thematically related considerations. Drawing on psychology, economics, ethics, philosophy and law, it sets out normative perspectives (for example, individual welfare, collective welfare, autonomy) and argues for empirical measurement grounded in them instead of subjective criticism of designs.
- **For the design system:** When a pattern is borderline (for example, a highlighted 'recommended' option), decide by asking whose welfare and autonomy it affects and whether we could measure it, and record the decision in the component's docs.
- **Caveats:** Conceptual review; no new user data.

#### [gray-2024] An Ontology of Dark Patterns Knowledge: Foundations, Definitions, and a Pathway for Shared Knowledge-Building
- **Source:** Gray, C. M., Santos, C. T., Bielova, N., & Mildner, T. (2024). *Proceedings of the CHI Conference on Human Factors in Computing Systems (CHI '24), 1–22*. doi:[10.1145/3613904.3642436](https://doi.org/10.1145/3613904.3642436)
- **Type / level:** peer-reviewed theory · **C** · open access
- **Findings:** Harmonises ten academic and regulatory taxonomies (including Brignull, Mathur et al., Gray et al., the EDPB and the EU Commission) into a three-level ontology with standardised definitions. The abstract gives 64 types; the preprint text counts 5 high-level, 25 meso-level and 35 low-level patterns. The five high-level patterns are obstruction, sneaking, interface interference, forced action and social engineering.
- **For the design system:** Adopt this ontology's names as the shared vocabulary for the design system's 'prohibited patterns' list, so that review comments map onto the terms regulators use.
- **Caveats:** A definitional synthesis, not evidence of harm for each type. The ontology is meant to be extended, so names may shift.

#### [brignull-2010] Deceptive Patterns (deceptive.design): Types of deceptive pattern
- **Source:** Brignull, H. (2010). *deceptive.design (formerly darkpatterns.org), website launched 2010; types page consulted 2026-12-12*. [https://www.deceptive.design/types](https://www.deceptive.design/types)
- **Type / level:** practitioner article · **D** · open access
- **Findings:** The originator of the term 'dark patterns' maintains a taxonomy of 18 types mapped to laws and enforcement actions, for example sneaking, obstruction, forced action, hidden costs, hidden subscription, preselection, hard to cancel, visual interference, fake social proof, trick wording, fake urgency, nagging and confirmshaming. Each type links to examples and to counts of related laws and enforcement cases.
- **For the design system:** Link this taxonomy from the design-system content guidelines as the practitioner-friendly companion to [gray-2024], with example screenshots for reviewers.
- **Caveats:** Expert curation without a published method. Its enforcement counts are not a measure of prevalence or harm.

### Prevalence

#### [mathur-2019] Dark Patterns at Scale: Findings from a Crawl of 11K Shopping Websites
- **Source:** Mathur, A., Acar, G., Friedman, M. J., Lucherini, E., Mayer, J., Chetty, M., et al. (2019). *Proceedings of the ACM on Human-Computer Interaction, 3(CSCW), 1–32*. doi:[10.1145/3359183](https://doi.org/10.1145/3359183)
- **Type / level:** peer-reviewed field study · **B** · abstract only
- **Findings:** An automated crawl with expert review of about 53K product pages on about 11K shopping websites found 1,818 dark-pattern instances of 15 types in 7 categories. 183 websites engaged in deceptive practices, and 22 third-party entities offered dark patterns as a turnkey solution. The authors also propose a taxonomy of dark-pattern characteristics describing how each influences user decisions and its potential harm.
- **For the design system:** Ban fake urgency, fake scarcity and fake social-proof components outright. Countdown or stock components may only render values bound to real data.
- **Caveats:** The crawl detected mainly text-based patterns on product and checkout pages, so prevalence is a lower bound; compare the much higher manual estimates in [digeronimo-2020] and [lupianez-villanueva-2022]. Shopping only.

#### [digeronimo-2020] UI Dark Patterns and Where to Find Them: A Study on Mobile Applications and User Perception
- **Source:** Di Geronimo, L., Braz, L., Fregnan, E., Palomba, F., & Bacchelli, A. (2020). *Proceedings of the 2020 CHI Conference on Human Factors in Computing Systems (CHI '20), 1–14*. doi:[10.1145/3313831.3376600](https://doi.org/10.1145/3313831.3376600)
- **Type / level:** peer-reviewed field study · **B** · abstract only
- **Findings:** Manual analysis of 240 popular mobile apps found that 95% contained one or more dark patterns, averaging at least seven types per app. In an online experiment with 589 users, most did not recognise the dark patterns, but recognition improved when they were told about the issue.
- **For the design system:** Do not count on users noticing or resisting manipulative design. The ethical check belongs in the design-system review, not with the end user.
- **Caveats:** Recognition is not resistance: knowing about a dark pattern does not show it stops working (see [lupianez-villanueva-2022] on ineffective transparency remedies). Mobile apps from 2019.

#### [lupianez-villanueva-2022] Behavioural study on unfair commercial practices in the digital environment: dark patterns and manipulative personalisation. Final report
- **Source:** Lupiáñez-Villanueva, F., Boluda, A., Bogliacino, F., Liva, G., Lechardoy, L., & Rodríguez de las Heras Ballell, T. (2022). *European Commission, Directorate-General for Justice and Consumers; Publications Office of the EU (DOI 10.2838/859030, registered with the EU Publications Office, not Crossref)*. [https://doi.org/10.2838/859030](https://doi.org/10.2838/859030)
- **Type / level:** industry study · **B** · open access
- **Findings:** Mystery shoppers in six member states found dark patterns on 73 of 75 (97%) popular websites and apps. The most common were hidden information or false hierarchy, preselection, nagging, difficult cancellation and forced registration. An online experiment (N=7,430, six member states) found that hidden information, toying with emotions, and emotions combined with personalisation led to choices inconsistent with stated preferences; hidden information had the largest effect (+12.25 percentage points for average consumers). Consumers under time pressure were more affected overall (50.89% vs 47.24% inconsistent). Transparency-based remedies were ineffective.
- **For the design system:** Do not try to 'disclose your way out' of a manipulative flow with an info tooltip or footnote. Remove the pattern. Treat users under time pressure (busy admin operators) as the vulnerable case.
- **Caveats:** Commissioned policy research with a published method, not peer-reviewed. The mystery-shopping sample is small (75 sites and apps) and its classification is the shoppers' judgement.

### Measured effects on choices

#### [luguri-2021] Shining a Light on Dark Patterns
- **Source:** Luguri, J. & Strahilevitz, L. J. (2021). *Journal of Legal Analysis, 13(1), 43–109*. doi:[10.1093/jla/laaa006](https://doi.org/10.1093/jla/laaa006)
- **Type / level:** peer-reviewed experiment · **B** · open access
- **Findings:** Two experiments with representative US samples. In Study 1 (N=1,963), 11.3% of controls signed up for a dubious paid service, against 25.8% under mild dark patterns and 41.9% under aggressive ones. Aggressive patterns caused backlash but mild ones did not, and less-educated participants were more susceptible to mild patterns. In Study 2 (N=3,777), hidden information (14.8% to 30.1%), trick questions and obstruction were most effective; social proof and confirmshaming had smaller effects; countdown timers and 'recommended' labels had no significant effect. Price did not change sign-up rates when dark patterns were present.
- **For the design system:** Ban hidden information, trick-question wording (double negatives in opt-outs) and obstruction in cancel, delete and withdraw flows. Confirmshaming copy ('No thanks, I prefer to lose data') is banned from Button and Link labels in content guidelines.
- **Caveats:** Study 2 numbers were read via a summarising fetch of the full text, not directly; Study 1 figures also appear in the abstract's ratios. One hypothetical subscription scenario. Mild patterns working without backlash is the most worrying result, because they are hard to spot in review.

### Consent interfaces

#### [nouwens-2020] Dark Patterns after the GDPR: Scraping Consent Pop-ups and Demonstrating their Influence
- **Source:** Nouwens, M., Liccardi, I., Veale, M., Karger, D., & Kagal, L. (2020). *Proceedings of the 2020 CHI Conference on Human Factors in Computing Systems (CHI '20), 1–13*. doi:[10.1145/3313831.3376321](https://doi.org/10.1145/3313831.3376321)
- **Type / level:** peer-reviewed experiment · **B** · open access
- **Findings:** The designs of the five most popular consent management platforms were scraped on the top 10,000 UK websites (n=680). Only 11.8% met minimal requirements based on EU law. In a field experiment with 40 participants, notification style (banner or barrier) had no effect on consent. Removing the 'reject' option from the first page increased consent by 22–23 percentage points, and showing granular controls on the first page decreased consent by 8–20 percentage points.
- **For the design system:** Any ConsentBanner component shows 'Accept' and 'Reject' on the first layer with equal styling, and no pre-ticked purposes.
- **Caveats:** The experiment was small (N=40), though its effects were large and match [utz-2019]. UK sites in 2019. It measures consent rate, not whether the choice was informed.

#### [utz-2019] (Un)informed Consent: Studying GDPR Consent Notices in the Field
- **Source:** Utz, C., Degeling, M., Fahl, S., Schaub, F., & Holz, T. (2019). *Proceedings of the 2019 ACM SIGSAC Conference on Computer and Communications Security (CCS '19), 973–990*. doi:[10.1145/3319535.3354212](https://doi.org/10.1145/3319535.3354212)
- **Type / level:** peer-reviewed field study · **B** · open access
- **Findings:** Three field experiments with more than 80,000 unique visitors to a German website. Notices at the bottom (left) got the most interaction. Binary notices got more acceptance than per-category or per-vendor choices. Highlighting 'Accept' raised acceptance even on confirmation-only notices (50.8% vs 39.2% on mobile; 26.9% vs 21.1% on desktop). Pre-selected checkboxes led about 30% of mobile and 10% of desktop users to accept all third parties, against under 0.1% under opt-in. 57.4% of sampled real notices used nudging.
- **For the design system:** Defaults decide outcomes. Every Checkbox or Toggle for consent, data sharing or notification opt-in defaults to off, and the design-system lint flags pre-checked consent fields.
- **Caveats:** One German news-type website. Acceptance rates depend on site trust and the user's need to reach the content. Field data shows behaviour, not intention.

### Regulation and regulator guidance

#### [gdpr-2016] Regulation (EU) 2016/679 of the European Parliament and of the Council of 27 April 2016 on the protection of natural persons with regard to the processing of personal data and on the free movement of such data (General Data Protection Regulation)
- **Source:** European Parliament & Council of the European Union (2016). *Official Journal of the European Union, L 119, 4.5.2016, p. 1*. [https://eur-lex.europa.eu/eli/reg/2016/679/oj](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- **Type / level:** standard · **Normative** · open access
- **Findings:** Article 4(11) defines consent as a 'freely given, specific, informed and unambiguous indication' given 'by a statement or by a clear affirmative action'. Recital 32: 'Silence, pre-ticked boxes or inactivity should not therefore constitute consent.' Article 7(3): 'It shall be as easy to withdraw as to give consent.' Article 25(2) requires data protection by default, so that only necessary personal data are processed by default.
- **For the design system:** Hard rules for Form and consent components: no pre-ticked consent; a withdraw path with at most the same number of steps as the grant path; optional personal-data fields are visibly optional and off by default.
- **Caveats:** Applies whenever personal data is processed, including in internal admin tools, but consent is only one lawful basis; many admin flows rely on contract or legitimate interest instead. Cookie banners are governed jointly with the ePrivacy Directive (not reviewed here). Text read from the EU Publications Office copy, because EUR-Lex blocks automated fetches.

#### [dsa-2022] Regulation (EU) 2022/2065 of the European Parliament and of the Council of 19 October 2022 on a Single Market For Digital Services and amending Directive 2000/31/EC (Digital Services Act)
- **Source:** European Parliament & Council of the European Union (2022). *Official Journal of the European Union, L 277, 27.10.2022, p. 1*. [https://eur-lex.europa.eu/eli/reg/2022/2065/oj](https://eur-lex.europa.eu/eli/reg/2022/2065/oj)
- **Type / level:** standard · **Normative** · open access
- **Findings:** Article 25(1): providers of online platforms 'shall not design, organise or operate their online interfaces in a way that deceives or manipulates' users or 'materially distorts or impairs' their ability 'to make free and informed decisions'. Article 25(2) excludes practices already covered by the UCPD (2005/29/EC) and the GDPR. Article 25(3) names practices for Commission guidelines: giving more prominence to certain choices; repeatedly requesting a choice already made; and making termination harder than subscribing.
- **For the design system:** Encode the three Article 25(3) practices as design-system rules: equal prominence for decision options, no re-prompting after a recorded choice, and cancel or delete flows no longer than the sign-up flow.
- **Caveats:** Applies only to 'online platforms' (hosting services that disseminate to the public), so most of our tools are out of scope. The rules are cheap to follow anyway and match [gdpr-2016] and the proposed [dfa-2026].

#### [edpb-2023] Guidelines 03/2022 on deceptive design patterns in social media platform interfaces: how to recognise and avoid them (Version 2.0)
- **Source:** European Data Protection Board (2023). *European Data Protection Board, Guidelines 03/2022, Version 2.0, adopted 14 February 2023*. [https://www.edpb.europa.eu/documents/guideline/guidelines-032022-on-deceptive-design-patterns-in-social-media-platform_en](https://www.edpb.europa.eu/documents/guideline/guidelines-032022-on-deceptive-design-patterns-in-social-media-platform_en)
- **Type / level:** standard · **Normative** · open access
- **Findings:** Defines six categories of deceptive design patterns that can infringe the GDPR: Overloading, Skipping, Stirring, Obstructing, Fickle, and Left in the dark. They are applied to the life cycle of a social-media account (sign-up, information, settings, data-subject rights, leaving), with examples and an annex of best practices. 'Fickle' covers inconsistent or unclear interfaces; 'Left in the dark' covers hidden information.
- **For the design system:** The categories map onto design-system responsibilities. Consistent placement and wording of privacy controls avoids 'Fickle'. Settings reachable in a fixed number of steps avoids 'Obstructing'. Neutral copy in privacy choices avoids 'Stirring'.
- **Caveats:** Interpretive guidance from the EU's data-protection regulators. It is not law in itself, but supervisory authorities apply it. Written for social-media platforms; the reasoning carries over to any GDPR-relevant interface.

#### [dfa-2026] Digital Fairness Act: proposal for a regulation, COM(2026) 1100, procedure 2026/0356(COD)
- **Source:** European Commission (2026). *European Commission legislative proposal, published 11 November 2026 (European Parliament Legislative Train Schedule file)*. [https://www.europarl.europa.eu/legislative-train/package-consumer-protection/file-digital-fairness-act](https://www.europarl.europa.eu/legislative-train/package-consumer-protection/file-digital-fairness-act)
- **Type / level:** standard · **Normative** · open access
- **Findings:** The Commission proposal would 'introduce a general ban on interfaces that would distort consumer behaviour', complemented by a list of dark patterns prohibited in all cases. It also addresses addictive design, unfair personalisation and pricing practices. As of the Parliament's file, it is in the preparatory phase in Parliament and Council.
- **For the design system:** Expect consumer-facing EU rules on dark patterns to move from platform-only (the DSA) to all traders. A prohibited-patterns list in the design system is a low-cost hedge.
- **Caveats:** A proposal, not in force; its content may change during the legislative procedure. Verified only through the European Parliament's Legislative Train page; the proposal text was not read.

#### [ftc-2022] Bringing Dark Patterns to Light
- **Source:** Federal Trade Commission, B. o. C. P. (2022). *FTC Staff Report, September 2022*. [https://www.ftc.gov/reports/bringing-dark-patterns-light](https://www.ftc.gov/reports/bringing-dark-patterns-light)
- **Type / level:** practitioner article · **D** · open access
- **Findings:** Based on a 2021 FTC workshop and enforcement cases, the report groups dark patterns into design elements that induce false beliefs, hide or delay disclosure of material information, lead to unauthorized charges, and obscure or subvert privacy choices. Privacy examples include interfaces that do not allow a definitive 'no', repeatedly prompt, use confusing toggles, highlight the data-maximising choice while greying out the alternative, and default to maximum collection. It notes that dark patterns are often combined and that the effects compound.
- **For the design system:** The privacy-choice list works as a checklist for Toggle, Switch and consent dialogs: a definitive reject option, no greyed-out alternatives, no repeat prompts, and clear toggle state labels.
- **Caveats:** US regulator staff report, not binding in the EU; it summarises research (including [luguri-2021]) and enforcement allegations. curl gets a 404 from ftc.gov, but the page and PDF were retrieved with a browser-like fetch.

## Contested / thin evidence
- **There is no single definition of a dark pattern.** Reviews find a family of related concerns (autonomy, welfare, deception), not one definition [mathur-2021] [gray-2024]. Where persuasion becomes manipulation stays a judgement call. A "recommended" label had no significant effect in [luguri-2021], while highlighting "Accept" did shift choices in [utz-2019], so the same visual device can be harmless or not depending on context.
- **Prevalence figures depend on method.** The automated crawl found dark patterns on a minority of shopping sites (1,818 instances across about 11K sites) [mathur-2019]. Manual expert audits found 95% of popular apps [digeronimo-2020] and 73 of 75 popular sites and apps [lupianez-villanueva-2022]. Do not quote "97%" as a web-wide figure; it comes from a 75-site sample.
- **Do urgency and scarcity work?** Countdown timers had no significant effect in [luguri-2021], although they are common in the wild [mathur-2019]. The EU experiment found effects for hidden information and "toying with emotions" [lupianez-villanueva-2022]. Each effect comes from one or two hypothetical purchase scenarios, so the size of the effect for any single pattern is uncertain. The direction (hidden information and trick wording work) is consistent.
- **Banner placement and style.** Banner versus barrier made no difference to consent in [nouwens-2020], while position changed interaction rates in [utz-2019]. They measured different outcomes (consent versus interaction), so the two results do not contradict each other, but neither settles the best placement for a ConsentBanner.
- **Almost all the evidence is about consumers.** It covers e-commerce, subscriptions and cookie consent. No studies were found on deceptive or self-serving defaults in professional tools and admin UIs, such as bulk-action defaults, opt-out telemetry in desktop tools, or friction asymmetry in data export versus import. For our apps the realistic risks are defaults and asymmetric friction, not sales tactics. Gap.
- **Protective friction versus obstruction.** Confirmation steps for destructive actions add friction on purpose, while the same friction in a cancel flow is "obstruction". The deciding question is whose interest the friction serves [mathur-2021]; see [errors-undo-confirmation](errors-undo-confirmation.md).
- **Legal reach differs.** DSA Article 25 binds only online platforms [dsa-2022]. The DFA is a proposal and may change [dfa-2026]. EDPB guidelines are interpretive soft law [edpb-2023]. The FTC report has no force in the EU [ftc-2022]. The GDPR applies to any processing of personal data, internal tools included [gdpr-2016].
- **Credibility and trust signals are not covered here.** For example, Fogg et al. 2003 (doi:10.1145/997078.997097) found "design look" was the cue most often mentioned in 2,684 people's credibility judgements. It was verified but left out to keep this file to deception and ethics; it fits [layout-hierarchy-density](layout-hierarchy-density.md).
