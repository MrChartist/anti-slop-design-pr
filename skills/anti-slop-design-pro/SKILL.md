---
name: anti-slop-design-pro
description: Direction, craft and measurement for anything a person will look at. Use when designing, building, restyling, reviewing or fixing a website, landing page, app screen, dashboard, form, component, email or HTML artifact, and whenever someone says a design looks generic, templated, AI-made, "like every other site", or asks for it to be bolder, better or more distinctive. Deals concrete directions, then measures the built page for both generated defaults and the "anti-slop" costume that replaced them.
---

# On Purpose

*Anti-slop design pro.*

There are four ways to look generated. **The default:** indigo gradient, Inter, icon cards; what comes out when nobody decides. **The costume:** cream paper, tasteful serif, terracotta italics, tiny tracked capitals, 01 02 03; what comes out when told to avoid the first. **The poster:** flat blocks of bright colour, one very wide heavy sans, nothing else; what comes out of kits like this one when followed without thinking. **The older format:** a page with boxes on it, thin rules, hatching, printed-chart colours; what comes out when a careful model plays safe.

**Always the newer way of showing it.** Unless the person, their brand or an existing product says otherwise, it looks like something that ships next year: the content is the room, controls float over it, things open where they are, depth and light mean something. `references/now.md`, before any idea.

So the test for every choice is not "is this on a list?" It is: **was this chosen for this subject, or did it happen?**

`antislop <command>` below is `node <skill folder>/scripts/cli.mjs <command>`, run from the project root. Node 20 or newer, nothing to install; `look`, `stress` and `checkup` need Playwright. With the MCP server the same things are the `antislop_*` tools; with neither, `references/hand.md`.

Words it uses: a *tell* is a habit that gives a generated page away; *drift* is how many of them there are, *default* and *costume* the two kinds; the *floor* is what nobody may miss (readable, reachable, by keyboard, on a phone); a *deal* is a set of choices drawn for this subject.

## What wins when things conflict

1. What the person asked for, even if a rule here dislikes it. If they want cream and serif, do it superbly.
2. The floor: readable, reachable, works on a phone, by keyboard, with reduced motion. Never traded.
3. The project's own system. In an existing product, new work should look like it was always there.
4. Being understood. When a bold idea makes the page slower to grasp, change the idea.
5. Your direction.
6. Everything else here. These rules record what earlier models did by habit. If you can see something better, do it.

## Read little

Reading again costs more than writing: whatever is opened is carried through every later step. So:

- One chapter at a time, when its step comes. Never this page twice.
- Ask for the few that fit: `component find "compare prices"`, `sites "bakery"`. Not whole lists.
- Sections in small files of their own. Change lines; do not print a file to see what you just wrote.
- **Pictures cost by their size.** Never photograph the page yourself: `antislop peek page.html desktop "phone > Book this" desktop:320,900,400,200` puts every view on one small sheet, once after a round of repairs.
- **When the page stands, hand it on.** On three pages of ours the repairs cost twice the first build. Marks go to a fresh middle model: `plan give mend`.

## Which job is this

- **Refine** ("polish", "fix the spacing"), or a vague wish (“make it pop”: `references/feedback.md`): `antislop keep <page>` before the first edit, `antislop kept <page> --asked "#pricing"` after. Change only what was asked, with the colours, type and components already there. What it lists as broken is put right; what nobody asked for is undone. Then step 6. No research, no plan.
- **Add to a product**: the research, a neighbouring screen, the tokens, `references/product.md`. Skip step 3.
- **One page for a small business, or a first try**: the short way. Ask, or assume and say so; open five real sites; the idea; `direct` for the tokens; build; `look`; `details` once; `checkup`. No outline, no workers, and `flow` may stay open.
- **New site or redesign**: every step.

A `DESIGN.md` in the project is law; `antislop design-md <their best page>` writes one, `match <new page>` lists what strayed. **A missing fact never stops the work:** build from what is there, leave room, end by asking. Invent nothing.

