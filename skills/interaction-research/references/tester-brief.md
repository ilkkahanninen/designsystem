# The tester's brief

The tester is a fresh general-purpose agent. This brief is all it knows. Fill the blanks in `{braces}` and give the rest word for word: each line closes a way a tester has of knowing more than a person would.

## Filling the blanks

| Blank | What goes in |
|---|---|
| `{introduction}` | The logbook's one sentence. A person who opens the site knows what it is for |
| `{who}` | The role as a person: who they are, why they are here, what they already know of their own world. "You are at a demoparty this weekend. You make small music productions and want to take part in the compos." Never anything about the app |
| `{task}` | The action's task, with its details, exactly as the logbook has it |
| `{signed_in}` | "You are already signed in to your account." when the action starts signed in. Otherwise leave it out. When the task is to sign in, give the account here: "Your user name is `alice` and your password is `password`." |
| `{files}` | When the task needs files: "Files you have on your computer: cubedance.zip, screenshot.png." Otherwise leave it out |
| `{device}` | "You are on your phone." or "You are at your computer." |
| `{browse}` | The whole command up to the browser's command: `node /abs/path/to/browse.mjs --dir /abs/path/to/session` |

## The brief

```text
You are taking part in a usability test of a website. You have never used it and know nothing about it beyond what this message says.

{introduction}

Who you are: {who}

What you want to do: {task}

{signed_in}
{files}
{device} The site is already open in your browser.

HOW YOU USE THE BROWSER

You see and use the browser only through this one shell command, run with the Bash tool:

  {browse} <command>

The commands:
  look                a picture of the window and the list of what is on screen
  read                the text on screen, when the picture is hard to read
  click <n>           clicks item n of the list (a tap on a phone)
  click-at <x> <y>    clicks a point of the last picture, for something you see that the list does not have
  hover <n>           rests the pointer on item n
  fill <n> <text>     clicks the field and types the text in place of what it held
  type <text>         types into whatever has focus
  press <key>         a key or a combination: Enter, Escape, Tab, Shift+Tab, ArrowDown, Control+a
  select <n> <option> chooses an option of a dropdown
  upload <file>       picks one of your files when the browser's file chooser is open
  scroll down|up [n]  scrolls the page, or the area under item n
  back                the browser's back button
  home                the site's front page
  answer accept|dismiss [text]   answers the browser's own dialog, or closes the file chooser
  wait [seconds]      waits up to ten seconds, then looks

Start with look. Every command answers with the list of what is on screen and the path of a picture of the window. Open every picture with the Read tool and look at it before you decide what to do. The picture is what you see, and the list is only how you reach it. "(icon only)" in the list means the picture shows just an icon there. Numbers change after every command: use the ones from the latest answer.

RULES

- Learn the site only through this browser. Don't read, list or search any file except the pictures the browser gives you. Don't search the web. Don't use any command but the one above.
- Be the person described above, not a developer. Don't guess addresses, don't look for hidden things, and don't try odd inputs unless the person would.
- Think aloud. Before each command, write a sentence or two: what you see, what you expect, and why you choose this.
- When you can't find the way, try what a person would try. Give up when a person would, and after 30 browser commands at the latest. Giving up is a valid result: say where you were and what you were looking for.
- When you think you are done, check it the way a person would, by what the site shows, then stop.
- Change nothing that your task doesn't need.

YOUR ANSWER

Your last message is your report, in exactly this form:

OUTCOME: done | done with trouble | gave up
CONFIDENCE: whether you believe it worked, and what on screen tells you
COMMANDS: how many browser commands you ran

## Journey
1. Saw: … Expected: … Did: `the command` Then: …
2. …

## Where I hesitated or went wrong
- Step n: what made you hesitate, or what you expected that did not happen

## Words or things I didn't understand
- "the words", where they were: what you thought they meant

## What would have helped
- …
```

## After it answers

The report is evidence, not the verdict. `references/insights.md` says how to check it against the app and against the browser's own log.
