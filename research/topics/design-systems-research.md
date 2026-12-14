# Design systems research

> Scope: evidence on design systems themselves: whether consistency helps performance and learning, consistency across applications, when consistency is wrong, adoption and maintenance, design tokens, and delivery to several frameworks (React, Svelte, Solid, plain HTML, server-rendered Kotlin with htmx). Peer-reviewed evidence on design systems as such is thin; see the last section. Related: [evaluation-methods](evaluation-methods.md) · [foundations-cognition](foundations-cognition.md) · [accessibility-inclusive](accessibility-inclusive.md) · [color-contrast-theming](color-contrast-theming.md).

## What the evidence supports
- Make interaction procedures and command syntax identical across all our apps (shortcuts, command palette, undo, step order in forms). This is the kind of consistency with the clearest evidence of transfer between apps. [polson-1986] [satzinger-1998] (B)
- Do not force visual sameness across apps: give each app a distinct identity (accent, header, icon) on a shared token base. In one cross-application study, distinct looks improved accuracy while inconsistent syntax cost extra actions. [satzinger-1998] [grudin-1989] (B)
- Write consistency rules as defaults with documented, task-driven exceptions, not as absolute laws. A single "consistent" rule can be wrong for particular tasks (menu defaults, key layouts). [grudin-1989] (C)
- Expect within-app consistency to reduce errors more than it speeds tasks or raises satisfaction, and focus it on forms and destructive actions. [ozok-2000] (B)
- Spend most maintenance effort on component behaviour (keyboard, focus, states), and harvest the first components from our existing apps bottom-up. [lamine-2022] (B)
- Build accessibility into the components and test it manually with assistive technology. Neither the host framework nor automated checkers provide it, and adopting a design system does not guarantee it. [dasilva-2026] [sparkbox-2021] (B)
- Deliver framework-agnostically: tokens authored in the DTCG format and emitted as CSS custom properties; components as server-renderable HTML + CSS first, with behaviour added by progressive enhancement or custom elements built on native elements. [dtcg-format-2025] [css-variables-1-2022] [html-custom-elements-2026] [govuk-2024-progressive] (D: specifications and expert guidance)
- Measure our own outcomes: track adoption automatically and pair it with user measures (see [evaluation-methods](evaluation-methods.md)). Published payoff evidence is a small in-house experiment and self-selected surveys. [sparkbox-2021] [zeroheight-2025] [vendramini-2021] (C)

## Sources

### Consistency: effects and limits

