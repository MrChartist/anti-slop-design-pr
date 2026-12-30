# Every command of On Purpose

Your assistant uses these by itself. You can too: `on-purpose <command>` after `npm install -g https://github.com/MrChartist/on-purpose/archive/kit.tar.gz`, `npx github:MrChartist/on-purpose#kit <command>` without installing, or `node skills/anti-slop-design-pro/scripts/cli.mjs <command>` from a clone. `antislop` is the older name of the same command.

`look`, `stress` and `checkup` open a browser. Once per computer: `npm i -D playwright && npx playwright install chromium`. Everything else runs without it.

| Step | Command | MCP tool | |
|---|---|---|---|
| Ask | `ask`, `ask --out ask.html` | `antislop_ask` | What kind of website, which trade, who comes, which looks they love, how much it moves. Asked once; `direct` deals only inside the answers and `checkup` holds the site to them |
| Which manner | `manner "a law firm in Pune"` | `antislop_direct`, `antislop_use` | Ten manners, from classic to futuristic, and which one this type of website asks for: its first screen, pictures, letters, movement, how new it may be, what to leave out. All 330 trades are sorted. |
| What people need | `needs https://their-site.example`, then `needs check index.html` | in the workflow | For a redesign. Writes down everything today’s site offers, with room for who comes, the ten things they come for and the presses each takes. Also who they are: name, colours, sections, pictures. Later it names whatever the new pages lost on the way. Reads one page with a plain request, or a page saved from your browser |
| Who to study | `sites "quick commerce"` | `antislop_sites` | 330 trades in every section of the UN’s list of industries. For each: six to nine sites and what to look at, what everybody does, what only the best do, the visitor’s first questions |
| Research | `research` | in the workflow | A rule in every project that uses the kit: who uses this, for what, and what five real examples do, each line with its source, before any design. Kept in one file, so later pages start from it |
| Keep what works | `keep page.html`, then `kept page.html --asked "#pricing"` | `antislop_keep` | Remembers a working page and what each button does. After the edit: what broke, and what changed that nobody asked for |
| DESIGN.md | `design-md page.html` | `direct` reads it | The open format other tools use. One in your project settles the look; from any page, writes one so the next page matches. `match new.html` (`antislop_match`) lists what strayed |
| Uses | `use booking` | `antislop_use` | 21 kinds of page: the visitor's questions, what the first screen owes them, three good ways, what goes wrong, with sources |
| References | `like youtube --for "colour, layout"` | `antislop_like` | Name Apple, Google, YouTube, any address or a picture, and which part you like. Several can each lend one: colours from one, motion from another |
| The whole way | `flow` | `antislop_flow` | Eleven steps from the first wish to a finished site: where you are, what is missing before the next one, who does it |
| Validate a part | `component try`, `component keep` | `antislop_flow` | Whether a part is whole, wears the tokens, holds from 320px to 4K in light and dark, and is not a copy of one we have |
| Plan | `plan new "…"`, `plan give`, `plan join` | in the workflow | The outline with every section named, a short brief for each helper, and one page out of the finished sections |
| Direct | `direct` | `antislop_direct` | Deals three directions far apart: 37 type voices, 10 grounds at any hue, one to five colours with contrast already solved, 18 first-screen compositions, 13 signature moves. Names the page your subject always gets |
| Draw | `direct --board` | `antislop_board` | Draws them as real first screens with your words |
| Company style | `house`, `adopt` | `antislop_house`, `antislop_adopt` | Nine company systems with colours, type, corners, motion, the lazy copy of each and what to do instead. `adopt` reads the theme of any other site. The grammar only, never logos, names or proprietary fonts |
| First screens | `hero`, `hero new` | `antislop_hero` | Fourteen ideas that are not a centred headline with two buttons: why each works, what it needs, how it fails. Eleven are built and working, from real photographs, museum objects and one planet. `hero new` is the way to make one nobody has |
| Real pictures | `pictures "lighthouse"` | `antislop_pictures` | Searches six open collections for photographs, sculpture, prints and space pictures that are free to use, lays them side by side to look at, saves the one you choose with its credit, and cuts the subject out |
| Parts | `component` | `antislop_component` | 929 working parts, from navbars and buttons to clocks and tables, together covering all 387 things on our list of what a website can need: [docs/COMPONENTS.md](COMPONENTS.md). One file each, no dependencies, all states, keyboard and reduced motion, dressed by your tokens. `--as react`, `vue`, `svelte`, `solid`, `astro` or `element` gives them as components for your project |
| Look | `look` | `antislop_look` | Opens the page on desktop and phone, measures what is painted, names unfinished work (colliding lines, jammed text, cut-off controls), returns pictures |
| Mend | `fix src/` | | Puts right by itself what has only one right answer (keyboard ring, reduced motion, blocked zoom, stray arrows). Shows every line first and changes nothing until `--write` |
| Stress | `stress` | `antislop_stress` | 320 to 1920px, long words, text at 200% |
| Full checkup | `checkup` | `antislop_checkup` | When the site is finished: points at, tabs to, presses and fills in every component of every page, follows the links, then uses it: does the sum add up, does the filter show what it names, is nonsense thanked, is a choice remembered? Walks a booking to its last step, and goes behind the sign-in with a practice account (`--as "name password"`). Writes a report with a picture of each fault, worst first |
| Point at it | `live http://localhost:3000` | `antislop_live` | One key on your own running page. Click a part, write what should change, or ask for three versions and flip through them where they will stand. The assistant is told which file it is, and the answer appears on the page |
| Compare | `compare a.html b.html --now old.html` | | Two to five versions side by side, live, desktop and phone, to choose from |
| Tokens | `tokens tailwind tokens.css` | | The same tokens for Tailwind 4, shadcn/ui, or as W3C design tokens for Figma plugins and Style Dictionary |
| Lint | `lint` | `antislop_lint` | Reads source when there is no browser. HTML, CSS, JSX, TSX, Vue, Svelte, Astro, SwiftUI. `--since origin/main` reports only what a change added; `--as github` puts it beside the code, `--as sarif` in the security tab |
| Learn | `rules` | `antislop_rules`, `antislop_guide` | 88 rules with why, fix, and when each is fine. Chapters on craft, motion, UX, copy, charts, product and AI interfaces, Apple platforms, React to Flutter, critique |
| Remember | `log` | `antislop_log` | Your next page is not dealt what the last one used |
| Improve | `calibrate`, `lesson` | prompt `improve` | Measures what your current model does by habit and steers away from that |

