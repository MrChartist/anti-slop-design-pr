<div align="center">

<picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/brand/mark-on-dark.svg"><img src="docs/img/brand/mark.svg" width="84" height="84" alt=""></picture>

# On Purpose

**Your AI can build a page in a minute. So can everyone’s, and they all look alike.**<br>
On Purpose gives it a direction, 929 working parts, and a check that uses the site like a person.

[Start](#start-in-three-steps) · [Run it on your computer](#run-it-on-your-computer) · [Does it work?](#does-it-work) · [Every command](docs/COMMANDS.md)

<picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/img/film-still.webp"><img src="docs/img/film.webp" width="1160" alt="Six of the parts in use: a clock behind a mountain that goes from morning to midnight as you drag the hour, four materials to press, an island menu that draws the way to each landing, a shoe that changes its dye, a room that takes on the colours of a record cover, and a glass that pours itself out until both are even"></picture>

<sub>Six of the 929, filmed in use. Each is one file with nothing to install, and wears your colours.</sub>

</div>

## Start in three steps

**1.** With [Node.js](https://nodejs.org) 22 or newer on your Windows, Mac or Linux computer, get the command. It brings every part and picture along, so give it a moment, on Windows about two minutes:

```bash
npm install -g https://github.com/MrChartist/anti-slop-design-pr/archive/kit.tar.gz
```

**2.** In your project’s folder:

```bash
on-purpose init
```

**3.** Open your assistant in that folder and say what you want:

> Use the On Purpose skill. Make a site for my bakery, people order bread for the next morning.

That is all. It asks you a few things first, and “I love how this one looks” is a good answer. It works with Claude Code, Cursor, Codex, Gemini, Copilot and [15 more](#install-it-your-way).

[हिन्दी](docs/readme/hi.md) · [Español](docs/readme/es.md) · [Português](docs/readme/pt-BR.md) · [Français](docs/readme/fr.md) · [Deutsch](docs/readme/de.md) · [简体中文](docs/readme/zh-CN.md) · [日本語](docs/readme/ja.md) · [한국어](docs/readme/ko.md) · [Русский](docs/readme/ru.md) · [Italiano](docs/readme/it.md) · [Türkçe](docs/readme/tr.md) · [Bahasa Indonesia](docs/readme/id.md) · [Tiếng Việt](docs/readme/vi.md) · [العربية](docs/readme/ar.md) · [বাংলা](docs/readme/bn.md)

## What your assistant gets

**A way to decide.** It asks who comes and what you love. It knows who to study in 330 trades, from bakeries to stockbrokers, in the world and in India. Then it designs from your answers, one named section at a time.

**Parts that already work.** Navbars, clocks, dashboards, checkouts, footers: 929 of them in 31 kinds, with every state, for mouse, touch and keyboard. Take them as plain HTML, or as React, Vue, Svelte, Solid, Astro or web components.

![Twelve of the working parts: a widget board under glass, a footprint on a ruler, a lock screen in a poppy’s colours, a dyed shoe, a ring of sleep over a night sky, a shop whose bars carry their goods, islands as tiles, a clock behind a mountain, four materials to press, a shoal to like, a printer’s footer and a house at night](docs/img/parts.webp)

**First screens that are not the usual one.** No centred headline over two buttons. Built from real photographs and museum objects, all free to use, each with [its maker’s name](skills/anti-slop-design-pro/assets/pictures/CREDITS.md).

![Nine of the working first screens: a word behind a mountain, a night train window, a vase between two words, a hand holding a bus app, a painting to walk into, auction lots around a headline, a counting app in a poppy field, a chair as a letter, and a ring of botanical plates](docs/img/first-screens.webp)

**iPhone apps too.** Twelve whole apps and 106 native parts in SwiftUI, to open in Xcode or copy from: [ios/](ios/README.md).

![Five of the twelve apps, photographed on a simulated iPhone](docs/img/apps.webp)

**A check that does not take its word for it.** At the end it opens your site on a desktop and a phone, presses every button, fills in every form, follows the links, and hands back a picture of each fault, worst first.

## Run it on your computer

**Just look around.** [Download the ZIP](https://github.com/MrChartist/anti-slop-design-pr/archive/refs/heads/main.zip), unpack it and open `index.html`. No install, no server. Say what you need, and the parts for it stand on the wall; press one and it runs.

**Have the whole guide on your machine.** With [Git](https://git-scm.com/downloads), one line at a time, in PowerShell or a terminal:

```bash
git clone https://github.com/MrChartist/anti-slop-design-pr.git on-purpose
```

```bash
cd on-purpose
```

```bash
npm install
```

```bash
npm start
```

Now open <http://127.0.0.1:8787>. At `/mcp` it is also the connector for your assistant. `Ctrl+C` stops it; `git pull` brings what is new.

**Try it on a site of yours.** The command from step 1 works in any folder:

```bash
on-purpose ask --out ask.html
```

```bash
on-purpose sites "bakery"
```

```bash
on-purpose checkup http://localhost:3000
```

The first draws a page of questions with every look to click on. The second names who to study. The third needs a browser to work with, once per project: `npm i -D playwright`, then `npx playwright install chromium`.

<details>
<summary><b>If something does not work</b></summary>

| You see | Do this |
|---|---|
| `npm` is not recognised | Install [Node.js](https://nodejs.org), then open a new terminal |
| PowerShell says that running scripts is disabled | Use Command Prompt, or type `npm.cmd` and `on-purpose.cmd` |
| `git` is not found | Install [Git](https://git-scm.com/downloads), then open a new terminal |
| `EACCES` or “permission denied” on a Mac or Linux | Put `sudo ` in front of the `npm install -g` line |
| `on-purpose` is not recognised | Open a new terminal. Still not? `npm config get prefix` names the folder that has to be on your PATH |
| You want the newest version | Run the `npm install -g` line again, then `on-purpose init` in your project |
| Port 8787 is in use | PowerShell: `$env:PORT=8790; npm start`. Mac and Linux: `PORT=8790 npm start` |
| The assistant does not know the skill | Close it and open it again in the folder where you ran `init` |

Still stuck? [Open an issue](https://github.com/MrChartist/anti-slop-design-pr/issues) with what you typed and what it said.

</details>

## Was this chosen, or did it just happen?

That is the question behind every page here. There are four ways to look generated:

- **The default.** Indigo gradient, Inter, three icon cards. What comes out when nobody decides.
- **The costume.** Cream paper, a tasteful serif, one terracotta italic word, 01 02 03. What comes out when told not to look like AI.
- **The poster.** Flat blocks of bright colour, one very wide heavy sans. What comes out when told to be bold.
- **The older format.** Boxes on a page, thin rules, chart-paper colours. What comes out when a careful model plays safe.

Most advice pushes you from one into the next. On Purpose starts somewhere else: with who the page is for, what they come to do, and what you like.

## Does it work?

Three pages, each built from the same wish with the best-known kits, marked by three judges who did not know whose was whose. “Would you put it live”, out of ten:

| Built with | Score | Came first, of 9 |
|---|---|---|
| **On Purpose** | **8.3** | 7 |
| Anthropic’s frontend-design | 7.1 | 2 |
| Impeccable | 6.3 | 0 |
| UI UX Pro Max (two pages) | 5.5 | 0 |

This is the ferry page, the one that was new for everybody:

| On Purpose, 8.7 | Impeccable, 7.0 | frontend-design, 6.0 |
|---|---|---|
| <img src="docs/img/proof/ferry-ours.webp" alt="An island in the sea, as long as the hours you have on it, with a boat coming in"> | <img src="docs/img/proof/ferry-impeccable.webp" alt="Pink, green and yellow bands with the crossings drawn as lines"> | <img src="docs/img/proof/ferry-frontend.webp" alt="A cream chart with the crossings in magenta"> |

Read it with care. The judges were AI agents, the sample is small, and we wrote the wishes. On the two other pages ours was a later try and theirs the first. On the crypto dashboard frontend-design came first, 7.7 to 7.3. In the round before, Impeccable was ahead of us, 7.7 to 7.4. Ours also cost the most to make.

What each does better than we do, and what we changed because of it: [docs/COMPARE.md](docs/COMPARE.md). Every score and its limits, also the rounds we lost to no kit at all: [eval/RESULTS.md](eval/RESULTS.md). Run it yourself, or against us: [eval/blind](eval/blind/).

## Install it your way

`on-purpose init` is the short way. Without installing anything first, `npx github:MrChartist/anti-slop-design-pr#kit init` does the same; on Windows npm sometimes trips over that form, so prefer the two steps there. These are the others.

<details>
<summary><b>Claude Code plugin</b>: the skill, the MCP server and a check after each edit</summary>

```bash
claude plugin marketplace add MrChartist/anti-slop-design-pr
```

```bash
claude plugin install anti-slop-design-pro@anti-slop
```

</details>

<details>
<summary><b>Any agent that reads skills</b>: Codex, Cursor, Gemini CLI, Copilot and others</summary>

```bash
npx skills add MrChartist/anti-slop-design-pr
```

</details>

<details>
<summary><b>MCP server</b>: for any client</summary>

```json
{ "mcpServers": { "anti-slop": { "command": "npx", "args": ["-y", "github:MrChartist/anti-slop-design-pr#kit", "mcp"] } } }
```

[Add it to VS Code](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522anti-slop%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522github%253AMrChartist%252Fanti-slop-design-pr%2523kit%2522%252C%2522mcp%2522%255D%257D) with one click. For Claude Desktop, each [release](https://github.com/MrChartist/anti-slop-design-pr/releases) carries `anti-slop-design-pro.mcpb`: download it and open it.

</details>

<details>
<summary><b>Connector</b>: for claude.ai and other hosted clients</summary>

It must live at a public address, so host it once: [put it on Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMrChartist%2Fanti-slop-design-pr) as it is, or run the `Dockerfile` anywhere. The same address then serves the guide at `/` and the connector at `/mcp`. Add `https://your-host/mcp` as a custom connector. The hosted form reads no files, stores nothing and needs no account: [docs/CONNECTOR.md](docs/CONNECTOR.md).

</details>

<details>
<summary><b>The 20 assistants</b> that <code>init</code> serves, and what each gets</summary>

`init` looks at which of them the project already uses. Or name them: `init --for cursor,gemini,copilot`. There is one copy of the skill, whoever reads it. Files that exist are added to, never replaced; a file that cannot be changed safely is left alone and you are told what to paste. `init --parts ci` adds the check on pull requests.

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

Checked against each assistant’s own documentation on 28 December 2026, and the check’s input and output are tested. The assistants themselves were not run, and Cursor, Copilot, Devin, Kiro and Trae do not say how they name the edited file, so there the check tries the usual names. Files, sources and how to do it by hand: [docs/ASSISTANTS.md](docs/ASSISTANTS.md).

</details>

*The skill, the plugin and the repository are filed under the project’s first name, anti-slop-design-pro. It is the same thing, and what you installed keeps working.*

## Help it get better

A part you wish existed, a page that came out wrong, a site we should study: [tell us](https://github.com/MrChartist/anti-slop-design-pr/issues). What comes next is in [docs/TODO.md](docs/TODO.md).

To change something, from a clone:

```bash
npm install && npm run build && npm test
```

Parts live in `skills/anti-slop-design-pro/assets/components`, rules in `skills/anti-slop-design-pro/scripts/lib/rules.mjs`. The guide is built from them, and the tests say so when a page is out of date. `npm run test:parts` uses every part with mouse, keyboard and touch.

It learnt from 28 public design skills, studied and rewritten rather than copied: [what was taken from each](docs/SOURCES.md), and [the credits](NOTICE.md).

---

<a href="https://mrchartist.com"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/brand/mrchartist-on-dark.svg"><img src="docs/img/brand/mrchartist.svg" width="40" height="40" alt=""></picture></a>

Made by [Mr. Chartist](https://mrchartist.com). Free for anything, [MIT](LICENSE).
