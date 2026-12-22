# Forms and validation

> Scope: label placement, field size as an affordance, required and optional marking, validation timing and error presentation, choice controls, one-thing-per-page versus long forms, mobile forms, and forms in server-rendered and htmx apps. Related: [errors-undo-confirmation](errors-undo-confirmation.md) · [content-microcopy](content-microcopy.md) · [dialogs-notifications](dialogs-notifications.md) · [accessibility-inclusive](accessibility-inclusive.md) · [input-targets-pointing](input-targets-pointing.md) · [layout-hierarchy-density](layout-hierarchy-density.md).

## What the evidence supports
- Adopt the tested form guideline set as the baseline for Form and Field: labels above fields, a single column, width matched to the expected answer, format rules stated before submission, errors next to the field, and values never cleared. As a package, these made real forms faster to complete, with fewer failed submissions and higher satisfaction [seckler-2014] (B).
- Make "label above input" the default Field layout, and offer a horizontal layout for dense multi-column property panels. The label-placement evidence is weak and conflicting [penzo-2006] [das-2008] (B, small samples).
- Validate on submit by default. Re-render the form with all errors at once: an ErrorSummary at the top that receives focus, plus an ErrorMessage at each field, with values kept and validation on the server. This flow works without JavaScript and suits htmx fragment swaps [bargas-avila-2007] (B) [govuk-validation-2026] (C) [wcag22-2023] (Normative: 3.3.1, 3.3.3).
- Use live validation only for fields whose rules users can't guess (username, password, codes of fixed length). Trigger it when the user leaves the field, never on focus or the first keystroke, and clear the error on the keystroke that fixes it [wroblewski-2009] (C) [scott-2024-inline] (C). Every source that looked at it rated validating before the user has finished typing as the worst option.
- Use field width and nearby format hints as instructions. Size inputs to the expected answer with width tokens in character units, and put hints such as "MM YYYY" right at the field. Doing this raised correct formatting from 45% to 96% [christian-2007] (B), and WCAG requires instructions where input has rules [wcag22-2023] (Normative: 3.3.2).
- Mark required or optional status at the field, using more than colour. A coloured field marking beat an asterisk [pauwels-2009] (B), but colour alone fails WCAG 1.4.1, so pair it with text.
- For short single-choice lists, use RadioGroup rather than Select. Options hidden in a select are chosen less, and drop-downs produced more unanswered items [couper-2004] [healey-2007] (B). For long lists such as countries, use a type-ahead combobox.
- Mark what is chosen with two cues, never one. A state shown by one change, such as an icon, is misread with confidence, and redundant cues are read best [giwa-2026] (B). Among single cues, an option that stays on the background while the chosen one is filled, and a bolder name, were read best, and a pushed-in look alone was misread most [kuric-2022] (C). So a quiet item that is chosen (a picture, a tool, a row) takes a tint and a heavier or darker name. A toggle button or chip, lifted before it is chosen, takes a tint, an edge and a shadow inside it, the shadow never alone. Design systems draw a radio button or tick box on cards chosen like a form's answer [carbon-tile-2026] [patternfly-card-2026] [salt-selectable-card-2026] and none on tiles and single-choice grids [patternfly-card-2026] [microsoft-selection-modes-2026] (D), so a grid of pictures for one choice draws none, and one for several keeps its tick boxes [spectrum-card-2026].
- Don't make one-thing-per-page the default for mobile or expert flows. Scrolling forms were faster on mobile with no more breakoff, and breakoff depends on length and control complexity, not on paging [mavletova-2014] (B) [mavletova-2015] (A). Keep question pages for linear, branching, infrequent flows [govuk-form-structure-2016] (D).

## Sources

### Guideline sets and labels

