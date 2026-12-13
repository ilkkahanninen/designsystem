# Evaluation methods

> Scope: how we check that the design system actually improves UX: usability-test sample sizes, the evaluator effect, heuristic evaluation and cognitive walkthrough, standard questionnaires, how metrics relate, remote testing, A/B testing and the ISO definition of usability. Related: [design-systems-research](design-systems-research.md) · [foundations-cognition](foundations-cognition.md) · [accessibility-inclusive](accessibility-inclusive.md).

## What the evidence supports
- Run formative tests as repeated small rounds (about 5 participants per user group, fix, repeat), but use 10–20 participants before declaring a shared component "done", because any single 5-user sample can miss almost half the problems. [nielsen-1993-problems] [faulkner-2003] (B)
- Never sign off a component on one evaluator's judgement. Use 3–5 independent reviewers for heuristic reviews and at least two independent analysts for test sessions, and merge their lists. [hertzum-2001] [nielsen-1990-heuristic] [molich-2008] (A)
- Use inspection methods as cheap complements to testing: heuristic review for broad sweeps, a streamlined cognitive walkthrough for first-use flows such as admin create/edit forms. Neither replaces testing with users. [nielsen-1990-heuristic] [mahatody-2010] [molich-2008] (B)
- Measure effectiveness, efficiency and satisfaction separately for every change and name the users, goals and context of use. The three correlate only weakly (r ≈ .16–.25), so no single number stands in for usability. [iso9241-11-2018] [hornbaek-2007] (A; Normative for the definition)
- Use standard questionnaires, not homegrown ones: SUS for system-level perceived usability, UMUX-LITE where a 10-item form is too long, and one post-task ease rating (SEQ) after each test task. [lewis-2018-sus] [lewis-2013-umuxlite] [sauro-2009] [hornbaek-2007] (A)
- Default to remote moderated sessions for problem-finding. Keep unmoderated, asynchronous tools for collecting metrics at larger sample sizes. [andreasen-2007] (B)
- A/B-test design-system changes only on high-traffic flows, with a pre-defined evaluation criterion, an A/A check, multi-week runs and new users analysed separately. Low-traffic admin tools should rely on usability tests. [kohavi-2009] (B)
- An LLM heuristic pass may be added as one extra, human-triaged reviewer on mockups and docs. It is not user evidence, and it is weakest on efficiency and flexibility, which matter most in our expert tools. [duan-2024] [guerino-2025] (B)

## Sources

### Sample size and the evaluator effect

#### [nielsen-1993-problems] A mathematical model of the finding of usability problems
- **Source:** Nielsen, J., & Landauer, T. K. (1993). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '93), 206–213*. doi:[10.1145/169059.169166](https://doi.org/10.1145/169059.169166)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** Across 11 studies (user tests and heuristic evaluations), the number of usability problems found as a function of the number of test users or evaluators was well fitted by a Poisson process. Results from early sessions can estimate how many problems remain. For a 'medium' example project, 16 evaluations were worth their cost, and the best benefit/cost ratio came at four.
- **For the design system:** Plan formative testing as repeated small rounds (about 4–5 participants per user group per round) with fixes between rounds, not one large study. Keep a per-round problem log so the discovery curve shows how much is likely left.
- **Caveats:** Abstract only. The model assumes problems are independent and that each has a fixed detection probability; real problems vary widely in how easy they are to find. The popular '5 users find 85%' rule is a later simplification of this model. Contrast [faulkner-2003], which measured the spread directly.

