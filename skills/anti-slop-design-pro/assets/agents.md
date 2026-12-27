## Interface design

For anything a person will look at, use the `anti-slop-design-pro` skill (`.claude/skills/anti-slop-design-pro/SKILL.md`). In short:

- **Research before design, always.** Run `node .claude/skills/anti-slop-design-pro/scripts/cli.mjs research` first. No new page or flow until `.antislop/research.md` says who uses it, for what, and what at least five real examples do, each line with its source. Later pages start from that file and add to it. A small fix needs none.
- **Keep what works.** Editing a page that exists: run `… cli.mjs keep <page>` first and `… cli.mjs kept <page> --asked "<selector>"` after. A `DESIGN.md` in the project settles colour, type and corners. Fix what broke, undo what nobody asked for, use the colours, type and components already there.
- **Ask for references.** One to three sites, apps or pictures the person likes (Apple, Google, YouTube, anything) and which part of each: colour, type, shape, motion, layout, feel. Keep each with `… cli.mjs like <name or address> --for "motion"` and open its pictures. Take the idea, never the page.
- Three looks to avoid: the generated default (indigo gradient, Inter, icon cards) and the costume that replaced it (cream paper, tasteful serif, terracotta italics, tiny capitals over headings, 01 02 03), and the poster (flat bright blocks, one wide heavy sans). Do not fix one by moving to another.
- Every choice must be made for this subject. If a competitor's name could go on it, it is not done.
- Existing screens win: read a neighbour and the tokens before adding anything.
- Only real facts. No invented customers, numbers, quotes or history.
- New page: `node .claude/skills/anti-slop-design-pro/scripts/cli.mjs direct "<subject>" --mode persuade`. Write three directions of your own first, out of physical things in the subject's world; the deal is a challenger. Take the best.
- Before calling it done: `… cli.mjs look <file or url> --out shots/`, open the screenshots, fix what a stranger would not understand, then the finish, then the floor.
