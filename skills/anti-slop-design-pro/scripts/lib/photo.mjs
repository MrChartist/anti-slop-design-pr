// Somebody's own photograph, made ready: what matters in it, how it is cut on a phone, where words can stand and how dark it has to be under them.
import { existsSync, readFileSync } from 'node:fs';
import { extname, basename } from 'node:path';
import { findPlaywright } from './look.mjs';
import { pageFonts } from './askpage.mjs';

export const FRAMES = [
  { id: 'phone', name: 'Phone, whole screen', w: 390, h: 760, need: 390 * 3 }, { id: 'wide', name: 'Computer, whole screen', w: 1440, h: 810, need: 1440 * 1.5 },
  { id: 'band', name: 'Wide band', w: 1440, h: 480, need: 1440 * 1.5 }, { id: 'card', name: 'Card', w: 400, h: 300, need: 800 }, { id: 'square', name: 'Square', w: 320, h: 320, need: 640 }
];
const SIDES = { left: [0, 0, 0.5, 1], right: [0.5, 0, 0.5, 1], top: [0, 0, 1, 0.42], bottom: [0, 0.58, 1, 0.42] };
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), lum = (p) => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2]);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** grid: rows of [r, g, b] from 0 to 1, small; w and h: the real size; at: [x, y] from 0 to 1 when the person said what matters. */
export function readPhoto(grid, w, h, at) {
  const R = grid.length, C = grid[0].length, L = grid.map((r) => r.map((p) => 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]));
  const busy = L.map((r, y) => r.map((v, x) => Math.abs(v - (r[x + 1] ?? v)) + Math.abs(v - (L[y + 1]?.[x] ?? v))));
  // What matters: where most of the detail is, the middle counting a little more. It is a guess; --at settles it.
  let sx = 0, sy = 0, s = 0; const cut = busy.flat().sort((a, b) => b - a)[Math.floor(R * C * 0.12)];
  busy.forEach((r, y) => r.forEach((v, x) => { if (v < cut) return; const k = v * (1.35 - Math.hypot(x / C - 0.5, y / R - 0.5)); sx += k * (x + 0.5) / C; sy += k * (y + 0.5) / R; s += k; }));
  const focus = at || (s ? [sx / s, sy / s] : [0.5, 0.5]), all = busy.flat().reduce((a, b) => a + b, 0) / (R * C) || 1e-6;
  const frames = FRAMES.map((f) => {
    const k = Math.max(f.w / w, f.h / h), cw = f.w / (w * k), ch = f.h / (h * k), x0 = clamp(focus[0] - cw / 2, 0, 1 - cw), y0 = clamp(focus[1] - ch / 2, 0, 1 - ch);
    const pos = [cw > 0.995 ? 50 : Math.round(100 * x0 / (1 - cw)), ch > 0.995 ? 50 : Math.round(100 * y0 / (1 - ch))];
    const words = Object.entries(SIDES).filter(([side]) => f.w >= f.h * 1.2 || !['left', 'right'].includes(side)).map(([side, [a, b, c, d]]) => {
      const ps = [], bs = []; for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) { const u = ((x + 0.5) / C - x0) / cw, v = ((y + 0.5) / R - y0) / ch; if (u >= a && u < a + c && v >= b && v < b + d) { ps.push(grid[y][x]); bs.push(busy[y][x]); } }
      if (!ps.length) return null;
      const u = (focus[0] - x0) / cw, v = (focus[1] - y0) / ch, on = u >= a && u < a + c && v >= b && v < b + d, noise = bs.reduce((p, q) => p + q, 0) / bs.length / all;
      const veil = (white) => { for (let k = 0; k <= 0.9; k += 0.05) { const l = ps.map((p) => lum(p.map((q) => q * (1 - k) + (white ? 0 : k)))).sort((p, q) => p - q), worst = white ? l[Math.floor(l.length * 0.97)] : l[Math.floor(l.length * 0.03)]; if ((white ? 1.05 / (worst + 0.05) : (worst + 0.05) / 0.05) >= 4.5) return Math.round(k * 100) / 100; } return 0.9; };
      const a1 = veil(true), a2 = veil(false), white = a1 <= a2; return { side, white, veil: white ? a1 : a2, noise, cost: noise + (white ? a1 : a2) * 1.6 + (on ? 1.2 : 0) };
    }).filter(Boolean).sort((p, q) => p.cost - q.cost)[0];
    return { ...f, pos, words, sharp: Math.round(Math.min(w * cw, 1e9)), soft: w * cw < f.need };
  });
  // Tall frames only move sideways and flat ones only up and down, so one line serves them all.
  const by = (id) => frames.find((f) => f.id === id), css = `object-fit: cover; object-position: ${by('phone').pos[0]}% ${by('band').pos[1]}%;`;
  return { w, h, focus, guessed: !at, css, frames };
}

const to = { left: 'to right', right: 'to left', top: 'to bottom', bottom: 'to top' };
/** Full strength as far as the words reach, then gone: a grey sheet over the whole picture is what kills it. */
export const veilCss = (q) => (q.veil ? `linear-gradient(${to[q.side]}, rgb(${q.white ? '0 0 0' : '255 255 255'} / ${q.veil}) ${['left', 'right'].includes(q.side) ? 48 : 40}%, transparent ${['left', 'right'].includes(q.side) ? 78 : 66}%)` : '');

