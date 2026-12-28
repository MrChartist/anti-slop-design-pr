// Does a part belong in the library? The same questions for a new one and for one that has been there for years: is it whole, does it wear
// the tokens, can it stand beside the others, does it hold on every screen, and is it not a second copy of something we have.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { RULE } from './rules.mjs';
import { OWN_PARTS, components, componentsPage, find, readPart } from './components.mjs';

const NEED = { title: 'what it is, in one plain line', use: 'what people do with it', not: 'when to leave it', motion: 'what moves, or “none”', keys: 'how it works from the keyboard' };
const styles = (h) => [...h.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const names = (re, t) => new Set([...t.matchAll(re)].map((m) => m[1]));
const parted = (s) => { const out = ['']; let deep = 0; for (const ch of s) { if (ch === '(') deep++; if (ch === ')') deep--; if (ch === ',' && !deep) out.push(''); else out[out.length - 1] += ch; } return out; };
const taken = (c) => ({ class: names(/\.(c-[\w-]+)/g, styles(c.html)), keyframes: names(/@keyframes ([\w-]+)/g, styles(c.html)), id: names(/\sid="([^"$]+)"/g, c.html) });

/** What a part is made of, without its own names, its words and its numbers. Two parts that share most of this are one part twice. */
const bones = (c) => { const t = c.html.replaceAll(c.id, '').replace(/>[^<]+</g, '><').replace(/-?\d*\.?\d+/g, '0').match(/[\w-]{2,}/g) || [], s = new Set(); for (let i = 0; i + 4 < t.length; i++) s.add(t.slice(i, i + 5).join(' ')); return s; };
const kept = new WeakMap(), bonesOf = (c) => { let b = kept.get(c); if (!b) kept.set(c, b = bones(c)); return b; };
/** The nearest one we have: { id, share } where share is how much of the smaller lies in the other. */
export function twin(c, all = components()) {
  const mine = bonesOf(c); let best = { id: '', share: 0 };
  for (const o of all) { if (o.id === c.id) continue; const b = bonesOf(o); let n = 0; const [s, l] = mine.size < b.size ? [mine, b] : [b, mine]; for (const x of s) if (l.has(x)) n++; const share = n / Math.max(1, s.size); if (share > best.share) best = { id: o.id, share }; }
  return best;
}

/** What can be told from the file alone. */
export function contract(c, all = components()) {
  const out = [], css = styles(c.html), others = all.filter((o) => o.id !== c.id);
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(c.id || '')) out.push('Its first lines name no id: lower case, words joined by a hyphen, the kind first (card-…, nav-…, form-…).');
  for (const [k, what] of Object.entries(NEED)) if (!c[k]) out.push(`Its first lines miss “${k}:”, ${what}.`);
  if (!css) out.push('It has no style of its own.');
  const wild = [...css.replace(/@(?:keyframes|property|font-face|position-try)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').matchAll(/(?:^|[{};])\s*([^{}@;]+)\{/g)].flatMap((m) => parted(m[1])).map((s) => s.trim()).filter((s) => s && !/\.c-|^&|^:root\[data-|^:(?:where|is|has)\(&|^::view-transition|^(?:from|to|[\d.]+%)$/.test(s)); // inside a nested rule a bare name is already held by its parent
  const loud = wild.filter((s) => /^(?:\*|html|body|:root|[a-z][a-z0-9]*|\.[\w-]+)(?=$|[\s:.#[>+~])/.test(s) && !css.includes(`&{${s}`)); if (css && (!/\.c-[\w-]+/.test(css) || loud.length)) out.push(`Its styles do not hang on .c-${c.id}${loud[0] ? ` (“${loud[0].slice(0, 40)}”)` : ''}, so they reach the page around it.`);
  const mine = taken(c); for (const o of others) { const t = taken(o); for (const k of Object.keys(mine)) for (const n of mine[k]) if (t[k].has(n)) out.push(`The ${k} “${n}” belongs to ${o.id} already.`); }
  const loose = (css.match(/#[0-9a-f]{3,8}\b(?![^{}]*\{)|\bfont-family:(?!\s*(?:var|inherit|ui-monospace))[^;}]+/gi) || []).filter((x) => !/^#(?:0000?|fff)$/i.test(x) && !((c.picture || c.scene) && x[0] === '#'));
  if (loose.length) out.push(`Colours or faces that are not from the tokens: ${[...new Set(loose)].slice(0, 4).join(', ')}.`);
  if (/transition|animat|startViewTransition/i.test(c.html.replace(/transition:none/g, '')) && !/prefers-reduced-motion/.test(c.html)) out.push('It moves, and does not ask who wants less motion.');
  const away = [...c.html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"|url\(["']?(https?:[^)"']+)|\bimport\s*\(?["'](https?:[^"']+)|\bfetch\(["'](https?:[^"']+)/g)].filter((m) => !/^<?a\b/.test(c.html.slice(Math.max(0, c.html.lastIndexOf('<', m.index)), m.index).slice(1, 3))).map((m) => m[1] || m[2] || m[3] || m[4]).filter((u) => !/w3\.org|^https:\/\/fonts\.g/.test(u));
  if (away.length) out.push(`It loads from elsewhere: ${away[0].slice(0, 80)}. A part brings everything it needs.`);
  if (c.html.length > 32000) out.push(`${Math.round(c.html.length / 1000)} KB. Whoever uses it reads all of it: keep it under 32.`);
  return out;
}

const QUIET = { voice: 'quiet', hue: 235, accent: 255, shape: 'smooth', make: 'moulded' };
export const LOOKS = { light: { pins: { ...QUIET, ground: 'daylight' } }, dark: { pins: { ...QUIET, ground: 'deep' } } };
/** Everything, the browser included. A pane that grows once under a finger may animate its size; something that never stops may not. { id, faults, twin, near } */
export async function fit(c, { all = components(), browser = true, out, window: given } = {}) {
  const faults = contract(c, all), t = twin(c, all); if (t.share > 0.7) faults.push(`${Math.round(t.share * 100)}% of it is ${t.id}. Change that one, or say what this does that it cannot.`);
  if (browser && c.html) {
    const { look, findPlaywright } = await import('./look.mjs'), { stress } = await import('./stress.mjs'), window = given || await (await findPlaywright()).chromium.launch(), dir = mkdtempSync(join(tmpdir(), 'fit-'));
    try {
      for (const [say, brief] of Object.entries(LOOKS)) {
        const f = join(dir, `${say}.html`); writeFileSync(f, componentsPage([c], brief));
        const r = await look(f, { browser: window, fonts: false, ...(out && { out: join(out, c.id, say) }) }); for (const x of r.findings.filter((k) => RULE[k.id]?.family === 'floor' && !k.waived && !(k.id === 'layout-animation' && !/@keyframes/.test(k.sample)))) faults.push(`${x.id}, ${say}: ${String(x.sample || x.count).slice(0, 140)}`);
        for (const x of r.faults) faults.push(`${say}: ${x.slice(0, 180)}`);
      }
      for (const x of await stress(join(dir, 'light.html'), { browser: window })) for (const b of x.broken) faults.push(`${x.name}: ${b.slice(0, 180)}`);
    } finally { if (!given) await window.close(); rmSync(dir, { recursive: true, force: true }); }
  }
  const both = new Set(faults.filter((f) => /, light: |^light: /.test(f) && faults.includes(f.replace(/\blight: /, 'dark: ')))), list = faults.filter((f) => !both.has(f.replace(/\bdark: /, 'light: ')) || both.has(f)).map((f) => (both.has(f) ? f.replace(/(?:, )?light: /, (m) => (m[0] === ',' ? ': ' : '')) : f)); // the same in both lights is one fault
  return { id: c.id, faults: [...new Set(list)], twin: t, near: find(`${c.title} ${c.use}`, 4).filter((o) => o.id !== c.id).map((o) => o.id).slice(0, 3) };
}

export const fitText = (r) => `${r.id}: ${r.faults.length ? `${r.faults.length} thing${r.faults.length > 1 ? 's' : ''} to mend\n${r.faults.map((f) => `  - ${f}`).join('\n')}` : 'fits'}${r.twin.share > 0.45 ? `\n  nearest: ${r.twin.id}, ${Math.round(r.twin.share * 100)}% the same` : ''}${r.near.length ? `\n  does the same work: ${r.near.join(', ')}` : ''}`;

/** A section that turned out well becomes a part everybody can take: only when it passes. */
export async function keepPart(file, { to = OWN_PARTS, cwd = process.cwd(), browser = true } = {}) {
  if (!existsSync(resolve(cwd, file))) throw new Error(`Nothing at ${file}.`);
  const src = readFileSync(resolve(cwd, file), 'utf8'), c = readPart(src, basename(file)), r = await fit(c, { browser }); if (r.faults.length) return { ...r, kept: '' };
  const dir = resolve(cwd, to), path = join(dir, `${c.id}.html`); mkdirSync(dir, { recursive: true }); writeFileSync(path, src); return { ...r, kept: path };
}
