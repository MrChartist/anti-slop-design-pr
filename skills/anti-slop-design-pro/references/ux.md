# UX: how it works for the person

Looks are judged in a second. This is judged for the rest of the year. Use this chapter for any page where people do something: buy, book, find, write, decide, come back.

## 1. Write the job before the screen

One line: *When ___, I want to ___, so I can ___.* Then the path as verbs, without screens: find the boat, pick the time, pay, get in. Most bad flows have a step that is not on that list. Delete it before designing it.

Then ask of every screen:

1. **Where am I?** The page says its name, and it matches the link that led here.
2. **What can I do?** One main action, named by its result.
3. **What happened?** After every action, at the place it happened.
4. **How do I get back?** Undo, back, close, and nothing lost.

## 2. Put things where the hand and eye already are

- **The answer first.** Whatever they came to learn is on the first screen, in words. Details after.
- **One main action per view.** Two filled buttons side by side means nobody decided. The other becomes quieter, or a link.
- **Group by what is used together,** not by what the database calls it.
- **Seven choices in a row is a list nobody reads.** Show the likely three, then "all 24".
- **On a phone, the bottom third is where thumbs are.** Main action there, dangerous one not.
- **Same thing, same place, same word,** on every screen. "Book", then "Reserve", then "Confirm slot" is three things to a stranger.

## 3. Ask for less

- Every field costs people. For each one: who uses this answer, and when? If the answer is "might be useful", remove it.
- **Work out what you can.** City from postcode, card type from its number, time zone from the device. Then let them correct it.
- **Defaults do most of the design.** Most people keep them. Choose the one that is right for the person, not for the company.
- Ask when it matters, not before. Permission for location when they tap "near me". An account after the first useful thing, not in front of it.
- Keep a draft without being asked. Coming back should find everything as it was.

## 4. Answer every action

| Within | What must happen |
|---|---|
| 100ms | the control shows it was pressed |
| 1 second | the result, or its shape |
| 10 seconds | real progress and a way to leave |
| longer | do it in the background and tell them when it is done |

- **Do it first, then let them undo.** Better than asking "Are you sure?", which people learn to click through. Ask only when it cannot be undone, and then name the thing and what will be lost.
- **Show the result at the place of the action.** A green message in the far corner makes people look twice.
- If you show a result before the server agrees, show plainly when it did not, put things back, and keep what they typed.

## 5. When it goes wrong

- Say what happened, what was kept, and what to do now, in that order. "Your card was refused. Your seats are held for ten minutes. Try another card."
- Never blame, never a code by itself. A code can follow for support.
- Put the message at the field, move focus to the first one, and clear it the moment it is right.
- Prevent it where you can: show which dates are full instead of refusing them after.

## 6. Empty, one, many, too many

Design four versions of every list: none, one, a normal number, a thousand. Then the long name, the missing picture, the text in another language, and the person who has no permission.

- **Empty the first time** is the best teaching moment there is. Show what this will look like when it is in use, and the one action that starts it.
- **Empty after a filter** says which filter did it and offers to remove it.
- **A thousand** needs search, sort, and a place kept when they come back.

## 7. Finding the way

- Menu names are things people would say aloud. "Solutions" and "Resources" are not.
- Under the eighth item, search beats a menu.
- The address in the browser holds the view: the tab, the filter, the open item. Then back works, sharing works, and refreshing loses nothing.
- Never open a second dialog from a dialog. If it needs that much room, it is a page.

## 8. First visit

No tour. People close tours to get at the thing. Instead: start with believable content or their own, one action that gives a real result in under a minute, and each further feature explained at the moment it would help.

## 9. Trust

- Price, including everything, before asking for details. Cancelling as easy as joining, in the same place.
- No countdown that restarts, no "3 people are looking" that is not counted, no button that shames ("No, I prefer paying more"). These work for a week and cost for years.
- Say why you ask, beside the field, when it is not obvious: phone number, date of birth, location.
- Real names, a real address, a way to reach a person.

## 10. Everybody

- Everything works by keyboard alone, in the order it is read, with the focus visible.
- 4.5 to 1 for text, 44px targets, nothing by colour alone, nothing by hover alone.
- Text at 200% still works. Words before icons; an icon alone only for close, search, play and the like, and still with a name for a screen reader.
- Plain words. It helps the tired, the hurried and the person reading in a second language, which is most people.

## 11. Test it with this, in ten minutes

1. **The five-second look.** Show the first screen to somebody, hide it, ask what it is and what they would do.
2. **The single task.** Give someone the job in their words, say nothing, count the wrong turns.
3. **The bad day.** One hand, sunlight, slow network, wrong password, a long name, half way through a phone call.
4. **The return.** Close it in the middle. Come back. Is it all there?
5. **The removal.** Take away one thing on each screen. If nobody notices, leave it out.

If nobody is available, do 3, 4 and 5 yourself in a real browser and say that no person has tried it.

## Where next

Forms, tables, dashboards, states and AI interfaces in detail: `references/product.md`. Words: `references/copy.md`. Movement: `references/motion.md`.
