# Dialogs and notifications

> Scope: modal and non-modal dialogs, what interruptions cost and when to interrupt, notifications, toasts and banners, status messages, and managing attention. Related: [errors-undo-confirmation](errors-undo-confirmation.md) · [response-time-feedback](response-time-feedback.md) · [accessibility-inclusive](accessibility-inclusive.md) · [foundations-cognition](foundations-cognition.md) · [forms-validation](forms-validation.md).

## What the evidence supports
- Default to non-modal notifications that users deal with when they choose (a badge, a status-bar item, an activity list). Reserve modal, immediate interruption for decisions that can't wait. Negotiated interruption was best overall, and immediate interruption won only when timing was critical [mcfarlane-2002] (B) [fessenden-2017-modal] (D).
- Treat every interruption as expensive. After an alert, people spent about 10 minutes on the diversion and another 10–15 before getting back to focused work, and 27% of suspensions lasted over two hours [iqbal-2007] (B). Interrupted people kept up their speed, but stress and effort rose within 20 minutes [mark-2008] (B). Background jobs (export, render, sync) should report completion in a status area, without stealing focus.
- Hold non-urgent messages until a task boundary, such as after a save, on idle or on leaving a mode. Interrupting between subtasks cut annoyance by 56% compared with the worst moments [adamczyk-2004] (B). The current task's type, complexity and completion level change how disruptive a notification feels [mehrotra-2016] (B).
- Help users resume. Keep the user's place visible (selection, cursor, scroll position, open panels) across dialogs and on reopening. Windows that stayed visible were returned to faster, and retrieving a suspended goal depends on cues [iqbal-2007] [altmann-2002] [czerwinski-2004] (B).
- Make critical warnings look and behave differently from routine notifications. Habituation to frequent notifications carries over to warnings that resemble them [vance-2025] (B). People already handle dozens of notifications a day [pielot-2014] (B).
- Accessibility floor: announce status messages through a live region without moving focus. Modal dialogs move focus inside, keep Tab inside, close on Escape and return focus to the opener, and destructive confirmations put initial focus on the safe option [wcag22-2023] (Normative: 4.1.3) [apg-dialog-2026] (D).
- Use banners sparingly, one per page, and never for validation errors. People miss them [govuk-notification-banner-2026] (D). Toast timing, placement and auto-dismiss have no research behind them (see below).

## Sources

### Interruption cost and timing