export async function photo(file, { at } = {}) {
  if (!existsSync(file)) throw new Error(`Nothing at ${file}`);
  const type = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp', '.avif': 'avif', '.gif': 'gif' }[extname(file).toLowerCase()]; if (!type) throw new Error('A jpg, png, webp or avif, please. A HEIC from an iPhone has to be exported first.');
  let spot; if (at) { spot = String(at).split(/[ ,]+/).map((v) => Number.parseFloat(v) / 100); if (spot.length !== 2 || spot.some((v) => !(v >= 0 && v <= 1))) throw new Error('--at takes two percentages, from the left and from the top: --at 70,40'); }
  const src = `data:image/${type};base64,${readFileSync(file).toString('base64')}`, pw = await findPlaywright(), browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage(), got = await page.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); const w = 160, h = Math.max(1, Math.round(160 * i.naturalHeight / i.naturalWidth)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, w, h); return { w: i.naturalWidth, h: i.naturalHeight, cw: w, ch: h, d: [...x.getImageData(0, 0, w, h).data] }; }, src);
    if (got.d.filter((v, i) => i % 4 === 3 && v < 128).length > got.cw * got.ch * 0.1) throw new Error('This one is cut out of its background already, so nothing may be cut off it: object-fit: contain, on one of your colours, the words beside it or behind it.');
    const grid = Array.from({ length: got.ch }, (_, y) => Array.from({ length: got.cw }, (_, x) => { const k = (y * got.cw + x) * 4; return [got.d[k] / 255, got.d[k + 1] / 255, got.d[k + 2] / 255]; }));
    return { file, src, ...readPhoto(grid, got.w, got.h, spot) };
  } finally { await browser.close(); }
}

const where = { left: 'on the left', right: 'on the right', top: 'at the top', bottom: 'at the bottom' }, say = (q) => `words ${where[q.side]}, ${q.white ? 'white' : 'black'}, ${q.veil ? `over ${Math.round(q.veil * 100)}% ${q.white ? 'black' : 'white'} on that side only` : 'nothing needed under them'}${q.noise > 1.3 ? '; it is busy there, so few and large words' : ''}`;
export function photoText(p) {
  const soft = p.frames.filter((f) => f.soft);
  return `${basename(p.file)}, ${p.w} by ${p.h}. What matters stands ${Math.round(p.focus[0] * 100)}% from the left, ${Math.round(p.focus[1] * 100)}% from the top${p.guessed ? ' (a guess: look, and if it is wrong say --at left,top)' : ''}.\n\n  ${p.css}\n\n${p.frames.map((f) => `${f.name.padEnd(24)} ${say(f.words)}${f.words.veil ? `\n${' '.repeat(25)}background: ${veilCss(f.words)}` : ''}`).join('\n')}${soft.length ? `\n\nToo small to be sharp: ${soft.map((f) => `${f.name.toLowerCase()} (${f.sharp}px of the ${f.need}px it wants)`).join(', ')}. Use it smaller, or ask for the original.` : ''}\n\nIf the thing that matters is cut in half on the phone, no line of CSS saves it: <picture> with a second picture for the phone.`;
}
export function photoPage(p) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(basename(p.file))}, cut five ways</title><style>${pageFonts()}
:root{color-scheme:light dark;--p:url(${p.src})}*{box-sizing:border-box}body{margin:0;padding:clamp(16px,3vw,44px);background:light-dark(#e9ecee,#0f1214);color:light-dark(#131a1e,#eef2f4);font:400 17px/1.5 AskPage,system-ui,sans-serif}
h1{font-size:clamp(34px,4.6vw,60px);line-height:1;letter-spacing:-.035em;font-weight:680;margin:0 0 12px}header p{margin:0 0 28px;max-width:60ch}code{font:500 15px/1.5 ui-monospace,monospace;overflow-wrap:anywhere}
main{display:flex;flex-wrap:wrap;gap:28px 24px;align-items:end}figure{margin:0;flex:0 1 auto;max-width:100%}.f{position:relative;border-radius:24px;corner-shape:squircle;overflow:hidden;background:var(--p) var(--at)/cover;height:var(--h);aspect-ratio:var(--r);max-width:100%;display:grid;padding:clamp(16px,2vw,30px);box-shadow:0 1px 2px rgb(0 0 0/.2),0 24px 44px -26px rgb(0 0 0/.5)}
.f::before{content:"";position:absolute;inset:0;background:var(--v)}.f p{position:relative;margin:0;max-width:11ch;font-weight:680;font-size:clamp(22px,var(--s),46px);line-height:1.02;letter-spacing:-.03em;text-wrap:balance}.left{align-items:center;justify-items:start}.right{align-items:center;justify-items:end}.top{align-items:start}.bottom{align-items:end}
figcaption{padding:10px 4px 0;max-width:46ch}figcaption b{display:block;font-weight:640}</style></head><body><header><h1>Cut five ways</h1><p>${esc(basename(p.file))}, ${p.w} by ${p.h}. Is what matters whole in each of them, and can the words be read?<br><code>${p.css}</code></p></header><main>
${p.frames.map((f) => `<figure><div class="f ${f.words.side}" style="--at:${f.pos[0]}% ${f.pos[1]}%;--h:${f.w > 1000 ? (f.h > 500 ? 440 : 300) : f.h > 700 ? 440 : 300}px;--r:${f.w}/${f.h};--s:${f.w > 1000 ? 46 : 32}px;--v:${veilCss(f.words) || 'none'};color:${f.words.white ? '#fff' : '#000'}"><p>Your words stand here</p></div><figcaption><b>${f.name}</b>${esc(say(f.words))}${f.soft ? '. Too small to be sharp here' : ''}</figcaption></figure>`).join('\n')}</main></body></html>`;
}
