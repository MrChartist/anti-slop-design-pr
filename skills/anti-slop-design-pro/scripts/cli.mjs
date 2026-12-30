#!/usr/bin/env node
import { existsSync, writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { VERSION } from './lib/version.mjs';
import { trade, tradesOf, tradeText, tradesList, world, inOrder } from './lib/world.mjs';
import { FORMS, tokensAs } from './lib/tokens.mjs';
import { direct, tokensFile, MODES, MATERIALS } from './lib/direct.mjs';
import { boardHtml } from './lib/board.mjs';
import { RULES, RULE } from './lib/rules.mjs';
import { verdict } from './lib/verdict.mjs';
import { components, component, componentsPage, readPart, findText, kindsText, listText, picturesNote } from './lib/components.mjs';
import { giveText, joinPages, markPart, partsText, planText, readPlan, startPlan } from './lib/plan.mjs';
import { port, portText, savePorts } from './lib/ports.mjs';
import { directText, lintText, lookText, stressText } from './lib/text.mjs';
import { match, matchText } from './lib/match.mjs';
import { toDesign, designHere } from './lib/designmd.mjs';
import { keep, kept, keepText, keptText } from './lib/keep.mjs';
import { NEEDS, readSite, needsText, saveNeeds, lost, lostText } from './lib/needs.mjs';
import { MANNERS, mannerOf, mannerText, mannersList } from './lib/manner.mjs';
import { USES, use, useOf, useText, usesList, isService, SERVICE_NOTE } from './lib/uses.mjs';
import { MAKES, make, makesList, makeText as buttonText } from './lib/makes.mjs';
import { sheet } from './lib/sheet.mjs';
import { HEROES, hero, heroText, heroesList, makeText } from './lib/heroes.mjs';
import { readLikes, addLike, dropLike, worn, likeText, askText } from './lib/like.mjs';
import { readBrief, saveBrief, parseAnswers, askQuestions, briefText, wantsOf, subjectOf, modeOf, materialOf, missing } from './lib/ask.mjs';
import { flowText, readFlow } from './lib/flow.mjs';
import { readResearch, startResearch, researchText, researchBrief, RESEARCH } from './lib/research.mjs';
import { learn, saveCalibration, calibrationText, briefsText, knownText, readCalibration, readLessons, addLesson, dropLesson, runName } from './lib/improve.mjs';
import { HOUSES, house, houseText } from './lib/houses.mjs';
import { lch } from './lib/color.mjs';
import { collect, lintFiles, readConfig, readLog, addLog } from './lib/project.mjs';

const HELP = `On Purpose ${VERSION}. The command is on-purpose or antislop, whichever you like.

antislop <command>

  direct "<subject>"      deal three directions, with solved colours and real fonts
      --mode ${Object.keys(MODES).join('|')}
      --material ${MATERIALS.join(',')}     what really exists, most important first
      --tags a,b  --round n  --count 1-5
      --pin voice=…,ground=…,composition=…,move=…,shape=…,make=…,hue=0-360,accent=0-360
      --colours one|pair|neighbours|chord|full     how many colours the page has; dealt when left out
      --house ${HOUSES.map((h) => h.id).join('|')}
                          in that company’s system: its colours, type, corners and motion.
                          Add --pin hue=… for your own colour in it, theme=dark for dark
      --board out.html    also draw them as real first screens; --shot out.png takes the picture too
      --content file.json { name, claim[], lede, action, picture, facts[[label,value]] } for the board
      --css n             print direction n as CSS tokens
  ask                     what to ask the person before designing: what kind of website, who comes, which looks they love.
      --out ask.html      the same questions as a page, every look drawn, to click on
      save "kind: …; love: glass, soft; motion: small; …"     keep the answers; direct and checkup work from them
  research [kind]         who uses this, for what, and what good ones do: starts the file, or shows it.
                          Comes before direct, once per project
  needs <address|file>    for a redesign: writes down everything today’s site offers, with room for who comes, the ten things they
                          come for and the presses each takes. That leads; the look follows
      check <new pages>   what the new pages lost: their name, their colours, a section, a service
  flow                    where you are on the way from the first wish to the finished site: ask, collect, decide, idea, outline,
                          parts, build, check, details, read, keep. What is still missing before the next step, who does it, and which question of
                          real people is answered in which section
  plan                    the outline of the site: every section named by its place (home/prices), what is built, what is next
      new "<subject>" --pages home,order     starts .antislop/outline.md with the questions this kind of page must answer
      give research       five gatherers, each with a brief of its own; give home/prices, give home, give check: the brief for
                          one worker, whole and short, so nobody reads more than they need
      parts               our library held against every section: take a part as it is, change it, or make a new one and say why
      join                plain HTML: puts the pages together from their section files   ok home/prices: looked at, and right
  keep <url|file>         before editing a page that works: remembers its words, looks and places, and what each button does
  kept <url|file>         after: what is broken, and what changed that nobody asked for. --asked "#pricing" names the part
                          that was meant to change (several with commas); --said "£12|£14" the words that were, wherever they are
  design-md <page|house>  write DESIGN.md, the open format other tools read. One already here settles the look for direct
  match <page> [file]     does the page use only the colours, typefaces and corners in DESIGN.md?
  sites [trade]           who to study in your trade: leading sites of 330 trades, from charting to farm shops, each with what to
                          look at. Say it your way: sites "sell old phones". --in IN puts one country's sites first
  use [kind]              what a kind of page owes its visitor, three good ways to do it, what goes wrong (booking, dashboard…)
  hero [name|new]         ideas for a first screen that is not the usual one: why each works, how it is built, what it
                          needs, how it fails. new: the steps to make one nobody has
  buttons [make|sheet]    what a button is made of: flat, a key, a block, lacquer, light, glass… each as CSS from your tokens.
                          sheet: every level in every state, to put on a page and look at
  pictures "mountain lake" real pictures that are free to use, laid out to look at. --from photos|commons|met|chicago|cleveland|nasa
      take <id> --as name     save the large one in ./pictures (or --out dir) with its credit beside it
      cut <file>              cut the subject from its background, so something can pass behind
      frame <file>            your own photograph: how it is cut on phone and computer, where words can stand and how dark
                              it has to be under them. --at 70,40 says what matters  --out frame.html draws it
  like <name|url|picture> a reference: photographs it and reads its system; --for "colour, type, shape, motion, layout, feel"
                          says which part to take. Several can each lend one. No name shows them, or what to ask
  lint <paths…>           read source files; exits 1 if the floor or a drift limit fails
                          --since origin/main (only what this change added)  --as github|sarif (notes beside the code)
  fix <paths…>            mends by itself what has only one right answer (keyboard ring, reduced motion, zoom, stray arrows…).
                          Shows every line first; --write does it. What needs a decision is named and left
  tokens <form> <file>    your tokens as ${Object.keys(FORMS).join(', ')}; reads any CSS with values in :root
  live [page|address]     your running page with one key more: point at a part, write what should change, and it is answered right
                          there. A file, a folder, or http://localhost:3000 passed through; only on this computer  --port 4747
      next                    waits until something is asked, then says what, which part and in which file  --wait 110 (seconds)
      done 3 "…"              finished: one line for the person, shown on the page
      ways 3 a.html b.html    two to five versions of the part, to flip through in place  --names "calm, loud"
      list                    everything asked so far
  compare <a> <b> …       two to five versions side by side, live, desktop and phone, to choose from; name the present one
                          with --now old.html  --out compare.html
  peek <page> [views]     a quick look for little: all on one small picture. peek a.html desktop phone@900 "phone > Book this"
                          desktop:320,1480,420,160 (that place, twice as sharp)   1024x768
  look <file|url>         open it in Chromium and measure it; --out dir saves screenshots;
                          --plain facts.txt says which of those facts a stranger cannot see without scrolling
  checkup <url|folder>    when the site is finished: every page, every component, really used at desktop and phone size (pointer,
                          touch, keyboard, empty forms, dead links), held against what \`ask\` kept. One report with pictures.
                          --pages 12  --out dir  --mine (press buttons on your own live site too)  --no-outside (skip other sites' links)
                          --as "name password" (sign in and check behind the door as well; or put it in ANTISLOP_AS)
  details <file|url>      the small things, three rounds: photographs the page close up and draws a number on every small fault it
                          can measure (edges, gaps, middles, corners, a word alone, sizes that nearly match); the rest is for eyes
      mark "…" --at desktop:320,1480,420,160   what your eyes found, on the picture     done 4 7     leave 9 --why "…"
  stress <file|url>       five widths, long words, 200% text
  house [id]              what each house is known for, its lazy copy, and what to do instead
  adopt <url|file>        read the theme of any site; --save name keeps it for direct --house name
  component [id…]         finished parts (tables, sheets, menus, forms…) that wear your tokens. No id: the kinds there are
      find "compare prices"   the few that fit; read those, not the whole list
      try <file or id>        does it belong in the library? whole, only tokens, beside others, light and dark, seven screens
                              up to 4K, long words, 200% text, and not a second copy of one we have. --quick reads the file only
      keep <file>             the same, and when it passes it is kept in .antislop/parts, found first from then on. --out another folder
                          --as react|vue|svelte|solid|astro|element --out src/components (as components: ids of their own, everything
                          stopped when they leave; --js without types)
      --out page.html     draw them on one page; takes --house, --pin and --mode
  calibrate <folder>      measure what your current model does by habit, from plain pages it made; --briefs says which to make
  lesson [add "…"]        keep a correction or a proven result; shown before every deal. drop n removes one
  log [add --page p --voice v …]   what this project already used, so it is not dealt again;
                          for a composition or move of your own, describe it: --composition "own: a pool cut open"
  rules [id|family]       the rule book
  init                    put the kit inside this project, for the assistants it already uses: instructions, skill, MCP server
                          and a check after each edit. Adds to files that exist, never replaces them
      --for claude,cursor   name them: claude codex cursor gemini copilot devin qwen factory kiro antigravity trae opencode kilo
                          zed junie warp amp cline goose continue
      --parts skill,agents,cursor,codex,ci,config   or name the parts; ci is the check on pull requests
  mcp [--http] [--port 8787]       run as an MCP server

  --version               which one this is

  --json works on direct, component, lint, look, stress, log and rules.`;

const FLAGS = ['mode', 'colours', 'material', 'tags', 'round', 'count', 'pin', 'board', 'content', 'css', 'out', 'parts', 'port', 'page', 'voice', 'ground', 'composition', 'move', 'motion', 'shape', 'make', 'hue', 'why', 'house', 'save', 'when', 'shot', 'plain', 'for', 'asked', 'as', 'from', 'said', 'pages', 'since', 'now', 'in', 'at', 'names', 'wait'];
const { values: o, positionals: [cmd, ...rest] } = parseArgs({
  allowPositionals: true, strict: false,
  options: Object.fromEntries(FLAGS.map((k) => [k, { type: 'string' }]).concat([['json', { type: 'boolean' }], ['briefs', { type: 'boolean' }], ['js', { type: 'boolean' }], ['http', { type: 'boolean' }], ['mine', { type: 'boolean' }], ['write', { type: 'boolean' }], ['no-outside', { type: 'boolean' }], ['quick', { type: 'boolean' }], ['version', { type: 'boolean', short: 'v' }], ['help', { type: 'boolean', short: 'h' }]])),
});
for (const k of Object.keys(o)) if (![...FLAGS, 'json', 'js', 'briefs', 'http', 'help', 'mine', 'write', 'no-outside', 'quick', 'version'].includes(k)) console.error(`There is no --${k}. It was ignored.`);
if (cmd === 'stress' && o.out) console.error('stress saves no pictures. Use look --out for those.');
const csv = (s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []);
const print = (x) => { console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 2)); if (typeof x === 'string' && /\bantislop [a-z]/.test(x) && !/antislop$/.test(process.argv[1]) && !o.json && !o.as) short = true; };
// What it prints says “antislop look”; run as a file inside a project there is no such command, so say once what it stands for.
let short = false; process.on('exit', () => { if (short) console.error(`\n(antislop = node ${((f) => (relative(process.cwd(), f).startsWith('..') ? f : relative(process.cwd(), f)))(fileURLToPath(import.meta.url))})`); });