#### [seckler-2014] Designing usable web forms: empirical evaluation of web form improvement guidelines
- **Source:** Seckler, M., Heinz, S., Bargas-Avila, J. A., Opwis, K., & Tuch, A. N. (2014). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '14)*, 1275–1284. doi:[10.1145/2556288.2557265](https://doi.org/10.1145/2556288.2557265)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Controlled eye-tracking lab experiment (N = 65). The authors applied the 20 form guidelines of Bargas-Avila et al. (2010, doi:10.5772/9500) to three real company web forms of low, medium and high original quality. The improved forms were completed faster, needed fewer submission attempts and fewer eye movements, and were rated higher. The authors' own summary picks out two guidelines with large effects: stating format requirements before submission, and placing error messages next to the field. Participants mentioned the marking of required and optional fields most often. The guideline set includes: labels above fields; one column; field width matched to the expected answer; radio buttons for short option lists; checkboxes rather than list boxes; never clearing fields after an error; and showing all errors together after submission.
- **For the design system:** Use the tested guideline package as the baseline for the Form, Field and ErrorMessage components: label above the field, single column, width matched to the expected answer, format rules shown before submission, errors next to the field, and entered values kept after an error.
- **Caveats:** The study tests the package as a whole, so the effect of each guideline can't be separated out. It is a desktop lab study of public-facing forms, not repeated expert data entry. Only the abstract and the authors' published summary were read, so no effect sizes are quoted here.

