# Expert use, keyboard shortcuts and command access

> Scope: how users move from novice to expert methods in dense desktop tools: keyboard shortcuts, command palettes and command search, marking menus, and spatial memory in stable layouts. Related: [foundations-cognition](foundations-cognition.md) · [navigation-ia-menus](navigation-ia-menus.md) · [input-targets-pointing](input-targets-pointing.md) · [layout-hierarchy-density](layout-hierarchy-density.md) · [accessibility-inclusive](accessibility-inclusive.md)

## What the evidence supports
- **Do not expect users to find and adopt shortcuts on their own.** Even experienced users mostly stay with menus and toolbars, and knowing a shortcut is not enough to make them use it. Show the binding wherever a command appears (menu item, tooltip, CommandPalette result) and give every frequent command a shortcut. [lane-2005] [tak-2013] [fu-2004] [cockburn-2014] (A)
- **Make the novice path a rehearsal of the expert path.** A "hold the modifier to reveal shortcuts" overlay on toolbars and menus, or a marking menu whose visible menu matches the expert gesture, gave the largest gains in shortcut use and speed. [malacria-2013-exposehk] [kurtenbach-1994] [cockburn-2014] (B)
- **Nudge, don't force.** Disabling the mouse path or adding delays raises shortcut use in the lab but is rated a hindrance and may be rejected in real use. Prefer non-modal hints after a pointer selection (the binding shown briefly near the pointer or in the status bar) and optional feedback on time saved. [grossman-2007] [malacria-2013-skillometers] [cockburn-2014] (B)
- **Keep command and control locations spatially stable.** Stable positions let users move from visual search (about 0.08 s per item, linear) to decision time (about 0.08 s per bit, logarithmic). Do not reorder menus by recency. When a panel resizes, scale or clip rather than reflow items into new positions. [cockburn-2007] [scarr-2013-spatial] [scarr-2013-robustness] [hick-1952] (A)
- **Design the CommandPalette for re-finding, not discovery alone.** Put recent commands first, match prefixes and near-miss queries, index synonyms and outcome words ("blue text") as well as command names, show the shortcut beside each result, and run commands straight from the list. The evidence is a large log study of Office command search, not a test of palettes themselves. [bota-2018] (B)
- **Keep the novice route available to experts.** Experts fall back to the visible menu to refresh their memory, especially after a break. An expert method must never replace its visible equivalent. [kurtenbach-1994] (B)
- **If we build radial or marking menus**, cap them at 8 items and 2 levels (or 4 items up to 4 levels), and put frequent commands on the on-axis positions. They suit a few frequent commands that take a canvas location, such as node operations in the patch editor. [kurtenbach-1993] [kurtenbach-1994] (B)
- **Keyboard access and single-key shortcuts must meet WCAG.** Every pointer action needs a keyboard route; the CommandPalette can provide it. Single-character shortcuts, common in trackers and editors, must be limited to the focused editor or be remappable or switchable off. Use KLM counts to compare candidate keyboard flows. [wcag22-2023] [card-1980] (Normative)

## Sources
### Why experienced users stay slow

