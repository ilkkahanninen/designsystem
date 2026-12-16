# Choosing what to fix

The owner picks. This file says what to put in front of them: the open insights ranked by what they cost the people who use the app, with the ones a single change would fix grouped together.

## Score each open insight

**Score = severity × how often.**
- **Severity** is the insight's own, from 1 (cosmetic) to 4 (blocker).
- **How often** is its action's number, from 1 to 5.

An insight seen in several actions takes the highest of them.

Then order them:

1. **False successes and severity 4 first,** whatever their score. A person who can't finish, or leaves thinking it worked, outweighs any number of hesitations.
2. **Then by score,** highest first.
3. **Ties** go to the insight seen in more runs, then to the one whose action has no other open insights: one fix that cleans up a whole action is worth more.

Leave out:
- insights whose last attempt is "retest pending", which a retest has to finish first
- insights the owner set aside in this session

## Group what one change would fix

Two insights belong in one group when a single change would answer both:
- the same screen and the same cause, such as one confusing word in two places
- or one missing thing that both point at, such as a verification state that is neither said after signing up nor shown on the profile

A group's score is its highest member's. A group of more than three is too big to retest cleanly: split it by screen.

Don't group just because two insights share an action. Two separate problems on one action are two fixes, and each needs its own retest to show it worked.

## Show the ranking

Before asking, show a short table of the top six, with groups as one row:

| | Insights | Action | Severity × how often | Seen | Attempts | Belongs to |
|---|---|---|---|---|---|---|
| 1 | I1, I2: email verification is unclear after signing up | A1 | 2 × 4 = 8 | 1 of 1 | none | app copy, app flow |

Under it, one line on anything that changes the picture: open insights whose action has changed since its last run, or a group that would need a change in the design system.

## Ask

Use `AskUserQuestion` with one single-select question. Its options are the top four rows:
- **The label** holds the ids and a few words: "I1 + I2 Email verification".
- **The description** gives the score and its reason, what the person meets, and where the fix would belong.
- **The first option** gets "(Recommended)" when it leads clearly. On a tie, say so instead.

"Other" takes any ids, or a group of the owner's own.
