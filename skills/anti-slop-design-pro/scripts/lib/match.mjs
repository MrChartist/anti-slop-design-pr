// Does this page belong to the same product as the rest? Compares what a page wears with the project's DESIGN.md.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hex, lch } from './color.mjs';
import { findPlaywright } from './look.mjs';
import { parseDesign } from './designmd.mjs';

function worn() {
  const out = { colour: {}, face: {}, corner: {} }, put = (k, v, e) => { const o = (out[k][v] ||= { n: 0, on: [] }); o.n++; const t = (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 32); if (o.on.length < 3 && !o.on.includes(t)) o.on.push(t); };
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest('svg,script,style,template') || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue; const c = getComputedStyle(e), b = e.getBoundingClientRect(); if (b.width < 4 || b.height < 4) continue;
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) { put('colour', c.color, e); put('face', c.fontFamily.split(',')[0].replace(/["']/g, '').trim(), e); }
    const solid = !/, 0\)$|\/ 0\)$/.test(c.backgroundColor), line = parseFloat(c.borderTopWidth) > 0; if (solid) put('colour', c.backgroundColor, e);
    if ((solid || line) && parseFloat(c.borderTopLeftRadius) > 0) put('corner', c.borderTopLeftRadius, e);
  }
  return out;
}

export async function match(target, file = 'DESIGN.md') {
  if (!existsSync(file)) throw new Error(`No ${file} here. Write one from the project's best page: antislop design-md <page>`);
  const url = /^(?:https?|file):/.test(target) ? target : existsSync(resolve(target)) ? pathToFileURL(resolve(target)).href : null; if (!url) throw new Error(`Nothing to open at ${target}`);
  const { tokens: t, colours, real } = parseDesign(readFileSync(file, 'utf8')), have = colours.map(([k, v]) => [k, lch(v)]); if (!have.length) throw new Error(`${file} names no colours.`);
  const faces = new Set(Object.values(t.typography || {}).flatMap((v) => typeof v === 'object' ? [v, ...Object.values(v)] : []).map((v) => real(v?.fontFamily)).filter(Boolean).map((f) => String(f).split(',')[0].replace(/["']/g, '').trim().toLowerCase())), corners = Object.values(t.rounded || {}).map((v) => parseFloat(real(v))).filter(Number.isFinite);
  const { chromium } = await findPlaywright(), b = await chromium.launch(); let m; try { const p = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); await p.goto(url, { waitUntil: 'load', timeout: 30000 }); await p.evaluate(() => document.fonts.ready.then(() => 0)); await p.waitForTimeout(300); m = await p.evaluate(worn); } finally { await b.close(); }
  const far = (a, c) => Math.hypot((a.l - c.l) * 1, a.c * Math.cos(a.h * Math.PI / 180) - c.c * Math.cos(c.h * Math.PI / 180), a.c * Math.sin(a.h * Math.PI / 180) - c.c * Math.sin(c.h * Math.PI / 180)), out = [];
  for (const [v, o] of Object.entries(m.colour)) { let c; try { c = lch(v); } catch { continue; } const near = have.map(([k, h]) => [k, far(c, h)]).sort((x, y) => x[1] - y[1])[0]; if (near[1] > 0.02) out.push({ kind: 'colour', value: hex(c), ...o, near: near[0] }); }
  if (faces.size) for (const [v, o] of Object.entries(m.face)) if (!faces.has(v.toLowerCase())) out.push({ kind: 'typeface', value: v, ...o, near: [...faces][0] });
  if (corners.length) for (const [v, o] of Object.entries(m.corner)) { const n = parseFloat(v); if (/%/.test(v) || n > 400 || corners.some((c) => Math.abs(c - n) < 0.6)) continue; out.push({ kind: 'corner', value: v, ...o, near: `${corners.sort((x, y) => Math.abs(x - n) - Math.abs(y - n))[0]}px` }); }
  return { file, strays: out.sort((a, c) => c.n - a.n) };
}
export const matchText = (r) => r.strays.length ? `Not in ${r.file}. Use the nearest one, or add it to the file with its reason:\n${r.strays.slice(0, 16).map((s) => `  - ${s.kind} ${s.value} on ${s.n} thing${s.n > 1 ? 's' : ''} (${s.on.map((x) => `“${x}”`).join(', ')}). Nearest: ${s.near}`).join('\n')}${r.strays.length > 16 ? `\n  … ${r.strays.length - 16} more` : ''}` : `Every colour, typeface and corner on the page is in ${r.file}.`;
