// Films working parts in use for the top of the README: node tools/build-film.mjs [part …]   (needs ffmpeg and playwright)
// docs/img/film.webp moves, docs/img/film-still.webp is for people who asked for less motion. With part names it films only those and leaves a sheet of their frames, to look at.
// Not part of the build: run it when one of these parts changes how it looks, then watch the film before committing it.
import { execFileSync } from 'node:child_process'; import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { tmpdir } from 'node:os'; import { fileURLToPath } from 'node:url';
import { componentsPage } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
const { chromium } = await import('playwright').catch(async () => (await import('node:module')).createRequire('/')('playwright'));

const W = 1160, H = 780, FPS = 15, out = fileURLToPath(new URL('../docs/img/', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'film-')), day = { voice: 'quiet', ground: 'daylight', hue: 235, accent: 255, colours: 'pair', shape: 'smooth', make: 'moulded' }, dark = { ...day, ground: 'deep', hue: 262, accent: 72, make: 'lit' };
const rest = (ms) => new Promise((r) => setTimeout(r, ms));
/** The hand: goes to a place in a soft curve, in about the time a person takes. */
const hand = (p) => { let x = W * .62, y = H * .9; const to = async (tx, ty, ms = 420) => { const n = Math.max(2, Math.round(ms / 24)), [ox, oy] = [x, y], t0 = Date.now(); for (let i = 1; i <= n; i++) { const k = i / n, e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; x = ox + (tx - ox) * e; y = oy + (ty - oy) * e; await p.mouse.move(x, y); await rest(Math.max(0, t0 + ms * k - Date.now())); } };
  const at = async (q, n = 0, fx = .5, fy = .5) => { const b = await p.locator(q).nth(n).boundingBox(); return [b.x + b.width * fx, b.y + b.height * fy]; };
  return { to, at, go: async (q, n, ms) => to(...await at(q, n), ms), press: async (q, n = 0, hold = 110, ms) => { await to(...await at(q, n), ms); await p.mouse.down(); await rest(hold); await p.mouse.up(); } }; };