And which mode. *Persuade*: one claim, one action; most room for boldness. *Operate*: the next action obvious, dense but calm, familiar controls. *Read*: measure, rhythm, wayfinding. *Experience*: the interface is the piece.

## Who does what

Deciding needs the strongest model. Gathering, building from a clear outline and going through a list do not. With workers, stay the chief: you hold the idea, they hold the long material. Say to each only “run `antislop plan give <name>` and do what it says”.

**`antislop flow` shows the whole way**, ask, collect, decide, idea, outline, parts, build, check, details, read, keep: where you are and what is missing before the next step. Run it between steps.

| Step | Who | Brief |
|---|---|---|
| Research | small models, five at once | `plan give research` |
| Idea, tokens, outline, first screen | you, the strongest | |
| Finding parts we have | a small model | `plan give parts` |
| Building | a middle model for each page | `plan give home`, or one section: `plan give home/prices` |
| Going through the site | a small model, after the tools | `plan give check` |
| The small things, three rounds | a strong model marks, a middle one mends | `plan give details`, `plan give mend` |
| Seeing it for the first time | a strong model, once | `plan give read` |

A page of six sections or fewer is one builder's work. Many pages: one builder for each, at once, after the first stands. No workers? The same steps yourself. In Claude Code they come as `antislop-gatherer`, `-builder`, `-checker` and `-reader`.

## 1. Ask

**What kind of website is it, who comes, and which looks do they love?** One message, before research:

```
antislop ask "a bakery that takes orders"     the open questions, with choices     --out ask.html draws every look, to click on
antislop ask save "kind: local; who: …; love: glass, soft; motion: small; theme: light; colours: …; hate: …; pages: …; have: …"
```

Leave out what they already said. What they love wins over your taste. Never ask twice. Nobody there? Answer yourself, `(assumed)`. Sites they like go into `antislop like youtube --for "colour, layout"`.

## 2. Research

**No design before you know who it is for, what they come to do, and what good looks like.** `antislop plan give research` splits it in five: users (in their own words), sites (three of the same size), flows (the main task done step by step on three of them), facts, pictures. Each brings back at most thirty lines with sources, and nothing the brief said already. `antislop research` shows it together. Open two or three sources yourself. Then write three to seven decisions under **So we will**, each “…, because … (home/first)”, and `.antislop/plain.txt`: the first screen as five to ten facts, one a line, in the order a stranger needs them, with **the doubt** that makes this visitor close the page and the fact that answers it. The finished page must be at least as quick to understand as that list.

Never invent proof, customers, quotes or statistics; mark the gap.

## 3. The idea, yours first

**First write down the picture any other maker would draw here. It is taken** (for a dog groomer: dogs in a row; four makers of five drew it, the fifth won). Then eight physical things out of the subject's world, from three families at least, and three directions made of them, one line each: what the picture is, what it is made of, what moves, what the letters come from. **At least one is something paper could never do (`references/now.md`). Then deal, as a challenger:**

```
antislop direct "<what it is, who for, what they come to do>" --mode persuade --material data,words
antislop direct … --css 1 > .antislop/tokens.css
```

Take the best, or borrow its colours for yours (`--pin hue=…,voice=…`). It has to serve the first use; carry the whole page, not the first screen; on a working screen sit on what they look at all day and leave the controls as people know them; **break if a competitor's name is put on it**; explain (“the bold part shows a stranger that ___”); be made of something; and not be what you would give any subject like this. In doubt: `references/idea.md`. As many colours as the subject needs, each meaning one thing everywhere. For Apple, Google, Microsoft and six more: `antislop house apple`. First screens: `antislop hero`. 

## 4. The outline

```
antislop plan new "a bakery that takes orders" --pages home,order
```

It starts `.antislop/outline.md`: **every section named by its place**, `home/first`, `home/prices`, `all/nav`. The name is also its file. Above them `everyone:` (the picture that is taken), `idea:` and `must:` (what everybody must be able to do). Fill in for each: what it says, what people can do there, which questions it answers (`answers: Q1, M2`), where the idea shows, its part, its states. A builder should have nothing left to decide except how to do it superbly.

