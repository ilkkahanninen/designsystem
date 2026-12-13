# Icons, labels and imagery

> Scope: icon recognition and learnability, icons with and without labels, icon characteristics (semantic distance, familiarity, complexity, concreteness, distinctiveness), tooltips and hover labels, comprehension testing. Related: [content-microcopy](content-microcopy.md) · [accessibility-inclusive](accessibility-inclusive.md) · [expert-use-keyboard](expert-use-keyboard.md) · [evaluation-methods](evaluation-methods.md) · [navigation-ia-menus](navigation-ia-menus.md).

## What the evidence supports
- Default to icon plus visible text label. Icon-only controls cost novices time and help look-ups at first and are rated harder to use; the gap narrows with practice. Icon-only is acceptable for frequent, learned actions in dense expert toolbars. [wiedenbeck-1999] [leung-2011] [harley-2014] (B)
- Keep one icon per concept, used the same way everywhere. Semantic closeness drives first-time understanding, and familiarity built through consistent use drives speed later. This supports our existing convention. [isherwood-2007] [mcdougall-2000] (B)
- Draw simple, few-feature icons that differ clearly in shape and meaning from the icons around them. Complexity slows search, and complex icons can be no better than blank shapes. [byrne-1993] [mcdougall-2000] [collaud-2022] (B)
- Give every icon-only control and readout an accessible name; the title attribute must not be the only label. Title tooltips need a mouse, so they exclude keyboard and touch users. Show hover labels with a Tooltip component that also opens on keyboard focus and is dismissible, hoverable and persistent. [whatwg-html-2026] [wcag22-2023] (Normative)
- On touch layouts, do not depend on hover: show text labels next to icons (or a visible legend), especially for older users. [harley-2014] [leung-2011] [whatwg-html-2026] (B)
- For unfamiliar functions in complex tools, a richer tooltip (a description, optionally a link or clip) helps people learn and remember the feature. [grossman-2010] (B)
- Before adding a new icon, test comprehension with an open-ended "what does this mean?" question, one variant per participant; if no variant scores well, ship the concept with a label. [iso9186-1-2014] [mcdougall-1999] (Normative)
- Our convention (one icon per concept used the same way everywhere; icon-only readouts with a `title` hover label), checked: keep the one-icon-per-concept rule, which the evidence supports. Keep icon-only readouts only in dense desktop views for experienced users, not on touch. Replace `title` with an accessible name plus a Tooltip that also opens on focus. `title` is not shown on keyboard focus or touch, and it escapes WCAG 1.4.13 only because the browser controls it, so passing that criterion does not make the label reachable. [isherwood-2007] [wiedenbeck-1999] [whatwg-html-2026] [wcag22-2023] (B)

## Sources

