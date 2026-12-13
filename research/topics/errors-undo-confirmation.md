# Errors, undo and confirmation

> Scope: designing for error (slips, lapses, mistakes, mode errors), what error messages say, undo versus confirmation dialogs, habituation to warnings, and recovery. Related: [forms-validation](forms-validation.md) · [dialogs-notifications](dialogs-notifications.md) · [content-microcopy](content-microcopy.md) · [foundations-cognition](foundations-cognition.md) · [expert-use-keyboard](expert-use-keyboard.md) · [trust-ethics-dark-patterns](trust-ethics-dark-patterns.md).

## What the evidence supports
- Design against slips through structure rather than messages. Keep destructive controls away from frequent ones, avoid modes, and where a mode is unavoidable make it spring-loaded (held by a key) and always visible. Modes the user holds down produced fewer mode errors than modes the system latches [sellen-1992] (B) [norman-1983] (D) [reason-1990] (D).
- Prefer undo to confirmation for routine destructive actions in our apps (deleting a module, a row or a layer). WCAG accepts "reversible" as one way to protect deletions [wcag22-2023] (Normative: 3.3.4). The case for undo over confirmation rests on argument [raskin-2000] [nielsen-2018-confirmation] (D) plus the habituation evidence below.
- Expect any frequent dialog to be habituated. Attention to a repeated warning dropped sharply over a working week [vance-2017] (B). Habituation to routine notifications also carries over to warnings that resemble them [vance-2025] (B). Keep confirmations rare so the ones that remain still get read.
- Warning design changes outcomes a lot. Similar browser warnings were clicked through 10% to 70% of the time depending on design [akhawe-2013] (B). For a ConfirmDialog: name the action and the object ("Delete 3 patches"), use outcome-named buttons rather than Yes/No, and put initial focus on the safe option [nielsen-2018-confirmation] (D) [apg-dialog-2026] (D).
- For rare, high-stakes, irreversible actions (deleting a project, a bulk delete in admin), a confirmation that can't be answered on autopilot works better: type the name, a short delayed enable, or the decisive fact made salient. Inhibitive and polymorphic dialogs cut risky acceptances, with effect sizes around d = 1 [brustoloni-2007] [bravo-lillo-2013] (B).
- Error messages say what went wrong and how to fix it, in the question's own words, next to the problem, with the user's input kept. Use no generic text ("An error occurred", "Invalid input"), no blame and no codes [govuk-error-message-2026] (C) [neusesser-2023] (D) [wcag22-2023] (Normative: 3.3.1, 3.3.3).

## Sources

### Kinds of error

