---
name: anti-slop-design-pro
description: Direction, craft and measurement for anything a person will look at. Use when designing, building, restyling, reviewing or fixing a website, landing page, app screen, dashboard, form, component, email or HTML artifact, and whenever someone says a design looks generic, templated, AI-made, "like every other site", or asks for it to be bolder, better or more distinctive. Deals concrete directions, then measures the built page for both generated defaults and the "anti-slop" costume that replaced them.
---

# Anti-slop design pro

There are two ways to look generated. The first is what you make when nobody decides: indigo gradient, Inter, three icon cards. The second is what you make when told to avoid the first: cream paper, a tasteful serif, one word in terracotta italics, tiny tracked capitals, 01 02 03. Escaping one by running to the other is the most common failure of design advice, including advice you may have read before this.

So the test for every choice is not "is this on a banned list?" It is: **was this chosen for this subject, or did it happen?** A purple page for a lavender farm was chosen.

Run commands from the project root, with the path to this skill's folder: `node <skill folder>/scripts/cli.mjs <command>`, written `antislop <command>` below. It needs Node 20 or newer and nothing installed; `look` and `stress` also need Playwright. If the MCP server is connected, the same things are the `antislop_*` tools. With neither, `references/hand.md` has every option to deal from by hand.

## What wins when things conflict

1. What the person asked for, even if it is on a list below. If they want cream and serif, do it superbly.
2. The floor: readable, reachable, works on a phone, works for keyboard and reduced motion. Never traded.
3. The project's own system. In an existing product, new work should look like it was always there.
4. Being understood. When a bold idea makes the page slower to grasp or harder to use, change the idea.
5. The direction you picked.
6. Everything else here.

**These are floors and dice, not a ceiling.** The rules record what models did by habit when they were written, and yours has other habits. If you see a direction further from the rut than anything dealt, take it: it has to survive the swap test, the plain version and `look`, and nothing else. When a rule here fights a better result, trust the result and record it (step 5).

## Work out which job this is

- **Refine** ("polish", "clean up", "fix the spacing"): keep the identity. Change what is broken. Skip to step 4.
- **Add to a product**: read a neighbouring screen and the tokens first. Reuse. Skip dealing; use `references/product.md`.
- **New or redesign**: all steps.

Then the mode, because each has a different idea of good:

| Mode | The visitor | Success looks like |
|---|---|---|
| persuade | decides and acts | one claim they believe, one action; the most room for boldness |
| operate | gets work done | the next action is obvious, dense but calm, familiar controls; boldness goes into the thing that matters most |
| read | understands | measure, rhythm, wayfinding; the design disappears |
| experience | is inside the work | the interface is the piece; break convention on purpose |

## 1. Get the material

Before any styling, list what truly exists: facts, prices, photographs, screenshots, real data, names. Design is mostly this. If nothing exists, ask for one thing (the most useful is a photo or real numbers), or build with words and drawn product and say so. Never invent proof, customers, quotes, statistics or history. Mark gaps for the person instead.

Then write **the plain version**: the first screen as five to ten lines of text, in the order a stranger needs them. What it is, what they get, the proof, the price if it matters, the action. No styling words. Keep it: the finished page must be at least as quick to understand as this list, in this order.

Write one line each: who arrives and from where, what they need to believe, the one action, and the single most interesting true thing about the subject. That last line is where the direction comes from.

## 2. Deal, then make it yours

```
antislop direct "<what it is, who for, what they come to do>" --mode persuade --material photo,data --board board.html
```

You get three directions far apart in type, ground, composition and one signature move, with every colour pair already solved for contrast, and the page this subject always gets, so you can recognise its pull. `--board` draws them as real first screens; screenshot it and look.

Why dice: asked to be distinctive, you will converge on your own idea of distinctive, and so does everyone else using the same model. The deal breaks that. It does not know the subject. You do. So:

