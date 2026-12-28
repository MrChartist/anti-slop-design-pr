# On Purpose

**Was this chosen, or did it just happen?** That is the question behind every page here, and the only cure for work that looks generated.

*Formerly Anti-slop design pro. Commands, the plugin and the repository keep the old name, so nothing you installed breaks.*

Direction, working parts and measurement for anything a coding agent draws, and a guide to colour, type, UX and motion you can put on and try. Works as a **skill**, an **MCP server**, a **connector** and a **kit inside your project**, all running the same engine.

![Twelve of the working parts: a widget board under glass, a footprint on a ruler, a lock screen in a poppy’s colours, a dyed shoe, a ring of sleep over a night sky, a shop whose bars carry their goods, islands as tiles, a clock behind a mountain, four materials to press, a shoal to like, a printer’s footer and a house at night](docs/img/parts.webp)

There are three ways to look generated.

1. **The default.** Indigo gradient, Inter, three icon cards. What a model makes when nobody decides.
2. **The costume.** Cream paper, a tasteful serif, one terracotta italic word, tiny capitals over every heading, 01 02 03. What a model makes when told not to look like AI.

3. **The poster.** Flat blocks of bright colour, one very wide heavy sans, nothing else. What a model makes when told to be bold.

Most advice pushes you from one into the next. This kit starts somewhere else: with who the page is for, what they come to do, and what you like.

## See it

**[docs/guide.html](docs/guide.html)** is the kit in use. Download it and open it. Pick a look, ours or Apple, Google, IBM and others, and the whole guide puts it on: colour, fonts, buttons, navbar, forms, blocks, motion and UX, every one working, with the lazy version beside the better one.

**[ios/](ios/README.md)** has twelve iPhone apps and 106 native parts in SwiftUI, to open in Xcode or copy from.

## Try it

```bash
npx github:MrChartist/anti-slop-design-pr direct "A bicycle workshop in Pune where people book a repair slot" --material data,words --board board.html
```

```bash
npx github:MrChartist/anti-slop-design-pr look https://example.com --out shots
```

From a clone, use `node skills/anti-slop-design-pro/scripts/cli.mjs` instead; the command line needs no install.

## Install

**Claude Code plugin** (two skills, MCP server, and a check after each interface edit):

```bash
claude plugin marketplace add MrChartist/anti-slop-design-pr
```

```bash
claude plugin install anti-slop-design-pro@anti-slop
```

**Inside a project**, for any agent that reads `AGENTS.md`, skills or Cursor rules. Your existing `AGENTS.md` is kept and added to:

```bash
npx github:MrChartist/anti-slop-design-pr init --parts skill,agents,cursor,ci,config
```

**MCP server only**, for Cursor, Codex, VS Code, Claude Desktop and others. From a clone, with nothing to install:

```json
{ "mcpServers": { "anti-slop": { "command": "node", "args": ["/path/to/anti-slop-design-pro/mcp/stdio.bundle.mjs"] } } }
```

**Connector** for claude.ai and other hosted clients. It must live at a public address, so host it once: import the repository into Vercel as it is, or run the `Dockerfile` anywhere. Then add `https://your-host/mcp` as a custom connector. The hosted form reads no files, stores nothing and needs no account. See [docs/CONNECTOR.md](docs/CONNECTOR.md).

`look` and `stress` need a browser: `npm i -D playwright && npx playwright install chromium`. Everything else runs without it.

## What it does

| Step | Command | MCP tool | |
|---|---|---|---|
| Research | `research` | in the workflow | A rule in every project that uses the kit: who uses this, for what, and what five real examples do, each line with its source, before any design. Kept in one file, so later pages start from it |
| Keep what works | `keep page.html`, then `kept page.html --asked "#pricing"` | `antislop_keep` | Remembers a working page and what each button does. After the edit: what broke, and what changed that nobody asked for |
| DESIGN.md | `design-md page.html` | `direct` reads it | The open format other tools use. One in your project settles the look; from any page, writes one so the next page matches. `match new.html` (`antislop_match`) lists what strayed |
| Uses | `use booking` | `antislop_use` | Twenty kinds of page: the visitor's questions, what the first screen owes them, three good ways, what goes wrong, with sources |
| References | `like youtube --for "colour, layout"` | `antislop_like` | Name Apple, Google, YouTube, any address or a picture, and which part you like. Several can each lend one: colours from one, motion from another |
| Direct | `direct` | `antislop_direct` | Deals three directions far apart: 36 type voices, 10 grounds at any hue, one to five colours with contrast already solved, 18 first-screen compositions, 13 signature moves. Names the page your subject always gets |
| Draw | `direct --board` | `antislop_board` | Draws them as real first screens with your words |
| Company style | `house`, `adopt` | `antislop_house`, `antislop_adopt` | Nine company systems with colours, type, corners, motion, the lazy copy of each and what to do instead. `adopt` reads the theme of any other site. The grammar only, never logos, names or proprietary fonts |
| First screens | `hero`, `hero new` | `antislop_hero` | Fourteen ideas that are not a centred headline with two buttons: why each works, what it needs, how it fails. Eleven are built and working, from real photographs, museum objects and one planet. `hero new` is the way to make one nobody has |
| Real pictures | `pictures "lighthouse"` | `antislop_pictures` | Searches six open collections for photographs, sculpture, prints and space pictures that are free to use, lays them side by side to look at, saves the one you choose with its credit, and cuts the subject out |
| Parts | `component` | `antislop_component` | 1006 working parts, from navbars and buttons to clocks and tables, together covering all 387 things on our list of what a website can need: [docs/COMPONENTS.md](docs/COMPONENTS.md). One file each, no dependencies, all states, keyboard and reduced motion, dressed by your tokens |
| Look | `look` | `antislop_look` | Opens the page on desktop and phone, measures what is painted, names unfinished work (colliding lines, jammed text, cut-off controls), returns pictures |
| Stress | `stress` | `antislop_stress` | 320 to 1920px, long words, text at 200% |
| Lint | `lint` | `antislop_lint` | Reads source when there is no browser. HTML, CSS, JSX, TSX, Vue, Svelte, Astro, SwiftUI |
| Learn | `rules` | `antislop_rules`, `antislop_guide` | 87 rules with why, fix, and when each is fine. Chapters on craft, motion, UX, copy, product and AI interfaces, Apple platforms, critique |
| Remember | `log` | `antislop_log` | Your next page is not dealt what the last one used |
| Improve | `calibrate`, `lesson` | prompt `improve` | Measures what your current model does by habit and steers away from that |

