# UX research map

This folder is the evidence base for the design system. Before a token, component or pattern is added, its decision should be traceable to entries here. Each entry should show what the evidence says, how strong it is, and where it might not apply.

Priority contexts, in order: **data-dense desktop tools** (mouse + keyboard), **forms & admin flows** (including server-rendered and htmx pages), **mobile / touch**. Games and expressive UIs are not a focus.

## Layout

| Path | What it holds |
|---|---|
| [`topics/`](topics/) | One file per design concern: a summary of what the evidence supports, the sources, and what is contested |
| [`references.json`](references.json) | Machine-readable index of every source. **Single source of truth for metadata** (title, authors, year, DOI/URL, level) |
| [`where-to-find.md`](where-to-find.md) | Where UX evidence lives: databases, venues, standards bodies, practitioner research, evidence-backed design systems, books |
| [`existing-conventions.md`](existing-conventions.md) | UX rules already written into our apps, checked against the evidence |
| [`gaps.md`](gaps.md) | Contested or thinly evidenced questions, and which ones to settle with our own tests |
| [`material3-layout.md`](material3-layout.md) | Material Design 3's layout guidance (level D) compared with our principles: what to take, what not to, and why |

Topic files:
[foundations-cognition](topics/foundations-cognition.md) ·
[input-targets-pointing](topics/input-targets-pointing.md) ·
[expert-use-keyboard](topics/expert-use-keyboard.md) ·
[response-time-feedback](topics/response-time-feedback.md) ·
[typography-readability](topics/typography-readability.md) ·
[color-contrast-theming](topics/color-contrast-theming.md) ·
[layout-hierarchy-density](topics/layout-hierarchy-density.md) ·
[forms-validation](topics/forms-validation.md) ·
[errors-undo-confirmation](topics/errors-undo-confirmation.md) ·
[dialogs-notifications](topics/dialogs-notifications.md) ·
[content-microcopy](topics/content-microcopy.md) ·
[navigation-ia-menus](topics/navigation-ia-menus.md) ·
[icons-labels-imagery](topics/icons-labels-imagery.md) ·
[motion-animation](topics/motion-animation.md) ·
[data-tables-dataviz](topics/data-tables-dataviz.md) ·
[accessibility-inclusive](topics/accessibility-inclusive.md) ·
[trust-ethics-dark-patterns](topics/trust-ethics-dark-patterns.md) ·
[evaluation-methods](topics/evaluation-methods.md) ·
[design-systems-research](topics/design-systems-research.md) ·
[visual-aesthetics](topics/visual-aesthetics.md)

## Evidence rubric

Every source has a **type** (what kind of document it is) and a **level** (how much weight it carries for a design decision).

| Level | Meaning | Examples |
|---|---|---|
| **Normative** | A standard or legal requirement we must meet. Not ranked by evidence; it sets the floor. | WCAG 2.2, WAI-ARIA, ISO 9241-110, EN 301 549 |
| **A** | Meta-analysis, systematic review, or a finding replicated many times | Fitts's law; Hick–Hyman law |
| **B** | A single peer-reviewed controlled study, or a large rigorous industry study with a published method | A CHI paper with an experiment; Baymard benchmark studies |
| **C** | Practitioner research with a stated method, or a design system's own published research | NN/g eye-tracking or usability studies; MeasuringU; GOV.UK "research on this component" |
| **D** | Expert guidance, platform convention or rule of thumb with no published evidence | Apple HIG, Material Design, rules of thumb from well-known books |

How to read the levels:
- A **D** source can still be the right choice, because convention has value of its own: users expect what other apps do. Say so when that is the reason.
- When levels conflict, prefer the higher level, unless the higher-level study's context (device era, population, task) is clearly far from ours. Write the reason down in the topic file's *Caveats*.
- Old studies are not wrong just because they are old. Studies of perception and motor control age well; studies of specific widgets and devices age badly.

**Type** values in `references.json`: `meta-analysis`, `systematic-review` (a documented, reproducible search), `narrative-review` (an expert review without one), `peer-reviewed-experiment`, `peer-reviewed-field-study`, `peer-reviewed-survey`, `peer-reviewed-theory`, `standard`, `industry-study`, `practitioner-article`, `design-system-guidance`, `platform-guideline`, `book`, `dataset-report`.

**Access** values: `open` (full text readable), `abstract-only` (paywalled; metadata and abstract confirmed), `book` (confirmed via publisher, OpenAlex or a library record).

## Citing

Cite a source by its id in square brackets: `[fitts-1954]`. The ids are stable: `firstauthorsurname-year`, plus `-a`/`-b` or a short word when two would clash (for example `nielsen-1993-response`). Standards use their short name: `wcag22-2023`, `iso9241-110-2020`. Living pages with no fixed version (GOV.UK components, the ARIA APG, platform guidelines) take the year they were last verified: `govuk-button-2026`. Re-verify such a page and update its entry before relying on it for a new decision.

`scripts/verify-references.mjs` checks every DOI against Crossref and every URL for a live response. It also checks that every `[id]` cited in the markdown exists in `references.json`.

## Entry template (topic files)

```markdown
### [fitts-1954] The information capacity of the human motor system in controlling the amplitude of movement
- **Source:** Fitts, P. M. (1954). *Journal of Experimental Psychology*, 47(6), 381–391. doi:[10.1037/h0055392](https://doi.org/10.1037/h0055392)
- **Type / level:** peer-reviewed experiment · **A** · abstract only
- **Findings:** What was measured, with which participants, in what context, and the effect sizes where reported.
- **For the design system:** The concrete implication. Name the token, component or rule it bears on.
- **Caveats:** Age, population, device era, and any conflicts with other entries (cite them).
```

Each topic file has this structure:

```markdown
# <Topic title>

> Scope: <one line>. Related: <links to neighbouring topic files>.

## What the evidence supports
- <claim, as a decision we could make> [id] [id] (A)
- … (3–8 bullets)

## Sources
### [id] …   (entries, grouped under ### or #### sub-headings by sub-topic if useful)

## Contested / thin evidence
- <question> (what the sources disagree on, or why the evidence is weak) [id] [id]
```

## Adding a source

1. Confirm the source exists. Use Crossref (`https://api.crossref.org/works/<doi>`), OpenAlex or the publisher's page, and never cite from memory or from a secondary summary alone.
2. Add it to `references.json` (same fields as existing entries, with `verified_via` and `verified_on`).
3. Add the entry to the relevant topic file. Update its summary if the source changes what the evidence supports.
4. Run `node scripts/verify-references.mjs`.
