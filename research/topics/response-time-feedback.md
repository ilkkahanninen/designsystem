# Response time and feedback

> Scope: latency budgets for direct manipulation and page actions, perceived performance, progress indicators, skeleton screens, optimistic UI, and web performance metrics. Related: [foundations-cognition](foundations-cognition.md) · [input-targets-pointing](input-targets-pointing.md) · [expert-use-keyboard](expert-use-keyboard.md) · [motion-animation](motion-animation.md) · [errors-undo-confirmation](errors-undo-confirmation.md) · [dialogs-notifications](dialogs-notifications.md)

## What the evidence supports
- **Use two latency budgets, not one.** For continuous direct manipulation (dragging a node or cable, turning a knob, panning a map, typing), aim for feedback within a frame or two and well under 60 ms end to end. Mouse users notice about 60 ms of lag. At 75 ms lag, pointing already took about 16% longer, and at 225 ms it took 64% longer, with errors up 214%. At 200 ms of keyboard latency, correcting text got significantly worse. The 100 ms "feels instant" rule is a ceiling for discrete clicks. It is not a target for continuous feedback. [mackenzie-1993] [forch-2017] [schmid-2023] (B) [card-1991] [miller-1968] (D)
- **Discrete controls (Button, Toggle, Tab, menu item) should show a visible state change within 100 ms.** Adopt INP ≤ 200 ms at the 75th percentile as the web acceptance target. Google's own write-up says the research points to 100 ms, and that 200 ms was chosen because more sites can achieve it. [mcquade-2020] (C) [miller-1968] [nielsen-1993-response] (D)
- **Don't flash an indicator on fast server round trips (htmx swaps, form posts).** In a web-search study, users could not tell an added delay under 500 ms from no delay, and were very likely to notice one over 1000 ms. Over 30 M logged queries, longer latency also meant fewer clicks. A reasonable rule, inferred from these sources rather than tested directly: show an indicator only if the response has not arrived by about 0.5 s, and always by 1 s. [bai-2017] (B) [nielsen-1993-response] (D)
- **Keep response times predictable.** When delays were made less variable, users responded faster, even though the average delay was 693 ms longer. Satisfaction and task load did not change. Avoid designs where the same action is sometimes instant and sometimes slow, and don't time animations off processing speed. [weber-2013] (B) [nielsen-1993-response] (D)
- **Long or variable operations (more than ~10 s, or uploads, imports and exports) need a determinate percent-done ProgressBar.** In the classic study, 86% of users liked progress indicators, and the preference was highly significant (p = .0006). The bar should avoid stalls late in the operation. If work can be front-loaded, progress that accelerates toward the end feels faster. Backward-moving ribbing cut perceived duration by about 11%. [myers-1985] [harrison-2007] [harrison-2010] (B)
- **Treat control tasks and conversational tasks differently.** Control tasks (direct manipulation) need immediate response. Conversational tasks (submit, search, save) can tolerate some delay, and pacing can even help. [dabrowski-2011] (B)
- **Don't adopt skeleton screens to make pages "feel faster".** The only peer-reviewed comparison with spinners we found showed no significant difference. Use a skeleton only for layout stability, when the final layout is known. [mejtoft-2018] (B, weak)
- **Don't encode a "Doherty threshold" of 400 ms as a token.** The source is a 1982 IBM brochure on mainframe transaction productivity, and its text does not state a 400 ms threshold. [doherty-1982] (D)

## Sources

### Latency thresholds and perception

