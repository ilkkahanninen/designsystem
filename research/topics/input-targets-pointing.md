# Input targets and pointing

> Scope: how big pointer and touch targets should be, how far apart, where to put them, and how pointing time is modelled (Fitts's law, steering law, touch accuracy, thumb reach). Related: [foundations-cognition](foundations-cognition.md) · [expert-use-keyboard](expert-use-keyboard.md) · [layout-hierarchy-density](layout-hierarchy-density.md) · [navigation-ia-menus](navigation-ia-menus.md) · [accessibility-inclusive](accessibility-inclusive.md) · [response-time-feedback](response-time-feedback.md)

## What the evidence supports
- **Use two target tokens, not one.** Set `--target-min` to 24 CSS px. That is the WCAG 2.2 AA floor, and smaller targets are allowed only with enough spacing. Set a coarse-pointer `--target-touch` of 44–48 px, applied under `@media (pointer: coarse)`. Finger error rates climb steeply below about 7 mm: 65% at 2.4 mm, 25% at 4.8 mm and 7% at 7.2 mm in one phone study. Both major platforms default to 44 pt or 48 dp. [wcag22-2023] (Normative) [bi-2013] [parhi-2006] (B) [apple-hig-2025] [android-a11y-2026] (D)
- **Size the hit area, not the visual.** In dense desktop tools a 16 px icon, a 1 px splitter or a cable port can stay visually small if its clickable box is larger. Pointing time follows the clickable (motor) width and effective width, not the drawn size. `--target-min` should therefore be applied as padding or an invisible hit overlay. [usuba-2018] [grossman-2005] (B) [fitts-1954] [soukoreff-2004] (A)
- **In canvas editors, snap to the nearest target.** Examples are the patch editor's ports and cables, the map maker's vertices and the tracker's cells. Hit-test to the closest target within a radius, bubble-cursor style, rather than requiring the pointer inside a small shape. This was faster and had fewer errors than a point cursor with multiple targets. [grossman-2005] (B)
- **Leave gaps between small adjacent targets.** Small gaps raised error rates, though not task time, in grid-arranged touch targets, and the author recommends at least 1 mm. WCAG's spacing exception (a 24 px circle per undersized target) and Apple's "about 12 pt padding" point the same way. Encode this as a `--target-gap` token used by Toolbar, IconButton groups and Chip lists. [yamanaka-2018] (B) [wcag22-2023] (Normative) [apple-hig-2025] (D)
- **Avoid long, narrow steering paths.** Time to move along a constrained path grows linearly with length/width, not logarithmically. Submenus in Menu/ContextMenu should open on click or with a forgiving hover delay, keep items tall, and keep the path to the submenu short. The same applies to narrow drag lanes such as sliders and scrub bars. [accot-1997] (B)
- **Don't put tiny controls under a finger.** For fine touch editing, for example map vertices or knob and port handles on a tablet, offer zoom, a magnified callout or an offset handle. Occlusion pushed bare-finger errors on 2.6 mm targets as high as 81%. Systematic touch offsets, not finger softness, explain most of the remaining inaccuracy, so the cure is size and spacing, not custom offset code. [vogel-2007] [holz-2010] (B)
- **On mobile, place frequent actions within thumb reach, but design for grip changes.** The thumb's reachable area depends on hand size, device size and grip. In street observation 49% of touching users held the phone one-handed, 36% cradled it and 15% used two hands, and they switched often. Primary actions should sit low and central, and nothing essential should depend on a single assumed grip. [bergstrom-lehtovirta-2014] [parhi-2006] (B) [hoober-2013] (C)
- **Use Fitts's law to review layouts before testing.** Movement time rises with the log of distance/width, so frequent commands should be large and close to where the pointer already is. Mouse throughput replicates well (3.7–4.9 bits/s across ISO-method studies), so the model is safe for comparing alternatives. [fitts-1954] [soukoreff-2004] (A)

## Sources

### Pointing models (desktop and general)

#### [fitts-1954] The information capacity of the human motor system in controlling the amplitude of movement
- **Source:** Fitts, P. M. (1954). *Journal of Experimental Psychology*, 47(6), 381–391. doi:[10.1037/h0055392](https://doi.org/10.1037/h0055392)
- **Type / level:** peer-reviewed experiment · **A** · open
- **Findings:** Groups of 16 right-handed college men did reciprocal tapping with a 1 oz and a 1 lb stylus, disc transfer and pin transfer, with movement amplitude and target tolerance varied in geometric steps. Movement time rose with an index of difficulty, log2(2A/W), so the rate of information stayed roughly constant. For the eight best light-stylus tapping conditions it ranged only from 10.3 to 11.5 bits/s, and for disc transfer from 7.5 to 10.4 bits/s.
- **For the design system:** Treat target size and distance as one budget. Halving the distance to a frequent control saves about as much time as doubling its width. Use this when sizing and placing Toolbar buttons, IconButtons and canvas handles, and when comparing layout alternatives.
- **Caveats:** A 1950s lab task with a small, young, all-male sample. The law has been replicated across mouse, stylus and touch [soukoreff-2004]. It needs modification for small finger targets [bi-2013] and does not cover path steering [accot-1997]. It predicts movement time only, not decision time [hick-1952] or errors.

#### [soukoreff-2004] Towards a standard for pointing device evaluation, perspectives on 27 years of Fitts’ law research in HCI
- **Source:** Soukoreff, R. W., & MacKenzie, I. S. (2004). *International Journal of Human-Computer Studies*, 61(6), 751–789. doi:[10.1016/j.ijhcs.2004.09.001](https://doi.org/10.1016/j.ijhcs.2004.09.001)
- **Type / level:** peer-reviewed theory (methodological review) · **A** · open
- **Findings:** Reviews 24 published Fitts's law models of the mouse and 9 studies that followed the ISO 9241-9 procedure, and makes seven recommendations: the Shannon formulation, effective width, a wide range of difficulty (about 2–8 bits), and throughput as the mean of means. Non-standard mouse studies reported throughputs from 2.55 to 12.5 bits/s. The five ISO-conforming mouse models, from four research groups, agreed within 3.7–4.9 bits/s.
- **For the design system:** If we run our own pointing tests, for example on `--target-min` in dense tools (see gaps.md), use the ISO 9241-9 multi-directional task and effective-width throughput so results can be compared with the literature.
- **Caveats:** A methodological review, not a study of real interfaces. The evidence is mouse-centric. Throughput comparisons say nothing about errors in cluttered layouts with distractors [yamanaka-2018].

#### [accot-1997] Beyond Fitts' law: models for trajectory-based HCI tasks
- **Source:** Accot, J., & Zhai, S. (1997). *Proceedings of the ACM SIGCHI Conference on Human Factors in Computing Systems (CHI '97)*, 295–302. doi:[10.1145/258549.258760](https://doi.org/10.1145/258549.258760)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Four experiments with 13 participants, using a stylus on a tablet, tested passing through goals and steering through straight, narrowing and spiral tunnels. Straight tunnels were 250–1000 px long and 20–90 px wide. Time to steer grew linearly with path length divided by width (A/W), not with its logarithm as in Fitts's law. The authors model a cascading-menu selection as a vertical steering task followed by a horizontal one.
- **For the design system:** Keep steering paths short and wide. In Menu and ContextMenu, open submenus on click or with a hover-intent delay, and make rows tall enough that a diagonal move toward the submenu does not close it. Give drag lanes such as sliders, scrub bars and cable routing generous width.
- **Caveats:** A 1997 stylus/tablet study with a small sample. The menu analysis is a derivation, not a measured menu study. Hover-intent techniques in current menus were not tested.

#### [grossman-2005] The bubble cursor: enhancing target acquisition by dynamic resizing of the cursor's activation area
- **Source:** Grossman, T., & Balakrishnan, R. (2005). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '05)*, 281–290. doi:[10.1145/1054972.1055012](https://doi.org/10.1145/1054972.1055012)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** The bubble cursor resizes its activation area so that exactly one target, the nearest, is always selectable. In a 1D mouse study (10 participants), selection time matched what Fitts's law predicts for the larger effective width. In a 2D task with multiple targets at varying densities, mean movement time was 0.93 s for the bubble cursor, 1.08 s for a point cursor and 1.41 s for object pointing. Error rates were 1.58%, 2.98% and 2.31%.
- **For the design system:** For canvas editors (patch-editor ports and cables, map vertices, tracker cells), hit-test to the nearest target within a radius instead of requiring the cursor to be inside a small shape. Show which target is "armed" with a hover highlight.
- **Caveats:** Lab study with abstract targets and a mouse. The gain shrinks when targets are packed tightly, because neighbours limit the effective width. A changing cursor may confuse users in text-heavy UIs. It was not tested on touch.

#### [usuba-2018] User performance by the difference between motor and visual widths for small target pointing
- **Source:** Usuba, H., Yamanaka, S., & Miyashita, H. (2018). *Proceedings of the 10th Nordic Conference on Human-Computer Interaction (NordiCHI '18)*, 161–169. doi:[10.1145/3240167.3240171](https://doi.org/10.1145/3240167.3240171)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Compared pointing at small desktop-GUI targets when the motor (clickable) width equals the visual width and when it is larger, as with window frames whose clickable border is wider than the drawn line. With a larger motor width, users completed the task with no movement-time or error-rate penalty, even when the visual width was 1 pixel.
- **For the design system:** Define `--target-min` as a hit-area size. Splitters, resize handles, table column borders and small icons can keep a thin visual while getting a 24 px or larger hit box through padding or a pseudo-element. Pair the hidden hit area with hover feedback (cursor change or highlight) so users can find it.
- **Caveats:** We read only the abstract, so sample size and device are unconfirmed. This is desktop pointing, and invisible hit areas do not solve touch occlusion [vogel-2007].

### Touch accuracy and target size

#### [parhi-2006] Target size study for one-handed thumb use on small touchscreen devices
- **Source:** Parhi, P., Karlson, A. K., & Bederson, B. B. (2006). *Proceedings of the 8th Conference on Human-Computer Interaction with Mobile Devices and Services (MobileHCI '06)*, 203–210. doi:[10.1145/1152215.1152260](https://doi.org/10.1145/1152215.1152260)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Twenty right-handed participants (17 men) stood and used one thumb on an HP iPAQ PDA touchscreen (240×320). Discrete targets of 3.8–11.5 mm were placed in a 3×3 grid, and serial keypad targets had 0 mm spacing. Error rates did not differ significantly for targets of 9.6 mm or more (discrete) or 7.7 mm or more (serial). The authors recommend 9.2 mm for discrete and 9.6 mm for serial tasks. Screen region had no statistically significant effect, but hit spread and comfort ratings were worst in the corners (NW, SW, SE).
- **For the design system:** Gives the comfort end of the touch range: around 9 mm, roughly 58–60 px at about 160 px per inch, for one-thumb primary actions. Use it to justify a larger `--target-touch-primary` on mobile bottom bars, above the 44–48 px minimum.
- **Caveats:** A 2006 resistive PDA screen, a small sample of mostly men, standing and one-handed. Modern capacitive phones with OS touch correction may need less. The numbers are larger than the platform defaults [apple-hig-2025] [android-a11y-2026].

#### [bi-2013] FFitts law: modeling finger touch with fitts' law
- **Source:** Bi, X., Li, Y., & Zhai, S. (2013). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '13)*, 1363–1372. doi:[10.1145/2470654.2466180](https://doi.org/10.1145/2470654.2466180)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Models finger touch endpoints as the sum of two normal distributions: speed-accuracy spread plus the finger's absolute imprecision, measured at σa ≈ 1.5 mm in 2D. The study had 12 participants on an HTC Nexus phone with a 48×80 mm screen. FFitts reached R² ≥ 0.91 in 1D, 2D and keyboard tasks, beating Fitts's law. In the 2D task, error rates were 65–66% for 2.4 mm targets, 25–27% for 4.8 mm and 7% for 7.2 mm.
- **For the design system:** Below about 7 mm, touch errors rise steeply however carefully people aim. This supports a coarse-pointer `--target-touch` of 44–48 px (roughly 7–7.6 mm on typical phones) and argues against sub-24 px touch targets even with spacing.
- **Caveats:** Twelve participants, one phone, lab Fitts tasks that encourage speed. The px→mm conversion is our approximation and varies by device.

#### [holz-2010] The generalized perceived input point model and how to double touch accuracy by extracting fingerprints
- **Source:** Holz, C., & Baudisch, P. (2010). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '10)*, 581–590. doi:[10.1145/1753326.1753413](https://doi.org/10.1145/1753326.1753413)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Touch screens report touches at an offset from the intended point, and the offset depends on finger posture (pitch, roll) and on the individual user. In a user study this generalized model explained 67% of the inaccuracy previously blamed on the "fat finger" problem. A prototype that corrected per-user, per-posture offsets using fingerprints was 1.8× more accurate than a simulated capacitive baseline. An optical-tracking prototype was 3.3× more accurate.
- **For the design system:** Most small-target touch error is systematic offset, which the device or OS can correct and our components cannot. Our levers are target size and spacing (`--target-touch`, `--target-gap`), not custom touch-offset code.
- **Caveats:** Lab prototypes. The model does not remove occlusion, which still hides small targets [vogel-2007]. The findings show touch could be more accurate, not that current devices are.

#### [vogel-2007] Shift: a technique for operating pen-based interfaces using touch
- **Source:** Vogel, D., & Baudisch, P. (2007). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '07)*, 657–666. doi:[10.1145/1240624.1240727](https://doi.org/10.1145/1240624.1240727)
- **Type / level:** peer-reviewed experiment · **B** · open
- **Findings:** Twelve participants selected targets of 6–96 px (2.6–41.9 mm) on a Pocket PC with bare fingers. Unaided touch error rates reached 81% (fingertip) and 63% (fingernail) for the smallest targets. Shift, which shows a callout of the occluded area with a pointer only when the target is small, cut errors for 6 and 12 px targets to levels similar to Offset Cursor. For targets of 18 px and larger, Shift was 28–32% faster than Offset Cursor.
- **For the design system:** When a touch task needs precision below the touch target size, such as dragging a map vertex or a patch cable end, show a magnified callout or an offset handle while the finger is down. Only escalate for small targets.
- **Caveats:** 2007 resistive PDA with 12 participants. The technique's benefit depends on implementation quality. It addresses occlusion, while [holz-2010] addresses offset.

#### [yamanaka-2018] Risk Effects of Surrounding Distractors Imposing Time Penalty in Touch-Pointing Tasks
- **Source:** Yamanaka, S. (2018). *Proceedings of the 2018 ACM International Conference on Interactive Surfaces and Spaces (ISS '18)*, 129–135. doi:[10.1145/3279778.3279781](https://doi.org/10.1145/3279778.3279781)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** In touch-pointing tasks with grid-arranged icons, where tapping a neighbour cost a time penalty, a small gap and a long penalty did not significantly change task completion time but did raise error rates. The author recommends 1 mm gaps to balance space against performance. Neither Fitts's nor FFitts's law predicted performance once distractors were present.
- **For the design system:** Add a `--target-gap` token (at least 1 mm, roughly 6–8 px on touch) for adjacent touch targets in IconButton groups, segmented controls and chip lists. Make it larger where a mis-tap is costly, for example Delete next to Edit.
- **Caveats:** We read only the abstract, so N and device are unconfirmed. This is a single study, and the 1 mm figure is a trade-off recommendation, not a threshold.

### Grip and reach on mobile

#### [bergstrom-lehtovirta-2014] Modeling the functional area of the thumb on mobile touchscreen surfaces
- **Source:** Bergstrom-Lehtovirta, J., & Oulasvirta, A. (2014). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '14)*, 1991–2000. doi:[10.1145/2556288.2557354](https://doi.org/10.1145/2556288.2557354)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Presents a predictive model of the thumb's functional area, the region reachable while the same hand holds the device. A quadratic formula derived from the kinematics of the gripping hand predicts this area from surface size, hand size and the index finger's position on the back of the device. It was fitted to thumb trajectories from 20 participants.
- **For the design system:** Reach is a function of device and hand size, not a fixed "thumb zone". Place mobile primary actions (bottom bar, FAB, sheet actions) low and toward the centre, and keep rarely used or destructive actions out of the easiest reach. Check layouts on the largest phone size we support.
- **Caveats:** We read only the abstract and citing papers. It covers one-handed grip only. Large modern phones shrink the reachable share of the screen.

#### [hoober-2013] How Do Users Really Hold Mobile Devices?
- **Source:** Hoober, S. (2013, February 18). *UXmatters*. [https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)
- **Type / level:** practitioner article · **C** · open
- **Findings:** Over two months ending 8 January 2013, Hoober and others made 1,333 observations of people using phones in public places. Of these, 780 were touching the screen. 49% held the phone one-handed, 36% cradled it (one hand holds, the other taps) and 15% used two hands. Of one-handed users, 67% used the right thumb. Users changed grip often within a task. The author calls his reach diagrams (easy, stretch, needs grip change) approximate.
- **For the design system:** Don't design mobile layouts for one grip. Primary actions should work for a right or left thumb and for a cradling index finger. Mirror-safe placement (bottom centre) is the safe default.
- **Caveats:** Unsystematic street observation from 2013, before today's large phones. The popular "thumb zone" heatmaps derived from this work are illustrations, not measurements; see [bergstrom-lehtovirta-2014]. The author later updated his guidance.

### Standards and platform guidance

#### [wcag22-2023] Web Content Accessibility Guidelines (WCAG) 2.2
- **Source:** World Wide Web Consortium (2023; current edition 12 December 2024). W3C Recommendation. [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/). See also [Understanding SC 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
- **Type / level:** standard · **Normative** · open
- **Findings:** SC 2.5.8 Target Size (Minimum), Level AA: pointer targets must be at least 24 by 24 CSS px. Undersized targets are allowed if a 24 px circle centred on each does not intersect another target or another undersized target's circle. Other exceptions are equivalent controls, inline targets, unmodified user-agent controls and essential presentations. SC 2.5.5 Target Size (Enhanced), Level AAA: at least 44 by 44 CSS px, with similar exceptions.
- **For the design system:** `--target-min: 24px` is the floor for every interactive component, including dense desktop tools. Anything smaller must pass the spacing test. Treat 44 px (2.5.5) as the touch default rather than an optional extra.
- **Caveats:** A floor for accessibility, not an optimum. 24 CSS px can be under 4 mm on a phone, far below the sizes where touch errors level off [bi-2013] [parhi-2006].

#### [apple-hig-2025] Accessibility (Human Interface Guidelines)
- **Source:** Apple Inc. (2025, last change 9 June 2025). *Human Interface Guidelines: Accessibility*. [https://developer.apple.com/design/human-interface-guidelines/accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- **Type / level:** platform guideline · **D** · open
- **Findings:** A table of control sizes gives iOS/iPadOS a default of 44×44 pt and a minimum of 28×28 pt, and macOS a default of 28×28 pt and a minimum of 20×20 pt. The guideline says to treat spacing as being as important as size, with about 12 pt of padding around bezeled elements and about 24 pt around elements without a bezel. The Buttons page says a button needs a hit region of at least 44×44 pt.
- **For the design system:** Matches a 44 px coarse-pointer target and a smaller pointer-density target (20–28 px) for desktop. That supports separate `--target-touch` and `--target-min` tokens. Users of Apple devices expect these sizes, which has value as convention.
- **Caveats:** No published evidence behind the numbers. pt is a density-independent unit, not a physical size.

#### [android-a11y-2026] Make apps more accessible
- **Source:** Google (2026, last updated 9 December 2026). *Android Developers: App quality*. [https://developer.android.com/guide/topics/ui/accessibility/apps](https://developer.android.com/guide/topics/ui/accessibility/apps)
- **Type / level:** platform guideline · **D** · open
- **Findings:** Recommends that each interactive element on touch interfaces have a touch target of at least 48dp × 48dp ("larger is even better"). For precise input (mouse, trackpad) the target can be smaller. Material components such as Button, IconButton and ListItem enforce this minimum automatically.
- **For the design system:** Supports a 48 px `--target-touch` on Android-like contexts and an input-dependent token: smaller for fine pointers, larger for coarse ones. Use `@media (pointer: coarse)` or `(any-pointer: coarse)` to switch.
- **Caveats:** Convention without published evidence. We could not read Material Design 3's own page (it is rendered in JavaScript), so this Android page stands in for Google's 48 dp guidance.

#### [wcag22-understanding-dragging-2026] Understanding Success Criterion 2.5.7: Dragging Movements
- **Source:** W3C Accessibility Guidelines Working Group (2026). W3C WAI, *Understanding WCAG 2.2* (informative). [w3.org/WAI/WCAG22/Understanding/dragging-movements.html](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)
- **Type / level:** standard · **D** · open
- **Findings:** SC 2.5.7 (AA): "All functionality that uses a dragging movement for operation can be achieved by a single pointer without dragging", unless dragging is essential. For lists: "A sortable list of elements may, after tapping or clicking on a list element, provide adjacent controls for moving the element up or down in the list by simply tapping or clicking on those controls." Keyboard support is evaluated on its own: "achieving keyboard equivalence for a dragging operation does not automatically meet this success criterion".
- **For the design system:** A list reordered by dragging also gives a press route that moves an item up or down, and a keyboard route on top of that.
- **Caveats:** Informative, applying the normative SC. A floor, not evidence of which alternative people find easiest.

## Contested / thin evidence
- **What is "the" touch minimum?** Recommendations range from WCAG's 24 CSS px floor, through 44 pt (Apple) and 48 dp (Google), to Parhi et al.'s 9.2–9.6 mm. They answer different questions: legal floor, platform convention, or the size beyond which errors stop falling. Research error curves [bi-2013] [vogel-2007] suggest the knee is around 7–10 mm. [wcag22-2023] [apple-hig-2025] [android-a11y-2026] [parhi-2006]
- **Units are not physical sizes.** pt, dp and CSS px are density-independent units whose physical size varies by device and zoom. Research reports millimetres. Any mm↔px mapping in our tokens is an approximation, and we have no source fixing it for web content on today's phones.
- **"Fat finger" is partly a myth, and partly not.** [holz-2010] attributes 67% of touch inaccuracy to systematic, correctable offsets rather than finger softness. [vogel-2007] shows that occlusion still makes 2.6 mm targets fail up to 81% of the time with bare fingers. Both agree on the practical rule: make targets big, or escalate for precision.
- **Thumb-zone heatmaps.** The widely shared green/yellow/red thumb-zone diagrams descend from practitioner illustrations [hoober-2013] that the author calls approximate. Measured models show reach depends on hand size, device size and grip [bergstrom-lehtovirta-2014]. Grip shares from 2013 street observation may not hold for today's larger phones.
- **Spacing has thin evidence.** One single-author study, read as abstract only [yamanaka-2018], plus convention [apple-hig-2025] and the WCAG spacing exception [wcag22-2023]. How much gap buys how much error reduction, and whether it can trade off against size, is a candidate for our own testing.
- **Desktop minimum size for mouse users is not settled.** Neither the 24 px WCAG floor nor Apple's 20–28 pt macOS sizes cites experimental evidence. Hit areas larger than visuals help [usuba-2018] [grossman-2005], but we found no study fixing a minimum for dense mouse UIs.
- **Screen-edge and corner targets for the mouse** are fast in theory, because the cursor stops at the edge and the target's effective width is unbounded [fitts-1954]. We did not verify a measured study for web apps, where the browser window rarely touches the screen edge.
- **Steering law in real menus.** [accot-1997] derives cascading-menu cost from tunnel experiments with a stylus. Measured comparisons of hover-intent submenu techniques were not reviewed here.