- **Read every "fails when".** If one is true here, that part is wrong: a price board needs prices to be the reason people come; a sorting move needs a long list. Pin what works, raise `--round`, deal again. Two or three deals is normal.
- **Take the number of colours the subject needs.** It is dealt too: one, a pair, neighbours, a chord or the full set. Several kinds of thing want several colours; one object in one mood wants one. Change it with `--colours`. Each colour then means one thing everywhere.
- **Replace the dealt hue with one from the subject.** Name the object it comes from: the oxide on the chainring, the enamel sign, the ink of the stamp. Re-deal with `--pin hue=…`; the rest of the deal stays put. `hue` colours the page and `accent` colours what acts, pinned separately.
- **The bold part must do the explaining.** Finish this sentence: "The signature move shows a stranger that ___". A wheel whose parts carry the repair prices explains a workshop. Giant type saying BOOK explains nothing, and a calculator before anyone knows what they are buying is an obstacle. If the sentence has no good ending, deal again.
- **Swap test.** Put a competitor's name on it. If nothing breaks, you have a style and not an idea yet.
- **One thing only they could show** on the first screen. If you cannot name it, go back to step 1.

Choose one and commit. When the person is there and the stakes are high, show the board and let them choose. Otherwise choose, say which and why in a sentence, and build. Do not blend two directions; the average is the thing we are avoiding.

**"Make it like Apple", "Google style", "like this site".** Do not work from memory. `antislop direct … --house apple` deals inside that system (apple, ios, macos, google, microsoft, ibm, github, atlassian, adobe); `antislop house apple` says what its lazy copy looks like and what to do instead. For any other site, `antislop adopt <url> --save name`, then `--house name`. Take the grammar, never the logo, name, words, pictures or a page that could be mistaken for theirs.

If the person gave a brand, a reference or a wish, pin it (`--pin voice=shopfront,ground=pale,composition=letter,hue=28`; names are in `references/hand.md`) and deal the rest.

## 3. Build

`direct … --css <n>` prints the tokens. Use them for every colour, size and space; no loose values.

- **Start from working parts.** `antislop component` lists navbars, buttons, forms, tables, sheets, menus and more, each with its states, keyboard use and motion done, wearing your tokens. `antislop component <id>` prints one. Replace its sample content and keep its behaviour. Two parts from the list do not make a page; the first screen is still yours to compose.
- **Motion is an answer.** Did it hear me, where did this come from, what changed. If it answers none of these, leave it still. Values and the lazy version of each: `references/motion.md`.
- **Spend boldness once.** One dominant element, one signature move, taken all the way. Everything near it goes quiet. Timid everywhere reads as template; loud everywhere reads as noise. Largest type against body should be at least 5 to 1 on a persuade page, about 2 to 1 on an operate page.
- **The picture is the idea.** For software, that means the thing it makes, shown large with believable content on the first or second screen. If a section can only be illustrated with an icon, it has nothing to show; write it as a sentence. Real photograph, real product, real data, or a drawing of the specific thing. No abstract shapes.
- **Vary the structure by content, not for variety.** Each section gets the form its content asks for: a price list is a list, a comparison is a table, a place is a map. If three sections in a row have heading, text, grid, two of them were not designed.
- **Result before process, thing before price.** Show what they end up with before how it works, what goes in, or what it costs: the finished note first and large, the raw transcript small beside it if at all.
- **Invent the picture, not the control.** Choosing a day and an hour, paying, sorting, reading a table: use the form people already know, in its usual order, with every label upright and readable. Put the invention around it.
- **Write in the design.** The words are the design's raw material; see `references/copy.md` before writing a headline.
- **Compose the phone separately.** Each composition says what it becomes. Stacking everything is not a decision.
- Build every state people will meet: hover, focus, pressed, loading, empty, error, long text, one item, a thousand.

Details with numbers (type, colour, space, motion): `references/craft.md`. Forms, dashboards, tables, AI chat and agent interfaces: `references/product.md`. Flows, errors, waiting, undo, trust: `references/ux.md`. SwiftUI and Apple platforms: `references/apple.md`, and `antislop lint` reads `.swift`.

## 4. Look, measure, fix

Do this every time. Code that reads well can look wrong, and you cannot see it from the source.

```
antislop look page.html --out .antislop/shots
antislop stress page.html
```