Nothing is banned. A tell is a weak signal alone, so each has a weight and a page is flagged when they pile up. Keep one on purpose by saying why beside it:

```html
<!-- antislop-allow: eyebrow — these are dates the reader filters by -->
```

Only the floor cannot be argued with: contrast, keyboard, phone width, reduced motion, text that exists without scripts.

![Nine of the working first screens: a word behind a mountain, a night train window, a vase between two words, a hand holding a bus app, a painting to walk into, auction lots around a headline, a counting app in a poppy field, a chair as a letter, and a ring of botanical plates](docs/img/first-screens.webp)

Every picture is real and free to use: photographs, museum objects, prints. Who made them: [CREDITS.md](skills/anti-slop-design-pro/assets/pictures/CREDITS.md).

![Five of the thirteen whole pages, each with its phone: a tide app, a supper with its table, a price page that does the sum, an article about the weight of a cloud, and a chair mender](docs/img/pages.webp)

## It should not hold a better model back

Rules record the habits of the model they were written for. So the kit measures yours:

```bash
npx github:MrChartist/anti-slop-design-pr calibrate --briefs
```

Build those pages plainly, run `calibrate` on the folder, and the deal steers away from what your model does unprompted and names the rules it no longer needs. A change to the kit stays only if pages made with it win a blind comparison; a tie means it goes. The loop is a skill of its own: [anti-slop-improve](skills/anti-slop-improve/SKILL.md).

## Does it work?

The meters separate well. Of twenty real sites, three are flagged, among them stripe.com and tailwindcss.com, which the default look was copied from. A model told "it must not look AI-generated" scored 0 to 1 on *default* and 12 on *costume*.

The design advice took six rounds, judged blind each time against pages by the same model without the kit. The last three, sixteen verdicts, each round with new subjects:

| | Kit won | Kit lost | Tie |
|---|---|---|---|
| Would ship it | 12 | 4 | 0 |
| More distinctive | 12 | 2 | 2 |
| Better made | 4 | 6 | 6 |
| Clearer to a stranger | 11 | 4 | 1 |

It lost earlier rounds outright: the method had been written for an older model and was holding a newer one back, so it was cut by a third and rebuilt around the model's own ideas. Clarity turned round after round four, when the plain facts began to come first. Craft has not: on finish, a page made with the kit is no better than one made without. The judges were AI agents, the sample is small, and the first screens above have not been through a round yet.

Method, every score, and the limits of this evidence: [eval/RESULTS.md](eval/RESULTS.md).

It cannot see everything. During testing `look` passed a page while a drawing on it had rendered solid black. The agent, or you, has to open the pictures.

## Where it comes from

Twenty-eight public design skills, studied and rewritten rather than copied, and the published colours and motion values of seven company systems. What was taken from each, and what was refused: [docs/SOURCES.md](docs/SOURCES.md). Where they contradict each other and what was decided: [conflicts.md](skills/anti-slop-design-pro/references/conflicts.md).

## Work on it

```bash
npm ci && npm run build && npm test
npm run test:parts
npm run test:late
```

`node tools/build-pictures.mjs` retakes the pictures above. `test:parts` uses every part with mouse, keyboard and touch in a real browser. `test:late` shows every part at once and again after it was hidden, as in a closed tab, and fails if the two do not end the same. Rules live in `skills/anti-slop-design-pro/scripts/lib/rules.mjs`, parts in `skills/anti-slop-design-pro/assets/components`. The reference pages, the guide and the MCP bundle are built from them; the tests fail if a page is out of date.

MIT. Credits in [NOTICE.md](NOTICE.md).
