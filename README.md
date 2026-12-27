# Anti-slop design pro

Direction and measurement for anything a coding agent draws. Works as a **skill**, an **MCP server**, a **connector** and a **kit inside your project**, all running the same engine.

![Six dealt directions, drawn with real words: a ferry timetable, a bakery price list, a map museum, a loading dock, a tenants office and a dance festival](docs/img/directions.png)

There are two ways to look generated.

1. **The default.** Indigo gradient, Inter, three icon cards. What a model makes when nobody decides.
2. **The costume.** Cream paper, a tasteful serif, one terracotta italic word, tiny capitals over every heading, 01 02 03. What a model makes when told not to look like AI.

Most advice pushes you from the first into the second. This kit measures both, separately, so you can see it happening. And it notices the third failure, a page with every tell removed and nothing left to look at.

## Try it

```bash
npx github:MrChartist/anti-slop-design-pr direct "A bicycle workshop in Pune where people book a repair slot" --material data,words --board board.html
```

```bash
npx github:MrChartist/anti-slop-design-pr look https://example.com --out shots
```

From a clone, use `node skills/anti-slop-design-pro/scripts/cli.mjs` instead; the command line needs no install.

## Install

**Claude Code plugin** (skill, MCP server, and a check after each interface edit):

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
| Direct | `direct` | `antislop_direct` | Deals three directions far apart: 32 type voices, 10 grounds at any hue with contrast already solved, 18 first-screen compositions, 13 signature moves. Names the page your subject always gets |
| Draw | `direct --board` | `antislop_board` | Draws them as real first screens with your words |
| Look | `look` | `antislop_look` | Opens the page on desktop and phone, measures what is painted, names unfinished work (colliding lines, jammed text, cut-off controls), returns pictures |
| Stress | `stress` | `antislop_stress` | 320 to 1920px, long words, text at 200% |
| Lint | `lint` | `antislop_lint` | Reads source when there is no browser. HTML, CSS, JSX, TSX, Vue, Svelte, Astro |
| Learn | `rules` | `antislop_rules`, `antislop_guide` | 64 rules with why, fix, and when each is fine. Chapters on craft, copy, product and AI interfaces, critique |
| Remember | `log` | `antislop_log` | Your next page is not dealt what the last one used |

Nothing is banned. A tell is a weak signal alone, so each has a weight and a page is flagged when they pile up. Keep one on purpose by saying why beside it:

```html
<!-- antislop-allow: eyebrow — these are dates the reader filters by -->
```

Only the floor cannot be argued with: contrast, keyboard, phone width, reduced motion, text that exists without scripts.

## Does it work?

The meters separate well. Of twenty real sites, three are flagged, among them stripe.com and tailwindcss.com, which the default look was copied from. A model told "it must not look AI-generated" scored 0 to 1 on *default* and 12 on *costume*.

The design advice took a second try. In a blind comparison of six briefs, the first version of the kit made the more distinctive page five times and the clearer page once. Clarity now outranks boldness throughout the kit, and `look` names unfinished work.

Method, every score, and the limits of this evidence: [eval/RESULTS.md](eval/RESULTS.md).

It cannot see everything. During testing `look` passed a page while a drawing on it had rendered solid black. The agent, or you, has to open the pictures.

## Where it comes from

Ten public design skills, read closely and rewritten: impeccable, taste-skill, hallmark, no-slop-design, no-slop-ui, design-anti-slop, ui-ux-pro-max, affectui, Emil Kowalski's skills and Anthropic's frontend-design. What was taken from each, and what was refused: [docs/SOURCES.md](docs/SOURCES.md). Where they contradict each other and what was decided: [conflicts.md](skills/anti-slop-design-pro/references/conflicts.md).

## Work on it

```bash
npm ci && npm run build && npm test
```

Rules live in `skills/anti-slop-design-pro/scripts/lib/rules.mjs`. The reference pages and the MCP bundle are built from the engine; the tests fail if the pages are out of date.

MIT. Credits in [NOTICE.md](NOTICE.md).
