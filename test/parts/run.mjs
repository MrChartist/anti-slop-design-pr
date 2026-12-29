// Uses every part the way a person would: mouse, keyboard, touch, double presses, Escape, reduced motion.
//   npm run test:parts            all of them (a few minutes)
//   npm run test:parts -- tabs    only the parts named
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { components, componentsPage } from '../../skills/anti-slop-design-pro/scripts/lib/components.mjs';

let pw; for (const from of [import.meta.url, '/']) try { pw = createRequire(from)('playwright'); break; } catch { /* try the next place */ }
if (!pw) { console.error('Needs a browser: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
const only = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'parts-')), browser = await pw.chromium.launch();
const DESK = { viewport: { width: 1100, height: 850 } }, PH = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const WEAR = { nav: { round: 7, mode: 'persuade', pins: { colours: 'full' } }, blocks: {}, buttons: { round: 0 }, first: {}, heroes: { round: 2, pins: { colours: 'chord' } }, clocks: {}, cards: { round: 2 }, bars: { round: 2 }, drops: { round: 4 }, finds: { round: 2 }, grounds: {}, sets: { round: 1, pins: { voice: 'quiet', ground: 'daylight', hue: 235, accent: 255, shape: 'smooth', make: 'moulded' } }, shares: { round: 4 }, data: {} };
// Sets made since the new finish wear the quiet look; a set that cannot be read fails only the parts it holds.
const QUIET = { round: 1, pins: { voice: 'quiet', ground: 'daylight', hue: 235, accent: 255, shape: 'smooth', make: 'moulded' } };
for (const s of readdirSync(new URL('./', import.meta.url), { withFileTypes: true })) if (s.isDirectory()) WEAR[s.name] ??= QUIET;
const jobs = [];
for (const set of Object.keys(WEAR)) for (const f of readdirSync(new URL(`./${set}/`, import.meta.url))) {
  let got; try { got = (await import(`./${set}/${f}`)).default; } catch (e) { console.log(`FAIL test/parts/${set}/${f} cannot be read: ${e.message}`); process.exitCode = 1; continue; }
  if (!got) continue; // a helper, not a set of checks
  const file = f.replace('.mjs', '');
  // [part, name, context options, (page, ok, context) => …]
  if (typeof got === 'function') for (const [name, o, run] of got({ PH })) jobs.push([set, name.includes(': ') && file === 'all' ? name.split(': ')[0] : file === 'all' ? name : file, name, o, (p, ok) => run({ p, ok, w: (ms) => p.waitForTimeout(ms), act: (fn) => p.evaluate(fn), shot() {}, k: async (...ks) => { for (const x of ks) await p.keyboard.press(x); }, active: () => p.evaluate(() => { const a = document.activeElement; return a === document.body ? 'BODY' : (a.getAttribute('aria-label') || a.textContent).trim().replace(/\s+/g, ' '); }) })]);
  else for (const [name, run] of Object.entries(got)) { const id = set === 'blocks' ? file : name.split('@')[0], how = set === 'blocks' ? name : name.split('@')[1] || ''; jobs.push([set, id, how || 'mouse and keys', { ...(/phone/.test(how) ? (set === 'buttons' ? { ...PH, isMobile: false } : PH) : {}), ...(set === 'blocks' && !/phone/.test(how) ? { viewport: { width: 1100, height: 800 } } : {}), ...(/calm/.test(how) ? { reducedMotion: 'reduce' } : {}), ...(set === 'buttons' ? { permissions: ['clipboard-read', 'clipboard-write'] } : {}) }, run]); }
}
// Checks for a part that is no longer in the kit are named, and do not stop the others.
const have = new Set(components().map((c) => c.id)); for (const id of new Set(jobs.map((j) => j[1]).filter((id) => !have.has(id)))) { console.log(`FAIL ${id} has checks, but is not a part of the kit`); process.exitCode = 1; }
for (let i = jobs.length; i--;) if (!have.has(jobs[i][1])) jobs.splice(i, 1);
// WebKit ignores the short filter words on shapes inside a drawing, and a float on a legend
const UNSAFE = () => [...[...document.querySelectorAll('main svg *')].filter((e) => e instanceof SVGElement && !(e instanceof SVGSVGElement) && !/^(none|url)/.test(getComputedStyle(e).filter)), ...[...document.querySelectorAll('main fieldset>legend')].filter((e) => getComputedStyle(e).float !== 'none')].map((e) => `${e.tagName}.${e.getAttribute('class') || ''}`).join(' ');
let good = 0; const bad = [], again = [];
// What does not hold is tried once more, alone: a busy machine is not a fault of the part
const one = async (job, n, last) => {
  const [set, id, name, { clock, theme, ...o }, run] = job; let held = 0; const no = [];
  const ok = (what, v) => { if (v) held++; else no.push(`${id}, ${name}: ${what}`); }, path = join(dir, `${n}.html`); writeFileSync(path, componentsPage([id], WEAR[set]));
  const c = await browser.newContext({ ...DESK, ...o }), p = await c.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', (e) => ok(`threw ${e.message}`, false)); if (clock) await p.clock.setFixedTime(new Date(clock));
  try { await p.goto(`file://${path}`); await p.waitForTimeout(150); const odd = await p.evaluate(UNSAFE); ok(`draws in Safari too: ${odd}`, !odd); await run(p, ok, c); } catch (e) { ok(e.message.split('\n').slice(0, 2).join(' '), false); } await c.close(); if (no.length && !last) return void again.push([job, n]); good += held; bad.push(...no);
};
const queue = jobs.filter((j) => !only.length || only.includes(j[1])).map((j, n) => [j, n]); await Promise.all(Array.from({ length: 3 }, async () => { for (let q; (q = queue.shift());) await one(...q); })); for (const q of again) await one(...q, true);
await browser.close(); for (const b of bad) console.log(`FAIL ${b}`); console.log(`${good} checks hold, ${bad.length} do not, over ${new Set(jobs.filter((j) => !only.length || only.includes(j[1])).map((j) => j[1])).size} parts`); process.exitCode ||= bad.length ? 1 : 0;