#### [penzo-2006] Label Placement in Forms
- **Source:** Penzo, M. (2006, July 12). *UXmatters*. [https://www.uxmatters.com/mt/archives/2006/07/label-placement-in-forms.php](https://www.uxmatters.com/mt/archives/2006/07/label-placement-in-forms.php)
- **Type / level:** practitioner article · **C** · open
- **Findings:** Eye-tracking comparison of four label layouts on a short form, with expert users (designers and developers) and novice users. The number of participants is not reported. With left-aligned labels to the left of the field, the saccade from label to field took about 500 ms. Right-aligned labels to the left cut this to about 170 ms for experts and 240 ms for novices, and roughly halved fixations and completion time. Labels above the field needed about 50 ms and the fewest fixations. Making those top labels bold raised the saccade time to about 80 ms.
- **For the design system:** Make "label above input" the default layout of the Field component.
- **Caveats:** No participant count and no statistics are given. The setup was ad hoc, the test pages had no visual design, and the form had only four fields. Only speed was measured. Contradicted for multi-column forms by [das-2008].

#### [das-2008] Using eye-tracking to evaluate label alignment in online forms
- **Source:** Das, S., McEwan, T., & Douglas, D. (2008). *Proceedings of the 5th Nordic Conference on Human-Computer Interaction (NordiCHI '08)*, 451–454. doi:[10.1145/1463160.1463217](https://doi.org/10.1145/1463160.1463217)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Small eye-tracking study of label positions in online forms, with UK university-educated users. The results contradicted Wroblewski's advice to put labels on top: they favoured right-aligned labels to the left of fields, at least in forms with multiple columns.
- **For the design system:** Offer a horizontal Field layout (label on the left, right-aligned) for dense, multi-column property panels such as the theme studio inspector. Don't assume top labels win everywhere.
- **Caveats:** Short paper with a small sample, written up from an undergraduate internship. Only the abstract was read. It is level B by type, but its weight is low because of its size. It conflicts with [penzo-2006].

### Validation timing and error presentation

#### [bargas-avila-2007] Usable error message presentation in the World Wide Web: Do not show errors right away
- **Source:** Bargas-Avila, J. A., Oberholzer, G., Schmutz, P., de Vito, M., & Opwis, K. (2007). *Interacting with Computers*, 19(3), 330–341. doi:[10.1016/j.intcom.2007.01.003](https://doi.org/10.1016/j.intcom.2007.01.003)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Two experiments (N = 77 and N = 90) compared ways of presenting form validation errors. Showing the erroneous fields after the user had completed the whole form performed best. Immediate error feedback, which ISO recommended at the time, performed worst: users often ignored the messages and carried on filling in the form. The authors propose a "modal theory of form completion": users are either in a completion mode or a revision mode, and they don't attend to errors while in completion mode.
- **For the design system:** Validate on submit by default, and show all errors together inside the form. Treat live validation as an exception that needs a reason.
- **Caveats:** Web forms from 2007. How the "immediate" feedback was shown (pop-up or inline) matters, and the abstract doesn't say. Conflicts with [wroblewski-2009] and [scott-2024-inline], which favour inline validation when the user leaves a field.

#### [wroblewski-2009] Inline Validation in Web Forms
- **Source:** Wroblewski, L. (2009, September 1). *A List Apart*, 291. [https://alistapart.com/article/inline-validation-in-web-forms/](https://alistapart.com/article/inline-validation-in-web-forms/)
- **Type / level:** practitioner article · **C** · open
- **Findings:** Usability and eye-tracking study run with the consultancy Etre. 22 participants aged 21–49 each completed six variants of a registration form. Compared with validation only on submit, the best inline variant gave 22% higher success, 22% fewer errors, 31% higher satisfaction, 42% shorter completion time and 47% fewer fixations. Validating after the user left a field was 7–10 s faster than validating while typing. Validating on focus and while typing had the most errors and the lowest satisfaction. Inline messages helped on hard fields (username, password), which 80–100% of participants noticed. On simple fields such as name and email only 30–50% noticed them, and green check marks on simple fields confused people.
- **For the design system:** When a field has live validation, trigger it when the user leaves the field (blur, or `hx-trigger="change"` in htmx), never on focus or on the first keystroke. Use it only for fields whose rules users can't guess. Don't add success ticks to trivial fields.
- **Caveats:** Small within-subjects sample, no inferential statistics, practitioner publication. Reader comments note that "errors" counted only errors that reached the submit button. Conflicts with [bargas-avila-2007] and [govuk-validation-2026].

#### [scott-2024-inline] Usability Testing of Inline Form Validation
- **Source:** Scott, E. (2024, January 9). *Baymard Institute*. [https://baymard.com/research-articles/inline-form-validation](https://baymard.com/research-articles/inline-form-validation)
- **Type / level:** industry study · **C** · open
- **Findings:** Draws on Baymard's repeated large-scale usability testing of e-commerce checkouts and on its benchmark: 31% of benchmarked sites had no inline validation at all. Failures observed in testing were premature validation (an error shown on focus or while the user is still typing), stale errors that stay after the input has been fixed, and no positive feedback. The article recommends: validate on blur; for fixed-length fields, also validate when the input reaches its length; once an error is showing, re-check on every keystroke and remove it as soon as the input is valid; keep server-side error handling.
- **For the design system:** When live validation is used, follow "late to complain, quick to forgive": show an error only after blur, and clear it on the keystroke that fixes it. Always keep the server-rendered error state as the fallback.
- **Caveats:** The article gives no participant numbers or method details. The context is e-commerce checkout. Baymard recommends positive (green) validation on all fields, which [wroblewski-2009] found confusing on simple fields. It conflicts with the on-submit default of [bargas-avila-2007] and [govuk-validation-2026].

#### [govuk-validation-2026] Recover from validation errors
- **Source:** GOV.UK Design System (n.d.). Pattern page. [https://design-system.service.gov.uk/patterns/validation/](https://design-system.service.gov.uk/patterns/validation/)
- **Type / level:** design-system guidance · **C** · open
- **Findings:** GOV.UK validates when the user submits, not when the user leaves a field. The page is shown again with the user's answers kept, an error summary at the top that receives keyboard focus, an error message next to each affected field, and "Error: " added to the start of the page title. Server-side validation is always required because client-side validation can fail. Client-side validation is added only if there is a user need for it. HTML5 browser validation is switched off with `novalidate`, and `required` attributes aren't used. Live validation is discouraged because it "can cause problems - especially for users who type more slowly", with the character count component as an accepted exception.
- **For the design system:** This is the reference flow for server-rendered and htmx forms: POST, server validation, then re-render the form (or swap the fragment) with an ErrorSummary and inline ErrorMessages, values kept, the page title prefixed and focus on the summary. The flow works without JavaScript, and htmx only enhances it.
- **Caveats:** The rationale comes from long use across GOV.UK services, not from published comparative data, and the page asks teams for more research. GOV.UK users are mostly public, first-time users.

### Field size, formats and required fields

#### [christian-2007] Helping Respondents Get It Right the First Time: The Influence of Words, Symbols, and Graphics in Web Surveys
- **Source:** Christian, L. M., Dillman, D. A., & Smyth, J. D. (2007). *Public Opinion Quarterly*, 71(1), 113–125. doi:[10.1093/poq/nfl039](https://doi.org/10.1093/poq/nfl039)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Experiments embedded in web surveys of random samples of university students, which asked for a month and year. Several changes were made in sequence: the size and proximity of the answer boxes, symbols (MM YYYY) instead of words, the wording of the question, and where the format instruction was placed. Together they raised use of the desired format (two-digit month, four-digit year) from 45% to 96%. The authors conclude that how the answer spaces are presented can matter as much as the question wording.
- **For the design system:** Field width is an affordance. Size inputs to the expected answer with width tokens in character units (for example `--field-width-2ch`, `-4ch`, `-10ch`) and put short format hints right next to the field. This is the main evidence that instructions at the point of input work.
- **Caveats:** Students, a survey setting and one question type. The changes were cumulative, so their individual effects are partly confounded.

#### [pauwels-2009] Error prevention in online forms: Use color instead of asterisks to mark required-fields
- **Source:** Pauwels, S. L., Hübscher, C., Leuthold, S., Bargas-Avila, J. A., & Opwis, K. (2009). *Interacting with Computers*, 21(4), 257–262. doi:[10.1016/j.intcom.2009.05.007](https://doi.org/10.1016/j.intcom.2009.05.007)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Experiment with 24 participants compared marking required fields with an asterisk against marking them with a coloured field background. Coloured marking led to fewer errors, faster completion and higher satisfaction.
- **For the design system:** Show whether a field is required or optional at the field itself, not only in a legend at the top. Combine a visual treatment with text ("required" or "optional") so the meaning doesn't depend on colour alone.
- **Caveats:** Small sample. A colour-only marker would fail WCAG 1.4.1 (Use of Color) and is not announced by screen readers, so the winning design can't be shipped as tested. Marking only the optional fields was not compared.

### Choice controls

#### [couper-2004] What They See Is What We Get: Response Options for Web Surveys
- **Source:** Couper, M. P., Tourangeau, R., Conrad, F. G., & Crawford, S. D. (2004). *Social Science Computer Review*, 22(1), 111–127. doi:[10.1177/0894439303256555](https://doi.org/10.1177/0894439303256555)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Web-survey experiment comparing three formats: a series of radio buttons, a drop box that shows no options until clicked, and a scrollable box that shows some options. Option order was reversed for half the sample. There was some evidence of response-order effects, but stronger evidence that options visible without interaction were chosen more often.
- **For the design system:** For short single-choice lists, use a RadioGroup with every option visible rather than a Select. Options hidden in a closed select get chosen less.
- **Caveats:** Opinion survey, where no answer is correct. In data entry with known answers, this bias matters less than speed. Sample details are not in the abstract.

#### [healey-2007] Drop Downs and Scroll Mice: The Effect of Response Option Format and Input Mechanism Employed on Data Quality in Web Surveys
- **Source:** Healey, B. (2007). *Social Science Computer Review*, 25(1), 111–128. doi:[10.1177/0894439306293888](https://doi.org/10.1177/0894439306293888)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Web survey of 2,400 members of the New Zealand general population comparing radio buttons and drop-downs for "select one" questions. Format didn't affect survey completion, the number of non-substantive answers or total completion time. Drop-downs did produce more unanswered items and longer response times. The 76% of respondents who used scroll-wheel mice were prone to changing a drop-down answer by accident, which pushed answers toward the bottom of the list.
- **For the design system:** Prefer radios to a native Select for short lists. Before relying on Select in dense desktop tools, check that a wheel scroll can't change its value unnoticed in the browsers we support.
- **Caveats:** Browsers from 2007. Modern browsers mostly no longer change a closed select's value on wheel scroll, so the mechanism may be dated. The finding about unanswered items doesn't depend on it.

### Marking what is chosen

#### [giwa-2026] Visual Signifiers and User Error: Quantifying Miscalibration and Ambiguity in Modern Minimalist UI Toggle Designs
- **Source:** Giwa, O. H., Song, J. Y., & Kim, S. (2026). *Human Factors*, online first. doi:[10.1177/00187208261504219](https://doi.org/10.1177/00187208261504219)
- **Type / level:** peer reviewed experiment · **B** · abstract only
- **Findings:** 40 participants judged whether each of 394 real-world toggle buttons was on or off, in light and dark modes, and rated their confidence. Four kinds were compared: thumb and track, text, icon, and icon with text. Icon-only toggles were read least accurately (M = 0.63, against 0.98 for thumb and track and 0.93 for text), had the lowest agreement and confidence, and made up 59% of the cases where people were highly confident yet wrong (10 of 17). Designs with redundant cues, thumb and track or icon with text, had higher agreement and accuracy across conditions.
- **For the design system:** A state shown by one visual change is misread with confidence. Give every on, selected or current state two cues: the tint and a heavier or darker name, or the tint, an edge and a shadow inside. Never a change of icon alone.
- **Caveats:** Abstract only: the definitions of accuracy and agreement, the per-type sample sizes and the light and dark split are not in it. The toggles were judged one at a time, out of context, where a choice in a group can be compared with its neighbours.

#### [kuric-2022] What Makes A Great Toggle Button? (Case Study, Part 2)
- **Source:** Kuric, E. (2022). *Smashing Magazine*, 29 August. [smashingmagazine.com](https://www.smashingmagazine.com/2022/08/toggle-button-case-study-part-2/)
- **Type / level:** practitioner article · **C** · open access
- **Findings:** Four unmoderated five-second and twenty-second tests on UXtweak's panel, 27 to 30 participants each after exclusions, showed 27 two-option toggles labelled with nonsense words and asked which option was on and how sure the participant was. Ranked over the four tests, the best cue was an inactive option that coincides with the background (0.9% errors), then a check mark (5% errors) and bold text (1.7% errors, Success-Confidence 0.86). A highlighted outline gave 8.8% errors. Inverted colour schemes were misread often (19 to 24%). The emboss pair, which the author expected to read as the pushed-in option being on, was misread 83.3% of the time with negative confidence, with or without a shadow: "A toggle with more visual weight would be perceived as active." Its conclusion: embossing as the main cue "proved to be unreliable", and "Even a simple border was more effective". For its looks, combine it "with a primary visual cue, such as bold text or color fill".
- **For the design system:** Supports marking a quiet item that is chosen with a tint while the others stay on the background, and a heavier name. A shadow inside a toggle that is on may only be added to a tint and an edge, never stand alone: on its own, a pressed-in look reads as off.
- **Caveats:** Practitioner study with a stated method and no statistics. Each cue was tested alone on a two-option toggle, judged in a few seconds. The direction of the emboss errors is not stated. That most people picked the raised option is the author's expectation turned around.

#### [carbon-tile-2026] Tile
- **Source:** IBM Carbon Design System (2026). [Tile, usage](https://carbondesignsystem.com/components/tile/usage/)
- **Type / level:** design system guidance · **D** · open access
- **Findings:** Selectable tiles behind a feature flag for the next major version: "Single-select tile icons have been changed from checkmark icons to radio button icons", and multi-select ones to checkbox icons. "These icons appear in the enabled state instead of only on hover before making a selection." A border was added to selectable tiles to show they are operable. The code page names the flag enable-v12-tile-radio-icons.
- **For the design system:** A form-like card chosen as an answer keeps a visible radio button or tick box, shown before anything is chosen. Our tick-box pictures do the same.
- **Caveats:** Convention with no published research. Carbon's tiles hold text and more information, like a form's answers, not palettes of small pictures.

#### [patternfly-card-2026] Card: design guidelines
- **Source:** Red Hat PatternFly (2026). [Card, design guidelines](https://www.patternfly.org/components/card/design-guidelines)
- **Type / level:** design system guidance · **D** · open access
- **Findings:** "Selectable cards have a checkbox or radio button to indicate that a card is selectable": a radio button for single selection and a checkbox for several, each "in the upper righthand corner". Tiles, now made from cards, differ: "Unlike selectable cards, tiles don't use radio buttons to indicate selection."
- **For the design system:** The same system draws a radio button on a card chosen like a form's answer and none on a tile. Our pictures are tiles: no radio button drawn.
- **Caveats:** Convention with no published research. The page doesn't describe the selected tile's look in text.

#### [salt-selectable-card-2026] Selectable card
- **Source:** J.P. Morgan Salt Design System (2026). [Selectable card](https://www.saltdesignsystem.com/salt/patterns/selectable-card)
- **Type / level:** design system guidance · **D** · open access
- **Findings:** "Selectable cards must include a non-color selection indicator for selected vs. unselected states. Don't rely on border/stroke or color alone (e.g., in grayscale the selected card may be indistinguishable)." Radio buttons for one choice, checkboxes for several, within the card.
- **For the design system:** The chosen picture's mark must survive greyscale. Ours is a tint that differs in lightness, which the build checks, and a heavier name: neither depends on hue.
- **Caveats:** Convention with no published research. Its greyscale warning concerns cards that all have borders and differ only in border colour.

#### [spectrum-card-2026] Card
- **Source:** Adobe Spectrum Web Components (2026). [Card](https://opensource.adobe.com/spectrum-web-components/components/card/)
- **Type / level:** design system guidance · **D** · open access
- **Findings:** A card with the toggles attribute can be selected: "A checkbox will be rendered on hover, focus within, and when the card is selected." The example is a quiet card, one with no box of its own.
- **For the design system:** A picture-like card may hide its selection control until it is needed. We hide the radio button for one choice entirely and keep the tick box for several.
- **Caveats:** Convention with no published research. The design page on cards could not be read, so this is the component's reference.

#### [microsoft-selection-modes-2026] Selection mode
- **Source:** Microsoft (2026). [Selection mode](https://learn.microsoft.com/windows/apps/design/controls/selection-modes), Windows apps
- **Type / level:** platform guideline · **D** · open access
- **Findings:** Lists and grids offer single, multiple and extended selection. "When selection mode is active, check boxes appear next to each list item", entered by a context menu, Ctrl or Shift and a click, or a target on an item in a gallery. Single selection is shown in screenshots only.
- **For the design system:** Tick boxes belong to choosing several. A grid where one is chosen needs no box beside each item.
- **Caveats:** Platform convention with no published research. The look of a single selected item is not described in text.

### Page structure and mobile

#### [govuk-form-structure-2016] Structuring forms
- **Source:** Government Digital Service (2016, updated 2018). *GOV.UK Service Manual*. [https://www.gov.uk/service-manual/design/form-structure](https://www.gov.uk/service-manual/design/form-structure)
- **Type / level:** design-system guidance · **D** · open
- **Findings:** Recommends starting with "one thing per page": one question, decision or piece of information on each page. The reasons given for users are understanding what is asked, focusing on one question, finding their way through an unfamiliar process, using a mobile device and recovering from errors. The reasons given for the service team are saving answers as the user goes, analytics per question, and handling branching and loops. It adds that research will show when pages can be merged, for example in internal services whose users switch tasks quickly. The section cites no research data.
- **For the design system:** Use one-thing-per-page question pages for linear, infrequent flows with branching, especially public or mobile ones. Use a single page with grouped sections for repeated expert editing in admin and CRUD apps.
- **Caveats:** This is reasoning, not data. Survey experiments find that scrolling single pages are no worse, and sometimes faster, on mobile [mavletova-2014] [mavletova-2015].

#### [mavletova-2014] Mobile Web Survey Design: Scrolling versus Paging, SMS versus E-mail Invitations
- **Source:** Mavletova, A., & Couper, M. P. (2014). *Journal of Survey Statistics and Methodology*, 2(4), 498–518. doi:[10.1093/jssam/smu015](https://doi.org/10.1093/jssam/smu015)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Experiment in a Russian volunteer online panel whose members were asked to complete a survey on a mobile device. Compared with paging (few questions per page), the scrolling design (many questions on one page) gave significantly faster completion, fewer technical problems and higher ratings of the questionnaire. Breakoff was lower too, but not significantly.
- **For the design system:** On mobile, a well-built single scrolling form is not worse than one question per page. Choose paging for branching, saving progress or analytics, not as the default for mobile.
- **Caveats:** Survey questions are low-stakes and have no validation. Phones and networks of the time made each page load slow, which penalised paging.

#### [mavletova-2015] A Meta-Analysis of Breakoff Rates in Mobile Web Surveys
- **Source:** Mavletova, A., & Couper, M. P. (2015). In D. Toninelli, R. Pinter & P. de Pedraza (Eds.), *Mobile Research Methods*. Ubiquity Press. doi:[10.5334/bar.f](https://doi.org/10.5334/bar.f)
- **Type / level:** meta-analysis · **A** · abstract only
- **Findings:** Meta-analysis of 14 studies (39 independent samples) run with probability-based and non-probability online panels. Breakoff on mobile was lower for surveys optimised for mobile, for shorter surveys and for simpler designs (fewer grids, drop-downs, sliders and images). Scrolling versus paging had no effect on breakoff.
- **For the design system:** For mobile forms, put the effort into fewer fields and simpler controls (avoid grids and selects), not into splitting the form across pages.
- **Caveats:** Surveys, not transactional forms. The complexity factors are bundled together. Publisher listings differ on author order; the HSE record gives Mavletova first.

### Normative floor

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C (2023; updated 12 December 2024). *W3C Recommendation*. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** Criteria that bind forms: 3.3.1 Error Identification (A): a detected input error is identified and described to the user in text. 3.3.2 Labels or Instructions (A): "Labels or instructions are provided when content requires user input." 3.3.3 Error Suggestion (AA): known corrections are offered unless that would compromise security or purpose. 3.3.4 Error Prevention (Legal, Financial, Data) (AA): submissions are reversible, checked, or confirmed. 3.3.7 Redundant Entry (A): information already entered in the same process is auto-populated or selectable. 3.2.2 On Input (A): changing a control's setting doesn't trigger a change of context unless the user was told beforehand.
- **For the design system:** Floor for Field, ErrorMessage and ErrorSummary. Under 3.3.2, a field with a format rule must state it. Under 3.3.7, multi-step flows must carry earlier answers forward. Under 3.2.2, an htmx `hx-trigger="change"` must not navigate or replace the form without warning.
- **Caveats:** Sets minimums; it doesn't say which design works best. 2.2.4 and 3.1.5 are AAA.

## Contested / thin evidence
- **When to validate.** On submit [bargas-avila-2007] [govuk-validation-2026] and on blur [wroblewski-2009] [scott-2024-inline] are both recommended with some evidence. The studies differ in era, field types and in how "immediate" feedback was shown, and the two on-blur sources are practitioner studies without published statistics. Worth our own A/B test on a real admin form, measuring first-submit success and time.
- **Label placement.** Penzo's top-label advantage comes from an unreported sample with no statistics [penzo-2006]. A small peer-reviewed study favoured right-aligned left labels in multi-column forms [das-2008]. No study covers dense desktop inspector panels, where top labels cost vertical space.
- **Positive (green) validation.** Baymard recommends success indicators on every field [scott-2024-inline]. Wroblewski found that check marks on simple fields confused people [wroblewski-2009].
- **One thing per page.** The GOV.UK rationale [govuk-form-structure-2016] is reasoning without published data. Survey experiments find no breakoff advantage for paging [mavletova-2015], and a speed advantage for scrolling on mobile [mavletova-2014]. Neither tested transactional forms with validation.
- **Marking required or optional.** Beyond colour versus asterisk [pauwels-2009], we found no head-to-head test of "mark required" against "mark optional" against "mark both". Current advice rests on convention.
- **Disabling the submit button.** The Bargas-Avila et al. (2010) guideline set behind [seckler-2014] says to disable submit after the click to prevent double submissions. GOV.UK advises avoiding disabled buttons ([govuk-button-2026], in content-microcopy). A compromise is to disable only while the request is in flight (htmx `hx-disabled-elt`), but that compromise is untested.
- **A tint and a heavier name in a grid of pictures.** Both toggle studies judged one toggle alone [giwa-2026] [kuric-2022]. None tested a grid where the chosen item is the only tinted one, nor whether people miss a radio button they don't see. Salt asks for a selection control on every selectable card [salt-selectable-card-2026], and PatternFly drops it on tiles [patternfly-card-2026]. The tint alone doesn't reach WCAG 1.4.11's 3:1 against the page, so the heavier name carries part of the state, as it does for tabs.
- **Input masks, `inputmode` and mobile keyboards.** We found no peer-reviewed evidence on input masks or on choosing the mobile keyboard type. Current practice comes from platform convention and industry write-ups we couldn't verify.
