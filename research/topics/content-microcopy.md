# Content and microcopy

> Scope: plain language, writing for scanning, button and link labels and button hierarchy, sentence case versus title case versus all caps, instructions users don't read, and readability formulas. Related: [forms-validation](forms-validation.md) · [errors-undo-confirmation](errors-undo-confirmation.md) · [typography-readability](typography-readability.md) · [icons-labels-imagery](icons-labels-imagery.md) · [layout-hierarchy-density](layout-hierarchy-density.md) · [accessibility-inclusive](accessibility-inclusive.md).

## What the evidence supports
- Write UI and help text to be skimmed: short, front-loaded, in lists, with no promotional tone. Concise, scannable, objective text more than doubled measured usability [morkes-1997] (C). Half of all page visits lasted under 10 s [weinreich-2008] (B). Adopt plain language as the content standard [iso24495-1-2023] (Normative) [govuk-clear-language-2026] (D).
- **Convention check, "no text explaining the rules": mostly supported, with one required exception.** People rarely read manuals and solve problems by experimenting or asking colleagues [novick-2006] (B), and immediate messages are ignored while users are completing a form [bargas-avila-2007] (B). But brief instructions at the point of input work: format hints at the field raised correct answers from 45% to 96% [christian-2007] (B), and stating format rules before submission was among the most effective form guidelines [seckler-2014] (B). WCAG 3.3.2 (level A) requires instructions where input has rules [wcag22-2023] (Normative). So allow field-level hint text, and don't allow explanatory paragraphs.
- **Convention check, "one primary button per screen, two levels at one size": partly supported.** The evidence supports a clear visual difference between primary and secondary actions. Near-identical buttons made users worry about clicking the wrong one, and one placement variant produced 6 wrong "Cancel" clicks among 23 users [wroblewski-2007] (C). "At most one primary per page" is convention [govuk-button-2026] (D). GOV.UK also has a rarely used third, destructive variant, which our two-level rule leaves out. We found no evidence about button sizes. On target size, see [input-targets-pointing](input-targets-pointing.md).
- Button labels name the action with a verb that matches the outcome ("Save and continue", "Delete file"), never Yes/No/OK for consequential choices [govuk-button-2026] [nielsen-2018-confirmation] (D). This is convention-level evidence.
- **Convention check, "sentence case everywhere, no all caps": a sound convention, but not justified by legibility.** We found no study comparing sentence case and title case. Sentence case is the GOV.UK convention [govuk-style-guide-2026] (D). Upper case was more legible than mixed case near threshold sizes, especially for low-vision readers [arditi-2007] (B). Keep "no all caps" as a rule of consistency and tone, not legibility.
- Don't use readability formulas as targets for UI text. Flesch–Kincaid was calibrated on training-manual passages with 1970s Navy recruits and counts only word and sentence length [kincaid-1975] (C). Formulas are weak compared with testing with real readers [redish-2000] (D). Use them, at most, as a smoke test for long help pages, alongside WCAG 3.1.5 [wcag22-2023] (Normative, AAA).

## Sources

### Plain language and scanning

#### [morkes-1997] Concise, SCANNABLE, and Objective: How to Write for the Web
- **Source:** Morkes, J., & Nielsen, J. (1997). *Nielsen Norman Group*. [https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/](https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/)
- **Type / level:** industry study · **C** · open
- **Findings:** Three studies with 81 users in total. In the measurement study, 51 users each used one of five versions of a seven-page tourism site. Compared with the promotional control version, the concise version scored 58% higher on a combined usability measure, the scannable version (lists, highlighted keywords) 47% higher, the objective (non-promotional) version 27% higher, and the version combining all three 124% higher.
- **For the design system:** Writing rules for help pages, empty states and descriptions: cut words, use lists and meaningful headings, and avoid promotional language.
- **Caveats:** The web of 1997, one site, informational content rather than app UI. The usability score combines time, errors, memory and satisfaction. Not peer-reviewed.