#### [mcfarlane-2002] Comparison of Four Primary Methods for Coordinating the Interruption of People in Human-Computer Interaction
- **Source:** McFarlane, D. C. (2002). *Human–Computer Interaction*, 17(1), 63–139. doi:[10.1207/s15327051hci1701_2](https://doi.org/10.1207/s15327051hci1701_2)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Experiment with 36 participants (18 women, 18 men, median age 21) in an abstract multitasking setting: a continuous game task interrupted by matching tasks. It compared four ways of coordinating interruptions: immediate; negotiated (the user is notified and decides when to deal with it); mediated; and scheduled. Negotiated was the best overall solution, except where small differences in how quickly interruptions were handled were critical, in which case immediate was best.
- **For the design system:** Notifications default to "negotiated": a non-modal indicator (badge, status-bar item, activity list) that the user deals with when ready. Use a modal, immediate interruption only when a response is needed within seconds.
- **Caveats:** Abstract lab tasks with mostly student participants, from 2002.

#### [adamczyk-2004] If not now, when?: the effects of interruption at different moments within task execution
- **Source:** Adamczyk, P. D., & Bailey, B. P. (2004). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '04)*, 271–278. doi:[10.1145/985692.985727](https://doi.org/10.1145/985692.985727)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Task models built from users' own segmentation of tasks (25 participants, using event-perception methods) predicted the best and worst moments for an interruption. Then 16 participants did editing, searching and media tasks while a news-alert service interrupted them at those moments. Interruptions at the predicted best moments, which fell between subtasks, consistently caused less annoyance, frustration and time pressure and needed less mental effort. Users also felt they were more respectful of the main task. Annoyance was 56% lower than at the worst moments and 43% lower than at random moments.
- **For the design system:** A notification queue should deliver non-urgent messages at task boundaries (after a save or commit, on idle, on leaving a mode), not in the middle of a drag or while the user is typing.
- **Caveats:** Small lab sample. The effects on feelings were clearer than the effects on performance.

#### [iqbal-2007] Disruption and recovery of computing tasks: field study, analysis, and directions
- **Source:** Iqbal, S. T., & Horvitz, E. (2007). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '07)*, 677–686. doi:[10.1145/1240624.1240730](https://doi.org/10.1145/1240624.1240730)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** Logged the computer activity of 27 people over two weeks, including incoming email and instant-message alerts. After switching tasks because of an alert, users spent on average nearly 10 minutes on the diversion, then another 10–15 minutes before returning to focused work on the disrupted task. They often visited several other applications on the way. 27% of task suspensions lasted more than two hours. Suspended windows that were less than 25% visible took significantly longer to return to than windows more than 75% visible.
- **For the design system:** Don't send unsolicited alerts in our apps. When a background job (export, render, sync) finishes, update a persistent status area instead of opening a window. Keep the suspended work visible, for example by not covering the canvas with large panels, so that it reminds the user to return.
- **Caveats:** Microsoft employees on 2006 desktops. The alerts came from email and IM in other apps, not from in-app notifications.

#### [mark-2008] The cost of interrupted work: more speed and stress
- **Source:** Mark, G., Gudith, D., & Klocke, U. (2008). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '08)*, 107–110. doi:[10.1145/1357054.1357072](https://doi.org/10.1145/1357054.1357072)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 48 students did an email-answering task, either without interruptions or with phone or IM interruptions about every two minutes, on the same topic as the task or a different one. The topic made no difference. Interrupted participants finished in less time with no loss of quality, but after only 20 minutes they reported significantly more stress, frustration, workload, effort and time pressure.
- **For the design system:** Don't judge the cost of notifications by task time alone. Include subjective workload (for example NASA-TLX) when we test notification patterns.
- **Caveats:** Short lab session with students. The often-quoted "23 minutes to get back on task" is not a finding of this paper.

#### [czerwinski-2004] A diary study of task switching and interruptions
- **Source:** Czerwinski, M., Horvitz, E., & Wilhite, S. (2004). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '04)*, 175–182. doi:[10.1145/985692.985715](https://doi.org/10.1145/985692.985715)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** Week-long diary study of 11 experienced information workers, who reported an average of 50 task shifts over the week. Complex tasks that lasted longer and involved more documents were harder to switch back to. Tasks the user had to return to after an interruption were rated significantly harder to switch to than others. Software gave poor support for getting back into complex, long-running projects.
- **For the design system:** Support returning to work. On reopening, restore the last selection, scroll position and open panels; show unsaved and last-edited state; give the app shell a list of recent items.
- **Caveats:** Small self-selected sample and self-report. The "40% of interrupted tasks were not resumed immediately" figure quoted in this paper comes from earlier work it cites, not from this study.

#### [altmann-2002] Memory for goals: an activation-based model
- **Source:** Altmann, E. M., & Trafton, J. G. (2002). *Cognitive Science*, 26(1), 39–83. doi:[10.1207/s15516709cog2601_2](https://doi.org/10.1207/s15516709cog2601_2)
- **Type / level:** peer-reviewed theory · **B** · abstract only
- **Findings:** Models goal-directed thinking with general memory activation and associative priming instead of a special "goal stack". The model has three constraints: interference from old goals; strengthening, which predicts the time needed to encode a new goal; and priming, which predicts how cues help retrieve a pending goal. These are stated algebraically and tested by simulating latency and error data from the Tower of Hanoi puzzle. The paper discusses implications for postcompletion errors and task interruption.
- **For the design system:** Getting back to a task after an interruption depends on cues in the environment. Keep the user's place visible (selection highlight, cursor, last-edited marker) across dialogs and navigation, and avoid dialogs that replace the whole context.
- **Caveats:** The model is validated on a puzzle task; the design implications are inferred.

### Notifications

#### [pielot-2014] An in-situ study of mobile phone notifications
- **Source:** Pielot, M., Church, K., & de Oliveira, R. (2014). *Proceedings of the 16th International Conference on Human-Computer Interaction with Mobile Devices & Services (MobileHCI '14)*, 233–242. doi:[10.1145/2628363.2628364](https://doi.org/10.1145/2628363.2628364)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** One-week in-situ study with 15 mobile phone users, combining notification logging with an online diary. Participants dealt with 63.5 notifications a day on average, mostly from messengers and email. Notifications were typically viewed within minutes, whether or not the phone was on silent. More notifications were associated with more negative emotions, though more messages also made participants feel more connected.
- **For the design system:** Our apps compete with a heavy notification load. Send push or email notifications only for events the user has asked for, and collect the rest in an in-app activity view.
- **Caveats:** Small sample, Android phones of 2013, personal use.

#### [mehrotra-2016] My Phone and Me: Understanding People's Receptivity to Mobile Notifications
- **Source:** Mehrotra, A., Pejovic, V., Vermeulen, J., Hendley, R., & Musolesi, M. (2016). *Proceedings of the 2016 CHI Conference on Human Factors in Computing Systems*, 1021–1032. doi:[10.1145/2858036.2858566](https://doi.org/10.1145/2858036.2858566)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** Smartphone logging plus experience sampling collected 10,372 notifications and 474 questionnaire responses from 20 users. Response time and perceived disruption depended on how the notification was presented, the alert type, the user's relationship to the sender, and the type, completion level and complexity of the task the user was doing. Even notifications with important or useful content could be disruptive. The more disruptive a notification felt, the more likely it was to be dismissed.
- **For the design system:** Scale a notification's presentation and alert style with its urgency. Make silent, non-intrusive presentation the default, and let users configure channels.
- **Caveats:** Small sample, mobile only.

#### [vance-2025] The Fog of Warnings: How Non-Security-Related Notifications Diminish the Efficacy of Security Warnings
- **Source:** Vance, A., Eargle, D., Kirwan, C. B., Anderson, B. B., & Jenkins, J. L. (2025). *MIS Quarterly*, 49(4), 1357–1384. doi:[10.25300/misq/2025/18531](https://doi.org/10.25300/misq/2025/18531)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Two field experiments and one fMRI experiment show "generalization of habituation": habituation to frequent, routine notifications carries over to security warnings that look or behave like them. This happens even for warnings people have never seen, and even when they can consciously tell the two apart. Making warnings differ from notifications in visual appearance or in the way users interact with them reduced the effect.
- **For the design system:** Critical warnings (data loss, irreversible actions) must look and behave differently from routine toasts and banners: a different component, placement and interaction, for example one that requires a decision. Never put them in the same shell as "Saved" messages.
- **Caveats:** Security context. Sample sizes are not in the abstract.

#### [govuk-notification-banner-2026] Notification banner
- **Source:** GOV.UK Design System (n.d.). Component page. [https://design-system.service.gov.uk/components/notification-banner/](https://design-system.service.gov.uk/components/notification-banner/)
- **Type / level:** design-system guidance · **D** · open
- **Findings:** Use notification banners sparingly, for information not directly related to the task on the page: a service problem, a deadline, or the outcome of a previous action. Show at most one per page, placed just before the h1. Don't use one for validation errors; use the error summary instead. A green success variant confirms an action the user just took. It uses `role="alert"` so focus moves to it when the page loads, and it is removed when the user moves to a new page. The page warns that "people often miss them" and that overuse makes this worse. Its research section lists only open questions.
- **For the design system:** Banner component: one per page; a success variant for confirmations after a server-rendered POST-redirect-GET, cleared on the next navigation; never used for field errors.
- **Caveats:** No published research. GOV.UK has no toast component at all.

### Modal dialogs

#### [fessenden-2017-modal] Modal & Nonmodal Dialogs: When (& When Not) to Use Them
- **Source:** Fessenden, T. (2017, April 23). *Nielsen Norman Group*. [https://www.nngroup.com/articles/modal-nonmodal-dialog/](https://www.nngroup.com/articles/modal-nonmodal-dialog/)
- **Type / level:** practitioner article · **D** · open
- **Findings:** Modal dialogs interrupt users and demand an action. They suit important warnings that prevent critical errors, information that a user-started process needs before it can continue, and breaking a complex workflow into steps. Avoid them for nonessential content, in high-stakes flows such as checkout, and when the decision needs information the modal hides. Downsides: users lose context and forget what they were doing. No study data, apart from a reference to users' dislike of newsletter pop-ups in a web usability study.
- **For the design system:** Dialog usage rules: use a modal only for blocking decisions. Prefer non-modal alternatives (inline editing, a side panel) when the user needs to see the underlying data to decide.
- **Caveats:** Guidance without data.

#### [apg-dialog-2026] Dialog (Modal) Pattern
- **Source:** W3C Web Accessibility Initiative (n.d.). *ARIA Authoring Practices Guide*. [https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- **Type / level:** platform guideline · **D** · open
- **Findings:** When a modal dialog opens, focus moves into it; Tab and Shift+Tab stay inside it; Escape closes it; and on close, focus returns to the element that opened it. `aria-modal="true"` is used only when content outside the dialog is truly inert and visually obscured. The dialog needs an accessible name, normally from its visible title. For a destructive or irreversible final step, "it may be advisable to set focus on the least destructive action". The alertdialog role is for brief, important messages.
- **For the design system:** Behaviour spec for the Dialog component. ConfirmDialog puts initial focus on the safe option (Cancel or Keep). In htmx apps, use the native `<dialog>` element with `showModal()`, which makes the rest of the page inert and closes on Escape, then add focus return.
- **Caveats:** Non-normative authoring guidance; the WAI-ARIA specification itself is the normative part. Based on how assistive technology behaves, not on user studies.

### Normative floor

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C (2023; updated 12 December 2024). *W3C Recommendation*. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** 4.1.3 Status Messages (AA): status messages can be programmatically determined through role or properties so assistive technology can present them without them receiving focus. 2.2.1 Timing Adjustable (A): for time limits set by the content, the user can turn off, adjust or extend them, with listed exceptions. 2.2.4 Interruptions (AAA): "Interruptions can be postponed or suppressed by the user, except interruptions involving an emergency."
- **For the design system:** Toasts and htmx status swaps must go through a live region (`role="status"`, or `role="alert"` for urgent ones) so they are announced without moving focus. A toast that contains an action, or that vanishes before it can be read, raises 2.2.1 issues, so make it persist or keep the same message in a status log. To meet 2.2.4, let users defer or mute non-emergency notifications.
- **Caveats:** Sets minimums; it doesn't say which design works best. 2.2.4 and 3.1.5 are AAA.

## Contested / thin evidence
- **Toasts.** We found no peer-reviewed or measured practitioner research on toast duration, placement or auto-dismiss. Practitioner posts quote an "attention span of 3–8 seconds" for alerts without a source, which echoes the discredited "8-second attention span". Whether auto-dismissing toasts conflict with WCAG 2.2.1 (Timing Adjustable) was argued on the W3C WAI-IG list in 2025 without resolution. GOV.UK has no toast component. Default to persistent status regions and treat toast timing as something to test.
- **"23 minutes to refocus".** This widely quoted figure is not a result of [mark-2008], and we did not verify a primary source for it. Don't cite it.
- **"40% of interrupted tasks are not resumed".** The figure appears in [czerwinski-2004] but is quoted there from earlier work. It is not that study's own result.
- **How far the lab evidence generalises.** The timing results [mcfarlane-2002] [adamczyk-2004] [mark-2008] use artificial tasks and student samples. The field studies have 11–27 participants [czerwinski-2004] [iqbal-2007] and date from the 2000s. The direction of the findings is consistent; the exact numbers shouldn't be treated as constants.
- **Editing records in a modal or on a page.** Admin apps often edit records in modals. We found only guidance [fessenden-2017-modal], no comparative studies of modal editing against inline editing or a separate page.
- **Varying warning appearance against consistency.** Polymorphic warnings resist habituation [vance-2017] [vance-2025], but varying appearance works against a consistent design system. The trade-off hasn't been studied outside security warnings.