#### [faulkner-2003] Beyond the five-user assumption: Benefits of increased sample sizes in usability testing
- **Source:** Faulkner, L. (2003). *Behavior Research Methods, Instruments, & Computers, 35(3), 379–383*. doi:[10.3758/BF03195514](https://doi.org/10.3758/BF03195514)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 60 users (novice and experienced computer users, some of them experienced with the application) tested a web-based employee time-sheet application. In 100 random draws of 5 users, the sets found 55–99% of the known problems (mean 85%, SD 9.3). With 10 users the worst set still found 80%, and with 20 users 95%.
- **For the design system:** Use 5-user rounds for formative work only. For a summative check of a component that every app will inherit (the Form and validation pattern, the DataTable), test 10–20 users, spread across novices and experts.
- **Caveats:** One application and one task. 'Known problems' means those found by all 60 users, not the true total. Supports the model in [nielsen-1993-problems] on average but shows how much a single 5-user study can miss.

#### [hertzum-2001] The Evaluator Effect: A Chilling Fact About Usability Evaluation Methods
- **Source:** Hertzum, M., & Jacobsen, N. E. (2001). *International Journal of Human–Computer Interaction, 13(4), 421–443*. doi:[10.1207/S15327590IJHC1304_05](https://doi.org/10.1207/S15327590IJHC1304_05)
- **Type / level:** narrative review · **A** · abstract only
- **Findings:** A review of 11 studies of cognitive walkthrough, heuristic evaluation and think-aloud testing. Evaluators using the same method on the same interface found markedly different problem sets. This held for novice and experienced evaluators, for cosmetic and severe problems, and for both detection and severity rating. Average agreement between any two evaluators ranged from 5% to 65%, and no method was consistently better.
- **For the design system:** Every evaluation of a design-system component (expert review, walkthrough or test analysis) uses at least two analysts who log problems independently before merging. A single evaluator's list is a sample, not the answer.
- **Caveats:** Abstract only. The underlying studies date from the 1990s. A corrected reprint appeared as IJHCI 15(1), 183–204 (2003), doi 10.1207/S15327590IJHC1501_14.

#### [molich-2008] Comparative usability evaluation (CUE-4)
- **Source:** Molich, R., & Dumas, J. S. (2008). *Behaviour & Information Technology, 27(3), 263–281*. doi:[10.1080/01449290600959062](https://doi.org/10.1080/01449290600959062)
- **Type / level:** peer-reviewed field study · **B** · abstract only
- **Findings:** 17 experienced professional teams evaluated the same hotel website: 9 ran usability tests and 8 did expert reviews. They reported 340 different issues. Only 9 issues were reported by more than half of the teams, and 205 (60%) were reported by one team only; 61 of those were rated serious or critical. Testing and expert review showed no practical difference in the issues found.
- **For the design system:** Treat any one study's issue list as partial. For components shared by all our apps, combine an expert review with a small test and re-test after fixes, instead of acting on one report.
- **Caveats:** Abstract only. One website from the mid-2000s, and the teams' effort varied widely. 'No difference' reflects the low reliability of both methods, not proof that expert review can replace testing. Consistent with [hertzum-2001].

### Inspection methods

#### [nielsen-1990-heuristic] Heuristic evaluation of user interfaces
- **Source:** Nielsen, J., & Molich, R. (1990). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '90), 249–256*. doi:[10.1145/97243.97281](https://doi.org/10.1145/97243.97281)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** In four experiments, individual evaluators found only 20–51% of the usability problems in the interfaces they inspected. Aggregating the findings of several evaluators worked much better, even with three to five people.
- **For the design system:** Run heuristic reviews of new components and patterns with 3–5 independent reviewers and merge the lists. Never sign off a component on one person's review.
- **Caveats:** Abstract only; the evaluators' expertise and the 1990 interfaces were not checked here. The heuristic set was revised later. The evaluator effect [hertzum-2001] applies.

#### [mahatody-2010] State of the Art on the Cognitive Walkthrough Method, Its Variants and Evolutions
- **Source:** Mahatody, T., Sagar, M., & Kolski, C. (2010). *International Journal of Human–Computer Interaction, 26(8), 741–785*. doi:[10.1080/10447311003781409](https://doi.org/10.1080/10447311003781409)
- **Type / level:** narrative review · **B** · open
- **Findings:** Reviews the original cognitive walkthrough (CW), its two revisions and 11 variants. The third version (Wharton et al., 1994) asks four questions at each action step: will the user try to achieve the right effect, notice that the correct action is available, associate the action with the effect, and see progress after acting. Reviewers agree CW is easy to learn but tedious and slow; the Streamlined CW cuts the questions to two. No study has compared the variants on equal terms, and earlier CW-versus-other-method comparisons were found to have many anomalies (Gray & Salzman, 1998).
- **For the design system:** Use a streamlined cognitive walkthrough on first-use flows where users get no training, such as the create/edit flows of the admin CRUD apps or the first patch in the synth editor, to check whether the next action is discoverable. Follow it with a real test.
- **Caveats:** A structured narrative review, not a protocol-driven systematic review. CW targets learnability by exploration, so it says little about expert efficiency in the data-dense tools.

### Questionnaires and metrics

#### [lewis-2018-sus] The System Usability Scale: Past, Present, and Future
- **Source:** Lewis, J. R. (2018). *International Journal of Human–Computer Interaction, 34(7), 577–590*. doi:[10.1080/10447318.2018.1455307](https://doi.org/10.1080/10447318.2018.1455307)
- **Type / level:** narrative review · **A** · abstract only
- **Findings:** Reviews the SUS from its origins in the 1980s to 2018. The SUS is the most widely used standardized questionnaire for perceived usability. Although its originator called it a 'quick and dirty' scale, the accumulated research shows it is quick but not dirty, and the author recommends it whenever a measure of perceived usability is needed.
- **For the design system:** Use the 10-item SUS after test sessions and in periodic app-level surveys as our system-level perceived-usability metric, so scores compare across our apps and over releases.
- **Caveats:** Abstract only. SUS rates a whole system, not a single component. Published norms and grading scales (for example in Sauro & Lewis's book, listed in where-to-find.md) were not checked here. Perceived usability correlates only weakly with performance [hornbaek-2007].

#### [lewis-2013-umuxlite] UMUX-LITE
- **Source:** Lewis, J. R., Utesch, B. S., & Maher, D. E. (2013). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '13), 2099–2102*. doi:[10.1145/2470654.2481287](https://doi.org/10.1145/2470654.2481287)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Full title: 'UMUX-LITE: when there's no time for the SUS'. A two-item questionnaire derived from Finstad's UMUX: 'This system's capabilities meet my requirements' and 'This system is easy to use'. In two independent surveys, reliability was .82 and .83, correlation with the SUS was .81 in both, and correlation with likelihood-to-recommend was .74 and .73. Means were slightly below SUS but could be aligned with a regression formula.
- **For the design system:** For in-app pulse surveys in the desktop tools, where a 10-item form is too long, use the two UMUX-LITE items. Apply the published regression adjustment before comparing with SUS scores.
- **Caveats:** Abstract only. Survey data, not task-based tests. Crossref lists the title as 'UMUX-LITE' only. The parent UMUX (Finstad, 2010) was not separately reviewed here.

#### [sauro-2009] Comparison of three one-question, post-task usability questionnaires
- **Source:** Sauro, J., & Dumas, J. S. (2009). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '09), 1599–1608*. doi:[10.1145/1518701.1518946](https://doi.org/10.1145/1518701.1518946)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** 26 participants did the same five tasks in two software applications and rated each task with one of three single questions: a Likert item, Usability Magnitude Estimation (UME) or the Subjective Mental Effort Question (SMEQ). All three told the applications apart with 26 participants, but the Likert and SMEQ items were more sensitive at small sample sizes, and both were easy to learn and quick to answer.
- **For the design system:** After each task in a usability test, ask one ease-of-use rating (a single Likert item; practitioners call the 7-point version the Single Ease Question, SEQ). Per-task ratings point to the component or step that caused trouble.
- **Caveats:** Abstract only. One study with 26 participants and two applications. The SEQ name and its exact anchors come from later practitioner use, not from this abstract.

#### [hornbaek-2007] Meta-analysis of correlations among usability measures
- **Source:** Hornbæk, K., & Law, E. L. (2007). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '07), 617–626*. doi:[10.1145/1240624.1240722](https://doi.org/10.1145/1240624.1240722)
- **Type / level:** meta-analysis · **A** · abstract only
- **Findings:** Using raw data from 73 studies, correlations between usability measures were low: effectiveness–efficiency r = .247 ± .059, efficiency–satisfaction .196 ± .064, effectiveness–satisfaction .164 ± .062. Task complexity did not change them. Standard satisfaction questionnaires were more reliable than homegrown ones, and users' perceptions of a phenomenon were generally not correlated with objective measures of the same phenomenon.
- **For the design system:** Report task success, time or errors, and satisfaction separately for every design-system change, and never infer one from another. Use standardized questionnaires (SUS, UMUX-LITE, SEQ), not homegrown scales.
- **Caveats:** Abstract only. Studies up to about 2006, mostly research prototypes rather than production apps.

### Remote testing and online experiments

#### [andreasen-2007] What happened to remote usability testing?
- **Source:** Andreasen, M. S., Nielsen, H. V., Schrøder, S. O., & Stage, J. (2007). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '07), 1405–1414*. doi:[10.1145/1240624.1240838](https://doi.org/10.1145/1240624.1240838)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Full title: 'What happened to remote usability testing? An empirical study of three methods'. A lab think-aloud test was compared with three remote methods. Remote synchronous testing (real time, test monitor in another place) was virtually equivalent to the lab. The two asynchronous methods took participants considerably longer and identified fewer usability problems.
- **For the design system:** Use remote moderated sessions (video call with screen sharing) as our default for problem-finding tests. Keep unmoderated, asynchronous tools for collecting task metrics at larger sample sizes, not for discovering problems.
- **Caveats:** Abstract only; 2007 tooling, and the sample sizes were not checked. An often-cited 2002 lab-versus-remote comparison (Tullis et al., UPA conference) could not be verified against a primary record and is not used here.

#### [kohavi-2009] Controlled experiments on the web: survey and practical guide
- **Source:** Kohavi, R., Longbotham, R., Sommerfield, D., & Henne, R. M. (2009). *Data Mining and Knowledge Discovery, 18(1), 140–181*. doi:[10.1007/s10618-008-0114-1](https://doi.org/10.1007/s10618-008-0114-1)
- **Type / level:** peer-reviewed survey · **B** · open
- **Findings:** A practical guide drawn from experiments at Microsoft and Amazon. It recommends one agreed Overall Evaluation Criterion (OEC), power and sample-size planning, and A/A tests to validate the system, and notes that randomisation is harder than it looks. Listed limitations: experiments show which variant wins but not why; they measure short-term effects; primacy effects (experienced users are slower with new navigation) and newness effects bias results, so tests may need to run for several weeks and be analysed for new users separately.
- **For the design system:** Use A/B tests only on high-traffic flows, with a pre-registered OEC, an A/A check and runs of at least two weeks. Analyse new and returning users separately when testing a design-system change to navigation or layout. Our inference from the power discussion: the low-traffic admin apps will rarely have enough users, so test those with usability sessions instead.
- **Caveats:** Published online 2008, print issue 2009. Based on large consumer web properties (search, e-commerce). The authors' later book (Kohavi, Tang & Xu, 2020) is listed in where-to-find.md.

### Standard

#### [iso9241-11-2018] Ergonomics of human-system interaction — Part 11: Usability: Definitions and concepts (ISO 9241-11:2018)
- **Source:** International Organization for Standardization (2018). *ISO 9241-11:2018, 2nd edition*. <https://www.iso.org/standard/63500.html>
- **Type / level:** standard · **Normative** · abstract only
- **Findings:** Defines usability as the 'extent to which a system, product or service can be used by specified users to achieve specified goals with effectiveness, efficiency and satisfaction in a specified context of use', and satisfaction as the extent to which the user's physical, cognitive and emotional responses meet their needs and expectations. It does not prescribe evaluation methods. Published March 2018 and last reviewed and confirmed in 2023.
- **For the design system:** Every evaluation plan for a component names its users, goals and context of use (for example: expert user, keyboard and mouse, 1440 px desktop, mapping 200 patch cables) and reports all three outcomes: effectiveness, efficiency and satisfaction.
- **Caveats:** A definition, not evidence. Paywalled; the definitions were read from the official sample preview and the ISO page could only be confirmed through web search, because iso.org blocks automated requests.

### LLM-assisted evaluation

#### [duan-2024] Generating Automatic Feedback on UI Mockups with Large Language Models
- **Source:** Duan, P., Warner, J., Li, Y., & Hartmann, B. (2024). *Proceedings of the CHI Conference on Human Factors in Computing Systems (CHI '24), 1–20*. doi:[10.1145/3613904.3642782](https://doi.org/10.1145/3613904.3642782)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** A Figma plugin sent a JSON representation of a UI plus a written set of heuristics to GPT-4. It was assessed on 51 UIs with three guideline sets, and compared against 12 expert designers on 12 UIs. Of 100 distinct violations, 9 were found only by GPT-4, 29 by both and 62 only by the experts. GPT-4 had slightly higher recall and slightly lower F1 than an average single human evaluator, but clearly lower precision. Humans were better at high-level issues and visual understanding. GPT-4's usefulness fell over repeated design iterations.
- **For the design system:** An LLM heuristic pass may be used as one extra cheap 'evaluator' on component docs and mockups, mainly for text and detail-level issues, with a human triaging every suggestion. It never counts as user evidence and never replaces the human reviewers required by [hertzum-2001].
- **Caveats:** Read via the arXiv version. GPT-4 (2023) without image input, mostly mobile mockups; models change fast, so the numbers will date quickly. Not replicated, and [guerino-2025] found much lower overlap with experts.

#### [guerino-2025] Can GPT-4o Evaluate Usability Like Human Experts? A Comparative Study on Issue Identification in Heuristic Evaluation
- **Source:** Guerino, G., Rodrigues, L., Capeleti, B., Mello, R. F., Freire, A., & Zaina, L. (2025). *Human-Computer Interaction – INTERACT 2025, Lecture Notes in Computer Science, 381–402*. doi:[10.1007/978-3-032-05005-2_20](https://doi.org/10.1007/978-3-032-05005-2_20)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** GPT-4o ran a heuristic evaluation (Nielsen's heuristics, literature-grounded prompt) on screenshots of a web system and was compared with human experts. Only 21.2% of the issues the experts found were also found by GPT-4o, which reported 27 new issues. It did better on aesthetic-and-minimalist design and match-with-the-real-world, and worst on flexibility, user control and efficiency. It also produced several false positives from hallucination.
- **For the design system:** Do not use LLM reviews to judge efficiency features (shortcuts, bulk actions, customisation) in the data-dense tools; those are exactly the heuristics where the model was weakest.
- **Caveats:** Abstract only (arXiv version). Published online September 2025; Crossref dates the print volume 2026. One web system and one model; not replicated. Conflicts in degree with [duan-2024].

## Contested / thin evidence
- **How many test users are enough?** The 5-user rule comes from an average fitted across studies [nielsen-1993-problems]; measured spread shows a 5-user set can find as little as 55% [faulkner-2003]. The right number depends on how detectable the problems are and how varied the users are (novices and experts in our tools). Treat "5 users" as the size of one iterative round, not a coverage guarantee.
- **Do expert reviews find the same problems as tests?** CUE-4 found no practical difference [molich-2008], but agreement between teams was so low that this mostly shows both methods are unreliable on their own [hertzum-2001]. Comparisons between evaluation methods have themselves been criticised as methodologically weak (Gray & Salzman, as reviewed in [mahatody-2010]).
- **Perceived versus measured usability.** Satisfaction scores and performance correlate weakly [hornbaek-2007], so a good SUS score does not show that experts are fast. The data-dense tools need time and error measures as well as questionnaires.
- **Lab versus remote.** The evidence is old (2007 tooling) [andreasen-2007]. An often-quoted 2002 comparison by Tullis et al. could not be verified against a primary record.
- **LLM-assisted evaluation** is new and inconsistent: GPT-4 roughly matched one human evaluator on F1 in one study [duan-2024], while GPT-4o found only about a fifth of experts' issues in another [guerino-2025]. Both are single studies with models that are already out of date. Settle this with our own side-by-side comparison before relying on it.
- **A/B testing in low-traffic apps.** The power requirements in [kohavi-2009] imply that most of our internal tools cannot run meaningful online experiments. Candidate for gaps.md: decide which apps, if any, have enough traffic.
