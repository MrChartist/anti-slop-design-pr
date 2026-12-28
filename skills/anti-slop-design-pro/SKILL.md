---
name: anti-slop-design-pro
description: Direction, craft and measurement for anything a person will look at. Use when designing, building, restyling, reviewing or fixing a website, landing page, app screen, dashboard, form, component, email or HTML artifact, and whenever someone says a design looks generic, templated, AI-made, "like every other site", or asks for it to be bolder, better or more distinctive. Deals concrete directions, then measures the built page for both generated defaults and the "anti-slop" costume that replaced them.
---

# On Purpose

*Anti-slop design pro.*

There are three ways to look generated. **The default:** indigo gradient, Inter, icon cards; what comes out when nobody decides. **The costume:** cream paper, tasteful serif, terracotta italics, tiny tracked capitals, 01 02 03; what comes out when told to avoid the first. **The poster:** flat blocks of bright colour, one very wide heavy sans, nothing else; what comes out of kits like this one when followed without thinking.

So the test for every choice is not "is this on a list?" It is: **was this chosen for this subject, or did it happen?**

Run commands from the project root: `node <skill folder>/scripts/cli.mjs <command>`, written `antislop <command>` below. Node 20 or newer, nothing to install; `look` and `stress` also need Playwright. With the MCP server connected, the same things are the `antislop_*` tools. With neither, `references/hand.md` has every option.

## What wins when things conflict

1. What the person asked for, even if a rule here dislikes it. If they want cream and serif, do it superbly.
2. The floor: readable, reachable, works on a phone, by keyboard, with reduced motion. Never traded.
3. The project's own system. In an existing product, new work should look like it was always there.
4. Being understood. When a bold idea makes the page slower to grasp, change the idea.
5. Your direction.
6. Everything else here. These rules record what earlier models did by habit. If you can see something better, do it.

## Which job is this

- **Refine** ("polish", "clean up", "fix the spacing"): keep the identity, change what is broken. Go to step 4. If the trouble is what the page says or the order it says it in, that is a use question: step 1 first.
- **Add to a product**: read the research, a neighbouring screen and the tokens, reuse them, and read `references/product.md`. Skip step 2.
- **New or redesign**: all steps, from the questions to the full checkup.

And which mode. *Persuade*: one claim they believe and one action; the most room for boldness. *Operate*: the next action is obvious, dense but calm, familiar controls. *Read*: measure, rhythm, wayfinding; the design disappears. *Experience*: the interface is the piece.

## Changing something that already works

The commonest complaint about AI edits is that something nobody mentioned changed or broke. So:

```
antislop keep <page>                            before the first edit
antislop kept <page> --asked "#pricing"         after: what broke, what else changed
```

A `DESIGN.md` in the project is law: `direct` wears it by itself, and you read its words too. Nothing written down yet? `antislop design-md <their best page>` writes one, so the next page matches this one; `antislop match <new page>` lists what strayed.

Vague request (“make it pop”)? `references/feedback.md` says what it usually means. Change only what was asked. Use the colours, type, spacing and components already there; a new one needs a reason. Anything listed as broken is put right first; anything listed as not asked for is undone, or named in your last message with the reason. See more that is worth fixing? Say so, do not do it. No research for a small edit. **A missing fact never stops the work.** Asked to make prices easy to compare on a page with one price? Build the comparison from what is there (what each job includes, how long, what is quoted), leave room for the rest, and end by asking for the numbers. Invent nothing, and never hand back an unchanged page with a reason. A redesign of the whole page is new work: start at 1, and keep every control working.

## 0. Ask first

**What kind of website is it, who comes, and which looks do they love?** Everything after this works from the answers, so ask before research and before any design. One message, with choices, in their language:

```
antislop ask "a bakery that takes orders"     the questions still open; fitting references to offer
antislop ask --out ask.html                   the same as a page: one small screen drawn in every look (glass, soft touch, calm,
                                              loud, magazine, cinema…), to click on. They paste back one text
antislop ask save "kind: local; who: …; love: glass, soft; motion: small; theme: light; colours: …; hate: …; pages: …; have: …"
```

Show the page when you can; people know what they love when they see it, and rarely have the word for it. It asks for the trade too, and offers the best known sites of that trade to tap. Leave out what the project or their message already says, and tell them what you took from it. `direct` then deals only inside what they love, never in what they hate, and `checkup` holds the finished site against it. What they love wins over your taste: make that look superbly, and avoid its lazy version, which `ask` names. Answered once, never asked again. Nobody there? Answer from what you know, mark it `(assumed)`, and say so at the end. A fix or one more page needs no questions.