### Labels versus icons
#### [wiedenbeck-1999] The use of icons and labels in an end user application program: An empirical study of learning and retention
- **Source:** Wiedenbeck, S. (1999). *Behaviour & Information Technology*, 18(2), 68–82. doi:[10.1080/014492999119129](https://doi.org/10.1080/014492999119129)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Novice computer users learned an application whose buttons had text labels only, icons only, or icons plus labels, over an initial and a delayed session. In session 1, performance was best with label-only and icon+label buttons; icon-only was much worse, especially in time and help look-ups, but approached the others in session 2. Retention was worse for icon-only, briefly. Perceived ease of use was consistently highest for icon+label.
- **For the design system:** IconButton default is icon plus visible text label. Icon-only buttons are for frequent, already-learned actions in dense toolbars, and still need an accessible name and a hover/focus label.
- **Caveats:** 1999 desktop application; novices only; sample size not in the abstract. Shows the icon-only penalty shrinking with practice, but not what happens for experts over months.

#### [leung-2011] Age-related differences in the initial usability of mobile device icons
- **Source:** Leung, R., McGrenere, J., & Graf, P. (2011). *Behaviour & Information Technology*, 30(5), 629–642. doi:[10.1080/01449290903171308](https://doi.org/10.1080/01449290903171308)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** An exploratory qualitative study and a follow-up experiment found that older adults (65+) had more problems using existing mobile-device icons than younger adults. Icons that were semantically close, familiar, labelled and concrete improved initial usability for older adults.
- **For the design system:** On mobile and touch layouts, show text labels with icons; this matters most for older users and first use.
- **Caveats:** Initial use only; sample sizes not in the abstract. Published online 2009, in print 2011.

#### [harley-2014] Icon Usability
- **Source:** Harley, A. (2014). *Nielsen Norman Group*. [nngroup.com/articles/icon-usability](https://www.nngroup.com/articles/icon-usability/)
- **Type / level:** practitioner article · **D** · open
- **Findings:** Guidance drawn from NN/g usability testing. Few icons are close to universally recognised (home, print, magnifying glass for search); others such as the heart, star and hamburger carry competing meanings across products. In one study, an unlabelled clock icon used for history was clicked by no participant. Recommends visible text labels at all times, not labels revealed on hover, which add interaction cost and fail on touch devices.
- **For the design system:** Same direction as [wiedenbeck-1999]: visible labels by default; hover labels are a fallback for dense desktop toolbars only.
- **Caveats:** Qualitative observations without a stated method, hence level D. 2014.

### Icon characteristics and learning
#### [mcdougall-1999] Measuring symbol and icon characteristics: Norms for concreteness, complexity, meaningfulness, familiarity, and semantic distance for 239 symbols
- **Source:** McDougall, S. J. P., Curry, M. B., & de Bruijn, O. (1999). *Behavior Research Methods, Instruments, & Computers*, 31(3), 487–519. doi:[10.3758/bf03200730](https://doi.org/10.3758/bf03200730)
- **Type / level:** dataset report · **B** · abstract only
- **Findings:** Rating norms for 239 symbols and icons on five characteristics: concreteness, complexity, meaningfulness, familiarity and semantic distance (how closely the picture relates to its meaning), with the interrelations between these dimensions.
- **For the design system:** When choosing or reviewing icons for the icon set, rate candidates on semantic distance, familiarity and complexity, not only on visual style.
- **Caveats:** Symbols drawn from 1990s sources; norms are ratings, not performance data.

#### [mcdougall-2000] Exploring the effects of icon characteristics on user performance: The role of icon concreteness, complexity, and distinctiveness.
- **Source:** McDougall, S. J. P., de Bruijn, O., & Curry, M. B. (2000). *Journal of Experimental Psychology: Applied*, 6(4), 291–306. doi:[10.1037/1076-898x.6.4.291](https://doi.org/10.1037/1076-898x.6.4.291)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** A series of studies varied user experience, task demands and presentation context. Concreteness mainly affected the initial grasp of an icon's meaning; complexity effects persisted longer and were tied to search efficiency; distinctiveness effects were complex, and distinctiveness was improved by using both semantic and visual contrasts.
- **For the design system:** Icon set: keep glyphs simple for fast search, and make icons that appear together differ both in shape and in meaning; no near-identical icons in one toolbar.
- **Caveats:** Lab tasks; abstract only.

#### [isherwood-2007] Icon Identification in Context: The Changing Role of Icon Characteristics With User Experience
- **Source:** Isherwood, S. J., McDougall, S. J. P., & Curry, M. B. (2007). *Human Factors*, 49(3), 465–476. doi:[10.1518/001872007x200102](https://doi.org/10.1518/001872007x200102)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** 30 participants identified icons over a long series of trials. Icon characteristics accounted for up to 69% of the variance in performance. Semantic distance mattered most early, while icon–function links were being learned; familiarity mattered later. Concreteness was less important than often assumed.
- **For the design system:** Supports our one-icon-per-concept rule: choose icons that depict the function closely, reuse conventional icons, and never reuse an icon for a second concept, because familiarity built through consistent use is what keeps experienced users fast.
- **Caveats:** Lab identification task; abstract only.

#### [byrne-1993] Using icons to find documents: simplicity is critical
- **Source:** Byrne, M. D. (1993). *CHI '93 Proceedings*, 446–453. doi:[10.1145/169059.169369](https://doi.org/10.1145/169059.169369)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Proposed and tested a model of searching for documents represented by icons. The type of icon was the most important factor: simple icons (discriminable by a few features) helped search, while complex icons were no better than plain rectangles.
- **For the design system:** Icon style for lists, trees and toolbars: simple, few-feature glyphs. Avoid detailed or illustrative icons where users scan for items.
- **Caveats:** 1993 file-icon search task; abstract only.

#### [collaud-2022] Design standards for icons: The independent role of aesthetics, visual complexity and concreteness in icon design and icon understanding
- **Source:** Collaud, R., et al. (2022). *Displays*, 74, 102290. doi:[10.1016/j.displa.2022.102290](https://doi.org/10.1016/j.displa.2022.102290)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** 64 icons were designed to vary aesthetics, visual complexity and concreteness independently. Participants reported each icon's function and rated it. The manipulated characteristics had independent effects on icon processing, with two exceptions for which the authors propose solutions.
- **For the design system:** Judge visual polish, detail level and literalness separately when reviewing icons. A more attractive icon is not by that fact a more understandable one.
- **Caveats:** Icons built for research; open access, but only the abstract was read.

### Tooltips and hover labels
#### [whatwg-html-2026] HTML Living Standard, §3.2.6.1 The title attribute
- **Source:** WHATWG (living document). *HTML Living Standard*. [html.spec.whatwg.org/multipage/dom.html#the-title-attribute](https://html.spec.whatwg.org/multipage/dom.html#the-title-attribute)
- **Type / level:** standard · **Normative** · open
- **Findings:** The title attribute gives advisory information, such as a tooltip. The standard states that relying on it is discouraged because many user agents do not expose it accessibly, for example by requiring a pointing device to show the tooltip, which excludes keyboard-only users and touch-only users such as anyone with a modern phone or tablet.
- **For the design system:** The title attribute cannot be the only label for an icon-only control or readout. Give each one an accessible name (aria-label or visually hidden text) and show the visible label with a Tooltip component that opens on hover and on keyboard focus.
- **Caveats:** A living standard; the text was read on 2026-12-12.

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C Accessibility Guidelines Working Group (2023). W3C Recommendation (2023, updated 12 December 2024). [w3.org/TR/WCAG22](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** SC 1.1.1 (A): non-text content that is a control or accepts input has a name that describes its purpose. SC 1.4.13 (AA): content that appears on hover or focus must be dismissible without moving pointer or focus, hoverable (the pointer can move onto it) and persistent; custom tooltips are covered, but browser tooltips from the title attribute are exempt because the user agent controls them. SC 2.5.3 (A): for components whose labels include text, the accessible name contains the text presented visually.
- **For the design system:** Every IconButton and icon-only readout has an accessible name matching its hover label. The Tooltip component opens on hover and keyboard focus, closes on Escape, and stays open while the pointer is over it.
- **Caveats:** The title exemption in 1.4.13 means a title-only tooltip passes that criterion while still failing keyboard and touch users [whatwg-html-2026].

#### [grossman-2010] ToolClips: an investigation of contextual video assistance for functionality understanding
- **Source:** Grossman, T., & Fitzmaurice, G. (2010). *CHI '10 Proceedings*, 1515–1524. doi:[10.1145/1753326.1753552](https://doi.org/10.1145/1753326.1753552)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** ToolClips extend tooltips with text and short video. In a first study users fitted ToolClip use into their primary tasks. In a second study, users with ToolClips completed 7 times as many unfamiliar tasks as users of a commercial online help system, and were significantly faster one week later.
- **For the design system:** For complex tools (synth editor, map maker), the Tooltip component may carry a one-line description and a "learn more" link or clip for unfamiliar functions, on top of the plain name.
- **Caveats:** Desktop and hover-based, so not usable on touch. Compared with a help system, not with plain tooltips. Often cited as 2009; the CHI paper is 2010.

### Comprehension testing
#### [iso9186-1-2014] ISO 9186-1:2014 Graphical symbols — Test methods — Part 1: Method for testing comprehensibility
- **Source:** International Organization for Standardization (2014). ISO 9186-1:2014. [iso.org/standard/59226.html](https://www.iso.org/standard/59226.html)
- **Type / level:** standard · **Normative** · abstract only
- **Findings:** Specifies a comprehension test: each respondent sees one variant per referent and is asked "What do you think this symbol means?" (optionally also what action they should take). Each variant is scored by the percentage of correct answers. The aim is symbols understood without supplementary text; where that cannot be achieved, the symbol may need supplementary text. Pass scores are set by the standardising bodies, not by this part.
- **For the design system:** Before adding a new icon to the set, run a small open-ended comprehension test on this model (one variant per participant). If no variant scores well, ship the concept with a text label.
- **Caveats:** Written for public-information and safety symbols, not software icons. Only the public preview was read; iso.org blocks automated fetches. Thresholds often quoted with it (67%, 85%) are not in this part and were not verified.

## Contested / thin evidence
- **Icon-only versus icon+label for experts.** No recent peer-reviewed study comparing icon-only with icon+label in modern desktop or mobile apps was found. The best controlled evidence is from 1999 with novices [wiedenbeck-1999], where the icon-only penalty shrank by the second session. How far it shrinks for daily expert use is unknown; worth our own test (see gaps.md).
- **Concreteness.** Older advice favoured concrete (pictorial) icons. Later work found concreteness matters mainly at first and less than semantic distance and familiarity [mcdougall-2000] [isherwood-2007], and that it can be varied independently of complexity and appeal [collaud-2022].
- **"Universal" icons.** The claim that only home, print and search are near-universal comes from qualitative practitioner observation [harley-2014], not from a measured recognition study.
- **Comprehension pass marks.** Figures such as 67% or 85% correct are often quoted with ISO 9186. That standard leaves pass scores to the standardising committees [iso9186-1-2014], and the quoted values could not be verified. Any threshold we adopt is our own choice.
- **Hover delay and tooltip timing.** No primary evidence on tooltip show/hide delays was found; current values in design systems are convention.