#### [miller-1968] Response time in man-computer conversational transactions
- **Source:** Miller, R. B. (1968). *Proceedings of the AFIPS Fall Joint Computer Conference (AFIPS '68 Fall, part I)*, 267–277. doi:[10.1145/1476589.1476628](https://doi.org/10.1145/1476589.1476628)
- **Type / level:** peer-reviewed theory · **D** · abstract only
- **Findings:** This is an expert analysis by an IBM behavioural psychologist that sets response-time targets for different kinds of terminal interaction. It reports no new experiment. A verbatim passage quoted in [mcquade-2020] says the response to "control activation" (a key, switch or other control) should take "no more than 0.1 second", and the delay from key press to visual feedback no more than 0.1–0.2 s. Another says tasks "will seriously change their character if response delays are greater than two seconds, with some possible extension of another second or so."
- **For the design system:** This is the historical origin of two budgets: a 100 ms pressed or active state for controls (Button, Toggle, Knob), and about 2 s as the outer limit for a conversational step (form submit, htmx swap) before it needs explicit progress feedback.
- **Caveats:** We could not read the full text, so the findings rest on verbatim quotations in [mcquade-2020] and the description in [weber-2013]. [weber-2013] says the 2 s boundary was derived from 1950s conditioning experiments, and found that longer but predictable delays did not lower satisfaction. Perception studies put thresholds for continuous input well below 100 ms ([forch-2017], [mackenzie-1993]).

#### [card-1991] The information visualizer, an information workspace
- **Source:** Card, S. K., Robertson, G. G., & Mackinlay, J. D. (1991). *Proceedings of CHI '91*, 181–186. doi:[10.1145/108844.108874](https://doi.org/10.1145/108844.108874)
- **Type / level:** peer-reviewed theory · **D** · open
- **Findings:** This system-design paper reports no user experiment. Its scheduler is tuned to three "human time constants", taken from Card, Moran & Newell (1983) and Newell (1990):
  - **Perceptual processing, 0.1 s:** the screen must repaint at least every 0.1 s to keep the illusion of animation, so rendering quality is cut during motion to hold that rate.
  - **Immediate response, about 1 s:** agents give status feedback at intervals no longer than this, and "immediate response animations" take about 1 s to preserve object constancy.
  - **Unit task, about 10 s (5–30 s):** the time to complete an elementary task.
- **For the design system:** Canvas-heavy tools (patch editor, map maker) should hold frame rate during pan, zoom and drag by dropping detail, such as labels and shadows, rather than dropping frames. Background jobs should report status at least about once a second.
- **Caveats:** The constants are cited here, not measured. This is the "Card et al. 1991" that [nielsen-1993-response] relies on, so the 0.1/1/10 s triad has one lineage and is not three independent findings. The 1 s animation length is far longer than current UI motion practice (see motion-animation).

#### [nielsen-1993-response] Response Times: The 3 Important Limits
- **Source:** Nielsen, J. (1993). Nielsen Norman Group, excerpt from *Usability Engineering* (ch. 5). [https://www.nngroup.com/articles/response-times-3-important-limits/](https://www.nngroup.com/articles/response-times-3-important-limits/)
- **Type / level:** practitioner article · **D** · open
- **Findings:** Restates [miller-1968] and [card-1991] as three limits:
  - **0.1 s:** the system feels instantaneous.
  - **1 s:** the user's flow of thought stays uninterrupted. The delay is noticed, but no special feedback is needed between 0.1 and 1 s.
  - **10 s:** the limit for keeping attention on the dialogue.

  It recommends percent-done indicators for operations over about 10 s. For 2–10 s operations, a full percent-done indicator "may be overkill", and less conspicuous feedback is suggested instead. When the amount of work is unknown, an indeterminate indicator is the last resort. It also says animations should be timed by a real-time clock, not by machine speed.
- **For the design system:** A widely understood vocabulary for latency tokens (`--latency-instant: 100ms`, `--latency-flow: 1s`, `--latency-attention: 10s`). It also gives a starting rule for choosing between Spinner and ProgressBar.
- **Caveats:** This is expert synthesis, not new data. Many later write-ups cite it as if it were empirical. For continuous input, measured perception thresholds are lower ([forch-2017], [mackenzie-1993]). Its 2–10 s guidance predates [harrison-2007].

#### [dabrowski-2011] 40years of searching for the best computer system response time
- **Source:** Dabrowski, J., & Munson, E. V. (2011). *Interacting with Computers*, 23(5), 555–564. doi:[10.1016/j.intcom.2011.05.008](https://doi.org/10.1016/j.intcom.2011.05.008)
- **Type / level:** peer-reviewed theory (literature review) · **B** · abstract only
- **Findings:** This review covers 40 years of studies on system response time, measuring accuracy and errors, speed, behaviour change, physiological reactions, satisfaction and annoyance. The authors argue that guidelines should not rest mainly on task type or user expectation. They split interactions into two kinds. In control tasks, "immediate response times are necessary for optimal user performance". In conversational tasks, some delay can keep a natural pace, with placement and length depending on task complexity and expectations.
- **For the design system:** Classify each interaction as either control (drag, scrub, knob, typing, selection) or conversational (submit, search, save, navigate). Give each class its own latency budget and feedback pattern.
- **Caveats:** We read only the abstract. This is a narrative review, not a meta-analysis. It calls for more research on the limits of delay detection. The title above is as Crossref records it ("40years", missing space).

#### [mackenzie-1993] Lag as a determinant of human performance in interactive systems
- **Source:** MacKenzie, I. S., & Ware, C. (1993). *Proceedings of CHI '93 (INTERCHI)*, 488–493. doi:[10.1145/169059.169431](https://doi.org/10.1145/169059.169431)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Eight participants did a mouse Fitts'-law target-acquisition task with 8.3, 25, 75 and 225 ms of lag. Mean movement time was 911, 934, 1059 and 1493 ms respectively, so 75 ms of lag added about 16% and 225 ms added 64%. At 225 ms, the error rate rose 214% (to over 11%) and throughput fell 46.5%. Lag interacted with difficulty: the effect grew for small or far targets, and a model where lag multiplies the index of difficulty explained 94% of the variance.
- **For the design system:** For pointer-driven editing (dragging nodes, drawing selections, scrubbing values), keep input-to-pixel lag well under 75 ms. Measurable slowdown begins there, and it grows with target difficulty: small handles and long drags are hurt most.
- **Caveats:** Small sample, 60 Hz CRT era, and a single task. It is consistent with [forch-2017].

#### [forch-2017] Are 100 ms Fast Enough? Characterizing Latency Perception Thresholds in Mouse-Based Interaction
- **Source:** Forch, V., Franke, T., Rauh, N., & Krems, J. F. (2017). In *Engineering Psychology and Cognitive Ergonomics: Cognition and Design* (LNCS 10276), 45–56. Springer. doi:[10.1007/978-3-319-58475-1_4](https://doi.org/10.1007/978-3-319-58475-1_4)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** The study tests "the claim that 100 ms system latency is fast enough". It found latency perception thresholds for a simple mouse-based interaction "in the range of 60 ms", with considerable differences between individuals that relate to user characteristics.
- **For the design system:** For desktop tools, aim for local feedback (hover, drag preview, value readout) at about 50 ms or less. Don't treat 100 ms as invisible.
- **Caveats:** We read only the abstract, which gives no N or task details. It is a perception threshold, not a performance or satisfaction measure. It matches [mackenzie-1993] on performance.

#### [schmid-2023] Effects of Text Input Latency on Performance and Task Load
- **Source:** Schmid, A., Bierschneider, M., Hoffmann, J., Liu, Y., & Wimmer, R. (2023). *Proceedings of MUM '23*, 99–107. doi:[10.1145/3626705.3627784](https://doi.org/10.1145/3626705.3627784)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 31 participants re-typed or corrected texts on a physical keyboard, once with 20 ms and once with 200 ms of latency. Latency had no significant effect on copy-typing performance. It did significantly affect correcting text, where cursor navigation and editing depend on seeing the result. Fast typers were more likely to notice the latency.
- **For the design system:** Inline editors (the tracker's pattern editor, code and expression fields, table cell editing) must echo keystrokes and caret moves locally and synchronously. Never round-trip to a server before rendering an edit.
- **Caveats:** It compared only two latency levels and used a lab task. The finding that copy-typing was unaffected shows that typing ahead hides latency, while editing exposes it.

#### [weber-2013] Improving the Human–Computer Dialogue With Increased Temporal Predictability
- **Source:** Weber, F., Haering, C., & Thomaschke, R. (2013). *Human Factors*, 55(5), 881–892. doi:[10.1177/0018720813475812](https://doi.org/10.1177/0018720813475812)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 20 participants (22 tested) did a sequential e-mail-sorting task in simulated office software. System response times ran from 300 to 3000 ms. Compared with seven different SRTs, using fewer distinct SRTs made users respond significantly faster, with no change in failure rate. The low-variability condition averaged 693 ms longer, with 54% of SRTs over 2 s versus 24%. Even so, subjective task load and likeability did not differ.
- **For the design system:** Predictability is a design goal next to speed. Keep the timing of indicators and transitions consistent for the same action. Don't make some paths instant and others slow without a visible cue.
- **Caveats:** Small sample, with limited power for the null results on satisfaction. It contradicts a strict reading of the 2 s limit in [miller-1968].

#### [bai-2017] Understanding and Leveraging the Impact of Response Latency on User Behaviour in Web Search
- **Source:** Bai, X., Arapakis, I., Cambazoglu, B. B., & Freire, A. (2017). *ACM Transactions on Information Systems*, 36(2), 1–42. doi:[10.1145/3106372](https://doi.org/10.1145/3106372)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** This extends Arapakis, Bai & Cambazoglu (SIGIR 2014). In a lab study (12 participants), users could not tell an added delay under 500 ms from no delay, and were very likely to notice one over 1000 ms. Users of a fast search engine were more sensitive to added delay than users of a slow one. Across about 30 million Yahoo queries, the share of result pages that got a click fell as latency rose.
- **For the design system:** Use this as the evidence for a page or htmx-swap budget. Under about 0.5 s, no indicator is needed. From about 1 s, show one (an `hx-indicator` with a show delay). Users' sensitivity adapts to how fast the app normally is, so a regression hurts most in a fast app.
- **Caveats:** Web search is a conversational, results-page task, and transfer to admin forms is assumed. The lab sample is small. The log analysis is correlational.

### Progress indicators and perceived duration

#### [myers-1985] The importance of percent-done progress indicators for computer-human interfaces
- **Source:** Myers, B. A. (1985). *Proceedings of CHI '85*, 11–17. doi:[10.1145/317456.317459](https://doi.org/10.1145/317456.317459)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 48 participants (8 groups of 6) used a database query system. Delays were either a constant 10 s or random between 1 and 17 s (mean 8.6 s), with or without a percent-done indicator. Versions with progress indicators were rated significantly better (p = .0006), and 86.1% said they liked them. Contrary to earlier claims, there was no significant preference for constant over variable response time.
- **For the design system:** The ProgressBar component should be used for multi-second waits where progress can be estimated (imports, exports, renders, uploads). It also describes "random progress" (dots, busy animation) for unknown durations. That is the Spinner's role.
- **Caveats:** 1985 workstation. Ratings are preference, not task performance. [weber-2013] later found a predictability effect on performance that this design could not detect.

#### [harrison-2007] Rethinking the progress bar
- **Source:** Harrison, C., Amento, B., Kuznetsov, S., & Bell, R. (2007). *Proceedings of UIST '07*, 115–118. doi:[10.1145/1294211.1294231](https://doi.org/10.1145/1294211.1294231)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** 22 participants compared pairs of progress bars that each took exactly 5.5 s but followed nine different progress functions (linear, accelerating, decelerating, early or late pauses, and others). Pauses made a bar seem slower, especially near the end. Accelerating progress was strongly preferred, which is consistent with peak-and-end effects.
- **For the design system:** ProgressBar implementations should smooth reported progress so that it avoids stalls late in the operation. Where real progress is uncertain, under-report early and catch up toward the end. Never let the bar sit at 99%.
- **Caveats:** Short durations, paired-comparison preference only, and one lab population. Manipulating reported progress must stay honest about failures (see errors-undo-confirmation).

#### [harrison-2010] Faster progress bars: manipulating perceived duration with visual augmentations
- **Source:** Harrison, C., Yeo, Z., & Hudson, S. E. (2010). *Proceedings of CHI '10*, 1545–1548. doi:[10.1145/1753326.1753556](https://doi.org/10.1145/1753326.1753556)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** In paired comparisons with 20 participants, they tested pulsation and animated ribbing on bars of equal duration (5 and 15 s). Increasing pulsation frequency and backward-moving ribbing made bars seem faster. Backward-moving ribbing was significantly preferred over still and forward ribbing (p < .001). In a final experiment, backward-moving, decelerating ribbing reduced perceived duration by 11% compared with a plain bar.
- **For the design system:** For determinate ProgressBar, use subtle motion inside the fill rather than a static fill. Prefer motion against the direction of progress, respecting `prefers-reduced-motion`.
- **Caveats:** Short bars (5–15 s) and small samples (10–20 per study). The effect is on perceived duration, not on satisfaction or abandonment. The motion needs a reduced-motion fallback.

#### [mejtoft-2018] The effect of skeleton screens: Users' perception of speed and ease of navigation
- **Source:** Mejtoft, T., Långström, A., & Söderström, U. (2018). *Proceedings of ECCE '18*, 1–4. doi:[10.1145/3232078.3232086](https://doi.org/10.1145/3232078.3232086)
- **Type / level:** peer-reviewed experiment · **B** (weak) · abstract only
- **Findings:** A user test of a fictional news site, built in two versions: one showing skeleton screens while content loaded, one using spinners. The skeleton version scored higher on average for perceived speed and ease of navigation. The spinner version was faster for finding a given article on first visit. None of the differences was statistically significant.
- **For the design system:** There is no evidence base for choosing Skeleton over Spinner for perceived speed. If Skeleton is used, justify it by reduced layout shift (CLS), and only when the final layout is known.
- **Caveats:** A 4-page short paper. The abstract gives no N. Non-significant results. A single consumer-content scenario. This was the only peer-reviewed skeleton-vs-spinner study we found. Practitioner claims that skeletons "feel faster" are untested.

### Web performance metrics and the provenance of thresholds

#### [mcquade-2020] How the Core Web Vitals metrics thresholds were defined
- **Source:** McQuade, B., & Pollard, B. (2020, updated 2025). web.dev (Google). [https://web.dev/articles/defining-core-web-vitals-thresholds](https://web.dev/articles/defining-core-web-vitals-thresholds)
- **Type / level:** practitioner article · **C** · open
- **Findings:** Google states its method for setting the thresholds. Each one has to be supported by perception or HCI research, and has to be achievable, meaning at least 10% of origins in Chrome UX Report data meet it.
  - **INP:** the research reviewed (Michotte's causality studies, Miller 1968, and a touchscreen simultaneity study) points to about 100 ms. 200 ms was chosen because 56% of phone origins met it, against 12% for 100 ms (May 2022 data). The companion INP page defines good as ≤200 ms, needs improvement as ≤500 ms, and poor as >500 ms, at the 75th percentile.
  - **LCP:** research gives a 0.3–3 s range. Good was set at ≤2.5 s.
- **For the design system:** Use INP ≤ 200 ms and LCP ≤ 2.5 s at p75 as CI and RUM gates for web apps. Use 100 ms as the design target for interaction feedback.
- **Caveats:** This is a platform vendor's metric, and its thresholds include an achievability compromise. INP measures input to next paint, not to completed work, so a page can pass INP while the user still waits for an htmx swap. INP pages: [web.dev/articles/inp](https://web.dev/articles/inp). LCP: [web.dev/articles/lcp](https://web.dev/articles/lcp).

#### [doherty-1982] The economic value of rapid response time
- **Source:** Doherty, W. J., & Thadhani, A. J. (1982). IBM Corporation, publication GE20-0752-0 (11-82). Scanned copy: [Computer History Museum archive](https://archive.computerhistory.org/resources/access/text/2024/03/102751398-05-01-acc.pdf)
- **Type / level:** industry study · **D** · open
- **Findings:** An IBM brochure arguing that productivity "increases in more than direct proportion to a decrease in response time". It draws on IBM internal data. Citing Thadhani (*IBM Systems Journal*, 1981), it says that cutting system response from 3 s to 0.3 s raised a programmer's transactions per hour from about 180 to 371. It also cites laboratory reports of card-wiring task time falling 20% as response went from 6 s to 0.25 s. The scanned text gives no 400 ms threshold.
- **For the design system:** None directly. Don't cite it for a 400 ms token. It supports the general point that sub-second response helps expert, repetitive work.
- **Caveats:** A vendor marketing publication about mainframe terminals, with no stated method or statistics. The popular "Doherty threshold: <400 ms" appears to be a later paraphrase. The co-author's name is often misspelled "Thadani".

## Contested / thin evidence
- **Is 100 ms "instant"?** The 0.1/1/10 s triad is expert synthesis with one lineage ([miller-1968] → [card-1991] → [nielsen-1993-response]). It is not a set of measured thresholds. For continuous mouse input, perception is around 60 ms [forch-2017], and performance degrades by 75 ms [mackenzie-1993]. For discrete clicks, 100 ms remains a reasonable target [mcquade-2020].
- **The 2 s limit.** [miller-1968]'s 2 s boundary competes with evidence that longer but predictable delays leave satisfaction unchanged and improve user speed [weber-2013]. The right budget for a conversational step depends on predictability, not just the mean.
- **"Doherty threshold 400 ms".** The cited source [doherty-1982] is a 1982 IBM brochure, not peer-reviewed. Its text says nothing about 400 ms. Treat the number as folklore.
- **Skeleton screens.** The one peer-reviewed comparison found no significant differences [mejtoft-2018]. Practitioner claims that skeletons feel faster are unverified and should go to gaps.md as a candidate for our own test.
- **Optimistic UI.** We found no peer-reviewed study of optimistic updates (showing success before the server confirms). The case for them is indirect: users notice delays over about 1 s [bai-2017], and control tasks need immediate feedback [dabrowski-2011]. The risks are rollback and trust when the server later fails (see errors-undo-confirmation). Restrict optimistic UI to low-risk, easily reversible actions until tested.
- **Spinner show-delay.** No experiment directly tests when to reveal an indeterminate indicator. The roughly 0.5–1 s rule above is inferred from [bai-2017] and [nielsen-1993-response].
- **Progress-bar manipulation.** [harrison-2007] and [harrison-2010] use 5–15 s bars and paired preferences with 10–22 participants. Effects on abandonment or trust over long operations are untested.
- **Direct-touch latency.** CHI and UIST work on touch latency (Ng et al. 2012; Jota et al. 2013; Deber et al. 2015) is not entered here: we could confirm its metadata but could not read its abstracts or text, so we report none of its numbers. If mobile drawing or dragging becomes a priority, add it after verification.