## 1. Research, then material

**No design before you know who it is for, what they come to do, and what good looks like to the person asking.** This holds in every project.

```
antislop sites "charting platform"  who to study in this trade (330 of them, the world and India), and what to look at in each
antislop research booking        starts .antislop/research.md, or shows what an earlier page found, with what this kind of page needs
antislop hero                                       first screens worth making; `hero new`: the steps to one nobody has
antislop pictures "lighthouse"                       real pictures, free to use; then take, and cut. frame <file> fits their own photograph to phone and computer
antislop like youtube --for "colour, layout"        photographs a reference and reads its system
```

1. *Users and uses.* From their answers, the project, its data and reviews. The most frequent use of the most important user is what the design serves.
2. *References.* Each site they named goes into `antislop like`, with **which part** they like: colour, type, shape, motion, layout or feel. None in mind? Offer three from `antislop use <kind>`, and one from outside their trade. No one to ask? Choose them yourself and say which.
3. *Look at five real ones* for the same use, references included. `antislop sites` names them: the two everybody is held against, one from their own country, one small one with outstanding design. Still true? Search, if their trade moves fast. Open the pictures. What do all of them do? People expect that, so keep it. What does only the best do? What look do they share? Leave that.
4. *So we will:* three to five decisions that follow.

Every line says where it came from: a link, who told you, or `(assumed)`. Nothing invented. Match the effort: none for a fix, minutes for one more page in a known product, properly for anything new. A cheaper model or sub-agent can gather; you decide. No web? Say so at the end.

**Material.** List what truly exists: facts, prices, photographs, screenshots, data, names. If nothing does, ask for the one most useful thing, or draw the product and say so. Never invent proof, customers, quotes or statistics; mark the gap instead.

Then write **the plain version**: the first screen as five to ten lines of text in the order a stranger needs them. What it is, for whom, what they get, the price if it matters, the action. Save it as `.antislop/plain.txt`, one fact a line; `look` holds the page against it. The finished page must be at least as quick to understand as this list. Two more lines go in it:

- **The doubt.** What makes this visitor close the page? “One more tool to learn”, “they will say it costs more when I bring it in”. Name it in their words and answer it within the first two screens, with a fact.
- **The ledger.** Every fact, price, label and action the page will carry. All of them are there at every size: on the phone they are arranged differently, never dropped, and never without the word that says what they are.

## 2. The idea, yours first

**Go into the subject's world.** Write down eight physical things from it: its paper, tools, uniforms, signs, light, surfaces, machines, handwriting, the thing on the counter. Not moods, things. A rental agreement has stamp paper with engraved rosettes, a highlighter, a revenue stamp. A pool has tiles, lane ropes, light broken by water. Then write three directions out of those things, each in one line: what the picture is, what surface it is made of, what moves, what the letters come from.

**Then deal, as a challenger.**

```
antislop direct "<what it is, who for, what they come to do>" --mode persuade --material data,words
```

It deals three directions far from the usual, names the page this subject always gets, and prints colours already solved for contrast. Ask of each: is it further from the ordinary than mine, and does its "fails when" stay false here? If one wins, take it. If yours wins, keep yours and borrow what helps: `--pin hue=…,voice=…` for colours and type in your terms. If all of yours could belong to a competitor, let the deal lead.

Choose by these, then commit:

- **It serves the first use.** Not only the subject: the person, at that moment, with that worry.
- **Swap test.** Put a competitor's name on it. If nothing breaks, it is a style and not an idea.
- **It explains.** Finish the sentence: "The bold part shows a stranger that ___". If there is no good ending, choose another. A fine object lying beside the headline explains nothing: a drawn pencil lost to a wall of meeting talk that faded until only the decisions were left. Let the thing do the job in front of them: the first picture already shows the result, whole and readable; then it goes back and shows how it came about, once, and again when asked. A visitor who looks for one second must not catch it half done.
- **It is made of something.** Water, engraving, tile, thread, a ledger, a map, drawn with care. If the plan is coloured rectangles with big type, it is the poster.
- **Not your habit.** If this is the face or colour you would give any subject from this country or trade, it is a reflex. Change it. `antislop log` shows what this project used before.

Colours: as many as the subject needs. Several kinds of thing want several; one object in one mood wants one. Each means one thing everywhere, including in charts and tables.

