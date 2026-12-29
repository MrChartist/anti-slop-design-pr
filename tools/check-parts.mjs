// Every part we ship, held against what a new part has to pass (scripts/lib/fit.mjs): light, dark, phone, up to 4K, long words, copies.
//   node tools/check-parts.mjs --share 1/16 --out found     one share of sixteen, with a picture of each part, as .github/workflows/parts.yml runs it
//   node tools/check-parts.mjs nav-lamp card-window         only these
//   node tools/check-parts.mjs --hour 18:05                only the parts that read the clock, as they stand at that hour
// test/parts/known.json holds the remarks somebody has looked at and found to be how the part is meant (a bar of glass over text that scrolls, a wheel cut at its edge). Only a remark that is not in it turns this red.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { component, components, componentsPage } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { LOOKS, fit, fitText } from '../skills/anti-slop-design-pro/scripts/lib/fit.mjs';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';

const { values: o, positionals: named } = parseArgs({ allowPositionals: true, options: { share: { type: 'string', default: '1/1' }, out: { type: 'string' }, at: { type: 'string', default: '2' }, hour: { type: 'string' } } }), [n, of] = o.share.split('/').map(Number), known = JSON.parse(readFileSync(new URL('../test/parts/known.json', import.meta.url))), kind = (f) => /^(low-contrast|focus-removed)/.exec(f)?.[0] ?? f.split(/[“(]/)[0].replace(/\d+/g, '#').trim().slice(0, 70), fresh = (r) => r.faults.filter((f) => !known[r.id]?.includes(kind(f)));
const list = named.length ? named.map(component) : components().filter((c) => !o.hour || /new Date\(\)|Date\.now\(\)/.test(JSON.stringify(c))).filter((_, i) => i % of === n - 1), { chromium } = await findPlaywright(), found = []; if (o.out) mkdirSync(o.out, { recursive: true });
// A window whose clock stands at the hour asked for
const when = o.hour && new Date(`${new Date().toISOString().slice(0, 10)}T${o.hour}:00`), set = async (x) => { await x.clock.setSystemTime(when); return x; };
const clocked = (w) => !when ? w : new Proxy(w, { get: (t, k) => k === 'newContext' || k === 'newPage' ? async (...a) => set(await t[k](...a)) : typeof t[k] === 'function' ? t[k].bind(t) : t[k] });
await Promise.all(Array.from({ length: Number(o.at) }, async () => {
  let window = await chromium.launch(), used = 0;
  for (let c; (c = list.shift());) {
    if (++used % 40 === 0) { await window.close(); window = await chromium.launch(); }
    let r; try { r = await fit(c, { window: clocked(window) }); } catch (e) { r = { id: c.id, faults: [`could not be tried: ${e.message.split('\n')[0]}`], twin: { id: '', share: 0 }, near: [] }; if (!window.isConnected()) window = await chromium.launch(); } if (fresh(r).length) try { const second = await fit(c, { window: clocked(window) }); if (!fresh(second).length) r = second; } catch { /* the first answer stands */ } found.push(r); console.log(fitText(r));
    if (o.out) for (const [say, w, h, look] of [['light', 1100, 1000, 'light'], ['dark', 1100, 1000, 'dark'], ['phone', 390, 1000, 'light']]) try {
      const p = await window.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), f = join(o.out, `${c.id}.html`); writeFileSync(f, componentsPage([c], LOOKS[look])); await p.goto(pathToFileURL(f).href); await p.waitForTimeout(700); await p.locator(`#part-${c.id}`).evaluate((e) => { document.querySelector('body>h1')?.remove(); e.querySelector('.about')?.remove(); document.body.style.paddingTop = '12px'; scrollTo(0, 0); }); await p.screenshot({ path: join(o.out, `${c.id}-${say}.jpg`), type: 'jpeg', quality: 72 }); await p.close();
    } catch { /* the words above say what is wrong with it */ }
  }
  await window.close();
}));
if (o.out) writeFileSync(join(o.out, `found-${n}.json`), JSON.stringify(found));
const clean = found.filter((r) => !r.faults.length).length, bad = found.filter((r) => fresh(r).length); for (const r of bad) console.log(`NEW ${r.id}: ${fresh(r).join(' | ')}`); console.log(`\n${clean} of ${found.length} parts fit without a remark, ${found.length - clean - bad.length} with a remark that is known, ${bad.length} with a new one.`); process.exitCode = bad.length ? 1 : 0;