1. **Open the screenshots first**, desktop and phone, before reading any score. Then answer in writing:
   - *The stranger.* Reading only the first screen: what is this, who is it for, what do I do? On a persuade page all three must be there in words. A bold composition that leaves out "bicycle repair" has failed, whatever it scores.
   - *The eye.* What does it hit first, and is that the thing that matters most?
   - *The picture.* Is there anything to look at below the fold, or only headings with text beside them? If you were not given photographs, draw the real artefact: the note the app writes, the ticket, the map, the part being repaired. Label examples as examples.

   Fix those before anything else.
2. **Set it against the plain version.** Read the first screen top to bottom, then the list from step 1. Whatever the list says sooner or plainer, fix, even at the cost of some boldness. Tested blind, pages made with an earlier version of this kit were remembered more and understood less than ordinary ones. This check is the correction.
3. **Then the report.** The floor is not negotiable: fix all of it. The other findings come in two meters, *default* and *costume*. One tell proves nothing. When either meter reaches 7, or both together 10, the page has drifted into a look.
4. **Do not fix a tell by swapping it for its opposite.** Removing an eyebrow by adding a pill, or purple by adding cream, moves you between meters. Ask what the element was for. Usually the answer is nothing, and the fix is deletion or real content.
5. **Stress**: 320px to 1920px, long words, text at 200%.
6. **The craft pass**, once the direction is right and nothing big will move. Clear everything under *Unfinished*. Then go down both full-page screenshots, zoomed in, a screen at a time, and write what you find: text jammed in a cell, a highlight that swallows the space beside it, a heading stranded beside an empty half, labels that sit on different baselines, a note to the owner left on the page, sample figures that contradict each other (market closed, prices ticking), a control cut by the edge. Ordinary pages often beat bold ones here, and it is why.
7. Look again. Stop when a change would only be different and not better. Two or three rounds is normal.

If a flagged thing is right for this subject, keep it and say why where the code is: `<!-- antislop-allow: eyebrow — these are dates the reader filters by -->`. A real reason is required, and the floor cannot be waived.

No browser? Run `lint` on the source, say plainly that nothing was seen rendered, and do not claim it looks good.

**A clean report is not a good design.** Stripping a page until nothing fires leaves a tidy page nobody remembers, and that is the third way to look generated. `look` prints *Possibly dull* when there is little to see; on a persuade or experience page treat that as unfinished. For the rest, your eye and `references/critique.md`.

## 5. Remember

```
antislop log add --page home --voice … --ground … --composition … --move … --hue … --why "…"
```

The next deal in this project avoids what was used. If the person corrects you ("no, too tight", "stop using cards"), write the correction as a rule into the project's `AGENTS.md` or `CLAUDE.md` with its reason, so it holds next time. `antislop lesson add "…"` keeps it where every later deal shows it first.

**New model, or the output has started to look alike?** `antislop calibrate --briefs`, build those pages plainly without this kit, then `antislop calibrate <folder>`. It measures what the current model does by habit and steers the deal away from that, and names rules it no longer needs. The full loop, including how to prove a change before keeping it, is the `anti-slop-improve` skill.

## Hand over

Say what you chose and the one reason, what you checked and what it showed, and what is still missing from them: photos, real figures, a legal line. Short. No adjectives about your own work.

## Files

- `references/craft.md` type, colour, space, motion, imagery, with numbers
- `references/motion.md` what motion is for, curves, durations, springs, and the lazy version of each move
- `references/ux.md` flows, errors, waiting, undo, choices, trust
- `references/apple.md` iOS, macOS and SwiftUI
- `references/houses.md` nine company systems: what they are, the lazy copy, the better one
- `references/copy.md` words: headlines, buttons, proof, what gives generated copy away
- `references/product.md` apps, forms, tables, dashboards, AI and agent interfaces
- `references/critique.md` how to judge a page that already passes
- `references/conflicts.md` where good sources disagree, and what each rule does when overdone
- `references/tells.md` every rule, why, fix, and when it is fine
- `references/hand.md` all voices, grounds, compositions and moves