**References in the design.** `direct` uses them by itself: colours from one, motion from another. One leads, the others lend a part each. Take the idea behind the page (how it arranges, answers, stays quiet), never the logo, name, words, pictures or a page that could be mistaken for theirs. For Apple, iOS, macOS, Google, Microsoft, IBM, GitHub, Atlassian and Adobe, `antislop house apple` also gives the lazy copy everyone makes and what to do instead.

If the person is there and the stakes are high, draw the choices (`--board board.html --shot board.png`) and let them pick. Already built two or three? `antislop compare a.html b.html --now old.html` puts them side by side, live, with what they have today. Otherwise choose, say why in a sentence, and build.

## 3. Build

- **Carry the idea to the last section.** The most common weakness of good first screens is what follows: a rich top, then cards. Each section shows another part of the same world, made with the same care. If you can only afford one drawing, make the page shorter.
- **The picture is the idea.** Real photograph, real product, real data, or a drawing of the specific thing. No photograph? `antislop pictures` finds real ones that are free to use: look at twenty, choose with your eyes, `take` one, `cut` it out so words can pass behind. Real before drawn, always; no gradient, blob or drawn scene in place of a thing that exists. For software, show what it makes, large, with believable content. Label examples as examples.
- **Form follows content.** A price list is a list, a comparison is a table, a place is a map. Result before process, thing before price.
- **Invent the picture, not the control.** Choosing a day, paying, sorting, reading a table: the form people already know, with labels readable. `antislop component` lists working navbars, buttons, forms, tables, sheets and more with states, keyboard and motion done, in your tokens; in a project with a framework take them as its components, `component tabs --as react --out src/components` (vue, svelte, solid, astro, element). Keep the behaviour, change the sample content, and fit them to your page rather than your page to them.
- **Tokens.** `direct … --css <n>` prints them; `antislop tokens tailwind|shadcn|dtcg tokens.css` says the same to other tools. No loose colours, sizes or spaces. React, Vue, Svelte, Angular, Rails, WordPress, React Native, Flutter, Compose: `references/frameworks.md`.
- **Words are material.** Read `references/copy.md` before writing a headline.
- **Motion is an answer**: did it hear me, where did this come from, what changed. Otherwise leave it still. `references/motion.md`.
- **Compose the phone separately**, and build every state people will meet: hover, focus, pressed, loading, empty, error, long text, one item, a thousand.

## 4. Look, finish, measure

```
antislop look page.html --out .antislop/shots --plain .antislop/plain.txt
```

**First your eyes.** Open the pictures before reading any score.

1. *The stranger.* `look` prints what they read first, loudest first, and which plain facts they cannot see without scrolling. From those lines alone: what is this, for whom, what do I do? Whatever the plain version says sooner or plainer, fix, even at the cost of boldness. Then read the headline alone, in every state it can take: does it say what this is, and is it still true? "You can visit in the middle of the day" sold short a home open at any hour. This is where pages made with this skill lose most often.
2. *The eye.* What does it hit first, and is that what matters most? If a second thing is as serious, is it as loud as it should be?
3. *The finish.* Judges comparing pages blind chose the better finished one over the more original one. Go down both full pages a screen at a time and write down what you find:
   - a button, label or picture that lines up with nothing
   - an empty column or half beside something long; a heading stranded over a void
   - something cut by the edge that looks like a mistake
   - a picture cut in half by the bottom of the first screen; anything blank until its animation starts
   - text running over busy drawing, touching a neighbour, or with a marker parked on its numbers; a chart line that climbs into the next row
   - a headline longer than three lines on a computer, or a sentence set at headline size
   - on the phone: a price, dot or icon that lost the word that names it
   - a form that says “we have you down” when nothing was sent, or answers where nobody is looking
   - an order, booking or change whose sum and day stand below the button that sends it: what they agree to comes before it, at every step
   - a state without its story: “Shut” wants since when, until when, and what to do instead
   - on the phone, a target smaller than a fingertip (44px), or two of them touching
   - an instrument with too many scales at once, or trim that says nothing (metal caps, screws, frames)
   - the weakest section, usually a price chart or a last illustration: remake it or cut it
   - one colour meaning two things
   - small pale notes carrying something important
   - drawings of different quality on one page; figures with stiff or odd limbs
   - a phone header that wraps and pushes the main thing down
   - figures that contradict each other, a note to the owner left on the page

   Fix them all. Then do it again; the second pass finds as many.

**Then the numbers.** `antislop fix <paths>` shows the faults that have one right answer; read the lines, then `--write`. Fix the rest of the floor and everything under *Unfinished*. The rest is two meters, *default* and *costume*; one tell proves nothing, but 7 on either or 10 together means the page has drifted into a look. Do not fix a tell by swapping it for its opposite: ask what it was for, and usually delete it. If it is right for this subject, say why beside it: `<!-- antislop-allow: eyebrow — these are dates the reader filters by -->`.

