# Product interfaces

In an app, familiar is a feature. The aim is a tool that people stop noticing, with its character in one place: the thing they came to decide.

## Joining an existing product

Read a neighbouring screen, the tokens and the component list first. Reuse a component before adapting one, adapt before adding. Compare the same state side by side: loaded with loaded, empty with empty. The best result is a screen nobody asks about.

## What goes first

Ask what decision this screen serves, then put the thing that changes the decision at the top at a size that shows it. "Which position needs me now?" gets the first place, with the action beside it. Totals that change no decision go small or go away.

**First is not the same as most.** The urgent thing takes at most two fifths of the first screen. The rest of the picture, every row of a short list, the totals and the limits, must still be visible at 1440 by 900 without scrolling. In blind tests, dashboards that gave the screen to one alarm lost to ordinary ones that showed the whole book: people who watch a system need to see that everything else is fine.

- Draw at most one explanation inside an alert. The sentence, the number, the button. A chart belongs beside or below it, on a plain ground.
- A bar must not lie: longer always means the same thing, on one scale, and the label says which end is bad.
- Sample data has to agree with itself. Rows match the totals, the sort arrow matches the order, the clock matches the market, and the item flagged worst is the worst.

- A row of equal number cards means nobody ranked them. Rank them.
- Every number needs its companion: a limit, yesterday, a target. Alone it is trivia.
- Prefer one good table to six cards. Left-align words, right-align figures, header in the same alignment, row height by density (32 to 36px tight, 44 to 52px relaxed), sticky header and first column when it scrolls. Hover may add actions; it must not be the only way to reach them.
- Charts: title states the finding, label lines directly, axis from zero for bars, one highlight colour against grey. All of it: `references/charts.md`.
- Colour is for state. If everything is coloured, nothing is wrong.

## First, what it must do

Write down the five or six things every product of this kind lets people do, before any idea: a trading desk opens and closes a trade, a shop takes the order, a calendar adds a day. Then the idea, and put it on the thing people came for. A brilliant view with one of them missing loses to a plain one that has them all.

## Forms

- Not connected yet? The answer to the press says so and gives the number, the address, a copy of what they wrote. Never “sent”, and never a box above the form saying it is switched off. “To confirm” notes go to the owner, not onto the page.
- Label above, always visible. Help below. Placeholder only for format, never as the label.
- One column. Order by what people know first. Ask for less.
- Right `type`, `inputmode` and `autocomplete`. Inputs at 16px on phones or iOS zooms.
- Check on leaving the field, not on each keystroke; clear the error as soon as it is right. Put the message by the field. After a wrong send, a short list above the form, “3 things to mend”, each a link to its field, and focus on that list.
- Keep what was typed when something fails. Do not disable submit without saying why.
- Undo beats "Are you sure?". Keep confirmation for what cannot be undone, and name the thing.

## States

| State | What people need |
|---|---|
| under 1s | nothing. A flash of spinner is worse than a pause |
| 1 to 10s | a skeleton in the shape of what is coming, or a busy label on the control pressed |
| over 10s | real steps or a real percentage, and a way to leave and come back |
| empty, first time | what goes here and the first action |
| empty, filtered | which filter did it, and clear it |
| failed | what failed, what was kept, try again |
| partial or stale | show what you have, say how old it is |
| no permission | who can grant it |

Touch targets 44px, and at least 24 with space around. Focus always visible, order follows the page, focus returns to where it was when a dialog closes.

## AI and agent interfaces

The visual cliché here is a sparkle, a gradient and an animated orb. The real design problem is trust: what is it doing, what did it use, what will it change, how do I stop it.

- **Name the result**: "Draft reply", "Find duplicates". Not "Ask AI", not a sparkle.
- **Show only true state.** Real steps from real events. Never fake a sequence of "thinking…" lines on a timer.
- Pick by what is happening:

| Happening | Show |
|---|---|
| short wait before the first word | a quiet label where the answer will be |
| text arriving | the text. Keep it steady: no blinking, do not pull the scroll if the person moved it |
| using a tool | one line with tool, target and result; expandable; collapses when done |
| many steps | a list with the current one marked, finished ones folded |
| wants to change something | the exact change, as a diff or summary, with approve, edit and refuse, before it happens |
| needs an answer | one question with choices where possible, and what happens if ignored |
| unsure | say which part and why, at that part |
| used sources | the source at the claim, opening to the passage |
| failed half-way | what was done, what was not, resume or undo |

- Stop is always within reach while it works, and stopping keeps what is there.
- Generated content is editable in place and can be put back.
- Give the largest approval the most friction: reading is free, sending is a click, deleting or paying is a named confirmation.
- If no component fits, plain text is right. Most things an assistant says do not need a card.