const pins = () => Object.fromEntries([...(o.colours ? [`colours=${o.colours}`] : []), ...csv(o.pin)].map((p) => { const [k, v] = p.split('='); return [k, ['hue', 'accent'].includes(k) ? Number(v) : v]; }));

const studyText = (s) => { const t = tradesOf(s || '', 1)[0]; return t ? `In this trade everyone is held against ${t.sites.slice(0, 5).map((x) => x.n).join(', ')}. What to look at in each: antislop sites ${t.id}\n\n` : ''; };
async function detail() {
  const { closeDetail, details, detailsText, markDetail } = await import('./lib/details.mjs'), [what, ...more] = rest; if (!what) throw new Error('Which page?');
  if (what === 'mark') return print(`Mark ${markDetail(more.join(' '), o.at)}.`);
  if (what === 'done' || what === 'leave') { const left = closeDetail(more, what === 'done' ? 'mended' : 'left', o.why); return print(`${left} still open.`); }
  const r = await details(what, { out: o.out }); print(o.json ? r : detailsText(r));
}

async function tryParts(how, names) {
  const { fit, fitText, keepPart } = await import('./lib/fit.mjs'), seen = []; let bad = 0;
  for (const n of names) { const r = how === 'keep' ? await keepPart(n, { to: o.out, browser: !o.quick }) : await fit(existsSync(n) ? readPart(readFileSync(n, 'utf8'), n) : component(n), { browser: !o.quick }); seen.push(r); if (r.faults.length) bad++; if (!o.json) print(fitText(r) + (how === 'keep' ? (r.kept ? `\n  kept: ${r.kept}` : '\n  not kept') : '')); }
  if (o.json) print(seen); if (bad) process.exitCode = 1;
}

