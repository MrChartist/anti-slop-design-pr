// What the README tells somebody to type on their own computer, typed: node test/pc.mjs   (GitHub runs it on Windows, a Mac and Linux)
// The folder has a space in its name, as many do. Set ON_PURPOSE_FROM (for npx) and ON_PURPOSE_TAR (for -g) to install from GitHub instead of this clone.
// `npm install -g github:…` leaves a link to a folder npm throws away, so the README gives the archive's address.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url)), win = process.platform === 'win32', root = mkdtempSync(join(tmpdir(), 'on purpose ')), proj = join(root, 'my site'), pre = join(root, 'global'); mkdirSync(proj); mkdirSync(pre);
const env = { ...process.env, npm_config_prefix: pre, PATH: `${win ? pre : join(pre, 'bin')}${win ? ';' : ':'}${process.env.PATH}`, npm_config_audit: 'false', npm_config_fund: 'false' }; if (win) env.Path = env.PATH;
const q = (s) => (/^[\w./:@#=-]+$/.test(s) ? s : `"${s}"`), run = (cwd, ...a) => { const r = spawnSync(a.map(q).join(' '), { cwd, env, shell: true, encoding: 'utf8', timeout: 240000 }); return { ...r, all: `${r.stdout}${r.stderr}` }; };
let bad = 0; const t0 = Date.now();
const step = async (what, f) => { const t = Date.now(); let why; try { why = await f(); } catch (e) { why = e.stack; } if (why) bad++; console.log(`${why ? 'FAILS' : 'works'}  ${what}  ${((Date.now() - t) / 1000).toFixed(1)} s${why ? `\n${String(why).slice(0, 3000)}` : ''}`); };
const want = (r, code, ...res) => (code !== null && r.status !== code ? `ended with ${r.status}\n${r.all}` : (res.filter((re) => !re.test(r.all)).map((re) => `did not say ${re}`).join(', ') + (res.every((re) => re.test(r.all)) ? '' : `\n${r.all}`)));

const from = process.env.ON_PURPOSE_FROM || '';
if (from) await step(`npx ${from} init`, () => want(run(proj, 'npx', '-y', from, 'init'), 0, /Ready\. Start your assistant/));
if (from) await step('npx again, which is how an assistant starts the MCP server', () => want(run(proj, 'npx', '-y', from, '--version'), 0, /^\d+\.\d+\.\d+/m));
await step('npm install -g', () => { let what = process.env.ON_PURPOSE_TAR; if (!what) { const p = run(here, 'npm', 'pack', '--silent', '--pack-destination', root); if (p.status) return p.all; what = join(root, readdirSync(root).find((f) => f.endsWith('.tgz'))); } return want(run(root, 'npm', 'install', '-g', what), 0); });
await step('on-purpose --version', () => want(run(proj, 'on-purpose', '--version'), 0, /^\d+\.\d+\.\d+/));
await step('on-purpose init', () => want(run(proj, 'on-purpose', 'init'), 0, /Ready\. Start your assistant/) || ['AGENTS.md', '.claude/skills/anti-slop-design-pro/SKILL.md'].filter((f) => !existsSync(join(proj, f))).join(', '));
await step('on-purpose ask --out ask.html', () => want(run(proj, 'on-purpose', 'ask', '--out', 'ask.html'), 0) || (existsSync(join(proj, 'ask.html')) ? '' : 'no ask.html'));
await step('on-purpose sites "bakery"', () => want(run(proj, 'on-purpose', 'sites', 'bakery'), 0, /[Bb]aker/));
await step('on-purpose direct', () => want(run(proj, 'on-purpose', 'direct', 'A bakery with orders for the next morning', '--mode', 'persuade', '--board', 'board.html'), 0) || (existsSync(join(proj, 'board.html')) ? '' : 'no board.html'));
await step('on-purpose component, with its picture', () => want(run(proj, 'on-purpose', 'component', 'clock-glass'), 0) || (() => { const said = run(proj, 'on-purpose', 'component', 'clock-glass').all, paths = said.match(/(?:[A-Z]:\\|\/)[^\n:]*assets[\\/]pictures[\\/][\w-]+\.webp/g) || []; return paths.length && paths.every((p) => existsSync(p)) ? '' : `pictures it names are not there: ${paths}\n${said.slice(0, 900)}`; })());
await step('on-purpose component --as react', () => want(run(proj, 'on-purpose', 'component', 'tabs', '--as', 'react'), 0, /export|\.jsx|\.tsx/));
writeFileSync(join(proj, 'index.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>The bakery on Mill Street</title><style>body{margin:24px;font:18px/1.5 Georgia,serif;color:#222}button{font:inherit;padding:12px 18px}</style></head><body><main><h1>Bread for tomorrow</h1><p>Order until eight tonight. It waits for you from seven.</p><button type="button" onclick="this.textContent=\'One loaf, kept\'">Keep me a loaf</button></main></body></html>');
await step('on-purpose lint', () => want(run(proj, 'on-purpose', 'lint', 'index.html'), null, /index\.html|[Nn]othing|clean/));
await step('the check after an edit', () => { const r = spawnSync(process.execPath, [join(proj, '.claude/skills/anti-slop-design-pro/scripts/after-edit.mjs')], { cwd: proj, encoding: 'utf8', input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: join(proj, 'index.html') } }) }); return [0, 2].includes(r.status) && !/Error:/.test(r.stderr) ? '' : r.stdout + r.stderr; });
await step('on-purpose mcp answers', () => new Promise((done) => { const p = spawn('on-purpose mcp', { cwd: proj, env, shell: true }); let out = '', err = ''; const end = (w) => { clearTimeout(t); p.stdin.end(); p.kill(); done(w); }, t = setTimeout(() => end(`no answer in 30 s\n${out}${err}`), 30000); p.stderr.on('data', (d) => { err += d; });
  p.stdout.on('data', (d) => { out += d; if (/"id":2/.test(out) && /antislop_direct/.test(out)) end(''); }); const say = (m) => p.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...m })}\n`);
  say({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'pc', version: '1' } } }); say({ method: 'notifications/initialized' }); say({ id: 2, method: 'tools/list' }); }));
await step('npm start serves the guide', async () => { const p = spawn(process.execPath, ['mcp/http.mjs'], { cwd: here, env: { ...env, PORT: '8791' } }); let err = ''; p.stderr.on('data', (d) => { err += d; }); try { for (let i = 0; i < 50 && !/is running/.test(err); i++) await new Promise((r) => setTimeout(r, 200)); const at = 'http://127.0.0.1:8791/', get = async (f) => { const r = await fetch(at + f); return r.ok ? (await r.arrayBuffer()).byteLength : 0; }; const sizes = await Promise.all(['', 'learn.html', 'parts/clocks.html', 'docs/img/brand/mark.svg', 'skills/anti-slop-design-pro/assets/pictures/peak.webp'].map(get)); return sizes.every((n) => n > 200) ? '' : `${err}${sizes}`; } finally { p.kill(); } });
if (process.env.PC_BROWSER) {
  await step('npm i -D playwright', () => want(run(proj, 'npm', 'i', '-D', 'playwright'), 0)); await step('npx playwright install chromium', () => want(run(proj, 'npx', 'playwright', 'install', 'chromium'), 0));
  await step('on-purpose look', () => want(run(proj, 'on-purpose', 'look', 'index.html', '--out', 'shots'), null, /desktop|phone/) || (existsSync(join(proj, 'shots')) && readdirSync(join(proj, 'shots')).length ? '' : 'no pictures'));
  await step('on-purpose checkup', () => want(run(proj, 'on-purpose', 'checkup', 'index.html'), null, /button/i));
}
try { rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* Windows may still hold a file; it is a temporary folder */ }
console.log(`\n${process.platform}, Node ${process.version}: ${bad ? `${bad} did not work` : 'all of it works'}, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exitCode = bad ? 1 : 0;