## Keeping something on purpose

Nothing is banned. A tell is a weak signal alone, so each has a weight and a page is flagged when they pile up. Keep one on purpose by saying why beside it:

```html
<!-- antislop-allow: eyebrow — these are dates the reader filters by -->
```

Only the floor cannot be argued with: contrast, keyboard, phone width, reduced motion, text that exists without scripts.

## The four helpers

Where your assistant has helpers of several sizes, small ones do the reading and the checks, a middle one builds the sections, and the strongest keeps the idea, the look and the first screen. `init` puts these into Claude Code, and the plugin brings them along:

| Helper | Does | Size |
|---|---|---|
| `antislop-gatherer` | reads the sites, facts and pictures, several at once, and answers in thirty lines with sources | small |
| `antislop-builder` | builds the sections it is given, by name, and nothing else | middle |
| `antislop-checker` | runs the checkup and reports only what is really broken | small |
| `antislop-reader` | reads the finished page as a stranger, knowing only the brief | the strongest you use |

Each gets a brief of its own from `antislop plan give home/prices`, so nobody has to read the whole kit.

## When a newer model comes out

Rules record the habits of the model they were written for. So the kit measures yours:

```bash
on-purpose calibrate --briefs
```

Build those pages plainly, run `calibrate` on the folder, and the deal steers away from what your model does unprompted and names the rules it no longer needs. A change to the kit stays only if pages made with it win a blind comparison; a tie means it goes. The loop is a skill of its own: [anti-slop-improve](../skills/anti-slop-improve/SKILL.md).