const commands = {
  async direct() {
    const b = readBrief(), said = rest.join(' '), subject = said || subjectOf(b), hueOf = (hex) => lch(hex).h;
    const r = direct({ subject, mode: o.mode ?? modeOf(b), material: o.material ? csv(o.material) : materialOf(b), wants: wantsOf(b, hueOf), manner: o.manner ?? b?.manner, trade: said ? undefined : b?.trade, kind: said ? undefined : b?.kind, tags: csv(o.tags), round: o.round && Number(o.round), count: o.count && Number(o.count), pins: pins(), house: o.house ?? designHere(), likes: worn(readLikes()) }, readLog(), readCalibration());
    if (o.css) { const d = r.directions[Number(o.css) - 1]; if (!d) throw new Error(`There is no direction ${o.css}.`); return print(tokensFile(d)); }
    print(o.json ? r : (b ? `${briefText(b)}\n\n` : 'Nobody has asked yet what kind of website this is and which looks they love: antislop ask\n\n') + (b?.love?.length ? '' : 'No look was chosen, so the type of website decides.\n\n') + researchBrief(readResearch()) + knownText(r.mode) + studyText(subject) + directText(r));
    if (o.board) { mkdirSync(dirname(resolve(o.board)), { recursive: true }); writeFileSync(o.board, boardHtml(r, o.content ? JSON.parse(readFileSync(o.content, 'utf8')) : {})); console.error(`\nBoard: ${resolve(o.board)}`);
      if (o.shot) { const { findPlaywright } = await import('./lib/look.mjs'), b = await (await findPlaywright()).chromium.launch(); try { const p = await b.newPage({ viewport: { width: 1500, height: 1000 } }); await p.goto(pathToFileURL(resolve(o.board)).href, { waitUntil: 'networkidle' }); await p.waitForSelector('html[data-fitted]', { timeout: 6000 }).catch(() => {}); await p.screenshot({ path: o.shot, fullPage: true }); console.error(`Picture: ${resolve(o.shot)}`); } finally { await b.close(); } } }
  },
  async lint() {
    if (!rest.length) throw new Error('Name a file or folder to lint.');
    const config = readConfig(); const files = collect(rest, config.ignore); if (!files.length) throw new Error('No interface files found there (html, css, jsx, tsx, vue, svelte, astro, swift).');
    let r = lintFiles(files, config); const { onlyNew, githubText, sarif } = await import('./lib/report.mjs');
    if (o.since) r = onlyNew(r, o.since, config); if (o.as && !['github', 'sarif'].includes(o.as)) throw new Error('--as takes github or sarif.');
    print(o.json ? r : o.as === 'sarif' ? sarif(r) : o.as === 'github' ? `${githubText(r)}\n${lintText(r, files.length)}` : `${o.since ? `Only what is new since ${o.since}.\n\n` : ''}${lintText(r, files.length)}`);
    process.exitCode = r.verdict.pass ? 0 : 1;
  },
  async fix() {
    if (!rest.length) throw new Error('Name a file or folder to mend.');
    const config = readConfig(), files = collect(rest, config.ignore).filter((f) => !/\.swift$/.test(f)); if (!files.length) throw new Error('No interface files found there (html, css, jsx, tsx, vue, svelte, astro).');
    const { fixFiles, fixText } = await import('./lib/fix.mjs'), r = fixFiles(files, { write: o.write, config }); print(o.json ? r : fixText(r));
  },
  async look() {
    if (!rest[0]) throw new Error('Name a file or address to open.');
    const { look } = await import('./lib/look.mjs'); const config = readConfig(); const r = await look(rest[0], { out: o.out, allow: config.allow, plain: o.plain && readFileSync(o.plain, 'utf8') }); const v = verdict(r.findings, config.limit);
    print(o.json ? { ...r, verdict: v } : lookText(r, rest[0], v));
    process.exitCode = v.pass ? 0 : 1;
  },
  async stress() {
    if (!rest[0]) throw new Error('Name a file or address to open.');
    const { stress } = await import('./lib/stress.mjs'); const r = await stress(rest[0]);
    print(o.json ? r : stressText(r)); process.exitCode = r.some((c) => c.broken.length) ? 1 : 0;
  },
  async checkup() {
    if (!rest[0]) throw new Error('Name the finished site: its address, such as http://localhost:3000, or its folder.');
    const way = o.as || process.env.ANTISLOP_AS, key = way ? /^(\S+)\s+(.+)$/.exec(way)?.slice(1) : undefined; if (way && !key) throw new Error('--as wants a name and a password: --as "sam@example.com secret"');
    const { checkup, checkupText } = await import('./lib/checkup.mjs'), c = readConfig(), r = await checkup(rest[0], { out: o.out, pages: o.pages && Number(o.pages), mine: o.mine, as: key, outside: !o['no-outside'], allow: c.allow, limits: c.limit, log: (t) => o.json || console.error(t) });
    print(o.json ? r : checkupText(r)); process.exitCode = r.must ? 1 : 0;
  },
  tokens() {
    if (rest.length < 2) throw new Error(`Say which form and which file: antislop tokens tailwind tokens.css\n${Object.entries(FORMS).map(([k, v]) => `  ${k.padEnd(9)} ${v}`).join('\n')}`);
    const t = tokensAs(rest[0], readFileSync(rest[1], 'utf8')); if (o.out) { writeFileSync(o.out, t); print(`Wrote ${resolve(o.out)}`); } else print(t.trimEnd());
  },
  async live() {
    const l = await import('./lib/live.mjs'), [what, n, ...more] = rest;
    if (what === 'list') { const all = l.requests(); return print(o.json ? all : all.map((r) => `${r.n}  ${{ ask: 'waiting for you', ways: 'they are choosing', took: 'they have chosen', done: 'done' }[r.at]}  ${r.ask.name}: ${r.ask.words || 'keep it'}`).join('\n') || 'Nothing asked yet.'); }
    if (what === 'done') { if (!n || !more.length) throw new Error('Say which and what is different now: antislop live done 3 "The price stands first"'); l.answer(n, 'done', { note: more.join(' ') }); return print(`Request ${n} is done, and the page says so.`); }
    if (what === 'ways') return print(`${l.giveWays(n, more, (o.names || '').split(','))} versions of request ${n} are on the page to flip through. Wait for the choice with antislop live next.`);
    if (what === 'next') { const until = Date.now() + 1000 * Number(o.wait || 110); for (;;) { const r = l.nextOpen(); if (r) return print(o.json ? r : l.requestText(r)); if (Date.now() > until) return print('Nothing asked yet. Run antislop live next again to go on waiting.'); await new Promise((ok) => setTimeout(ok, 300)); } }
    const s = await l.startLive(what || '.', { port: Number(o.port || 4747) }); print(`${s.url}\nThe person opens this address, presses “Point at a part”, clicks something and writes what should change.\nLeave this running, and in a second shell: antislop live next`); await new Promise(() => {});
  },
  async compare() {
    if (rest.length + (o.now ? 1 : 0) < 2) throw new Error('Name at least two pages: antislop compare a.html b.html --now old.html');
    const { comparePage } = await import('./lib/compare.mjs'), at = resolve(o.out || '.antislop/compare.html'); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, comparePage(rest, { now: o.now, from: dirname(at) })); print(`Wrote ${at}\nThe person opens it, looks, and pastes back what they chose.`);
  },
  house() { print(rest[0] ? (o.json ? house(rest[0]) : houseText(house(rest[0]))) : o.json ? HOUSES : `${HOUSES.map((h) => `${h.id.padEnd(10)} ${h.name}\n           ${h.says}`).join('\n')}\n\nOne in full: antislop house google. Any other site: antislop adopt https://…`); },
  async adopt() {
    if (!rest[0]) throw new Error('Name a site or file to read.');
    const { adopt } = await import('./lib/adopt.mjs'); const h = await adopt(rest[0], { name: o.save });
    if (o.save) { mkdirSync('.antislop/houses', { recursive: true }); writeFileSync(`.antislop/houses/${h.id}.json`, `${JSON.stringify(h, null, 2)}\n`); }
    print(o.json ? h : `${houseText(h)}\n\n${o.save ? `Saved. Use it: antislop direct "…" --house ${h.id}` : 'Keep it with --save name, then antislop direct "…" --house name'}`);
  },
  component() {
    if (!rest.length && !o.out) return print(o.json ? components().map(({ src, html, ...c }) => c) : kindsText());
    if (rest[0] === 'all') return print(listText());
    if (rest[0] === 'try' || rest[0] === 'keep') { if (!rest[1]) throw new Error(`${rest[0] === 'try' ? 'Try' : 'Keep'} which file?`); return tryParts(rest[0], rest.slice(1)); }
    if (rest[0] === 'find') { if (!rest[1]) throw new Error('Say what people do with it: component find "compare prices"'); return print(findText(rest.slice(1).join(' '))); }
    if (o.as) { const made = rest.map((id) => port(id, o.as, { js: !!o.js })); return print(o.json ? made : o.out ? savePorts(made, o.out) : portText(made)); }
    const list = rest.map(component);
    // A whole page printed is read again at every later step. Large ones go to a file, unless --print.
    if (!o.out && !o.json && !o.print) for (const c of list.filter((c) => c.src.length > 14000)) { const f = `.antislop/parts/${c.id}.html`; mkdirSync('.antislop/parts', { recursive: true }); writeFileSync(f, c.src); c.src = `${c.title}. ${Math.round(c.src.length / 1024)} KB, so it is in ${f} and not here (--print shows it).\nFor: ${c.use}\n`; }
    if (!o.out) return print(o.json ? list : list.map((c) => c.src + picturesNote(c)).join('\n'));
    mkdirSync(dirname(resolve(o.out)), { recursive: true }); writeFileSync(o.out, componentsPage(rest, { house: o.house, pins: pins(), ...(o.mode && { mode: o.mode }) })); print(`Wrote ${resolve(o.out)}`);
  },
  async calibrate() {
    if (o.briefs) return print(briefsText());
    if (!rest.length) { const c = readCalibration(); if (!c) throw new Error('Nothing measured yet. antislop calibrate --briefs says what to build; then give the folder.'); return print(o.json ? c : calibrationText(c)); }
    const files = collect(rest, []).filter((f) => /\.html?$/.test(f)); let runs;
    try { const { look, findPlaywright } = await import('./lib/look.mjs'); await findPlaywright(); runs = []; for (let i = 0; i < files.length; i += 3) runs.push(...await Promise.all(files.slice(i, i + 3).map(async (f) => { const r = await look(f); return { name: runName(f), findings: r.findings, fingerprint: r.fingerprint }; }))); }
    catch (e) { if (!/playwright/i.test(e.message)) throw e; console.error('No browser here, so this reads the source only and sees less.'); runs = files.map((f) => ({ name: runName(f), findings: lintFiles([f], readConfig()).results[0].findings })); }
    const c = learn(runs), was = saveCalibration(c); print(o.json ? c : `${calibrationText(c, was)}\n\nSaved in antislop.calibration.json. direct now steers away from these.`);
  },
  async keep() { const r = await keep(rest[0], { as: o.as }); print(o.json ? r : keepText(r)); },
  async kept() { const r = await kept(rest[0], { as: o.as, asked: o.asked, words: o.said }); print(o.json ? { ...r, looks: r.looks.map((g) => ({ ...g, in: [...g.in], items: [...g.items] })), moved: r.moved.map((m) => ({ ...m, items: [...m.items], sizes: [...m.sizes] })) } : keptText(r)); if (r.broken.length || (o.asked && !r.clean)) process.exitCode = 1; },
  async 'design-md'() {
    const what = rest[0]; if (!what) return void print('antislop design-md <a page, an address, or a house>   writes DESIGN.md, which other tools and agents read.\nA DESIGN.md already here is used by `direct` without asking.');
    let h; try { h = house(what); } catch { const { adopt } = await import('./lib/adopt.mjs'); h = await adopt(what, { name: o.save || o.as }); } const text = toDesign(h, { name: o.save || o.as }), to = o.out || 'DESIGN.md';
    if (existsSync(to)) return void print(`${to} is already here and was left alone. Give another name with --out, or merge this by hand:\n\n${text}`); writeFileSync(to, text); print(`Wrote ${to}. Its words are a start: add what only this project would say.`);
  },
  async match() { const r = await match(rest[0], rest[1]); print(o.json ? r : matchText(r)); if (r.strays.length) process.exitCode = 1; },
  sites() {
    if (!rest.length) return print(o.json ? world() : tradesList()); const q = rest.join(' '), first = trade(q), more = tradesOf(q, 4).filter((t) => t.id !== first.id), land = o.in?.toUpperCase();
    print(o.json ? { ...first, sites: inOrder(first, land), near: more.map((t) => t.id) } : `${tradeText(first, { land })}${more.length ? `\n\nClose to it: ${more.map((t) => `${t.name} (${t.id})`).join(', ')}` : ''}`);
  },
  manner() { const b = readBrief(), q = rest.join(' ') || subjectOf(b); const m = q && (MANNERS.find((x) => x.id === q) || mannerOf(q, rest.length ? {} : { said: b?.manner, trade: b?.trade, kind: b?.kind })); print(o.json ? m || MANNERS : m ? mannerText(m) : mannersList()); },
  async needs() {
    if (rest[0] === 'check') { const to = rest.slice(1); if (!to.length) throw new Error('Which new pages? antislop needs check index.html'); if (!existsSync(NEEDS)) throw new Error(`There is no ${NEEDS} yet. antislop needs <address of today's site>`); const r = lost(readFileSync(NEEDS, 'utf8'), to); print(o.json ? r : lostText(r)); if (r.lost.length || !r.of || r.who.name || r.who.colours || r.who.pictures || r.who.parts.length) process.exitCode = 1; return; }
    if (!rest[0]) return print(existsSync(NEEDS) ? readFileSync(NEEDS, 'utf8') : `What does today's site offer, and who needs it? antislop needs https://their-site.example   (or a page saved from the browser)\nThen, when yours stands: antislop needs check index.html`);
    const { html, base, css } = await readSite(rest[0]), r = needsText(html, base, subjectOf(readBrief()) || '', css); if (o.json) return print(r.ways);
    print(saveNeeds(r.text) ? `Written: ${NEEDS}, ${r.ways.length} things today's site offers. Read it, use the site yourself at both sizes, and fill in who they are and what must stay theirs, who comes, the ten things they come for with the presses each takes today, and what goes wrong. That page leads the design; the look comes after.${r.ways.length < 8 ? '\nThat is very little: the page is probably built by a script. Save it from your browser as one HTML file and give me that.' : ''}` : `${NEEDS} is there already and was left alone. Rename it to read the site again.`);
  },
  use() { print(rest[0] ? (o.json ? use(rest.join(' ')) : useText(use(rest.join(' ')))) : o.json ? USES : usesList()); },
  hero() { const n = rest[0]; print(o.json ? (n && n !== 'new' ? hero(n) : HEROES) : !n ? heroesList() : n === 'new' ? makeText() : heroText(hero(n))); },
  buttons() { const n = rest[0]; print(n === 'sheet' ? sheet() : o.json ? (n ? make(n) : MAKES) : n ? buttonText(make(n)) : makesList()); },
  async pictures() {
    if (rest[0] === 'frame') { if (!rest[1]) throw new Error('Which picture? pictures frame shop.jpg'); const { photo, photoText, photoPage } = await import('./lib/photo.mjs'), p = await photo(rest[1], { at: o.at }); if (o.out) { writeFileSync(o.out, photoPage(p)); console.error(`Look at ${o.out}`); } const { src, ...plain } = p; return print(o.json ? plain : photoText(p)); }
    const { searchPictures, takePicture, cutPicture, picturesText, SOURCES } = await import('./lib/pictures.mjs'), [what, ...more] = rest;
    if (!what) return void print(`antislop pictures "mountain lake" [--from ${Object.keys(SOURCES).join('|')}]\nantislop pictures take <id> --as peak\nantislop pictures cut pictures/peak.jpg\n\nEverything found is public domain or CC0: free to use, change and sell with. The credit is kept anyway.`);
    if (what === 'take') { if (!more[0]) throw new Error('Take which one? Give the id from the search.'); const r = await takePicture(more[0], { as: o.as, to: o.out }); return print(o.json ? r : `Saved ${r.file} (${Math.round(r.size / 1024)} KB). “${r.title}”, ${r.by}. ${r.licence}.\nThe credit is in credits.json beside it. Next: antislop pictures cut ${r.file}`); }
    if (what === 'cut') { if (!more[0]) throw new Error('Cut which file?'); return print(`Cut: ${await cutPicture(more[0], { to: o.out })}\nLook at its edge over the colour it will stand on before you use it.`); }
    const words = rest.join(' '), r = await searchPictures(words, { from: o.from, n: o.count && Number(o.count) });
    if (o.shot) { const { findPlaywright } = await import('./lib/look.mjs'), b = await (await findPlaywright()).chromium.launch(); try { const p = await b.newPage({ viewport: { width: 1400, height: 900 } }); await p.goto(pathToFileURL(resolve(r.dir, 'sheet.html')).href, { waitUntil: 'load' }); await p.screenshot({ path: o.shot, fullPage: true }); } finally { await b.close(); } }
    print(o.json ? r : picturesText(r, words));
  },
  async like() {
    if (rest[0] === 'drop') return print(`Dropped ${dropLike(rest[1]).id}.`);
    if (!rest.length) { const l = readLikes(); return print(o.json ? l : l.length ? likeText(l) : askText(o.for ? useOf(o.for) : null)); }
    const e = await addLike(rest.join(' '), { parts: o.for, why: o.why }); print(o.json ? e : `${likeText([e])}${e.notes.length ? `\n\n${e.notes.join('\n')}` : ''}`);
  },
  async ask() {
    if (rest[0] === 'save') { const { brief, notes } = saveBrief(parseAnswers(rest.slice(1).join(' '))), left = missing(brief); return print(o.json ? { brief, notes, missing: left.map((q) => q.key) } : [briefText(brief), ...notes, ...(isService(subjectOf(brief) || '') ? [SERVICE_NOTE] : []), left.length ? `Still to ask: ${left.map((q) => q.ask).join(' ')}` : 'Kept. Next: antislop research, then antislop direct.'].join('\n\n')); }
    if (o.out) { const { askPage } = await import('./lib/askpage.mjs'); mkdirSync(dirname(resolve(o.out)), { recursive: true }); writeFileSync(o.out, askPage(readBrief())); return print(`Wrote ${resolve(o.out)}. Show it to them. They click, press "Copy my answers" and paste the text back; keep it with: antislop ask save "<that text>"`); }
    print(o.json ? { brief: readBrief(), missing: missing(readBrief()).map((q) => q.key) } : askQuestions(readBrief(), rest.join(' ')));
  },
  research() {
    const asked = rest.join(' '), kind = rest.length ? useOf(asked) || (tradesOf(asked, 1)[0] ? null : use(asked)) : null;
    const made = startResearch(readFileSync(new URL('../assets/research.md', import.meta.url), 'utf8')), r = readResearch();
    const brief = readBrief(), said = rest.join(' '), line = brief?.trade ? trade(brief.trade) : tradesOf(said || subjectOf(brief) || '', 1)[0];
    print(o.json ? r : (isService(said || subjectOf(brief) || '') ? `${SERVICE_NOTE}\n\n` : '') + (kind ? `${useText(kind)}\n\n` : '') + (line ? `${tradeText(line, { short: true })}\nMore: antislop sites ${line.id}\n\n` : '') + (made ? `Started ${RESEARCH}. Fill it in.\n\n${researchText(null).split('\n\n').slice(1).join('\n\n')}` : researchText(r)) + (readLikes().length ? '' : `\n\n${askText(kind)}`));
  },
  details: () => detail(),
  async peek() { const { peek, peekText } = await import('./lib/peek.mjs'), [page, ...views] = rest; if (!page) throw new Error('Which page?'); const r = await peek(page, views, { out: o.out }); print(o.json ? r : peekText(r)); },
  flow() { const s = readFlow(); print(o.json ? s : flowText(s)); },
  plan() {
    const [what, ...more] = rest, name = more.join(' '), p = readPlan(), b = readBrief();
    if (what === 'new') { const subject = name || subjectOf(b); if (!subject) throw new Error('Of what? antislop plan new "a bakery that takes orders" --pages home,order'); const made = startPlan(subject, csv(o.pages).length ? csv(o.pages) : ['home'], useOf(subject), process.cwd(), readResearch(), name ? {} : { said: b?.manner, trade: b?.trade, kind: b?.kind }); return print(`${made ? 'Started the outline. Fill in every “says” from the research, delete what the page does not need.' : 'There is an outline already.'}\n\n${planText(readPlan(), readResearch())}`); }
    if (what === 'give') return print(giveText(p, name, { subject: p?.subject || subjectOf(b), brief: b ? briefText(b) : '' }));
    if (what === 'ok') { if (!name) throw new Error('Which section? plan ok home/prices'); markPart(name); return print(planText(readPlan())); }
    if (what === 'parts') { if (!p) throw new Error(planText(null)); return print(partsText(p)); }
    if (what === 'join') { if (!p) throw new Error(planText(null)); return print(`Joined:\n${joinPages(p, o.out || '.').map((l) => `  ${l}`).join('\n')}`); }
    if (what) throw new Error(`plan knows new, parts, give, ok and join, not “${what}”.`);
    print(o.json ? p : planText(p, readResearch()));
  },
  lesson() {
    if (rest[0] === 'add') { addLesson(rest.slice(1).join(' '), { when: o.when, proof: o.why }); return print('Kept. It is shown before every deal in this project.'); }
    if (rest[0] === 'drop') return print(`Dropped: ${dropLesson(Number(rest[1])).say}`);
    const l = readLessons(); print(o.json ? l : l.length ? l.map((x, i) => `${i + 1}. ${x.say}${x.when === 'always' ? '' : ` (${x.when})`}${x.proof ? `\n   because: ${x.proof}` : ''}`).join('\n') : 'No lessons yet. antislop lesson add "…" keeps one.');
  },
  log() {
    if (rest[0] === 'add') { const e = addLog(o); return print(o.json ? e : `Logged ${e.page}. The next deal avoids it.`); }
    const l = readLog(); print(o.json ? l : l.length ? l.map((e) => `${e.date}  ${e.page}: ${['voice', 'ground', 'colours', 'composition', 'move', 'hue'].filter((k) => e[k] !== undefined).map((k) => `${k} ${e[k]}`).join(', ')}`).join('\n') : 'Nothing logged in this project yet.');
  },
  rules() {
    const q = rest[0]; const list = q ? RULES.filter((r) => r.id === q || r.family === q || r.layer === q) : RULES; if (!list.length) throw new Error(`No rule or family called "${q}".`);
    print(o.json ? list : list.map((r) => `${r.id}  [${r.family}${r.weight ? ` ${r.weight}` : ''}]\n  ${r.tell}\n  why: ${r.why}\n  fix: ${r.fix}${r.earned ? `\n  fine if: ${r.earned}` : ''}`).join('\n\n'));
  },
  async init() {
    const { init, initHere, serve } = await import('./lib/kit.mjs'); if (o.for !== undefined && o.parts !== undefined) throw new Error('Use --for or --parts, not both.');
    print((o.for !== undefined ? serve(process.cwd(), csv(String(o.for))) : o.parts ? init(process.cwd(), csv(o.parts)) : initHere()).join('\n'));
    if (o.parts === undefined) print(`\nReady. Start your assistant again in this folder, then tell it what you want, for example:\n\n  Use the On Purpose skill. Make a site for my bakery, people order bread for the next morning.\n\nIt will ask you a few things first. Three of its checks open a browser: npm i -D playwright && npx playwright install chromium\nTo see everything there is: https://github.com/MrChartist/on-purpose`);
  },
  async mcp() {
    const here = dirname(fileURLToPath(import.meta.url)); const entry = join(here, '../../../mcp', o.http ? 'http.mjs' : 'stdio.bundle.mjs');
    let m; try { m = await import(pathToFileURL(entry).href); } catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND') throw new Error('The MCP server is not part of a copied skill. Run it from the package: npx -y github:MrChartist/on-purpose#kit mcp'); throw e; }
    m.start(o.port ? Number(o.port) : undefined);
  },
};

if (o.version || cmd === 'version') console.log(VERSION);
else if (!cmd || o.help || cmd === 'help' || !commands[cmd]) { (cmd && cmd !== 'help' && !commands[cmd] && !o.help ? console.error : console.log)(cmd && cmd !== 'help' && !commands[cmd] && !o.help ? `Unknown command "${cmd}".\n\n${HELP}` : HELP); process.exitCode = cmd && cmd !== 'help' && !commands[cmd] && !o.help ? 2 : 0; }
else Promise.resolve().then(() => commands[cmd]()).catch((e) => { console.error(e.message); process.exitCode = 2; });
