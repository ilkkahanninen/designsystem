# Existing conventions, checked against the evidence

These UX rules are already written into the apps' `CLAUDE.md` files. Each is checked against the research map. The verdicts:
- **Supported**: keep as is.
- **Supported, with a fix**: keep, but change one part.
- **Partly supported**: the evidence backs some of it and conflicts with some of it.
- **Convention only**: no evidence either way. Keep it if it's useful, and say that's the reason.

Apps without written UI rules (partyboi, mapmaker, the theme studio, a private app) will take the design system's defaults. One private app is a game, so it is listed briefly at the end and doesn't drive decisions.

## Summary

| # | App | Convention | Verdict |
|---|---|---|---|
| T1 | tablekeeper | Cut taglines, helper text, placeholders and "No X yet." messages; fix the layout instead | Partly supported |
| T2 | tablekeeper | Show a node by its type icon with a tip, never by its code | Supported, with a fix |
| T3 | tablekeeper | Two button levels, one size; primary only completes a small form (plus the top bar's Create) | Supported (C/D) |
| T4 | tablekeeper | Autosave on change; swap only the save status, never the form | Supported, with an addition |
| G1 | gridelle | A continuous gesture (knob drag, typing a name) is one undo step | Supported (D) |
| G2 | gridelle | Native menu bar with standard ⌘ shortcuts mirroring the in-app commands | Supported, with an addition |
| G3 | gridelle | Ask only before overwriting a base preset; no other confirmations | Supported |
| R1 | retrotracker | Pixel font only at 11 px and whole multiples; one weight | Convention only (sound rendering logic) |
| R2 | retrotracker | Icons `aria-hidden`; icon-only buttons get `aria-label`; labelled buttons keep their text | Supported (Normative) |

## tablekeeper

### T1. Cut taglines, helper text, placeholders and empty-state messages
> "Cut taglines, helper text and secondary labels (subtitles, "No X yet." messages, placeholders, type labels next to codes). If a screen needs them to make sense, fix the layout instead."

**Verdict: partly supported. Keep it for prose; don't apply it to field instructions.**
- **Supported:** cutting taglines, subtitles and explanatory paragraphs.
  - People rarely read help or instructions; they experiment or ask someone [novick-2006] (B).
  - Messages shown while users are busy filling in a form are ignored [bargas-avila-2007] (B).
  - Concise, scannable text measurably helps [morkes-1997] (C).
- **Conflicts:** field-level instructions where input has rules (a format, a range, a code pattern).
  - WCAG 3.3.2 (level A) requires labels or instructions when content needs user input [wcag22-2023] (Normative).
  - A format hint at the field raised correctly formatted answers from 45% to 96% [christian-2007] (B).
  - Stating format rules before submission was among the most effective form guidelines [seckler-2014] (B).
- **Not covered:** empty-state messages ("No X yet.") and placeholders. No study either way was found. Removing placeholders is safe as long as every field keeps a visible label. Whether an empty list with no message confuses people is untested.

**Proposed rule:** No taglines, subtitles or explanatory paragraphs. A field whose input has rules gets a one-line hint next to it.

### T2. Show a node by its type icon with a tip, never by its code
**Verdict: supported, with a fix.**
- One icon per concept, used the same way everywhere, is supported: icons get easier as they become familiar [isherwood-2007] (B).
- Icon-only display has a learning cost for novices that shrinks with use [wiedenbeck-1999] (B). That suits repeat users of a prep tool.
- **The fix:** if the tip is a `title` attribute, it is the only label, and the HTML standard says `title` isn't exposed to keyboard-only or touch users [whatwg-html-2026] (Normative).
  - Give each icon an accessible name: `aria-label`, visually hidden text, or `<title>` in the inline SVG plus `role="img"` [wcag22-2023] (Normative: 1.1.1).
  - Show the visible tip with a Tooltip that also opens on keyboard focus (WCAG 1.4.13).
  - See [icons-labels-imagery](topics/icons-labels-imagery.md).

### T3. Two button levels, one size
**Verdict: supported at levels C and D.**
- A clear visual difference between primary and secondary actions is supported. Near-identical buttons made users unsure which to click and caused wrong "Cancel" clicks [wroblewski-2007] (C).
- "At most one primary per page" is convention [govuk-button-2026] (D). Tablekeeper's narrower rule, primary only for completing a small form, is consistent with it.
- Two additions to consider:
  - **A destructive variant.** GOV.UK keeps a rarely used third, warning style [govuk-button-2026] (D). Without one, "Delete campaign" looks like any secondary action.
  - **Equal weight for choices that benefit the service.** For consent, data sharing or opt-ins, give the options equal prominence. Highlighting only "Accept" shifts choices [utz-2019] (B) [luguri-2021] (B). This is not relevant to tablekeeper today.
- No evidence was found on button *size* as such. One size is fine as long as its hit area meets `--target-min` (24 CSS px, [wcag22-2023]); see [input-targets-pointing](topics/input-targets-pointing.md).

### T4. Autosave on change; swap only the save status
> "Never swap the form there, or focus and typed text are lost."

**Verdict: supported. The evidence adds two requirements.**
- **Keeping the form in place is right.** Swapping out the element that has focus loses the screen reader's position and the user's typing. Injecting new live regions is the least reliable way to get an announcement [ohara-2022] (D) [wai-aria12-2023] (Normative).
- **Addition 1, announce the status.** `#save-status` should be a persistent, initially empty `role="status"` region that is present from page load. Only its text changes, so "Saved" or "Couldn't save" is announced without moving focus [wcag22-2023] (Normative: 4.1.3).
- **Addition 2, make failures visible.** Changes made in place go unnoticed [rensink-1997] (B), so a failed save must be visually distinct and must stay until it is resolved. Saves faster than about 1 s need no spinner; longer ones get an indicator after a delay [bai-2017] (B). Autosave also meets the cognitive-accessibility pattern of not losing users' work [coga-2021] (D).

## gridelle

### G1. A continuous gesture is one undo step
**Verdict: supported (theory, level D).** Treat undo "as a user intention to be supported", not as a log of low-level events [abowd-1992] (D). One knob drag or one run of typing is what a user thinks of as one action. No controlled study fixes the step size, so this is the right default rather than a measured optimum. Carry the rule into the design system as part of the undo contract for any editor component.

### G2. Native menu bar with standard shortcuts
**Verdict: supported, with an addition for the browser.**
- Even experienced users rarely switch to shortcuts on their own [lane-2005] (B) [tak-2013] (B). Showing the binding wherever a command appears is the baseline [cockburn-2014] (A).
- A menu bar that lists the bindings does that in the desktop app. But gridelle "has nothing in a plain browser", so the browser build loses the main way users discover shortcuts.
- **Addition:** show bindings in tooltips and any command palette. Consider an overlay that shows every binding on the controls while ⌘ is held. In a toolbar study that reached 94% hotkey use, against 35% with tooltips [malacria-2013-exposehk] (B).

### G3. Ask only before overwriting a base preset
**Verdict: supported.**
- Frequent confirmations get habituated within days [vance-2017] (B), so keeping them rare is right. Routine deletions are better protected by undo: WCAG 3.3.4 accepts "reversible" [wcag22-2023] (Normative) [raskin-2000] (D).
- The one remaining confirmation should:
  - name the action and the object ("Replace 'New patch'?")
  - use outcome-named buttons ("Replace", "Save as new"), not Yes/No
  - put initial focus on the safe option
  [nielsen-2018-confirmation] (D) [apg-dialog-2026] (D)

## retrotracker

### R1. Pixel font only at 11 px and whole multiples
**Verdict: convention only, but the rendering logic is sound.**
- No study tests non-integer scaling of bitmap fonts. Related evidence shows that pixel height and smoothing matter for legibility at small sizes [sheedy-2005] (B) [boyarski-1998] (B).
- The logic: non-integer nearest-neighbour scaling makes stroke widths uneven, and smoothing blurs the glyphs.
- **Caveat:** "11 px" here means CSS px. At a device pixel ratio of 1.25 or 1.5 (common Windows scaling, or browser zoom) an 11 px glyph lands on fractional device pixels whatever the CSS says. The rule only holds at whole-number device pixel ratios.
- The rule doesn't stop users zooming to 200% (WCAG 1.4.4), which is a whole multiple.

### R2. Icons `aria-hidden`; icon-only buttons get `aria-label`
**Verdict: supported (Normative).** This is exactly the pattern WCAG 1.1.1 and 4.1.2 require [wcag22-2023], and it should become the design system's IconButton contract. One addition: a visible label on hover *and* focus (see T2).

## A rule the evidence adds for keyboard-heavy tools

**Single-key shortcuts.** WCAG 2.1.4 (level A) [wcag22-2023] covers shortcuts that use only a letter, number or symbol key. Such a shortcut must:
- be possible to turn off, **or**
- be remappable to include a modifier, **or**
- work only while its component has focus.

Retrotracker's note-entry grid falls under the third case, as long as letter keys play notes only while the grid has focus. Any future global single-letter shortcut needs a setting to turn it off. See [expert-use-keyboard](topics/expert-use-keyboard.md).

## Across the apps

The consistency research supports sharing **procedures and syntax** across the apps: the same shortcuts, the same undo behaviour, the same form and error patterns [polson-1986] (B) [satzinger-1998] (B). It doesn't support making the apps look identical. In one study, a distinct visual identity per application *improved* accuracy for people learning two apps [satzinger-1998] (B). This favours a design system that shares behaviour, components and tokens while letting each app keep its own look (retrotracker's pixel aesthetic, tablekeeper's print-oriented type). See [design-systems-research](topics/design-systems-research.md).

## A private game (low priority)

Most of its rules repeat the conventions above. Briefly:
- **One primary button per screen:** convention (D), as in T3.
- **Sentence case:** convention only [govuk-style-guide-2026] (D).
- **No all-caps labels:** stricter than the evidence needs. All-caps sentences cost about 5% reading time [perea-2017] (B), and short capitalised labels aren't less legible [arditi-2007] (B).
- **No rule-explaining text:** as in T1.
- **Hover-revealed controls also shown on focus and on touch:** matches WCAG 1.4.13 and 2.1.1.
- **No battle playback under `prefers-reduced-motion`:** matches [mediaqueries5-2026] and WCAG 2.3.3.
- **Global single-letter shortcuts (M, T, D, G, H):** need a way to turn them off under WCAG 2.1.4 (see above).