#### [grudin-1989] The case against user interface consistency
- **Source:** Grudin, J. (1989). *Communications of the ACM, 32(10), 1164–1173*. doi:[10.1145/67933.67934](https://doi.org/10.1145/67933.67934)
- **Type / level:** peer-reviewed theory · **C** · open
- **Findings:** Argues that consistency is an unreliable guide. It separates internal consistency (a design with itself), external consistency (with other interfaces the user knows) and analogic consistency (with the real world), which often conflict. Worked examples: knives are best stored by place of use, not all in one drawer; a 'consistent' calculator keypad with + − × ÷ across the top row (the answer a plurality, 8 of 24 interface professionals, gave) maximises hand travel for the most frequent keys; and every single consistent rule for menu defaults (first item, last used) is wrong for some task, such as copy/paste toggling or confirm steps. Designers should start from users' tasks and work environments.
- **For the design system:** Write design-system consistency rules as defaults, not laws. Allow a documented, task-driven exception (for example a different default selection or key layout in the tracker) when task analysis supports it, and record the reason in the component docs.
- **Caveats:** An analytic argument with worked examples from 1989 interfaces, not an experiment. Read from the author's copy hosted by Microsoft Research.

#### [polson-1986] A test of a common elements theory of transfer
- **Source:** Polson, P. G., Muncher, E., & Engelbeck, G. (1986). *Proceedings of the SIGCHI Conference on Human Factors in Computing Systems (CHI '86), 78–83*. doi:[10.1145/22627.22352](https://doi.org/10.1145/22627.22352)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Proposes a model of positive transfer based on the procedural elements two tasks share, as a theoretical definition of consistency. An experiment that varied the order in which utility tasks were trained produced large transfer effects, and the model's quantitative predictions accounted for 88% of the variance of the 31 cell means.
- **For the design system:** Make procedures identical across our apps (same steps and keys to rename, delete, undo, search, open the command palette) so learning one app transfers to the next. Judge consistency by shared steps, not by visual similarity.
- **Caveats:** Abstract only. 1980s text-based utilities and a small task set. Polson's 1988 book chapter on consistent and inconsistent interfaces could not be found in Crossref and is not used here.

#### [satzinger-1998] User Interface Consistency across End-User Applications: The Effects on Mental Models
- **Source:** Satzinger, J. W., & Olfman, L. (1998). *Journal of Management Information Systems, 14(4), 167–193*. doi:[10.1080/07421222.1998.11518190](https://doi.org/10.1080/07421222.1998.11518190)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** 114 participants learned two prototype cooperative-work applications in a lab. Cross-application consistency was manipulated for visual appearance and for action-language syntax. Inconsistent syntax across the two apps led to more user actions to complete tasks, as predicted. Inconsistent visual appearance unexpectedly led to greater accuracy; the authors suggest a distinctive look helps users form separate, accurate mental models when learning several applications.
- **For the design system:** Keep command syntax identical across our apps (shortcuts, command-palette grammar, the order of steps in forms), but give each app a distinct visual identity (accent colour, app header or icon) so users keep their models of the apps apart.
- **Caveats:** Abstract only. One lab study from 1998 with prototypes, measuring initial learning only. It cuts against generic 'make everything look the same' advice; see also [grudin-1989].

#### [ozok-2000] Measuring consistency of web page design and its effects on performance and satisfaction
- **Source:** Ant Ozok, A., & Salvendy, G. (2000). *Ergonomics, 43(4), 443–460*. doi:[10.1080/001401300184332](https://doi.org/10.1080/001401300184332)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** A four-group between-subjects study with 10 participants per group compared consistent and inconsistent web pages. The hypothesis that consistency improves results was partly supported for error rate, but not for satisfaction or task time. Physical, communicational and conceptual consistency each contributed to overall consistency, and the first two interacted.
- **For the design system:** Expect consistent placement and wording within an app to cut errors more than to save time. Prioritise consistent labels and positions in forms and destructive actions, where errors cost most.
- **Caveats:** Abstract only. 40 participants and early web pages (2000).

### Design systems in practice

#### [lamine-2022] Understanding and supporting the design systems practice
- **Source:** Lamine, Y., & Cheng, J. (2022). *Empirical Software Engineering, 27(6), article 146*. doi:[10.1007/s10664-022-10181-y](https://doi.org/10.1007/s10664-022-10181-y)
- **Type / level:** peer-reviewed field study · **B** · open
- **Findings:** A content analysis of 4,714 GitHub issues from 41 open-source design systems found that discussion centred on the behaviour of UI components (42.7% of issues) far more than on visual design (10.2%); documentation issues were only about 10%. Interviews with nine design-system leaders from nine companies named three main challenges: balancing customisability against standardisation, managing evolution, and organisational culture. They preferred a bottom-up process in which components are lifted from products and evolve with them.
- **For the design system:** Put most maintenance effort into component behaviour: specs and tests for keyboard, focus, states and edge cases. Build the first components by harvesting what already works in our apps (patch editor, map maker, tracker, admin) rather than designing top-down.
- **Caveats:** Read via the arXiv version. Open-source systems only; nine interviewees, all male, interviewed in 2019. Says nothing about end-user outcomes.

#### [vendramini-2021] Towards comprise the Design System Applicability: A Multivocal Literature Mapping
- **Source:** Vendramini, S., Belusso, L., Souza, F. C., & Souza, A. (2021). *Proceedings of the XX Brazilian Symposium on Software Quality (SBQS '21), 1–10*. doi:[10.1145/3493244.3493260](https://doi.org/10.1145/3493244.3493260)
- **Type / level:** systematic review · **C** · abstract only
- **Findings:** A multivocal literature mapping found only 23 relevant sources, of which 17 were grey literature and 6 formally published. From them it catalogued 4 types of design-system elements, 3 resources, 7 developer needs that lead to adoption, 4 solutions and 7 reported impacts.
- **For the design system:** Treat claimed benefits of design systems (speed, consistency, quality) as hypotheses to measure in our own apps, because the published evidence base is small and mostly grey literature.
- **Caveats:** Abstract only. Level C because most sources are grey literature. A small regional venue.

#### [nielsen-2026-dsframework] Exploring Current Understandings of ‘Design Systems’: Toward a Conceptual Framework
- **Source:** Nielsen, M., Vistisen, P., Inie, N., & Biskjaer, M. (2026). *Proceedings of DRS2026 (Design Research Society), Edinburgh*. doi:[10.21606/drs.2026.1307](https://doi.org/10.21606/drs.2026.1307)
- **Type / level:** peer-reviewed theory · **D** · open
- **Findings:** Reviews the term 'design system' from its origin in design theory to current practice. It finds the term ambiguous, with several competing definitions, and warns that this invites the same parallel work and inconsistency design systems are meant to prevent. It proposes a framework of elements, properties and agents that are always present in a design system.
- **For the design system:** Write down what our design system includes (tokens, components, patterns, guidance, the people who own them) in explicit terms, so scope arguments are settled once.
- **Caveats:** Conceptual, with no outcome data, hence level D. Based on the abstract on the DRS digital library page.

#### [dasilva-2026] Bridging the Gap Between Perceived and Actual Accessibility in Front-End Frameworks
- **Source:** Miguel da Silva, Y., Martins da Silva, M., Monteiro, I. T., & Bezerra, C. (2026). *Proceedings of the 28th International ACM SIGACCESS Conference on Computers and Accessibility (ASSETS '26), 1–13*. doi:[10.1145/3797867.3829059](https://doi.org/10.1145/3797867.3829059)
- **Type / level:** peer-reviewed experiment · **B** · abstract only
- **Findings:** Mixed methods: controlled fault-injection experiments in React, Vue.js and Angular, plus a survey of 131 developers. Frameworks gave little native accessibility support and relied on developer initiative. Automated tools caught structural issues but missed perceptual and dynamic ones. Developers rated React significantly easier, although the technical accessibility outcomes were the same across all three frameworks.
- **For the design system:** Accessibility has to live inside our components (roles, names, focus management, live regions), checked with manual and assistive-technology testing. It cannot be delegated to the host framework (React, Svelte, Solid, htmx) or to an automated checker alone.
- **Caveats:** Abstract only (the paper is CC BY but the full text could not be fetched). Svelte, Solid and htmx were not tested. Very recent and not yet replicated.

### Adoption, maintenance and payoff

#### [sparkbox-2021] The Value of Design Systems Study: Developer Efficiency and Design Consistency
- **Source:** Sparkbox (2021). *Sparkbox Foundry (web article)*. <https://sparkbox.com/foundry/design_system_roi_impact_of_design_systems_business_value_carbon_design_system>
- **Type / level:** industry study · **C** · open
- **Findings:** Eight Sparkbox developers coded the same contact form from a Figma design, first from scratch and then with IBM's Carbon design system, which they had not used before. Median time was 4.2 hours from scratch against 2 hours with Carbon; the article headlines this as '47% faster'. Eight reviewers ranked the results: the two most visually consistent submissions used Carbon and five of eight developers improved, but accessibility results were mixed, and two developers' scratch versions beat their Carbon versions.
- **For the design system:** Expect real build-time savings for routine forms in the admin apps once components exist. Do not assume adoption improves accessibility by itself; keep testing it (see [dasilva-2026]).
- **Caveats:** Eight developers from one firm that sells design-system services; fixed order (scratch first, so the second build benefits from practice); self-timed; subjective rankings. The page shows no date; the year comes from its syndication on CSS-Tricks (5 Nov 2021).

#### [zeroheight-2025] Design Systems Report 2025
- **Source:** zeroheight (2025). *zeroheight (industry survey report)*. <https://zeroheight.com/how-we-document/>
- **Type / level:** industry study · **C** · open
- **Findings:** Survey of 294 respondents, collected September–November 2024. Use of design tokens rose from 56% (2024) to 84%. The share of organisations with a dedicated design-system team rose from 72% to 79%. The most common success metric was design-system adoption (57%), followed by component usage in design tools (49%); the report calls measurement tooling 'incredibly fractured', mostly custom scripts.
- **For the design system:** Track adoption (component usage in code across all five stacks) automatically from day one, and pair it with user-outcome measures (SUS, SEQ; see evaluation-methods) because the industry mostly measures adoption, not user outcomes.
- **Caveats:** Self-selected respondents recruited by a design-system tool vendor; practitioners, not end users; no outcome data. A 2026 edition exists, but only secondary summaries of it were found, so it is not cited.

### Tokens and framework-agnostic delivery

#### [dtcg-format-2025] Design Tokens Format Module 2025.10
- **Source:** Design Tokens Community Group (2025). *Final Community Group Report (W3C Design Tokens Community Group), 28 October 2025*. <https://www.designtokens.org/tr/2025.10/format/>
- **Type / level:** standard · **D** · open
- **Findings:** A Final Community Group Report: not a W3C Standard and not on the Standards Track, but declared stable and intended for implementation. It defines a JSON file format for exchanging tokens between tools (media type application/design-tokens+json), groups, aliases (curly-brace and JSON Pointer references), the types color, dimension, fontFamily, fontWeight, duration, cubicBezier and number, and the composite types strokeStyle, border, transition, shadow, gradient and typography.
- **For the design system:** Author our tokens once in DTCG JSON and generate CSS custom properties (and Kotlin constants if the server code needs them), so every stack reads one source of truth.
- **Caveats:** A technical interchange format with no evidence about user outcomes, hence D. Tool support varies. The companion resolver module for themes and modes was not reviewed.

#### [css-variables-1-2022] CSS Custom Properties for Cascading Variables Module Level 1
- **Source:** W3C CSS Working Group (2022). *W3C Candidate Recommendation Snapshot, 16 June 2022*. <https://www.w3.org/TR/css-variables-1/>
- **Type / level:** standard · **D** · open
- **Findings:** Defines custom properties (names starting with --) and the var() function, which any CSS property accepts. Custom properties are inherited, apply on all media, and animate discretely.
- **For the design system:** Expose tokens to every app as CSS custom properties on :root and on theme scopes. React, Svelte, Solid, plain HTML and server-rendered Kotlin/htmx pages then consume the same values with no JavaScript runtime, and switching theme means swapping property values.
- **Caveats:** A technical specification, not UX evidence (level D). Its animation type is discrete, so a custom property does not itself interpolate; motion tokens have to be applied to real properties.

#### [html-custom-elements-2026] HTML Standard — 4.13 Custom elements
- **Source:** WHATWG (2026). *WHATWG HTML Living Standard (last updated 12 December 2026)*. <https://html.spec.whatwg.org/multipage/custom-elements.html>
- **Type / level:** standard · **D** · open
- **Findings:** Defines autonomous custom elements, customized built-in elements and form-associated custom elements, plus ElementInternals, which can set default accessible roles, states and properties. A non-normative section on the drawbacks of autonomous elements notes that an element named, say, taco-button gets no button semantics: it needs tabindex, a role, an accessible name, aria-disabled handling and keyboard event handlers added by hand.
- **For the design system:** If we ship behaviour as custom elements so it works in every stack, enhance real native elements (a real button or input inside or underneath) rather than re-creating them. Use form-associated custom elements for form controls so they submit with plain HTML forms in the htmx apps.
- **Caveats:** A specification, not UX evidence (level D). The advice to build on native elements is our inference from the drawbacks section. Cross-framework interop details were not reviewed.

#### [govuk-2024-progressive] Building a robust frontend using progressive enhancement
- **Source:** GOV.UK Service Manual (2024). *GOV.UK Service Manual (first published 2016, updated 27 September 2024)*. <https://www.gov.uk/service-manual/technology/using-progressive-enhancement>
- **Type / level:** design-system guidance · **D** · open
- **Findings:** UK government services must follow progressive enhancement and should work using only HTML, including transactional forms. The guidance explains that HTML is fault-tolerant, CSS reasonably fault-tolerant and JavaScript not fault-tolerant, and advises avoiding CSS-in-JS so pages still look right when JavaScript fails.
- **For the design system:** Shared components must render usable server-side HTML first, styled by token-driven CSS, with JavaScript only as enhancement. That fits the Kotlin/htmx admin apps directly. Keep CSS-in-JS out of the shared library.
- **Caveats:** Expert guidance for public-sector services with very broad audiences, not measured evidence. Our desktop tools (patch editor, tracker) legitimately depend on JavaScript; the rule applies most strongly to the admin and form flows.

#### [frost-2016] Atomic Design
- **Source:** Frost, B. (2016). *Self-published (bradfrost.com); ISBN 9780998296609*. <https://atomicdesign.bradfrost.com/>
- **Type / level:** book · **D** · book
- **Findings:** Presents atomic design as a methodology of five stages (atoms, molecules, organisms, templates and pages), described as 'not a linear process, but rather a mental model' for seeing a UI as both a whole and a collection of parts. Also covers pattern libraries and team workflow.
- **For the design system:** A useful shared vocabulary for structuring the component inventory and documentation. It carries no evidence that it improves user outcomes, so do not cite it as the reason for a UX decision.
- **Caveats:** Practitioner book with no empirical data. The terms are used loosely across the industry; see [nielsen-2026-dsframework].

#### [pico-2026] Pico CSS documentation, version 2
- **Source:** Pico CSS. Documentation for version 2, with the 2.1.1 stylesheet. [picocss.com/docs](https://picocss.com/docs)
- **Type / level:** design-system guidance · **D** · open
- **Findings:**
  - **The model:** a framework that styles semantic HTML elements directly, with few classes. The class-less version styles `body > header`, `main` and `footer` as the page's containers.
  - **Hooks:** variants of a button are plain classes (`.secondary`, `.contrast`, `.outline`). Roles and states carry the rest: `role="group"`, `role="search"`, `role="switch"`, `aria-invalid`, `aria-busy`, `aria-current`.
  - **Forms:** a `<small>` after a control is its helper text, and a label wraps its input or points at it with `for`.
  - In the 2.1.1 stylesheet, `[role=button]` is used 66 times, `[aria-invalid]` 52 and `[role=group]` 44. The classes left are `.dropdown`, `.contrast`, `.secondary`, `.outline`, `.grid`, `.container`, `.striped` and `.close`.
- **For the design system:** The reference for styling plain HTML: the element or its role is the component, and a class is left only where HTML has no word. What we take and what we don't is in [semantic-html.md](../semantic-html.md).
- **Caveats:** Convention, with no research cited. Its breadcrumb hook depends on an English `aria-label`, and `role="button"` styles elements that are not native buttons.

#### [html-aam-2026] HTML Accessibility API Mappings 1.0
- **Source:** O'Hara, S. and Abdi, R. (eds.) (2026). W3C Working Draft, 4 December 2026. [w3.org/TR/html-aam-1.0](https://www.w3.org/TR/html-aam-1.0/)
- **Type / level:** standard (draft) · **D** · open
- **Findings:**
  - A `footer` scoped to the body maps to contentinfo. Scoped to `main` or a sectioning element it maps to sectionfooter, which may not be exposed without an accessible name.
  - An `aside` scoped to the body or `main` maps to complementary. Inside a sectioning element it is complementary only with an accessible name, and generic otherwise.
- **For the design system:** Says what an element used as a hook announces. A `header` inside a section or a dialog is no landmark, so it can hold a section's title row. An `aside` in a page's main is a complementary landmark.
- **Caveats:** A Working Draft. Screen readers present the roles in their own ways.

#### [whatwg-html-input-2026] HTML Living Standard, §4.10.5 The input element: the size attribute
- **Source:** WHATWG (2026). HTML Living Standard. [html.spec.whatwg.org/multipage/input.html#attr-input-size](https://html.spec.whatwg.org/multipage/input.html#attr-input-size)
- **Type / level:** standard · **Normative** · open
- **Findings:** The `size` attribute gives the number of characters the user agent is to let the user see while editing the value. It is a whole number above zero, defaults to 20 and applies to text, search, telephone, URL, email and password boxes.
- **For the design system:** A text box's width in characters (P10.4) is HTML's own attribute, `<input size="4">`, not a class.
- **Caveats:** Browsers size a box from it in their own way. The stylesheet sets the width itself and uses the attribute only as the hook.

#### [myers-2022] Style with Stateful, Semantic Selectors
- **Source:** Myers, B. (2022, 5 July). benmyers.dev. [benmyers.dev/blog/semantic-selectors](https://benmyers.dev/blog/semantic-selectors/)
- **Type / level:** practitioner article · **D** · open
- **Findings:** Argues for styling components by the ARIA attributes and native states that describe them, not by classes such as `.active`: "If a state is important enough to indicate visually, it's probably important enough to expose to assistive technologies." The visual and the announced state are then one thing, and a missing attribute shows as a missing style.
- **For the design system:** The reason every state, and now every role, is keyed to the attribute that assistive technology reads.
- **Caveats:** An argument, not a study. It covers states; extending it to roles and elements is our step.

## Contested / thin evidence
- **The evidence base is thin overall.** The best controlled evidence is about *interface consistency* and dates from the 1980s–2000s [polson-1986] [satzinger-1998] [ozok-2000]. Recent academic work on design systems is descriptive: issue mining and interviews [lamine-2022], a literature mapping built mostly on grey sources [vendramini-2021] and conceptual framing [nielsen-2026-dsframework]. Industry reports are self-selected surveys [zeroheight-2025]. Every decision above should be read with that in mind.
- **Is consistency always good?** Guidelines assume it is; the controlled evidence supports consistent *procedures and syntax* [polson-1986] [satzinger-1998] but not uniform *appearance* [satzinger-1998], and within-site consistency helped errors only, not speed or satisfaction [ozok-2000]. [grudin-1989] argues that task fit should win when the two conflict. All of these studies are old, small, and used prototypes or early web pages. Candidate for gaps.md: test whether a distinct per-app identity helps users who switch between our tools.
- **Do design systems pay off?** The most-quoted figure ("47% faster") comes from 8 developers at one consultancy, building in a fixed order [sparkbox-2021]. Survey data are self-selected and mostly measure adoption, not user outcomes [zeroheight-2025]. We found no peer-reviewed study measuring end-user outcomes before and after a design system was introduced. The literature mapping [vendramini-2021] found 6 formal sources out of 23.
- **What counts as a "design system"** is still unsettled in the research literature [nielsen-2026-dsframework]; atomic design [frost-2016] is a vocabulary, not evidence.
- **Web components and accessibility.** Autonomous custom elements carry no built-in semantics [html-custom-elements-2026], and frameworks give little accessibility support [dasilva-2026]. Whether ARIA ID references (aria-labelledby, aria-describedby) work across shadow-DOM boundaries was not verified for this file; check it before choosing shadow DOM for form components. Candidate for gaps.md.
- **Not verified, not used:** Kellogg (1987, INTERACT '87, "Conceptual consistency in the user interface") exists in Crossref but no abstract or text could be read; Polson's 1988 chapter on consistent and inconsistent interfaces could not be found.