- Every fact, price and action has one section, at every size. Each shows another part of the same world.
- Form follows content: a price list is a list, a comparison a table, a place a map. Result before process.
- `antislop use <kind>` says what this kind of page owes its visitor.

**Then our library before your own hand:** `antislop plan parts` holds every tested part we have against every section. Take one as it is, change it, or `new, because …`. The picture of the idea is nearly always new; dates, forms, menus, dialogs, tables nearly never.

## 5. Build

You build the first screen, or look at it hardest: the rest takes its tone from it.

- **Clean as a product at its launch, sharp at 4K**, always: one subject to a view, real material in one light, quiet ground, few large words (`references/now.md`).
- **The picture is the idea.** Real photograph, real product, real data, or a drawing of the specific thing, in that order. `antislop pictures "lighthouse"` finds free ones: `take`, then `cut` out so words can pass behind.
- **Invent the picture, not the control.** Choosing a day, paying, sorting: the form people know. `component slot-picker`: keep its behaviour, change its content. `--as react|vue|svelte|solid|astro|element` in a framework.
- **No loose colours, sizes or spaces**: tokens only.
- **Words are material**: `references/copy.md`. **Motion is an answer**, otherwise still: `references/motion.md`.
- **Compose the phone separately**, and build every state: hover, focus, pressed, loading, empty, error, long text.

Plain HTML: `antislop plan join` puts the pages together from their sections.

## 6. Look, finish, measure

```
antislop look page.html --out .antislop/shots --plain .antislop/plain.txt
```

**Eyes first**, with `references/look.md`: what a stranger reads first, what the eye hits. Mend in one go, look once more.

**Then the numbers.** `antislop fix <paths>` mends what has one right answer (`--write`). Two meters, *default* and *costume*: 7 on either or 10 together means the page has drifted into a look. Never swap a tell for its opposite: ask what it was for, and usually delete it. Right for this subject? Say why beside it: `<!-- antislop-allow: eyebrow — these are dates the reader filters by -->`. `antislop stress` tries every width, long words, large text.

No browser? Run `lint`, and say so.

## 7. Checkup, then a stranger

**When the site is complete, use all of it once:** `antislop checkup <address or folder>` tries every component on every page at both sizes. `plan give check` sends a small model through the report. Mend until nothing is left. More: `references/checkup.md`.

**Then the small things, three times.** Blind judges chose the better finished page over the more original one. `antislop details <page>` numbers every small fault on the picture; eyes add theirs (`details mark`), then all are mended, and again. 1 edges and gaps, 2 words, pictures, colour, 3 everything that changes.

**Then one reader who did not make it**, a strong model (`plan give read`). It ends with your outline: each promise kept, half, or not to be seen. `plan give mend`; the same reader scores the repairs. If a mark does not rise, the idea or the order is wrong, not the spacing.

## 8. Remember, hand over

`antislop log add --page home --voice … --hue … --composition "own: …" --why "…"`, so the next deal avoids it. When the person corrects you: `antislop lesson add "…"`.

**Keep what turned out well.** A new section that others could use becomes a part: `antislop component try <file>`, then `component keep`. Next time it is found first.

**While they look at it, let them point.** `antislop live <page or http://localhost:3000>` puts one key on their running page: they click a part and write what should change, or ask for three versions to flip through in place. `live next` waits for it and names the file, `live done 3 "…"` tells them on the page.

Hand over in a few lines: what you chose and the one reason, what the checkup showed, what is still open, what you need from them.

## Read when you need it

- `references/now.md` the older format, what makes a page new instead, and what must stay
- `references/idea.md` choosing between ideas, and what to take from a reference
- `references/look.md` everything that makes a page look unfinished, as a list to go down
- `references/checkup.md` what the checkup tries, and how to work through its report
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
