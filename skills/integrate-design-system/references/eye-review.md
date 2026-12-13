# Looking at every screenshot

The audit measures what a script can judge. It passed all of these, and an eye caught each one:

- the same error repeated under each of seven rows, while a note at the top already said it
- a handle hanging over the end of its track at phone width
- a select with no arrow, which read as a text box
- a table whose only action waited off screen on a phone
- a page of eleven tables with eleven different right edges
- a heading sitting directly on the form under it

In earlier integrations between a third and a half of the pictures were looked at, and the report said so each time. That is the gap this file closes. The review covers every picture of the slice, and the report gives the count.

## Before you look

- Read the Look checks in `checklists/visual-quality.md`. They are short, and they are what you are answering.
- The pictures come from the app's visual test report. Each screen has one for each width it ran at, and state screens have their own.
- A full-page picture of a long page is too small to judge when shown whole. Cut it into pieces about a window tall, with any image tool the machine has, and read each piece. A fault a few pixels wide does not show at a quarter of its size.

## The pass

Go through the pictures in this order. The order puts the likeliest faults first, and every picture is still read.

1. **Phone width, every screen and state.** Most faults the audit misses are here: something off screen, something crowded, a control hanging out of its place.
2. **The widest window.** This is where a page shows whether it uses its width or leaves half of it empty.
3. **The middle widths.**
4. **Dark,** where the app has it. Look for anything that kept a light colour.

For each picture ask, from the checklist:

- **Order and balance.** Is the reading order clear without thought? Is the page lopsided, or half empty?
- **Edges.** Do things that belong together share an edge? Do neighbours have one right edge or several?
- **Grouping.** Is each label nearer to its own control than to the next one? Does a heading touch what follows it?
- **Controls.** Does each look like what it is? Does anything look pressable that isn't, or the reverse?
- **States.** Is the state said once, in words, where the eye is? Is anything said twice, or seven times?
- **Words.** Does any sentence explain what the screen already shows?
- **Its own drawings.** Do handles and labels stay inside the drawing at both ends? Can the smallest label be read?

Write one line for each picture: clean, or the finding with the checklist's id where one fits. The lines are the evidence that the picture was read.

## A second pair of eyes

When agents can be started, give the review of a slice to a fresh one. Hand it the pictures, the checklist and this file. Don't hand it what you think of the pictures: a reviewer told the page is fine tends to agree. Read its findings against the pictures before acting on them, since it reports mistakes in the same voice as findings.

## What a finding becomes

- **A script could have caught it:** an audit check, with the fault planted on `audit/faults.html`. Run the new check on the design system's own pages first.
- **The check would fire on screens that are right:** a line in the checklist, with the next free id in its section.
- **The component is wrong or lacks something:** a fix in the design system.
- **Only this app's choice was wrong:** a fix in the app, logged as an app decision.

Then run every screen again, the ones already moved too. A new check is a second look at old work.

## In the report

Give the number of pictures read and the number there are. They are the same number. If something made that impossible, say which pictures were not read and why, so the owner knows where to look.
