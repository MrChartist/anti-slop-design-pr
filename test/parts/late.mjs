// Shows every part twice: at once, and after it was hidden for its first moments, as in a closed tab or window. Both must end the same.
//   npm run test:late             all of them (several minutes)
//   npm run test:late -- nav-lamp only the parts named
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentsPage } from '../../skills/anti-slop-design-pro/scripts/lib/components.mjs';

let pw; for (const from of [import.meta.url, '/']) try { pw = createRequire(from)('playwright'); break; } catch { /* try the next place */ }
if (!pw) { console.error('Needs a browser: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
// These run by themselves (rain, wind, a wait, people typing), so two pictures of them never agree: only errors count.
const LIVE = new Set('answer-stream chat-think ground-rain-pane ground-wheat hero-bubbles hero-live-map hero-weather media-mixer-rain nav-two-doors soc-here-now wait-dough wait-far wait-glass-shape wait-image-blur-up wait-knit wait-number-big wait-print-tray wait-sand-timer wait-steps-calm'.split(' '));
const at = fileURLToPath(new URL('../../skills/anti-slop-design-pro/assets/components/', import.meta.url)), named = process.argv.slice(2);
const ids = named.length ? named : readdirSync(at).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
const dir = mkdtempSync(join(tmpdir(), 'parts-')), browser = await pw.chromium.launch(), eye = await browser.newPage(); let good = 0, bad = 0;
const see = async (id, hide, n, wait) => {
  const c = await browser.newContext({ viewport: { width: 1000, height: 900 }, reducedMotion: 'reduce' }), p = await c.newPage(), f = join(dir, `${n}.html`), errors = [];
  await p.clock.setFixedTime(new Date('2026-12-28T10:20:00')); p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && /attribute/.test(m.text())) errors.push(m.text().slice(0, 60)); }); const page = componentsPage([id], {});
  writeFileSync(f, hide ? page.replace('</head>', `<style id="hide">#part-${id}{display:none!important}</style></head>`) : page);
  try { await p.goto(`file://${f}`); await p.waitForTimeout(350); if (hide) await p.evaluate(() => document.getElementById('hide').remove()); await p.waitForTimeout(wait);
    return { errors, words: (await p.innerText(`#part-${id}`)).replace(/\s+/g, ' ').trim(), picture: (await p.screenshot({ type: 'jpeg', quality: 80 })).toString('base64') }; } catch (e) { return { errors: [e.message.split('\n')[0]], words: '', picture: '' }; } finally { await c.close(); }
};
const apart = (a, b) => eye.evaluate(async (two) => { const [A, B] = await Promise.all(two.map(async (s) => { const i = new Image(); i.src = `data:image/jpeg;base64,${s}`; await i.decode(); const x = new OffscreenCanvas(250, 225).getContext('2d'); x.drawImage(i, 0, 0, 250, 225); return x.getImageData(0, 0, 250, 225).data; })); let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 60) n++; return n / 562.5; }, [a, b]);
await Promise.all([0, 1, 2, 3].map(async (n) => { for (let id; (id = ids.shift());) {
  // A part that is slow to draw gets a second, longer look before it is said to be wrong.
  let wrong; for (const wait of [1300, 4000]) { const a = await see(id, false, n, wait), b = await see(id, true, n, wait); wrong = [...new Set([...a.errors, ...b.errors])];
  if (!wrong.length && !LIVE.has(id)) { if (a.words !== b.words) wrong.push('the words differ'); const d = await apart(a.picture, b.picture); if (d > 1) wrong.push(`${d.toFixed(1)}% of the picture differs`); }
  if (!wrong.length) break; }
  if (wrong.length) { bad++; console.log(`FAIL ${id}: ${wrong.join('; ')}`); } else good++;
} }));
await browser.close(); rmSync(dir, { recursive: true }); console.log(`${good} parts start well when shown late, ${bad} do not`); process.exitCode = bad ? 1 : 0;