#### [cockburn-2014] Supporting Novice to Expert Transitions in User Interfaces
- **Source:** Cockburn, A., Gutwin, C., Scarr, J., & Malacria, S. (2014). *ACM Computing Surveys*, 47(2), 1–36. doi:[10.1145/2659796](https://doi.org/10.1145/2659796)
- **Type / level:** peer-reviewed theory · **A** · open
- **Findings:** Review of skill-acquisition research and interface techniques, organised into four domains: intramodal improvement (practice with one method), intermodal improvement (switching to a faster method such as hotkeys), vocabulary extension and task mapping. Key conclusions: expert methods such as shortcuts are seldom used; switching methods causes a temporary performance 'dip' that deters users; making the novice action a physical rehearsal of the expert action reduces that dip; flat, spatially or syntactically consistent command sets raise the performance ceiling; forcing or punishing techniques work in the lab but may not be acceptable in practice, while subtle 'calm' notifications and performance reflection are more acceptable.
- **For the design system:** Use as the framing document for command access: every command should have a novice path (menu, toolbar, command palette) that shows and rehearses its expert path (shortcut, gesture), and layout changes should be weighed against the dip they cause.
- **Caveats:** Narrative review, not a systematic review or meta-analysis; most underlying studies are short lab experiments with students. Read via the authors' HAL copy.

#### [lane-2005] Hidden Costs of Graphical User Interfaces: Failure to Make the Transition from Menus and Icon Toolbars to Keyboard Shortcuts
- **Source:** Lane, D. M., Napier, H. A., Peres, S. C., & Sandor, A. (2005). *International Journal of Human-Computer Interaction*, 18(2), 133–144. doi:[10.1207/s15327590ijhc1802_1](https://doi.org/10.1207/s15327590ijhc1802_1)
- **Type / level:** peer-reviewed survey · **B** · open
- **Findings:** Questionnaire of 251 experienced Microsoft Word users (mostly 3+ years' experience, mostly self-taught): most rarely used keyboard shortcuts and favoured icon toolbars; shortcuts were the favourite method for only 6.4% of users (loose criterion) or 1.6% (strict), and 19% / 14% even for cut/copy/paste. A follow-up timing study (6 participants) confirmed shortcuts were fastest: about 1.4–1.5 s per command versus 2.0–2.2 s for icons and 2.7–3.1 s for menus.
- **For the design system:** Do not assume experience leads to shortcut use; the Menu, Toolbar and CommandPalette components must actively expose bindings, and frequent commands in dense tools need a shortcut at all.
- **Caveats:** Self-reported usage in 2005 desktop Word; office workers rather than users of creative or developer tools, who may lean more on keyboards. The timing study had only 6 participants.

#### [tak-2013] Satisficing and the Use of Keyboard Shortcuts: Being Good Enough Is Enough?
- **Source:** Tak, S., Westendorp, P., & van Rooij, I. (2013). *Interacting with Computers*, 25(5), 404–416. doi:[10.1093/iwc/iwt016](https://doi.org/10.1093/iwc/iwt016)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Across experiments the authors found that people rarely use keyboard shortcuts; that not knowing the shortcut does not fully explain the low use; that under time pressure users often fail to choose the method they themselves believe is fastest; and that a tool helping users learn shortcuts increases their use. They explain the pattern as 'satisficing': users settle for a method that is good enough.
- **For the design system:** Showing a shortcut once is not enough; keep the binding visible at every point of use (menu item, tooltip, palette result) so the cost of switching stays low each time the command is used.
- **Caveats:** Only the abstract was read (via the publisher page); sample sizes and effect sizes not checked. Consistent with [lane-2005] and [fu-2004].

#### [fu-2004] Resolving the paradox of the active user: stable suboptimal performance in interactive tasks
- **Source:** Fu, W.-T., & Gray, W. D. (2004). *Cognitive Science*, 28(6), 901–935. doi:[10.1207/s15516709cog2806_2](https://doi.org/10.1207/s15516709cog2806_2)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Analysed three data sets in which experienced users kept using inefficient procedures (the 'paradox of the active user' named by Carroll and Rosson in 1987). The preferred inefficient procedures were well practised, generic across contexts, and made of interactive steps that give fast, incremental feedback on screen; users make a series of small procedure choices rather than one decision, which settles into stable suboptimal performance.
- **For the design system:** Expect users to keep using generic, feedback-rich methods (drag, click through menus). Efficient alternatives must be just as visible and incremental, e.g. a command palette that shows matching results with each keystroke.
- **Caveats:** Abstract only. Theoretical analysis of three specific tasks; the effect size on everyday tools is unknown. Carroll and Rosson's 1987 chapter itself was not read.

### Modelling expert performance

#### [card-1980] The keystroke-level model for user performance time with interactive systems
- **Source:** Card, S. K., Moran, T. P., & Newell, A. (1980). *Communications of the ACM*, 23(7), 396–410. doi:[10.1145/358886.358895](https://doi.org/10.1145/358886.358895)
- **Type / level:** peer-reviewed theory · **A** · open
- **Findings:** Proposes the Keystroke-Level Model: expert, error-free task time is the sum of operator times for keystrokes (K, about 0.08–1.2 s depending on typing skill; 0.28 s for an average non-secretary typist), pointing (P, 1.1 s average), homing hands between devices (H, 0.40 s), mental preparation (M, 1.35 s) and system response. Tested against data from 10 systems, prediction error was 21% for individual tasks.
- **For the design system:** Use KLM counts to compare candidate designs for frequent expert tasks before building them (e.g. palette versus menu versus shortcut for a patch-editor action), and avoid designs that force hand moves between mouse and keyboard (H) inside frequent sequences.
- **Caveats:** Predicts expert, error-free execution only; ignores learning, errors and fatigue. Operator times come from 1970s–80s hardware and users; widely replicated as a method but the constants should be treated as approximate.

#### [cockburn-2007] A predictive model of menu performance
- **Source:** Cockburn, A., Gutwin, C., & Greenberg, S. (2007). *Proceedings of CHI '07*, 627–636. doi:[10.1145/1240624.1240723](https://doi.org/10.1145/1240624.1240723)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Model combining Fitts's-law pointing, novice visual search and expert Hick–Hyman decision time, with a term for the novice-to-expert transition. Calibration (8 participants): visual search cost about 0.08 s per item (linear), expert decision about 0.08 s per bit (logarithmic). Validation predicted four menu designs within 2% of measured times; recency-based split menus, which move items, were slowest (1.47 s vs 1.15–1.24 s) and allowed less improvement over blocks (12% vs 25% for frequency splits).
- **For the design system:** Keep menu, toolbar and palette item positions stable so users move from linear visual search to logarithmic decision time; do not reorder items by recency inside the main menu. A separate 'recent' section is acceptable if the main order stays fixed.
- **Caveats:** Short lab study with one-level menus; small calibration sample. Frequency-based split menus did well, so the problem is instability rather than adaptation as such.

### Teaching keyboard shortcuts

#### [grossman-2007] Strategies for accelerating on-line learning of hotkeys
- **Source:** Grossman, T., Dragicevic, P., & Balakrishnan, R. (2007). *Proceedings of CHI '07*, 1591–1600. doi:[10.1145/1240624.1240865](https://doi.org/10.1145/1240624.1240865)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Pilot of five menu designs, then a between-subjects experiment with 42 participants. Hotkey use was 28.9% with standard menus, 66.6% when the hotkey was spoken aloud after each menu selection, and 72.8% when menu items were disabled so the hotkey had to be used. In the pilot, trials without the menu averaged 2.31 s versus 5.19 s with it, and a 2-second delay penalty was rated a hindrance (2.2 on a 7-point scale) while audio feedback was rated most helpful (6.6). The paper notes that users ignore hotkey labels in menus because the menu already gives them the command.
- **For the design system:** A passive shortcut label in the menu is not enough. After a pointer selection, briefly surface the binding in a way the user will notice (e.g. a transient hint near the pointer or status bar) rather than penalising the mouse path.
- **Caveats:** Lab study with abstract tasks and paid volunteers aged 18–28; the audio cue may be unacceptable in shared offices. Disabling menus is a forcing technique that [cockburn-2014] warns may not be acceptable in real use.

#### [malacria-2013-exposehk] Promoting Hotkey use through rehearsal with ExposeHK
- **Source:** Malacria, S., Bailly, G., Harrison, J., Cockburn, A., & Gutwin, C. (2013). *Proceedings of CHI '13*, 573–582. doi:[10.1145/2470654.2470735](https://doi.org/10.1145/2470654.2470735)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** ExposeHK overlays every command's hotkey on the toolbar, menu or ribbon while a modifier key is held, so browsing hotkeys is itself a rehearsal of the expert action. In the toolbar study (36 participants), 94% of correct selections used hotkeys with ExposeHK versus 50% with audio feedback and 35% with tooltips, and over 81% of first-block selections already used hotkeys; hotkey selections averaged 2.74 s versus 4.16 s for pointer selections. Across three studies participants used more hotkeys, were faster and strongly preferred ExposeHK.
- **For the design system:** Adopt a 'hold modifier to reveal shortcuts' overlay for toolbars and menus in dense desktop tools, with bindings drawn on the controls themselves; keep the command set flat and shortcuts consistent so the overlay is learnable.
- **Caveats:** Lab studies with constrained tasks. In browsers, Ctrl/Cmd and Alt combinations clash with browser and assistive-technology shortcuts, so the trigger key needs care. Supported by [kurtenbach-1994]'s rehearsal principle.

#### [malacria-2013-skillometers] Skillometers: reflective widgets that motivate and help users to improve performance
- **Source:** Malacria, S., Scarr, J., Cockburn, A., Gutwin, C., & Grossman, T. (2013). *Proceedings of UIST '13*, 321–330. doi:[10.1145/2501988.2501996](https://doi.org/10.1145/2501988.2501996)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** A 'skillometer' is a lightweight display showing recent command times, their hotkeys and the time hotkeys would have saved. In a between-subjects experiment (24 participants, Apple Keynote tasks, about 15 minutes), mean hotkey use across repetitions was 50% with the skillometer versus 28% without.
- **For the design system:** Consider an optional, non-modal 'you could have used ⌘K' hint or a shortcut-usage summary in the CommandPalette or status bar, rather than modal tips.
- **Caveats:** Short lab session; long-term effect and annoyance in daily use unknown. Same research group as [malacria-2013-exposehk] and [cockburn-2014].

### Marking menus: rehearsing the expert gesture

#### [kurtenbach-1993] The limits of expert performance using hierarchic marking menus
- **Source:** Kurtenbach, G., & Buxton, W. (1993). *Proceedings of INTERCHI '93 (CHI '93)*, 482–487. doi:[10.1145/169059.169426](https://doi.org/10.1145/169059.169426)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Twelve participants made expert selections in hierarchic marking menus of 4, 8 or 12 items per level and 1–4 levels, with pen and mouse. Time rose linearly with depth; error rate was the limit. Errors stayed under 10% for 4-item menus up to 4 levels and 8-item menus up to 2 levels, but deeper or broader menus became error-prone, mainly for 'off-axis' items. Pen was faster than mouse (1.69 s vs 2.07 s).
- **For the design system:** If we build a radial or marking menu (e.g. canvas context menu in the patch editor or map maker), cap it at 8 items and 2 levels, and put the most frequent commands on the on-axis (N/E/S/W) positions.
- **Caveats:** 1993 pen computer, small sample, memorised layouts. Error tolerance depends on how easy undo is.

#### [kurtenbach-1994] User learning and performance with marking menus
- **Source:** Kurtenbach, G., & Buxton, W. (1994). *Proceedings of CHI '94*, 258–264. doi:[10.1145/191666.191759](https://doi.org/10.1145/191666.191759)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** Case study of two users of a real editing application over an extended period. Users moved from popping up the menu to drawing marks as they gained experience; a mark was on average 3.5 times faster than a menu selection. The transition was not one-way: experts returned to the visible menu to refresh their memory, especially after a lay-off.
- **For the design system:** Expert paths must not replace the novice path; always let users fall back to the visible menu or palette, and keep it identical in layout to the expert gesture or shortcut it teaches.
- **Caveats:** Only two users, one application, pen input. Marking menus suit a few frequent commands that take a screen location as a parameter; they do not suit lists that change dynamically.

### Spatial memory and stable layouts

#### [scarr-2013-spatial] Supporting and Exploiting Spatial Memory in User Interfaces
- **Source:** Scarr, J., Cockburn, A., & Gutwin, C. (2013). *Foundations and Trends in Human–Computer Interaction*, 6(1), i–84. doi:[10.1561/1100000046](https://doi.org/10.1561/1100000046)
- **Type / level:** peer-reviewed theory · **A** · abstract only
- **Findings:** Review of psychology and HCI research on object-location memory. Spatial memory lets users learn control locations over time and retrieve them without visual search; it is long-lasting and high-capacity. Many interfaces break it by moving or rearranging items, or leave it unused by requiring long sequences of mechanical actions instead of direct selection.
- **For the design system:** Make spatial stability a design-system rule: panels, toolbars and command groups keep fixed positions across sessions, window sizes and modes; hide or disable rather than remove-and-reflow.
- **Caveats:** Abstract only; narrative review rather than meta-analysis. Spatial memory needs repeated use, so the benefit is largest for frequent users of our desktop tools.

#### [scarr-2013-robustness] Testing the robustness and performance of spatially consistent interfaces
- **Source:** Scarr, J., Cockburn, A., Gutwin, C., & Malacria, S. (2013). *Proceedings of CHI '13*, 3139–3148. doi:[10.1145/2470654.2466430](https://doi.org/10.1145/2470654.2466430)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** With 14 participants, learned item locations survived translation, scaling and perspective changes of the whole layout, and were disrupted only by large rotations. When a panel changed shape, a layout that scaled and kept relative positions was fastest (2.27 s) versus scrolling (2.96 s) and reflowing items into a new order (3.16 s); after wide or tall changes, scaled-layout times rose by about 270 ms versus 1,040–1,650 ms for reflow.
- **For the design system:** For icon grids, tool palettes and command panels, scale or clip on resize instead of reflowing items into new rows; responsive layouts that reflow controls cost expert users their learned locations.
- **Caveats:** Small lab sample; grid of abstract items. Scaling has limits on small screens where text or targets become too small (see input-targets-pointing).

### Command search and command palettes

#### [bota-2018] Characterizing Search Behavior in Productivity Software
- **Source:** Bota, H., Fourney, A., Dumais, S. T., Religa, T. L., & Rounthwaite, R. (2018). *Proceedings of CHIIR '18*, 160–169. doi:[10.1145/3176349.3176395](https://doi.org/10.1145/3176349.3176395)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** Log analysis of millions of in-application search sessions from a sample of one million Microsoft Office users over one month (2017). Searches were mostly used to run commands: command results were clicked 6.4 times as often as help and 32 times as often as web results. Re-finding was common: users re-issued prefixes or variants of earlier queries (for users with three searches in the month, 9% of queries were exact repeats, 17% repeated a command and 26% were approximate repeats); a 5-query history explained 70% of approximate re-issues; about 20% of commands re-run through search were the most recent command. Queries often described outcomes ('blue text') rather than command names, and sessions were often abandoned.
- **For the design system:** Build the CommandPalette for re-finding: rank recently used commands first, match prefixes and approximate queries, index synonyms and outcome words as well as command names, show the shortcut next to each result, and run the command directly from the result.
- **Caveats:** Descriptive log study of one product; no comparison with menus or shortcuts, and no measure of speed or learning. The closest large-scale evidence for command palettes, not a test of them.

### Normative floor

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** W3C (2023). *Web Content Accessibility Guidelines (WCAG) 2.2*, W3C Recommendation; current version dated 12 December 2024. SC 2.1.1, 2.1.2, 2.1.4. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)
- **Type / level:** standard · **Normative** · open
- **Findings:** SC 2.1.1 Keyboard (Level A): all functionality must be operable through a keyboard without specific timings, except path-dependent input. SC 2.1.2 No Keyboard Trap (A). SC 2.1.4 Character Key Shortcuts (A): a shortcut that uses only letter, punctuation, number or symbol keys must be able to be turned off, be remappable to include a non-printable key (e.g. Ctrl, Alt), or be active only while its component has focus.
- **For the design system:** Single-key shortcuts (common in trackers, patch editors and map tools) must be scoped to the focused canvas or editor, or be user-remappable or switchable off; every command reachable by pointer must also be reachable by keyboard (the CommandPalette can be that route).
- **Caveats:** Sets a floor for accessibility, not evidence about learning or speed. The keyboard-only route needs to be usable, not merely possible.

#### [apg-listbox-rearrangeable-2026] Example Listboxes with Rearrangeable Options
- **Source:** W3C Web Accessibility Initiative (2026). *ARIA Authoring Practices Guide (APG)*, W3C WAI. [w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/)
- **Type / level:** platform guideline · **D** · open
- **Findings:** Options move with Up and Down buttons, whose shortcuts are Alt + Up Arrow and Alt + Down Arrow. Moving "keeps focus on the option that is moved up". "Live regions provide confirmation of completed actions", so a screen reader user hears an option's position after it moves.
- **For the design system:** Reordering: Alt with Up or Down moves the focused item, focus moves with it, and the status region says its new place.
- **Caveats:** An example of applying ARIA, not usability evidence. It reorders a listbox, not table rows.

## Contested / thin evidence
- **Command palettes themselves are almost unstudied.** We found no peer-reviewed study of the Sublime/VS Code-style palette: no comparison with menus for speed or learnability, and no study of whether palette use builds or replaces shortcut knowledge. The nearest evidence is a descriptive log study of Office search [bota-2018] and research prototypes. Blur (Scarr et al., CHI 2011, "Dips and ceilings"), a typed command line for GUI applications, is described in [cockburn-2014], but we could not read its abstract, so it has no entry. This is a candidate for our own testing.
- **Forced learning versus acceptability.** Disabling menu items produced the highest shortcut use (72.8%) in [grossman-2007], and its pilot rated that technique neutral (4 on a 7-point helpfulness scale), but [cockburn-2014] warns that forcing techniques may not be acceptable outside the lab. A delay penalty was clearly disliked. We have no field data on either.
- **Lab versus field.** Most of the shortcut-learning evidence comes from short lab sessions (roughly 15–40 minutes where reported; 24–42 participants) with abstract tasks [grossman-2007] [malacria-2013-exposehk] [malacria-2013-skillometers]. The only field evidence on marking menus covers two users [kurtenbach-1994]. Long-term adoption in real creative tools is not established.
- **How rarely are shortcuts really used?** [lane-2005] is a 2005 self-report survey of Word users; [tak-2013] confirms low use experimentally. Users of developer and music tools may use the keyboard more, so the size of the problem in our user base is unknown.
- **Adaptive interfaces are not all bad.** [cockburn-2007] found frequency-based split menus fastest and recency-based ones slowest. The harm comes from moving items unpredictably, not from adaptation as such. Our "recent commands" lists should be separate from, and leave alone, the stable primary layout.
- **Browser constraints.** Overlay techniques that use a held modifier [malacria-2013-exposehk] are tested in desktop applications. In web apps, Ctrl/Cmd/Alt combinations clash with browser and screen-reader shortcuts, and single-key shortcuts carry WCAG obligations [wcag22-2023]. Which trigger keys work in our apps is an engineering question that this evidence does not answer.