#### [norman-1983] Design rules based on analyses of human error
- **Source:** Norman, D. A. (1983). *Communications of the ACM*, 26(4), 254–258. doi:[10.1145/2163.358092](https://doi.org/10.1145/2163.358092)
- **Type / level:** peer-reviewed theory · **D** · abstract only
- **Findings:** Argues that classifying the errors people make with systems lets designers derive rules that reduce both how often errors happen and how much damage they do. The paper works through one class, slips: the user's intention was right but the action didn't match it. It shows that many properties of existing systems invite slips, and from a classification of slips it derives procedures to reduce them.
- **For the design system:** Use the slip/mistake split when designing error handling. Slips call for prevention through layout (keep destructive controls away from frequent ones, avoid similar-looking adjacent commands, show modes visibly) and for cheap recovery (undo). Mistakes call for better feedback and explanation.
- **Caveats:** A theory based on collected examples of errors. The rules were not tested in controlled studies. The systems analysed are 1983 command-line systems.

#### [reason-1990] Human Error
- **Source:** Reason, J. (1990). *Human Error*. Cambridge University Press. doi:[10.1017/CBO9781139062367](https://doi.org/10.1017/CBO9781139062367)
- **Type / level:** book · **D** · book
- **Findings:** A synthesis that brings previously separate literatures on error together, identifies cognitive processes common to many types of error, and links psychological theory to the reliability of complex, hazardous systems (publisher description). It is the standard source for two distinctions: execution failures (slips and lapses) versus planning failures (mistakes), and active versus latent errors.
- **For the design system:** Classify the error states we design for so that each gets the right remedy: undo or interlocks for slips; visible state and reminders for lapses (for example an unsaved-changes indicator); explanation and feedback for mistakes.
- **Caveats:** Book-level synthesis. The description verified here covers only the book's scope; the summary of the taxonomy is the standard reading of the book. Its focus is safety-critical industry.

#### [sellen-1992] The Prevention of Mode Errors Through Sensory Feedback
- **Source:** Sellen, A., Kurtenbach, G., & Buxton, W. (1992). *Human-Computer Interaction*, 7(2), 141–164. doi:[10.1207/s15327051hci0702_1](https://doi.org/10.1207/s15327051hci0702_1)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Two experiments with a vi-like text editor (Experiment 1: 12 expert and 12 novice users) counted mode errors: issuing navigation commands in insert mode, or inserting text in command mode. A visual mode indicator and kinesthetic feedback (changing mode with a foot pedal) both reduced mode errors. Kinesthetic feedback did more to reduce both the errors and the mental load of switching modes. In Experiment 2, a non-latching pedal that the user had to hold down beat a latching one. The authors conclude that modes the user actively maintains prevent mode errors better than modes the system maintains.
- **For the design system:** In modal desktop tools (patch-editor tools, the tracker's edit and record modes), prefer spring-loaded modes that last only while a key is held. Always show the current mode near where the user is looking (a ModeIndicator component).
- **Caveats:** Lab study with 1992 hardware. A foot pedal is impractical today; hold-to-activate keyboard modes are the closest equivalent.

### Undo and confirmation

#### [abowd-1992] Giving undo attention
- **Source:** Abowd, G. D., & Dix, A. J. (1992). *Interacting with Computers*, 4(3), 317–342. doi:[10.1016/0953-5438(92)90021-7](https://doi.org/10.1016/0953-5438(92)90021-7)
- **Type / level:** peer-reviewed theory · **D** · abstract only
- **Findings:** Combines formal modelling of undo with an analysis of how users understand it, focusing on synchronous shared editors. Earlier formal models covered single-user systems and only what undo does, not the support users need from error recovery. The authors conclude that undo should be treated "not as a system command to be implemented, but as a user intention to be supported by the system". Shared editing exposes problems that show single-user undo also needs more design attention.
- **For the design system:** Define each undo step by what the user thinks of as one action (for example, one drag of a knob is one step), not by low-level events. Decide explicitly how undo behaves when another user or a background job has edited the same document.
- **Caveats:** Theoretical; no user study.

#### [raskin-2000] The Humane Interface: New Directions for Designing Interactive Systems
- **Source:** Raskin, J. (2000). *The Humane Interface: New Directions for Designing Interactive Systems*. Addison-Wesley. [https://www.informit.com/store/humane-interface-new-directions-for-designing-interactive-9780201379372](https://www.informit.com/store/humane-interface-new-directions-for-designing-interactive-9780201379372)
- **Type / level:** book · **D** · book
- **Findings:** Argues that habituation can't be avoided: any response that is repeated often becomes automatic, so confirmation prompts soon get answered without being read. Every demand for attention, whether an error dialog, a mode indicator, a warning or a confirmation, pulls attention away from the content. Advocates reliable, universal undo instead of confirmations, and interfaces without modes, or with modes that last only while the user holds them ("quasimodes").
- **For the design system:** Default for destructive actions in our apps: do it at once and offer Undo (for example in the status region). Don't ask "Are you sure?".
- **Caveats:** Expert argument without data. Later warning studies support the habituation claim [vance-2017] [akhawe-2013]. The claim that undo beats confirmation has not been tested directly. Book content was confirmed from secondary summaries and the Raskin Center's principles page, not the book itself.

#### [nielsen-2018-confirmation] Confirmation Dialogs Can Prevent User Errors
- **Source:** Nielsen, J. (2018, February 18). *Nielsen Norman Group*. [https://www.nngroup.com/articles/confirmation-dialog/](https://www.nngroup.com/articles/confirmation-dialog/)
- **Type / level:** practitioner article · **D** · open
- **Findings:** Recommends confirmation dialogs only for consequential actions, especially irreversible ones, and not for routine actions. Dialogs should restate the specific request and its effect ("Are you sure you want to do this?" tells users nothing). Buttons should name outcomes ("Delete file", "Keep file") rather than Yes/No, with no default "Yes". Warns that over-warning produces automatic clicking, and says to "go to great lengths to provide undo", for example by keeping deleted items for a while. Cites no study data.
- **For the design system:** ConfirmDialog API: a required action label (verb and object), no Yes/No buttons, and no default focus on the destructive button.
- **Caveats:** Expert guidance (D). Consistent with [raskin-2000] and the habituation evidence in [vance-2017].

### Habituation and warning design

#### [akhawe-2013] Alice in Warningland: A Large-Scale Field Study of Browser Security Warning Effectiveness
- **Source:** Akhawe, D., & Felt, A. P. (2013). *22nd USENIX Security Symposium*, 257–272. [https://www.usenix.org/conference/usenixsecurity13/technical-sessions/presentation/akhawe](https://www.usenix.org/conference/usenixsecurity13/technical-sessions/presentation/akhawe)
- **Type / level:** peer-reviewed field study · **B** · abstract only
- **Findings:** In-browser telemetry from Mozilla Firefox and Google Chrome covering more than 25 million warning impressions. Users clicked through about 10% of Firefox's and 25% of Chrome's malware and phishing warnings, about 33% of Firefox's SSL warnings and 70.2% of Chrome's SSL warnings. The large gap between browsers for similar warnings suggests that warning design strongly affects behaviour, and that warnings can work.
- **For the design system:** Warnings and confirmations are not ignored uniformly; design details change outcomes a lot. In destructive confirmations, make the safe choice the visually primary one and make proceeding take a deliberate step.
- **Caveats:** Security warnings, not in-app confirmations. Field data can't isolate which design difference caused the gap.

#### [vance-2017] What Do We Really Know about How Habituation to Warnings Occurs Over Time?: A Longitudinal fMRI Study of Habituation and Polymorphic Warnings
- **Source:** Vance, A., Kirwan, B., Bjornn, D., Jenkins, J., & Anderson, B. B. (2017). *Proceedings of the 2017 CHI Conference on Human Factors in Computing Systems*, 2215–2227. doi:[10.1145/3025453.3025896](https://doi.org/10.1145/3025453.3025896)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Longitudinal experiment over a five-day working week that measured habituation to security warnings with fMRI and eye tracking at the same time. Attention dropped sharply across the week, with only partial recovery between days. A polymorphic warning, whose appearance varies, was much more resistant to habituation and kept that advantage for all five days. Eye tracking proved a valid measure of habituation.
- **For the design system:** Habituation is the expected outcome for any frequent dialog. Keep confirmations rare. If a warning must recur, vary its content with the actual consequence (item names, counts) instead of fixed boilerplate.
- **Caveats:** Small fMRI-scale sample (size not in the abstract), security warnings. Varying the appearance works against the consistency of the design system, so keep it for rare, high-stakes warnings.

#### [bravo-lillo-2013] Your attention please: designing security-decision UIs to make genuine risks harder to ignore
- **Source:** Bravo-Lillo, C., Komanduri, S., Cranor, L. F., Reeder, R. W., Sleeper, M., Downs, J., & Schechter, S. (2013). *Proceedings of the Ninth Symposium on Usable Privacy and Security (SOUPS '13)*, 1–12. doi:[10.1145/2501604.2501610](https://doi.org/10.1145/2501604.2501610)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Three between-subjects experiments with Amazon Mechanical Turk workers (several hundred per experiment) tested "attractors": changes that draw attention to the information that matters most in a security dialog. Some were purely visual. Others, the inhibitive attractors, briefly blocked the risky action to redirect attention. Participants who saw inhibitive attractors were significantly less likely to ignore clues that a plugin might be harmful. In a third experiment, participants were first habituated to the dialog. Those exposed to inhibitive attractors were then two to three times more likely to make an informed decision than controls.
- **For the design system:** In a ConfirmDialog for high-stakes actions, put the deciding fact (what will be deleted, how many items) in the most salient position. Consider a short inhibitive step, such as enabling the confirm button only after the user has selected or typed the object name.
- **Caveats:** Online experiment with a software-install task. Inhibitive steps add friction, and their long-term acceptance is untested.

#### [brustoloni-2007] Improving security decisions with polymorphic and audited dialogs
- **Source:** Brustoloni, J. C., & Villamarín-Salomón, R. (2007). *Proceedings of the 3rd Symposium on Usable Privacy and Security (SOUPS '07)*, 76–85. doi:[10.1145/1280680.1280691](https://doi.org/10.1145/1280680.1280691)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Role-play study in the Thunderbird email client with email attachments that were either justified or unjustified risks. 20 untrained participants were kept of the 26 recruited. Polymorphic dialogs, which keep changing the form of the required input and delay it, significantly reduced the number of unjustified risks accepted compared with conventional dialogs (d = 1.08). Adding audited dialogs reduced it further (d = 1.16 compared with polymorphic alone). Neither changed acceptance of justified risks.
- **For the design system:** For the rare, truly dangerous action, a confirmation that can't be answered on autopilot (type the item's name, or a delayed enable) is supported. Don't use it for routine deletes.
- **Caveats:** Small groups (one condition had n = 7), role play, security context. The cost in time and annoyance with long-term use wasn't measured.

### Error message content

#### [govuk-error-message-2026] Error message
- **Source:** GOV.UK Design System (n.d.). Component page. [https://design-system.service.gov.uk/components/error-message/](https://design-system.service.gov.uk/components/error-message/)
- **Type / level:** design-system guidance · **C** · open
- **Findings:** Error messages go next to the field, after the hint text, in red with a red border. The same wording is repeated in the error summary, and fields are never cleared. Messages are specific to the error (empty, too long, wrong format) and reuse the question's wording. Use an instruction for an empty field ("Enter your name") and a description for invalid input ("Name must be 35 characters or less"). Avoid "please", "sorry", "oops", "valid" or "invalid", "forbidden", and generic text such as "An error occurred" or "This field is required". The team reports that messages written this way were tested with all types of users in live services, and that users understood what went wrong, knew how to fix it and recovered.
- **For the design system:** Adopt these as the content rules for ErrorMessage and ErrorSummary. Add a copy check that flags generic strings such as "Invalid input" or "Error occurred".
- **Caveats:** The research claim is a summary, with no method or numbers on the page. The ban on "sorry" and "please" differs from earlier form guidelines that recommend polite, apologetic messages (Bargas-Avila et al. 2010, guideline 14, tested as part of [seckler-2014]).

#### [neusesser-2023] Error-Message Guidelines
- **Source:** Neusesser, T., & Sunwall, E. (2023, May 14). *Nielsen Norman Group*. [https://www.nngroup.com/articles/error-message-guidelines/](https://www.nngroup.com/articles/error-message-guidelines/)
- **Type / level:** practitioner article · **D** · open
- **Findings:** Guidelines in three groups. Visibility: show the message near its source, use noticeable and redundant indicators (never colour or animation alone), match severity to impact (modal dialogs only for severe errors), and don't present errors too early ("a hostile pattern"). Communication: plain language, the specific problem, a constructive remedy, and a positive tone that doesn't blame. Efficiency: preserve the user's input, offer likely fixes, and link to explanations. Supported by examples, not new data.
- **For the design system:** Content and severity rules for ErrorMessage, ErrorSummary and Dialog: field errors inline, modal only for severe errors that would lose work.
- **Caveats:** No measured evidence. Overlaps with [govuk-error-message-2026], which reports testing in live services.

### Normative floor

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C (2023; updated 12 December 2024). *W3C Recommendation*. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** 3.3.1 Error Identification (A): a detected error is identified and described in text. 3.3.3 Error Suggestion (AA): known corrections are offered. 3.3.4 Error Prevention (Legal, Financial, Data) (AA): pages that create legal commitments or financial transactions, that "modify or delete user-controllable data in data storage systems", or that submit test responses must meet at least one of three conditions. Reversible: submissions can be undone. Checked: input is checked for errors and the user can correct it. Confirmed: the user can review, confirm and correct before finalising.
- **For the design system:** Deleting stored records or patches is covered by 3.3.4. Undo satisfies it ("reversible"), so a confirmation dialog is not the only compliant option. That supports an undo-first default for deletes.
- **Caveats:** Sets minimums; it doesn't say which design works best. 2.2.4 and 3.1.5 are AAA.

## Contested / thin evidence
- **Undo versus confirmation.** We found no controlled study comparing the two for ordinary app actions. The recommendation combines Raskin's argument [raskin-2000], expert guidance [nielsen-2018-confirmation] and habituation evidence from security warnings [vance-2017] [akhawe-2013]. This is a good candidate for our own test, for example in the patch editor's delete-module flow.
- **Do security-warning results transfer?** Most habituation and warning-design evidence [akhawe-2013] [bravo-lillo-2013] [brustoloni-2007] [vance-2017] comes from security decisions, where the risk is invisible and the user's task is something else. "Delete this record?" in an admin app may behave differently.
- **Friction against annoyance.** Inhibitive and polymorphic dialogs work in short studies with small groups (one condition in [brustoloni-2007] had n = 7). Their long-term cost and user acceptance are unknown, and varying a dialog's appearance cuts against design-system consistency.
- **Tone of error messages.** Earlier form guidelines advise polite, even apologetic messages (Bargas-Avila et al. 2010, tested only as part of the package in [seckler-2014]). GOV.UK bans "sorry" and "please" [govuk-error-message-2026]. No comparative data exists for either.
- **What one undo step is.** How much one undo step covers, and how undo behaves with collaborators or background processes, is addressed only by theory [abowd-1992]. We need our own rules per app (for example, one knob drag is one step).
- **Slips and mistakes as a basis for design.** The taxonomy [norman-1983] [reason-1990] is a framework rather than a tested design method (level D), though it is widely used.
