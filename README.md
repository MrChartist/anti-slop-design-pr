<picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/brand/mark-on-dark.svg"><img src="docs/img/brand/mark.svg" width="72" height="72" alt=""></picture>

# On Purpose

**A design kit for people who build with AI.** It asks who your page is for, shows you who to study, gives you 929 working parts to start from, and checks the finished site like a person would.

## Start in a minute

In your project's folder:

```bash
npx github:MrChartist/anti-slop-design-pr init
```

Then tell your assistant what you want, in your own words:

> Use the anti-slop-design-pro skill. Make a site for my bakery, people order bread for the next morning.

That is all. It serves the assistant you already use (Claude Code, Cursor, Codex, Gemini, Copilot and [15 others](#install)). It asks you a few things first, and a look you love is a good answer.

![Twelve of the working parts: a widget board under glass, a footprint on a ruler, a lock screen in a poppy’s colours, a dyed shoe, a ring of sleep over a night sky, a shop whose bars carry their goods, islands as tiles, a clock behind a mountain, four materials to press, a shoal to like, a printer’s footer and a house at night](docs/img/parts.webp)

[हिन्दी](docs/readme/hi.md) · [Español](docs/readme/es.md) · [Português](docs/readme/pt-BR.md) · [Français](docs/readme/fr.md) · [Deutsch](docs/readme/de.md) · [简体中文](docs/readme/zh-CN.md) · [日本語](docs/readme/ja.md) · [한국어](docs/readme/ko.md) · [Русский](docs/readme/ru.md) · [Italiano](docs/readme/it.md) · [Türkçe](docs/readme/tr.md) · [Bahasa Indonesia](docs/readme/id.md) · [Tiếng Việt](docs/readme/vi.md) · [العربية](docs/readme/ar.md) · [বাংলা](docs/readme/bn.md)

*Formerly Anti-slop design pro. Commands, the plugin and the repository keep the old name, so nothing you installed breaks.*

## Was this chosen, or did it just happen?

That is the question behind every page here, and the only cure for work that looks generated.

There are three ways to look generated.

1. **The default.** Indigo gradient, Inter, three icon cards. What a model makes when nobody decides.
2. **The costume.** Cream paper, a tasteful serif, one terracotta italic word, tiny capitals over every heading, 01 02 03. What a model makes when told not to look like AI.

3. **The poster.** Flat blocks of bright colour, one very wide heavy sans, nothing else. What a model makes when told to be bold.

Most advice pushes you from one into the next. This kit starts somewhere else: with who the page is for, what they come to do, and what you like.

## See it

**[The guide](index.html)** is the kit in use. Say what you need and the parts for it stand on the wall; press one and it runs, large, on any width, in any look. Each of the 31 kinds has a page of its own with every part in it, and [Learn](learn.html) shows colour, type, motion, UX and the rest at work, the lazy version beside the better one. Download the repository and open `index.html`; it needs no server.

**[ios/](ios/README.md)** has twelve iPhone apps and 106 native parts in SwiftUI, to open in Xcode or copy from.

## How a website is made with it

1. **It asks you.** What kind of site, which trade, who comes, and which looks you love: new and a step ahead, glass, soft touch, calm, loud, magazine, cinema. There is a page with every look drawn, to click on.
2. **It shows you who to study.** 330 trades, each with the sites everybody in it is held against, in the world and in India, and what to look at in each: TradingView, Groww and Robinhood for charts and brokers, Instamart and Blinkit for ten-minute groceries, Apple and Samsung for phones.
3. **It researches, decides, then writes an outline.** Five small helpers read side by side: what people of this kind say in their own words, three places of the same size, the main task done step by step there, the facts, the pictures. Every question they find gets a section that answers it, and `antislop flow` says which one has none. Every section is named by its place, `home/first`, `home/prices`, `all/nav`, with what it says, what people can do there, its states, and what changes on a phone.
4. **It looks through its own 929 parts first.** Each section takes one as it is, changes one, or makes a new one and says why. A new one that turns out well is tried on every screen and joins your library.
5. **It designs from your answers**, never in what you said you hate, one named section at a time.
6. **It checks the finished site.** Every page and every component, really used at desktop and phone size, with a picture of each fault.

Where your assistant has helpers of several sizes, small ones do the reading and the checks, a middle one builds the sections, and the strongest keeps the idea, the look and the first screen. `init` puts these four helpers into Claude Code, and the plugin brings them along:

| Helper | Does | Size |
|---|---|---|
| `antislop-gatherer` | reads the sites, facts and pictures, several at once, and answers in thirty lines with sources | small |
| `antislop-builder` | builds the sections it is given, by name, and nothing else | middle |
| `antislop-checker` | runs the checkup and reports only what is really broken | small |
| `antislop-reader` | reads the finished page as a stranger, knowing only the brief | the strongest you use |

Each gets a brief of its own from `antislop plan give home/prices`, so nobody has to read the whole kit.

## Try it

```bash
npx github:MrChartist/anti-slop-design-pr ask --out ask.html
```

```bash
npx github:MrChartist/anti-slop-design-pr sites "charting platform"
```

```bash
npx github:MrChartist/anti-slop-design-pr checkup http://localhost:3000
```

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

**Any agent that reads skills** (Codex, Cursor, Gemini CLI, Copilot and others), through the open skills installer:

```bash
npx skills add MrChartist/anti-slop-design-pr
```

**Inside a project**, for 20 coding assistants. One command looks at which of them the project already uses and serves those:

```bash
npx github:MrChartist/anti-slop-design-pr init
```

Or name them: `init --for cursor,gemini,copilot`. There is one copy of the skill, whoever reads it. Files that exist are added to, never replaced; a file that cannot be changed safely is left alone and you are told what to paste. `init --parts ci` adds the check on pull requests.

| Assistant | `--for` | Instructions | Skill | MCP server | Check after each edit |
|---|---|---|---|---|---|
| Claude Code | `claude` | yes | yes | yes | yes |
| Codex | `codex` | yes | yes | yes | yes |
| Cursor | `cursor` | yes | yes | yes | yes |
| Gemini CLI | `gemini` | yes | yes | yes | yes |
| GitHub Copilot | `copilot` | yes | yes | yes | yes |
| Devin Desktop and CLI (Windsurf before) | `devin` | yes | yes | yes | yes |
| Qwen Code | `qwen` | yes | yes | yes | yes |
| Factory Droid | `factory` | yes | yes | yes | yes |
| Kiro | `kiro` | yes | yes | yes | yes |
| Antigravity | `antigravity` | yes | yes | yes | yes |
| Trae | `trae` | yes | yes | yes | yes |
| OpenCode | `opencode` | yes | yes | yes | no |
| Kilo Code | `kilo` | yes | yes | yes | no |
| Zed | `zed` | yes | yes | yes | no |
| Junie | `junie` | yes | yes | yes | no |
| Warp | `warp` | yes | yes | yes | no |
| Amp | `amp` | yes | yes | yes | no |
| Cline | `cline` | yes | yes | by hand | no |
| Goose | `goose` | yes | yes | by hand | no |
| Continue | `continue` | yes | through a rule | yes | no |

Checked against each assistant's own documentation on 28 December 2026, and the check's input and output are tested. The assistants themselves were not run, and Cursor, Copilot, Devin, Kiro and Trae do not say how they name the edited file, so there the check tries the usual names. Files, sources and how to do it by hand: [docs/ASSISTANTS.md](docs/ASSISTANTS.md).

**MCP server only.** One command starts it in any client; Node 20.3 or later is all it needs:

```json
{ "mcpServers": { "anti-slop": { "command": "npx", "args": ["-y", "github:MrChartist/anti-slop-design-pr", "mcp"] } } }
```

[Add it to VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522anti-slop%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522github%253AMrChartist%252Fanti-slop-design-pr%2522%252C%2522mcp%2522%255D%257D) with one click. For Claude Desktop, each release carries `anti-slop-design-pro.mcpb`: download it and open it.

**Connector** for claude.ai and other hosted clients. It must live at a public address, so host it once: [put it on Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMrChartist%2Fanti-slop-design-pr) as it is, or run the `Dockerfile` anywhere. The same address then serves the guide at `/` and the connector at `/mcp`. Add `https://your-host/mcp` as a custom connector. The hosted form reads no files, stores nothing and needs no account. See [docs/CONNECTOR.md](docs/CONNECTOR.md).

`look` and `stress` need a browser: `npm i -D playwright && npx playwright install chromium`. Everything else runs without it.

## What it does

| Step | Command | MCP tool | |
|---|---|---|---|
| Ask | `ask`, `ask --out ask.html` | `antislop_ask` | What kind of website, which trade, who comes, which looks they love, how much it moves. Asked once; `direct` deals only inside the answers and `checkup` holds the site to them |
| Who to study | `sites "quick commerce"` | `antislop_sites` | 330 trades in every section of the UN’s list of industries. For each: six to nine sites and what to look at, what everybody does, what only the best do, the visitor’s first questions |
| Research | `research` | in the workflow | A rule in every project that uses the kit: who uses this, for what, and what five real examples do, each line with its source, before any design. Kept in one file, so later pages start from it |
| Keep what works | `keep page.html`, then `kept page.html --asked "#pricing"` | `antislop_keep` | Remembers a working page and what each button does. After the edit: what broke, and what changed that nobody asked for |
| DESIGN.md | `design-md page.html` | `direct` reads it | The open format other tools use. One in your project settles the look; from any page, writes one so the next page matches. `match new.html` (`antislop_match`) lists what strayed |
| Uses | `use booking` | `antislop_use` | Twenty kinds of page: the visitor's questions, what the first screen owes them, three good ways, what goes wrong, with sources |
| References | `like youtube --for "colour, layout"` | `antislop_like` | Name Apple, Google, YouTube, any address or a picture, and which part you like. Several can each lend one: colours from one, motion from another |
| The whole way | `flow` | `antislop_flow` | Eleven steps from the first wish to a finished site: where you are, what is missing before the next one, who does it |
| Validate a part | `component try`, `component keep` | `antislop_flow` | Whether a part is whole, wears the tokens, holds from 320px to 4K in light and dark, and is not a copy of one we have |
| Plan | `plan new "…"`, `plan give`, `plan join` | in the workflow | The outline with every section named, a short brief for each helper, and one page out of the finished sections |
| Direct | `direct` | `antislop_direct` | Deals three directions far apart: 37 type voices, 10 grounds at any hue, one to five colours with contrast already solved, 18 first-screen compositions, 13 signature moves. Names the page your subject always gets |
| Draw | `direct --board` | `antislop_board` | Draws them as real first screens with your words |
| Company style | `house`, `adopt` | `antislop_house`, `antislop_adopt` | Nine company systems with colours, type, corners, motion, the lazy copy of each and what to do instead. `adopt` reads the theme of any other site. The grammar only, never logos, names or proprietary fonts |
| First screens | `hero`, `hero new` | `antislop_hero` | Fourteen ideas that are not a centred headline with two buttons: why each works, what it needs, how it fails. Eleven are built and working, from real photographs, museum objects and one planet. `hero new` is the way to make one nobody has |
| Real pictures | `pictures "lighthouse"` | `antislop_pictures` | Searches six open collections for photographs, sculpture, prints and space pictures that are free to use, lays them side by side to look at, saves the one you choose with its credit, and cuts the subject out |
| Parts | `component` | `antislop_component` | 929 working parts, from navbars and buttons to clocks and tables, together covering all 387 things on our list of what a website can need: [docs/COMPONENTS.md](docs/COMPONENTS.md). One file each, no dependencies, all states, keyboard and reduced motion, dressed by your tokens. `--as react`, `vue`, `svelte`, `solid`, `astro` or `element` gives them as components for your project |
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

**Against the other kits.** Three pages, a ferry, a dog groomer and a crypto dashboard, each marked by three judges who did not know whose was whose. “Would you put it live”, out of ten; beside it the round before, five pages and everybody's first try:

| Built with | Newest round | First of 9 | Round before |
|---|---|---|---|
| **On Purpose** | **8.3** | 7 | 7.4 |
| Anthropic's frontend-design | 7.1 | 2 | 7.2 |
| Impeccable | 6.3 | 0 | **7.7** |
| UI UX Pro Max (two pages) | 5.5 | 0 | 5.6 |

Be careful with the first column: the groomer and the dashboard were later tries of ours, made after we had read the judges, and the others' first. On the dashboard frontend-design still came first, 7.7 to 7.3. The ferry was new for everyone: 8.7 for ours, 7.0 for Impeccable, 6.0 for frontend-design. Ours also cost the most.

![The same dog groomer, built four times: the first is ours](docs/img/round9-dogs.webp)

What each of them does better than we do, and what we changed because of it: [docs/COMPARE.md](docs/COMPARE.md). Run it yourself, or against us: [eval/blind](eval/blind/).

**Against no kit**, six rounds came before. The last three, sixteen verdicts, each round with new subjects:

| | Kit won | Kit lost | Tie |
|---|---|---|---|
| Would ship it | 12 | 4 | 0 |
| More distinctive | 12 | 2 | 2 |
| Better made | 4 | 6 | 6 |
| Clearer to a stranger | 11 | 4 | 1 |

It lost earlier rounds outright: the method had been written for an older model and was holding a newer one back, so it was cut by a third and rebuilt around the model's own ideas. Clarity turned round after round four, when the plain facts began to come first. Finish took until round seven, where the kit led for the first time. The judges were AI agents and the samples are small.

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

What comes next, and what is still missing: [docs/TODO.md](docs/TODO.md).

MIT. Credits in [NOTICE.md](NOTICE.md).

<a href="https://mrchartist.com"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/brand/mrchartist-on-dark.svg"><img src="docs/img/brand/mrchartist.svg" width="40" height="40" alt=""></picture></a>

Made by [Mr. Chartist](https://mrchartist.com)
