#!/usr/bin/env node
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { direct, tokensCss, MODES, MATERIALS } from './lib/direct.mjs';
import { boardHtml } from './lib/board.mjs';
import { RULES, RULE } from './lib/rules.mjs';
import { verdict } from './lib/verdict.mjs';
import { directText, lintText, lookText, stressText } from './lib/text.mjs';
import { collect, lintFiles, readConfig, readLog, addLog } from './lib/project.mjs';

const HELP = `antislop <command>

  direct "<subject>"      deal three directions, with solved colours and real fonts
      --mode ${Object.keys(MODES).join('|')}
      --material ${MATERIALS.join(',')}     what really exists, most important first
      --tags a,b  --round n  --count 1-5
      --pin voice=…,ground=…,composition=…,move=…,hue=0-360,accent=0-360
      --board out.html    also draw them as real first screens
      --content file.json { name, claim[], lede, action, picture, facts[[label,value]] } for the board
      --css n             print direction n as CSS tokens
  lint <paths…>           read source files; exits 1 if the floor or a drift limit fails
  look <file|url>         open it in Chromium and measure it; --out dir saves screenshots
  stress <file|url>       five widths, long words, 200% text
  log [add --page p --voice v …]   what this project already used, so it is not dealt again
  rules [id|family]       the rule book
  init [--parts skill,agents,cursor,ci,config]   put the kit inside this project
  mcp [--http] [--port 8787]       run as an MCP server

  --json works on direct, lint, look, stress, log and rules.`;

const { values: o, positionals: [cmd, ...rest] } = parseArgs({
  allowPositionals: true, strict: false,
  options: Object.fromEntries(['mode', 'material', 'tags', 'round', 'count', 'pin', 'board', 'content', 'css', 'out', 'parts', 'port', 'page', 'voice', 'ground', 'composition', 'move', 'motion', 'shape', 'hue', 'why'].map((k) => [k, { type: 'string' }]).concat([['json', { type: 'boolean' }], ['http', { type: 'boolean' }], ['help', { type: 'boolean', short: 'h' }]])),
});
const csv = (s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []);
const print = (x) => console.log(typeof x === 'string' ? x : JSON.stringify(x, null, 2));

const commands = {
  direct() {
    const pins = Object.fromEntries(csv(o.pin).map((p) => { const [k, v] = p.split('='); return [k, ['hue', 'accent'].includes(k) ? Number(v) : v]; }));
    const r = direct({ subject: rest.join(' '), mode: o.mode, material: csv(o.material), tags: csv(o.tags), round: o.round && Number(o.round), count: o.count && Number(o.count), pins }, readLog());
    if (o.css) { const d = r.directions[Number(o.css) - 1]; if (!d) throw new Error(`There is no direction ${o.css}.`); return print(`@import url("${d.voice.css}");\n${tokensCss(d)}`); }
    print(o.json ? r : directText(r));
    if (o.board) { mkdirSync(dirname(resolve(o.board)), { recursive: true }); writeFileSync(o.board, boardHtml(r, o.content ? JSON.parse(readFileSync(o.content, 'utf8')) : {})); console.error(`\nBoard: ${resolve(o.board)}`); }
  },
  lint() {
    if (!rest.length) throw new Error('Name a file or folder to lint.');
    const config = readConfig(); const files = collect(rest, config.ignore); if (!files.length) throw new Error('No interface files found there (html, css, jsx, tsx, vue, svelte, astro).');
    const r = lintFiles(files, config);
    print(o.json ? r : lintText(r, files.length));
    process.exitCode = r.verdict.pass ? 0 : 1;
  },
  async look() {
    if (!rest[0]) throw new Error('Name a file or address to open.');
    const { look } = await import('./lib/look.mjs'); const config = readConfig(); const r = await look(rest[0], { out: o.out, allow: config.allow }); const v = verdict(r.findings, config.limit);
    print(o.json ? { ...r, verdict: v } : lookText(r, rest[0], v));
    process.exitCode = v.pass ? 0 : 1;
  },
  async stress() {
    if (!rest[0]) throw new Error('Name a file or address to open.');
    const { stress } = await import('./lib/stress.mjs'); const r = await stress(rest[0]);
    print(o.json ? r : stressText(r)); process.exitCode = r.some((c) => c.broken.length) ? 1 : 0;
  },
  log() {
    if (rest[0] === 'add') { const e = addLog(o); return print(o.json ? e : `Logged ${e.page}. The next deal avoids it.`); }
    const l = readLog(); print(o.json ? l : l.length ? l.map((e) => `${e.date}  ${e.page}: ${['voice', 'ground', 'composition', 'move', 'hue'].filter((k) => e[k] !== undefined).map((k) => `${k} ${e[k]}`).join(', ')}`).join('\n') : 'Nothing logged in this project yet.');
  },
  rules() {
    const q = rest[0]; const list = q ? RULES.filter((r) => r.id === q || r.family === q || r.layer === q) : RULES; if (!list.length) throw new Error(`No rule or family called "${q}".`);
    print(o.json ? list : list.map((r) => `${r.id}  [${r.family}${r.weight ? ` ${r.weight}` : ''}]\n  ${r.tell}\n  why: ${r.why}\n  fix: ${r.fix}${r.earned ? `\n  fine if: ${r.earned}` : ''}`).join('\n\n'));
  },
  async init() { const { init } = await import('./lib/kit.mjs'); print(init(process.cwd(), o.parts ? csv(o.parts) : undefined).join('\n')); },
  async mcp() {
    const here = dirname(fileURLToPath(import.meta.url)); const entry = join(here, '../../../mcp', o.http ? 'http.mjs' : 'stdio.bundle.mjs');
    let m; try { m = await import(entry); } catch (e) { if (e.code === 'ERR_MODULE_NOT_FOUND') throw new Error('The MCP server is not part of a copied skill. Run it from the package: npx anti-slop-design-pro mcp'); throw e; }
    m.start(o.port ? Number(o.port) : undefined);
  },
};

if (!cmd || o.help || cmd === 'help' || !commands[cmd]) { (cmd && cmd !== 'help' && !commands[cmd] && !o.help ? console.error : console.log)(cmd && cmd !== 'help' && !commands[cmd] && !o.help ? `Unknown command "${cmd}".\n\n${HELP}` : HELP); process.exitCode = cmd && cmd !== 'help' && !commands[cmd] && !o.help ? 2 : 0; }
else Promise.resolve().then(() => commands[cmd]()).catch((e) => { console.error(e.message); process.exitCode = 2; });