// What each part is seen doing. Two to three seconds each, one thing at a time.
const SCENES = [
  { id: 'clock-glass', look: day, hour: '10:08', pace: 1.7, /* heavy to paint, so it is filmed slower and shown at the speed of a hand */ use: async (h, p) => { await h.to(W * .2, H * .62, 350); await p.mouse.down(); await h.to(W * .93, H * .5, 2500); await p.mouse.up(); await rest(500); } },
  { id: 'move-press', look: day, use: async (h) => { for (const n of [0, 1, 2, 3]) { await h.press('.key', n, 210, 300); await rest(150); } await rest(250); } },
  { id: 'drop-map-pick', look: { ...day, hue: 210, accent: 200 }, use: async (h) => { for (const n of [1, 3, 5]) { await h.go('[role=option]', n, 330); await rest(480); } await h.press('[role=option]', 4, 90, 260); await rest(500); } },
  { id: 'shop-pick', look: { ...day, hue: 150, accent: 160 }, use: async (h) => { for (const n of [1, 2, 3]) { await h.press('.dyes label', n, 90, 330); await rest(400); } await h.press('.sizes label', 6, 90, 300); await rest(350); } },
  { id: 'med-now', look: dark, hour: '21:41', use: async (h) => { for (const n of [1, 2]) { await h.press('fieldset label', n, 90, 360); await rest(700); } } },
  { id: 'move-pour', look: day, use: async (h) => { await h.press('.k', 0, 110, 380); await rest(2300); } },
];
const named = process.argv.slice(2), list = SCENES.filter((s) => !named.length || named.includes(s.id)), browser = await chromium.launch();
for (const s of list) {
  const c = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.25, colorScheme: s.look === dark ? 'dark' : 'light' }), p = await c.newPage(), f = join(dir, `${s.id}.html`); if (s.hour) { await p.clock.setSystemTime(new Date(`2026-06-12T${s.hour}:00`)); }
  writeFileSync(f, componentsPage([s.id], { pins: s.look })); await p.goto(`file://${f}`);
  await p.addStyleTag({ content: `html,body{margin:0!important;padding:0!important;overflow:hidden!important;max-width:none!important}body>h1,.about{display:none!important}main,main>[id^=part-],main>[id^=part-]>div{display:block!important;width:100vw!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important}main>[id^=part-]>div>[class^=c-]{border-radius:0!important;width:100vw!important;max-width:none!important;min-height:100vh!important;height:100vh!important;margin:0!important}main [class^=c-]>:only-child,main [class^=c-]>:only-child>:only-child,.c-clock-glass .view{border-radius:0!important}.c-clock-glass .view{height:100vh!important;aspect-ratio:auto!important}#hand{position:fixed;z-index:99999;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;background:rgb(255 255 255/.34);box-shadow:inset 0 0 0 2px rgb(255 255 255/.9),0 4px 16px rgb(0 0 0/.35);pointer-events:none;transition:scale .16s}#hand.down{scale:.72}` });
  await p.evaluate(() => { const e = document.createElement('i'); e.id = 'hand'; document.body.append(e); addEventListener('pointermove', (m) => { e.style.transform = `translate(${m.clientX}px,${m.clientY}px)`; }, true); addEventListener('pointerdown', () => e.classList.add('down'), true); addEventListener('pointerup', () => e.classList.remove('down'), true); }); await rest(1400);
  const h = hand(p); await h.to(W * .62, H * .93, 60); await rest(300);
  const cdp = await c.newCDPSession(p), frames = []; cdp.on('Page.screencastFrame', (e) => { frames.push([e.metadata.timestamp, Buffer.from(e.data, 'base64')]); cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, everyNthFrame: 1 }); await rest(350); const t0 = frames.at(-1)?.[0] ?? Date.now() / 1000; await s.use(h, p); const t1 = Date.now() / 1000; await cdp.send('Page.stopScreencast'); await c.close();
  // Evenly spaced, whatever the machine managed: for each tick the last frame painted before it.
  mkdirSync(join(dir, s.id)); const step = (s.pace ?? 1) / FPS; s.n = Math.round((t1 - t0) / step); let k = 0; for (let i = 0; i < s.n; i++) { while (k + 1 < frames.length && frames[k + 1][0] <= t0 + i * step) k++; writeFileSync(join(dir, s.id, `${String(i).padStart(4, '0')}.jpg`), frames[k][1]); } console.log(s.id, `${(s.n / FPS).toFixed(1)} s, ${frames.length} frames painted`);
}
await browser.close();
const ff = (...a) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: 'inherit' });
if (named.length) for (const s of list) ff('-framerate', String(FPS), '-i', join(dir, s.id, '%04d.jpg'), '-vf', `fps=3,scale=480:-1,tile=4x4:padding=6`, '-frames:v', '1', join(tmpdir(), `film-${s.id}.jpg`));
else {
  // One after the other, each sliding into the next in a third of a second.
  const X = .34, args = list.flatMap((s) => ['-framerate', String(FPS), '-i', join(dir, s.id, '%04d.jpg')]); let at = 0, chain = '', last = '0:v'; list.forEach((s, i) => { if (i) { chain += `[${last}][${i}:v]xfade=transition=smoothleft:duration=${X}:offset=${(at - X).toFixed(3)}[v${i}];`; last = `v${i}`; at -= X; } at += s.n / FPS; });
  ff(...args, '-filter_complex', `${chain}[${last}]scale=${W}:-1:flags=lanczos,format=yuv420p[o]`, '-map', '[o]', '-c:v', 'libwebp_anim', '-loop', '0', '-quality', '66', '-compression_level', '5', join(out, 'film.webp'));
  ff('-i', join(dir, 'clock-glass', '0008.jpg'), '-c:v', 'libwebp', '-quality', '86', join(out, 'film-still.webp')); console.log(`film.webp, ${at.toFixed(1)} s`);
}
rmSync(dir, { recursive: true });
