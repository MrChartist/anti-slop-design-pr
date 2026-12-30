## Interface design

For anything a person will look at, use **On Purpose**, the `anti-slop-design-pro` skill (`.claude/skills/anti-slop-design-pro/SKILL.md`). In short:

- **Ask before research.** A new site: `node .claude/skills/anti-slop-design-pro/scripts/cli.mjs ask` gives the questions (what kind of site, which trade, who comes, which looks they love); `… ask --out ask.html` draws the looks to click on; `… ask save "…"` keeps the answers, and everything after works from them. Never ask twice.
- **Study the trade.** `… cli.mjs sites "<their trade>"` names who everybody in it is held against, and what to look at in each. Open at least three.
- **Research before design, always.** Run `node .claude/skills/anti-slop-design-pro/scripts/cli.mjs research` first. No new page or flow until `.antislop/research.md` says who uses it, for what, and what at least five real examples do, each line with its source. Later pages start from that file and add to it. A small fix needs none.
- **Keep what works.** Editing a page that exists: run `… cli.mjs keep <page>` first and `… cli.mjs kept <page> --asked "<selector>"` after. A `DESIGN.md` in the project settles colour, type and corners. Fix what broke, undo what nobody asked for, use the colours, type and components already there.
- **Ask for references.** One to three sites, apps or pictures the person likes (Apple, Google, YouTube, anything) and which part of each: colour, type, shape, motion, layout, feel. Keep each with `… cli.mjs like <name or address> --for "motion"` and open its pictures. Take the idea, never the page.
- **New, not the older format.** Unless they or their brand say otherwise: no page with boxes on it, no thin rules, no printed-chart look. The content fills the screen, controls float over it, things open where they are, one thing can be pulled by hand (`references/now.md`).
- Three looks to avoid: the generated default (indigo gradient, Inter, icon cards) and the costume that replaced it (cream paper, tasteful serif, terracotta italics, tiny capitals over headings, 01 02 03), and the poster (flat bright blocks, one wide heavy sans). Do not fix one by moving to another.
- Every choice must be made for this subject. If a competitor's name could go on it, it is not done.
- Existing screens win: read a neighbour and the tokens before adding anything.
- Only real facts. No invented customers, numbers, quotes or history.
- **They want to change something they see?** `… cli.mjs live <page or http://localhost:3000>` lets them click the part and write it there; `… live next` waits and names the file, `… live done <n> "…"` answers on the page.
- **Plan, then build.** `… cli.mjs plan new "<subject>" --pages home,order` starts an outline in which every section is named by its place (`home/prices`). `… cli.mjs plan give <name>` prints the brief for one worker: small quick models gather (`give research`) and go through the finished site (`give check`), a middle one builds, the strongest decides and looks.
- New page: `node .claude/skills/anti-slop-design-pro/scripts/cli.mjs direct "<subject>" --mode persuade`. Write three directions of your own first, out of physical things in the subject's world; the deal is a challenger. Take the best.
- Before calling it done: `… cli.mjs look <file or url> --out shots/`, open the screenshots, fix what a stranger would not understand, then the finish, then the floor.
- When the whole site is finished: `… cli.mjs checkup <address or folder>`. It uses every component on every page at both sizes. Mend what it lists, run it again, and say what is still open.
