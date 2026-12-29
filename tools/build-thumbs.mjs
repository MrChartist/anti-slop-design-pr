// Photographs every part for the guide: docs/guide/p/<id>.avif, and all of them small on one sheet, docs/guide/wall.avif.
//   node tools/build-thumbs.mjs            those that have changed since their picture was taken
//   node tools/build-thumbs.mjs clock-day  these
// The part each kind opens with is shown large, so it is also kept twice as wide in docs/guide/lead/; those of the first page's room in docs/guide/room/.
//   node tools/build-thumbs.mjs clock-day --only   these, without laying the wall again
//   … --large <folder>                    and a large copy of each there, to judge them by
//   node tools/build-thumbs.mjs --check    says which parts have no picture, without a browser
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import sharp from 'sharp';
import { ROOM, shelves } from './shelves.mjs';
import { components, withPictures } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { direct, tokensCss } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';

const out = new URL('../docs/guide/', import.meta.url), list = new URL('taken.json', out), args = process.argv.slice(2), large = args.includes('--large') ? args.splice(args.indexOf('--large'), 2)[1] : '', all = components(), at = (id) => new URL(`p/${id}.avif`, out), lead = (id) => new URL(`lead/${id}.avif`, out), leads = new Set(shelves().map((g) => g.show)), room = (id) => new URL(`room/${id}.avif`, out), rooms = new Set(ROOM.flat());
const BIG = [640, 427], QUALITY = 43, SMALL = [96, 64], ACROSS = 32, sum = (c) => createHash('sha256').update(c.html).digest('hex').slice(0, 10), taken = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};
if (args.includes('--check')) {
  const none = all.filter((c) => !existsSync(at(c.id)) || (leads.has(c.id) && !existsSync(lead(c.id))) || (rooms.has(c.id) && !existsSync(room(c.id)))), old = all.filter((c) => taken[c.id] !== sum(c)); if (old.length) console.log(`${old.length} parts have changed since their picture was taken: node tools/build-thumbs.mjs`);
  if (none.length) { console.error(`No picture yet: ${none.map((c) => c.id).join(', ')}`); process.exitCode = 1; }
} else {
  for (const [d, ids] of [['p/', new Set(all.map((c) => c.id))], ['lead/', leads], ['room/', rooms]]) { mkdirSync(new URL(d, out), { recursive: true }); for (const f of readdirSync(new URL(d, out))) if (!ids.has(f.replace('.avif', ''))) rmSync(new URL(d + f, out)); }
  const d = direct({ subject: 'A guide to interface design', mode: 'persuade', material: ['words', 'data'], count: 1, pins: { voice: 'quiet', ground: 'daylight', hue: 235, accent: 255, colours: 'pair', shape: 'smooth', make: 'moulded' } }).directions[0];
  const page = (c) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="${d.voice.css}"><style>${tokensCss(d)}*{box-sizing:border-box}html{scrollbar-width:none}body{margin:0;min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr);align-content:safe center;background:var(--ground);color:var(--ink);font:var(--text-2)/1.5 var(--font-body)}</style><body>${withPictures(c.html)}</body></html>`;
  const todo = args.length ? all.filter((c) => args.includes(c.id)) : all.filter((c) => taken[c.id] !== sum(c) || !existsSync(at(c.id)) || (leads.has(c.id) && !existsSync(lead(c.id))) || (rooms.has(c.id) && !existsSync(room(c.id)))), { chromium } = await findPlaywright(), total = todo.length, sick = []; let done = 0;
  // A switch in the middle of an empty page is a dot, so the camera goes as near as the part allows. Three to two, always.
  const near = () => { let l = 1e4, t = 1e4, r = 0, b = 0; for (const e of document.body.querySelectorAll('*')) { if (/^(style|script|link|template)$/i.test(e.tagName) || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const s = getComputedStyle(e), leaf = e.matches('svg,img,canvas,video,input,button,select,textarea,progress,meter') || [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), dressed = s.backgroundImage !== 'none' || !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(s.backgroundColor) || s.boxShadow !== 'none' || s.borderTopWidth !== '0px'; if (!leaf && !dressed) continue; let q = e.getBoundingClientRect(); if (leaf && !dressed && !e.matches('svg,img,canvas,video')) { const g = document.createRange(); g.selectNodeContents(e); q = g.getBoundingClientRect(); } q = { left: q.left, top: q.top, right: q.right, bottom: q.bottom }; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflow !== 'visible') { const c = a.getBoundingClientRect(); q.left = Math.max(q.left, c.left); q.top = Math.max(q.top, c.top); q.right = Math.min(q.right, c.right); q.bottom = Math.min(q.bottom, c.bottom); } if (q.right - q.left < 3 || q.bottom - q.top < 3) continue; l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); } return [Math.max(0, l), Math.max(0, t), Math.min(innerWidth, r), Math.min(innerHeight, b)]; };
  const frame = ([l, t, r, b], W, H) => { if (r <= l || b <= t) return { x: 0, y: 0, width: W, height: H }; const all = r - l > W * .97, air = all ? 1 : 1.14, w = Math.min(W, Math.max(all ? W : 420, (r - l) * air, all ? 0 : (b - t) * air * 1.5)), h = Math.min(H, w / 1.5), x = Math.min(W - w, Math.max(0, (l + r - w) / 2)), y = Math.min(H - h, Math.max(0, (t + b - h) / 2)); return { x, y, width: w, height: h }; };
  await Promise.all((total < 30 ? [0, 1] : [0, 1, 2, 3, 4]).map(async (n) => {
    let b = await chromium.launch(), k = 0; const f = join(tmpdir(), `thumb-${process.pid}-${n}.html`);
    for (let c; (c = todo.shift());) {
      if (++k % 40 === 0) { await b.close(); b = await chromium.launch(); }
      const p = await b.newPage({ viewport: { width: 1080, height: 720 }, deviceScaleFactor: leads.has(c.id) || rooms.has(c.id) ? 2 : 1.5 });
      try {
        await p.clock.setFixedTime(new Date('2026-12-29T10:20:00')); writeFileSync(f, page(c)); await p.goto(pathToFileURL(f).href, { waitUntil: 'load', timeout: 30000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1000);
        // Without a stage of its own a part would touch the edge.
        await p.evaluate(() => { const wide = [...document.body.querySelectorAll('*')].some((e) => e.offsetWidth >= innerWidth * .97 && e.offsetHeight > 120 && (e.matches('img,canvas,video,svg') || getComputedStyle(e).backgroundImage !== 'none' || !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(getComputedStyle(e).backgroundColor))); const edge = [...document.body.querySelectorAll('h1,h2,h3,p')].some((e) => { const q = e.getBoundingClientRect(); return q.width > 9 && q.height > 9 && q.left > -1 && q.left < 9 && e.textContent.trim() && parseFloat(getComputedStyle(e).paddingLeft) < 9 && /^(start|left)$/.test(getComputedStyle(e).textAlign); }); if (!wide || edge) document.body.style.padding = '36px'; });
        // The picture is all part: the page takes the width at which the part comes nearest to three by two, its own round corners are laid flat (the tile has corners), and what still differs is cropped, never padded.
        const flat = () => { for (const e of document.body.querySelectorAll('*')) if (e.offsetWidth >= innerWidth * .97 && e.offsetHeight > 90) { e.style.setProperty('border-radius', '0', 'important'); if (e.parentElement === document.body || e.offsetHeight > innerHeight * .5) e.style.setProperty('box-shadow', 'none', 'important'); } };
        await p.evaluate(flat); let box = await p.evaluate(near), W = 1080, H = 720; const wide = (b, w) => b[2] - b[0] > w * .96;
        if (wide(box, W)) {
          const tries = []; for (const w of [1080, 1240, 1400, 960, 860, 760, 680]) { await p.setViewportSize({ width: w, height: Math.round(w / 1.5) }); await p.waitForTimeout(160); const b = await p.evaluate(near), h = Math.max(b[3] - b[1], b[3] > w / 1.5 - 2 ? await p.evaluate(() => document.documentElement.scrollHeight) : 0); tries.push([Math.abs(Math.log(h * 1.5 / w)) + (h * 1.5 < w ? .06 : 0) + Math.abs(Math.log(w / 1080)) * .22, w]); if (tries.at(-1)[0] < .03) break; }
          W = tries.sort((a, b) => a[0] - b[0])[0][1]; H = Math.round(W / 1.5); await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(700); await p.evaluate(flat); box = await p.evaluate(near);
        } else await p.waitForTimeout(300);
        // Too low for the frame: the part grows into it, as it would in a taller window. What cannot grow stands on the colour of its own last line.
        const low = () => wide(box, W) && H - (box[3] - box[1]) > 1;
        if (low()) { await p.evaluate(() => { for (let e = document.body, n = 0; e && n < 6; n++) { const big = [...e.children].filter((k) => k.offsetHeight > 90 && k.offsetWidth >= innerWidth * .97 && !/^(absolute|fixed)$/.test(getComputedStyle(k).position)); if (big.length !== 1) { if (n > 0 && big.length > 1) { const last = big.at(-1); last.style.minHeight = `${last.offsetHeight + innerHeight - e.offsetHeight}px`; } break; } e = big[0]; if (/grid/.test(getComputedStyle(e).display) && getComputedStyle(e).alignContent === 'normal' && getComputedStyle(e).gridTemplateRows.split(' ').length > 1) e.style.alignContent = 'space-between'; e.style.minHeight = '100vh'; e.style.maxHeight = 'none'; e.style.marginBlock = '0'; } }); await p.waitForTimeout(350); box = await p.evaluate(near); }
        if (low()) { const y = Math.max(0, Math.floor(box[3]) - 3), dot = await sharp(await p.screenshot({ clip: { x: W * .1, y, width: W * .8, height: 2 } })).resize(1, 1).removeAlpha().raw().toBuffer(); await p.evaluate((c) => { document.body.style.background = c; document.body.style.alignContent = 'start'; }, `rgb(${[...dot]})`); }
        let shot = await p.screenshot({ timeout: 20000, clip: wide(box, W) ? { x: 0, y: 0, width: W, height: H } : frame(box, W, H) });
        // A thin strip of page above and below what spans the page: the camera goes nearer.
        if (wide(box, W) && box[1] > 1 && box[3] < H - 1) { const { data, info } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true }), ground = [...data.subarray(0, 3)], bare = (y) => { for (let x = 0; x < info.width; x += 7) for (let k = 0; k < 3; k++) if (Math.abs(data[(y * info.width + x) * 3 + k] - ground[k]) > 6) return false; return true; }; let a = 0, z = info.height; while (a < info.height * .2 && bare(a)) a++; while (z > info.height * .8 && bare(z - 1)) z--; if (a > 1 && z < info.height - 1 && a + info.height - z < info.height * .16) { const h = z - a - 2, w = Math.min(info.width, Math.round(h * 1.5)); shot = await sharp(shot).extract({ left: Math.round((info.width - w) / 2), top: a + 1, width: w, height: h }).toBuffer(); } } if (large) await sharp(shot).resize(1200, 800).jpeg({ quality: 82 }).toFile(join(large, `${c.id}.jpg`)); if (leads.has(c.id)) await sharp(shot).resize(1280, 853).avif({ quality: 50, effort: 5 }).toFile(fileURLToPath(lead(c.id)));
        if (rooms.has(c.id)) await sharp(shot).resize(960, 640).avif({ quality: 50, effort: 5 }).toFile(fileURLToPath(room(c.id)));
        await sharp(shot).resize(...BIG).avif({ quality: QUALITY, effort: 4 }).toFile(fileURLToPath(at(c.id))); taken[c.id] = sum(c);
      } catch (e) { sick.push(`${c.id}: ${e.message.split('\n')[0]}`); }
      await p.close(); if (++done % 100 === 0) { console.log(`${done} of ${total}`); writeFileSync(list, JSON.stringify(taken)); }
    }
    await b.close(); rmSync(f, { force: true });
  }));
  for (const id of Object.keys(taken)) if (!all.some((c) => c.id === id)) delete taken[id]; writeFileSync(list, JSON.stringify(Object.fromEntries(Object.entries(taken).sort())));
  if (args.includes('--only')) { console.log(`${total} photographed${sick.length ? `, not: ${sick.join('; ')}` : ''}; the wall waits`); process.exit(0); }
  const order = all.map((c) => c.id).filter((id) => existsSync(at(id))), rows = Math.ceil(order.length / ACROSS), tiles = [], tone = [];
  // The colour a picture is remembered by: strong colours count for more than the grey around them.
  const kept = async (b) => { const d = await sharp(b).resize(24, 16).removeAlpha().raw().toBuffer(), s = [0, 0, 0, 0]; for (let i = 0; i < d.length; i += 3) { const w = 6 + Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); s[0] += d[i] * w; s[1] += d[i + 1] * w; s[2] += d[i + 2] * w; s[3] += w; } return s.slice(0, 3).map((v) => Math.round(v / s[3])); };
  await Promise.all([0, 1, 2, 3].map(async (n) => { for (let i = n; i < order.length; i += 4) { const input = await sharp(fileURLToPath(at(order[i]))).resize(...SMALL).png().toBuffer(); tone[i] = await kept(input); tiles[i] = { input, left: (i % ACROSS) * SMALL[0], top: Math.floor(i / ACROSS) * SMALL[1] }; } }));
  await sharp({ create: { width: ACROSS * SMALL[0], height: rows * SMALL[1], channels: 3, background: '#888' } }).composite(tiles).avif({ quality: 50, effort: 6 }).toFile(fileURLToPath(new URL('wall.avif', out))); writeFileSync(new URL('wall.json', out), JSON.stringify({ across: ACROSS, size: SMALL, ids: order, tone }));
  console.log(`${total} photographed, ${order.length} on the wall${sick.length ? `, not: ${sick.join('; ')}` : ''}`);
}
