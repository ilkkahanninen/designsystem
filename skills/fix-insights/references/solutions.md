# Investigating solutions

A good set of solutions gives the owner a real choice. Each must answer the stumble the tester met, follow the design system's rules, and be small enough to retest. Two or three is enough. One is no choice, and five is a survey.

## 1. See the stumble yourself

- Read the insight, its run reports and the tester's words at that step.
- Open the screen with the design system's `skills/interaction-research/scripts/browse.mjs`:
  - at the action's device, `--phone` or not
  - signed in as its role when the action starts that way
  - in the logbook's known state

  Look at it as the tester did.
- Read the code the action's "Touches" lists, down to where the words, the order or the component come from.

The cause in the logbook is the researcher's reading. If the screen shows another cause, say so: the solutions answer the cause you can see.

## 2. Read the rules that apply

- The rule the insight cites, and the whole principle it belongs to, in `principles.md`. Rules near it often decide between solutions.
- The section in `components/README.md` of each component the solutions would use or change. It says what the component is for, its variants and what it must not be used for.
- `checklists/visual-quality.md`, for any solution that changes how a screen looks.
- When two solutions are both allowed and the choice is close, the research topic behind the rule in `research/topics/`. Its sources say what the evidence supports and what is contested.

## 3. Write two or three solutions that really differ

They should differ in kind, not in wording. Typical kinds:
- **Words only:** a label, a button, a message or its place in a sentence.
- **Place or order:** move a control to where the person looks, drop a duplicate, change a step.
- **A component:** use another component, a variant, or change the component itself in the design system.

Give each:

- **For the person:** what they meet now, at the step where the tester stumbled. Say it from their side: "The button under the form says Create account."
- **In the code:** the files that change, in the app and in the design system. Say plainly when it changes a component, since that reaches every app.
- **Rules:** the ids it follows. Name any Should rule it trades, and why.
- **What else it touches:** other actions whose "Touches" include the changed screens, and other apps for a component change.
- **Size and risk:** small, medium or large. What could go wrong, such as an email template that says the old word.
- **What the retest should show:** the step where the tester stumbled, passed without hesitation. The owner then knows what to look for.

## 4. Check each against the design system

Strike a solution, and don't offer it, when it:
- breaks a Must rule in `principles.md`
- needs a rule in the app's stylesheet for what a component should do, which is a workaround (`integrate-design-system/references/working-rules.md`)
- uses a component for something its section says it is not for

A solution that would need a rule changed can still be offered, as exactly that: "This needs P9.2 to allow …". The rule change is the owner's to make, and it comes before any code.

## 5. Show what changes

- **Words only:** before and after, as text, in their place: "Under the form: ~~Register~~ → Create account".
- **Anything that changes a look:**
  1. Build each such solution as a quick prototype on the fix branch.
  2. Photograph it at the action's device with `browse.mjs`.
  3. Revert it before building the next.

  Show the pictures next to each other, with the current screen first. Give their paths, and read each one yourself before showing it. A prototype only has to be right on the screen in the picture.

## 6. Ask

Use `AskUserQuestion` with one single-select question:
- **The labels** name the solutions in a few words.
- **The descriptions** give what the person meets, what it changes, its rules and its size.
- **The first option** is your recommendation, marked "(Recommended)", and the text above the question says why in one or two sentences.

On a loop after "needs more work", open with what the last attempt changed and what the retest showed. Every solution then says whether it builds on that change or replaces it.

Revert every prototype once the owner has chosen, and build the chosen solution properly in step 4 of the skill.