**Then someone who did not make it, with a mark.** You know what the page means, so you cannot see what it says. If you can start a sub-agent, give it the pictures, the address and the brief and nothing of your reasoning, with the words in `references/critique.md`. It marks six things from 1 to 10 and says what holds each one down. Mend that, deepest first, and ask a *new* reader. Ready means that the last mark, “would you put it live”, is 9 or more. After three rounds stop and say where it stands: a page that is still at 7 has the wrong idea, not the wrong spacing. Keep what they said was better than expected.

`antislop stress page.html` tries 320 to 1920px, long words and text at 200%. No browser? Run `lint`, say that nothing was seen rendered, and do not claim it looks good.

A clean report is not a good design. A page stripped until nothing fires is tidy and forgotten. Stop when a change would only be different and not better.

## 5. The full checkup

**When the website is complete, and before you say it is, use all of it once.** `look` measures a page; this uses the site:

```
antislop checkup http://localhost:3000        or the folder of a plain site; --pages 30 for a large one
antislop checkup http://localhost:3000 --as "sam@example.com practice-word"        behind the sign-in too
```

It opens every page at desktop and phone size and tries every component as a visitor would: points at it, tabs to it, presses it, opens and closes menus and dialogs, sends forms empty, moves sliders, follows links, loads pictures, turns on the dark version. Then it does what the page is for: buys two and checks the sum, filters and sorts and checks the list, types nonsense and sees whether it is thanked, opens each question and sees whether the answer is whole, comes back to see whether a choice was kept. A booking or an order it walks to the last step: changes the day after choosing a time, types the example the field prints, changes one answer at the end and sees whether the rest is still there. Give it a practice account for what lies behind a sign-in, never a real person’s; one that the page prints it uses by itself. It holds the site against their answers: the pages they asked for, light or dark, colours they hate, and what this kind of site owes its visitors. The report has a picture of each fault, worst first.

1. Open the report's page pictures first, every page, both sizes. Your eyes find what no tool does.
2. Mend everything under *Mend these*. Then the next list. Something there that is right as it is: say why in the hand-over.
3. Run it again. A repair often breaks a neighbour. Stop when nothing is left to mend.
4. Then the four things no machine can do, which the report lists. Do them, or say they were not done.

A component this kind of site needs and does not have is a fault too: add it.

## 6. Remember

```
antislop log add --page home --voice … --hue … --composition "own: the agreement itself" --why "…"
```

The next deal avoids it. When the person corrects you, `antislop lesson add "…"` keeps the correction where every later deal shows it first.

New model, or the output has started to look alike? `antislop calibrate` measures what this model does by habit. The `anti-slop-improve` skill has the loop, including how to prove a change.

## Hand over

What you chose and the one reason, what the checkup tried and what it showed (pages, parts, what is still open), what is still missing from them. Short. No adjectives about your own work.

## Read when you need it

- `references/buttons.md` buttons: ten rules with evidence, eight materials (flat, key, block, lacquer, lit, moulded, glass, metal)
- `references/heroes.md` first screens: fourteen ideas, how each is built and fails, and how to make your own
- `references/craft.md` type, colour, space, imagery, other scripts, with numbers
- `references/motion.md` curves, durations, springs, and the lazy version of each move
- `references/feedback.md` what “make it pop”, “cleaner”, “more premium” mean, and what to change
- `references/uses.md` twenty kinds of page: what each owes its visitor, three good ways, what goes wrong
- `references/ux.md` flows, errors, waiting, undo, choices, trust
- `references/copy.md` headlines, buttons, proof, what gives generated copy away
- `references/product.md` apps, forms, tables, dashboards, AI and agent interfaces
- `references/charts.md` which form for which question, how to draw it, when people touch it
- `references/frameworks.md` the parts and tokens in React, Next, Vue, Svelte, Astro, Angular, Solid, server templates, WordPress, React Native, Flutter, Compose
- `references/apple.md` iOS, macOS, SwiftUI (`lint` reads `.swift`). Working SwiftUI for 106 native parts is in the repository under `ios/Apps/Parts`: look there before drawing one from nothing
- `references/houses.md` nine company systems and their lazy copies
- `references/critique.md` judging a page that already passes
- `references/conflicts.md` where good sources disagree, and what each rule does when overdone
- `references/tells.md` every rule, why, fix, and when it is fine
- `references/hand.md` all voices, grounds, compositions and moves