#### [weinreich-2008] Not Quite the Average: An Empirical Study of Web Use
- **Source:** Weinreich, H., Obendorf, H., Herder, E., & Mayer, M. (2008). *ACM Transactions on the Web*, 2(1), 1–31. doi:[10.1145/1326561.1326566](https://doi.org/10.1145/1326561.1326566)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** Long-term client-side logging of 25 participants' web browsing over two to four months, plus interviews. Browsing was rapid even on pages with substantial content. 25% of pages were displayed for less than 4 s, and 52% of visits were shorter than 10 s (median 9.4 s). Pages viewed for under 12 s averaged 430 words, more than anyone can read in that time. The authors conclude that pages should be designed for cursory reading.
- **For the design system:** Assume UI and help text gets skimmed. Put the key word first in labels, headings and messages, and keep descriptions short.
- **Caveats:** General web browsing in the mid-2000s, not task-focused use of an app. Time on page is an upper bound on reading time. The widely quoted claim that "users read 20–28% of the words" is a later Nielsen Norman Group reanalysis of this dataset, not a result reported in the paper.

#### [redish-2012] Letting Go of the Words: Writing Web Content that Works
- **Source:** Redish, J. (2012). *Letting Go of the Words: Writing Web Content that Works* (2nd ed.). Morgan Kaufmann/Elsevier. [https://shop.elsevier.com/books/letting-go-of-the-words/redish/978-0-12-385930-3](https://shop.elsevier.com/books/letting-go-of-the-words/redish/978-0-12-385930-3)
- **Type / level:** book · **D** · book
- **Findings:** Practitioner book on writing clear, usable web content in plain language. It treats web readers as people who scan and skim rather than read, and frames web writing as a conversation started by the user's goal. It covers headings, navigation pathways, sentence-level writing, lists and tables, meaningful links, editing, style guides and usability testing of content. The second edition adds tablets and smartphones.
- **For the design system:** A basis for our content guidelines: headings that answer users' questions, meaningful link text, and lists instead of paragraphs.
- **Caveats:** D-level guidance, though it draws on usability research and agrees with [morkes-1997] and [weinreich-2008].

#### [iso24495-1-2023] Plain language — Part 1: Governing principles and guidelines (ISO 24495-1:2023)
- **Source:** ISO (2023). *ISO 24495-1:2023*, first edition. [https://www.iso.org/standard/78907.html](https://www.iso.org/standard/78907.html)
- **Type / level:** standard · **Normative** · abstract only
- **Findings:** International standard giving governing principles and guidelines for plain-language documents. It is organised around four principles: readers get what they need (relevant), can easily find it (findable), can easily understand it (understandable) and can use it (usable). It applies to most written languages, including technical writing, and leaves the accessibility of digital documents to WCAG and EN 301 549.
- **For the design system:** Use the four principles as acceptance criteria when reviewing help pages and UI copy.
- **Caveats:** A voluntary standard, not a legal requirement for us. The full text is paywalled; it was verified only through the ISO listing and secondary summaries. It describes outcomes and process, not specific UI wording.

#### [govuk-clear-language-2026] Use clear language
- **Source:** Government Digital Service (n.d.). *GOV.UK content and publishing guidance*. [https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/writing-guidelines/clear-language/)
- **Type / level:** design-system guidance · **D** · open
- **Findings:** Plain English is mandatory on GOV.UK. Use short, familiar words ("buy", not "purchase"), avoid jargon, use the active voice, split sentences over 25 words, keep paragraphs to 5 sentences or fewer, and explain specialist terms on first use. The page supports this with UK adult literacy data (about 1 in 6 adults in England have very poor literacy), GDS research finding that people with higher literacy also prefer plain English, and a study of legal language in which most people preferred clear English.
- **For the design system:** House writing rules for help pages and error text. Expert audiences (synth and music tools) keep their domain terms but still get plain sentence structure.
- **Caveats:** Cites summaries of research rather than methods. Written for a public-service audience.

### Instructions and help

#### [novick-2006] Why don't people read the manual?
- **Source:** Novick, D. G., & Ward, K. (2006). *Proceedings of the 24th Annual ACM International Conference on Design of Communication (SIGDOC '06)*, 11–18. doi:[10.1145/1166324.1166329](https://doi.org/10.1145/1166324.1166329)
- **Type / level:** peer-reviewed field study · **B** · abstract only
- **Findings:** In-depth interviews with 25 users of computer applications. Few kept paper manuals for their most-used applications, and none complained about the lack. They used online help more often than manuals, but solved problems just as often by asking a colleague or experimenting. They had trouble navigating help systems, especially finding useful search terms, and were dissatisfied with the level of explanation.
- **For the design system:** Supports "screens show state and actions": put essential guidance in the UI where the action happens (labels, field hints, empty states), and make help pages searchable in users' own words.
- **Caveats:** Self-reported interviews about desktop software of the mid-2000s. In-context hints were not tested.

### Readability formulas

#### [kincaid-1975] Derivation of New Readability Formulas (Automated Readability Index, Fog Count and Flesch Reading Ease Formula) for Navy Enlisted Personnel
- **Source:** Kincaid, J. P., Fishburne, R. P., Jr., Rogers, R. L., & Chissom, B. S. (1975). *Research Branch Report 8-75*. Naval Technical Training Command. doi:[10.21236/ada006655](https://doi.org/10.21236/ada006655)
- **Type / level:** technical report · **C** · abstract only
- **Findings:** Three readability formulas (Automated Readability Index, Fog Count and Flesch Reading Ease) were recalculated as grade-level formulas for Navy use. The data came from 531 enlisted personnel in four technical training schools at two Navy bases, who took a standard reading comprehension test and answered questions on 18 passages from Navy training manuals. The report is the origin of the Flesch–Kincaid Grade Level.
- **For the design system:** If we score help pages, treat Flesch–Kincaid as a rough check of sentence and word length only. Never use it as a target for button labels or short UI strings.
- **Caveats:** Calibrated on continuous training-manual passages and a specific 1970s military population. The formulas count syllables and sentence length and ignore meaning, structure and layout [redish-2000]. A technical report, not peer-reviewed.

#### [redish-2000] Readability formulas have even more limitations than Klare discusses
- **Source:** Redish, J. (2000). *ACM Journal of Computer Documentation*, 24(3), 132–137. doi:[10.1145/344599.344637](https://doi.org/10.1145/344599.344637)
- **Type / level:** peer-reviewed theory · **D** · abstract only
- **Findings:** Commentary that reviews the literature and finds readability formulas technically weak compared with usability testing with typical readers. The formulas were developed for children's school books, not adult technical documentation. They ignore differences between readers and the effects of content, layout and retrieval aids, and they measure countable features instead of what drives comprehension.
- **For the design system:** Check copy with users (quick comprehension or task tests) rather than with formula scores.
- **Caveats:** Expert review and commentary, no new data.

### Buttons, labels and letter case

#### [wroblewski-2007] Primary & Secondary Actions in Web Forms
- **Source:** Wroblewski, L. (2007, August 27). *LukeW Ideation + Design*. [https://www.lukew.com/ff/571/primary-secondary-actions-in-web-forms](https://www.lukew.com/ff/571/primary-secondary-actions-in-web-forms)
- **Type / level:** practitioner article · **C** · open
- **Findings:** Eye-tracking and usability test run with Etre: 23 participants each completed six variants of a form that differed in how the primary action (Submit) and the secondary action (Cancel) were presented. Five variants had 100% success. In one placement variant, six participants clicked "Cancel" by mistake. Near-identical green buttons side by side were fastest, but some users worried they "could quite easily click the wrong one". A visually weaker secondary action (a grey button or a link) made the primary action easier to find, at the cost of a few more fixations. Aligning the actions with the input fields helped.
- **For the design system:** The primary and secondary Button variants must differ clearly in visual weight, and a secondary action can be a text-style button. Align form actions with the input column, and keep Cancel away from where the eye expects Submit.
- **Caveats:** Small sample and a practitioner write-up without statistics. One simple form. Doesn't test how many primary buttons a screen should have.

#### [govuk-button-2026] Button
- **Source:** GOV.UK Design System (n.d.). Component page. [https://design-system.service.gov.uk/components/button/](https://design-system.service.gov.uk/components/button/)
- **Type / level:** design-system guidance · **D** · open
- **Findings:** Use a default (primary) button for the main call to action and avoid more than one per page: "Having more than one main call to action reduces their impact, and makes it harder for users to know what to do next." Secondary buttons are for secondary actions. Warning buttons are used sparingly, for serious actions that are hard to undo, with a confirmation step and without relying on red alone. Button text is in sentence case and describes the action ("Save and continue" versus "Continue"). Disabled buttons are avoided because of poor contrast and confusion. The only research note is that green start buttons improved click-through on GOV.UK.
- **For the design system:** Matches our convention of one primary Button per screen and secondary for the rest. It also points to a third, destructive variant, used rarely. Labels are sentence case and start with a verb. Avoid disabled buttons; say why the action isn't available instead.
- **Caveats:** Convention without published comparisons. GOV.UK pages are linear, single-task pages, unlike multi-panel desktop tools.

#### [govuk-style-guide-2026] A to Z style guide
- **Source:** Government Digital Service (n.d.). *GOV.UK content and publishing guidance*. [https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/](https://guidance.publishing.service.gov.uk/writing-to-gov-uk-standards/style-guides/a-to-z-style-guide/)
- **Type / level:** design-system guidance · **D** · open
- **Findings:** Under "Capitalisation": use sentence case, including in page titles and service names, and don't use block capitals for large amounts of text because it is "quite hard to read". No research is cited.
- **For the design system:** Supports our sentence-case-everywhere rule as a convention.
- **Caveats:** Convention only. The legibility claim is about large amounts of text, not short labels (see [arditi-2007]).

#### [arditi-2007] Letter case and text legibility in normal and low vision
- **Source:** Arditi, A., & Cho, J. (2007). *Vision Research*, 47(19), 2499–2505. doi:[10.1016/j.visres.2007.06.010](https://doi.org/10.1016/j.visres.2007.06.010)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Using one unaltered font, the study measured size thresholds for words and random letter strings, and reading speed, for all-upper-case, all-lower-case and mixed-case text, with normally sighted and visually impaired participants. Lower-case thresholds were about 0.1 log unit higher than upper-case. At twice the acuity size, upper-case text was read faster than mixed case; at larger sizes the advantage disappeared. The authors conclude that upper case is more legible, especially for visually impaired readers, because smaller sizes can be used without losing legibility.
- **For the design system:** Legibility doesn't justify "no all caps" for short labels. Keep the rule for consistency and tone. If very small labels are ever needed (dense table headers), upper case is not a legibility risk.
- **Caveats:** Measures legibility near threshold sizes, not reading long text at normal sizes. One font.

### Normative floor

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C (2023; updated 12 December 2024). *W3C Recommendation*. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** 3.1.5 Reading Level (AAA): when text needs reading ability above lower-secondary education level (after removing proper names and titles), supplemental content or a simpler version is available. 3.3.2 Labels or Instructions (A): "Labels or instructions are provided when content requires user input."
- **For the design system:** 3.3.2 is level A. Where a field has rules users can't see (format, length, allowed characters), a short instruction is required, so the "no text explaining the rules" convention needs an exception for field hints. Use 3.1.5 as a target for help pages, not as a hard gate.
- **Caveats:** Sets minimums; it doesn't say which design works best. 2.2.4 and 3.1.5 are AAA.

## Contested / thin evidence
- **Sentence case versus title case.** We found no empirical study of reading or task performance. All support for sentence case is style-guide convention [govuk-style-guide-2026], which is still a valid reason, since it matches platform norms.
- **All caps.** The claim that all caps is harder to read comes from studies of continuous reading (see [typography-readability](typography-readability.md)). For short labels at small sizes, upper case can be more legible [arditi-2007]. GOV.UK's warning is about "large amounts of text" [govuk-style-guide-2026].
- **"Users read only 20–28% of words".** This is a Nielsen Norman Group reanalysis of the [weinreich-2008] dataset: an upper bound based on time on page, not measured reading. Use the primary paper's stay-time figures instead.
- **How old and how relevant the writing evidence is.** [morkes-1997] is a single 1997 site with informational content and an NN/g method that wasn't peer-reviewed. Its "objective" (non-promotional) effect matters more for marketing pages than for tools.
- **"No rules text" in expert tools.** Expert users of the synth, tracker and map tools may still need explanations of non-obvious domain constraints. The only evidence for "people don't read help" [novick-2006] is self-report from 2005.
- **One primary per screen in multi-panel tools.** In data-dense desktop tools a "screen" holds several independent panels, each of which may have its own main action. Neither the convention nor the evidence [wroblewski-2007] covers this case. Decide per panel and test.
- **Do experts also prefer plain language?** GOV.UK reports that people with higher literacy prefer plain English too [govuk-clear-language-2026], but cites its own research and a legal-language survey without methods. We couldn't verify the primary studies.
