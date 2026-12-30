// DESIGN.md: the open format (Apache-2.0, from Google Labs) that other design tools and agents read.
// Read one, and its colours, type, corners and timing are settled for every new page. Write one, and any other tool can follow this design.
import { existsSync, readFileSync } from 'node:fs';
import { contrast, hex, lch, solve, parse } from './color.mjs';
import { PAIRS } from './houses.mjs';

const bare = (v) => { const s = v.trim(), q = /^(["'])(.*?)\1\s*(?:#.*)?$/.exec(s); return q ? q[2] : s.replace(/\s+#.*$/, '').trim(); };
/** The part of YAML this format uses: nested maps, lists, plain and quoted values. Anything else is left out, and said. */
export function yaml(text, odd = []) {
  const root = {}, stack = [[-1, root]];
  for (const raw of text.split(/\r?\n/)) {
    if (!raw.trim() || /^\s*#/.test(raw)) continue; const at = raw.search(/\S/), line = raw.trim(); while (stack.at(-1)[0] >= at) stack.pop(); const top = stack.at(-1)[1];
    if (line.startsWith('- ')) { const list = (stack.at(-1)[2] ||= []); list.push(bare(line.slice(2))); continue; }
    const m = /^("[^"]+"|'[^']+'|[^:\s][^:]*):(?:\s+(.*))?$/.exec(line); if (!m) { odd.push(line.slice(0, 60)); continue; } const k = bare(m[1]); if (k === '__proto__') continue;
    if (m[2] === undefined || /^#/.test(m[2])) { const o = {}; top[k] = o; stack.push([at, o]); } else if (/^[{[|>&*]/.test(m[2])) odd.push(line.slice(0, 60)); else top[k] = bare(m[2]);
  }
  return root;
}
export function parseDesign(text) {
  const odd = [], front = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text), t = front ? yaml(front[1], odd) : {}, body = front ? text.slice(front[0].length) : text;
  for (const m of body.matchAll(/^```ya?ml[ \t]*\r?\n([\s\S]*?)^```/gm)) for (const [k, v] of Object.entries(yaml(m[1], odd))) t[k] ??= v;
  const sections = {}; for (const m of body.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^##[ \t]+(.+?)[ \t]*$\n([\s\S]*?)(?=^##[ \t]|(?![\s\S]))/gm)) sections[m[1]] = m[2].trim();
  const get = (p) => p.split('.').reduce((o, k) => o?.[k], t), real = (v, n = 0) => { const m = typeof v === 'string' && /^\{([^}]+)\}$/.exec(v); return m && n < 9 ? real(get(m[1]), n + 1) : v; };
  const flat = (o, p = '') => Object.entries(o || {}).flatMap(([k, v]) => { const r = real(v); return r && typeof r === 'object' ? flat(r, `${p}${k}.`) : [[`${p}${k}`, r]]; });
  return { tokens: t, sections, odd, real, colours: flat(t.colors).filter(([, v]) => { try { return typeof v === 'string' && parse(v); } catch { return false; } }) };
}

const px = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? (/r?em$/.test(v) ? n * 16 : n) : d; }, rem = (n) => `${+(n / 16).toFixed(4)}rem`;
/** A DESIGN.md as a house the dealer can wear. */
export function fromDesign(text, from = 'DESIGN.md') {
  const { tokens: t, colours, real, odd } = parseDesign(text), notes = []; if (!colours.length) return null;
  const solid = (c) => hex(lch(c)), pick = (list, ...names) => { for (const n of names) { const hit = list.find(([k]) => n.test(k.split('.').pop())); if (hit) return solid(hit[1]); } return null; };
  const theme = (list) => {
    const ground = pick(list, /^(?:ground|background|bg|canvas|page|paper)$/, /^surface$/, /^neutral$/, /background|canvas/) || '#ffffff', deep = lch(ground).l < 0.5;
    const ink = pick(list, /^(?:ink|text|foreground|on-?background|on-?surface)$/, /^(?:text-primary|body)$/) || [...list].map(([, v]) => solid(v)).sort((a, b) => contrast(b, ground) - contrast(a, ground))[0], base = lch(ground);
    const accent = pick(list, /^accent$/, /^primary$/, /^(?:brand|action|cta|link)$/, /^(?:tertiary|secondary)$/) || ink, live = lch(accent).c < 0.04 ? pick(list, /^(?:accent|tertiary|brand|action|secondary)$/) || accent : accent;
    const named = list.find(([, v]) => solid(v) === live)?.[0].split('.').pop(), on = (n) => pick(list, new RegExp(`^on-?${n}$`), new RegExp(`^${n}-(?:ink|text|foreground|content)$`)), readable = (c) => contrast('#ffffff', c) >= contrast('#111111', c) ? '#ffffff' : '#111111';
    const field = pick(list, /^field$/, /^(?:primary|accent|secondary)-container$/, /^(?:secondary|tertiary)$/) || live, k = { ground, surface: pick(list, /^(?:surface|card|surface-container|panel)$/) || ground, ink, muted: pick(list, /^(?:muted|text-secondary|on-surface-variant|text-muted|secondary-text|subtle)$/) || hex({ ...lch(ink), l: lch(ink).l + (deep ? -0.22 : 0.24) }), line: pick(list, /^(?:line|border|outline|outline-variant|divider|hairline)$/) || hex({ ...base, l: base.l + (deep ? 0.14 : -0.12), c: Math.min(0.02, base.c) }), accent: live, 'accent-ink': on(named) || readable(live), field, 'field-ink': on(list.find(([, v]) => solid(v) === field)?.[0].split('.').pop()) || readable(field) };
    if (k.surface === ground) k.surface = hex({ ...base, l: base.l + (deep ? 0.06 : -0.03) });
    for (const [a, b, min] of PAIRS) if (contrast(k[a], k[b]) < min) { const was = k[a], c = lch(was), up = lch(k[b]).l < 0.55 ? 1 : -1, s = solve(c, k[b], min + 0.05, up) ?? solve(c, k[b], min + 0.05, -up); if (s) { k[a] = hex(s); notes.push(`${a} was ${was}, ${contrast(was, k[b]).toFixed(1)}:1 on ${b}; now ${k[a]}`); } }
    return k;
  };
  const dark = colours.filter(([k]) => /^dark\./.test(k)), light = theme(colours.filter(([k]) => !/^dark\./.test(k)));
  const faces = Object.entries(t.typography || {}).flatMap(([k, v]) => v && typeof v === 'object' ? (v.fontFamily || v.fontSize ? [[k, v]] : Object.entries(v).map(([n, x]) => [`${k}.${n}`, x])) : []).map(([k, v]) => ({ k, fam: real(v.fontFamily), size: px(real(v.fontSize), 16), weight: +real(v.fontWeight) || 400, lh: real(v.lineHeight), tr: real(v.letterSpacing) || '0em' }));
  const head = faces.filter((f) => /display|headline|h1|title|heading|hero/i.test(f.k) && !/phone|mobile/i.test(f.k)).sort((a, b) => b.size - a.size)[0] || [...faces].sort((a, b) => b.size - a.size)[0], body = faces.filter((f) => /body|text|paragraph/i.test(f.k)).sort((a, b) => Math.abs(a.size - 16) - Math.abs(b.size - 16))[0] || head, small = faces.find((f) => /phone|mobile/i.test(f.k) && /display|headline|h1|hero/i.test(f.k));
  const face = (f) => { const p = String(f?.fam || 'system-ui').split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')); return { family: p[0], fallback: p.slice(1).join(', ') || 'sans-serif' }; }, big = head?.size || 40, b = body?.size || 16, lh = head?.lh ? (/[a-z]/.test(head.lh) ? px(head.lh) / big : +head.lh) : 1.1;
  const flat = (o) => Object.entries(o || {}).filter(([, v]) => typeof real(v) !== 'object').map(([k, v]) => [k, px(real(v), 0)]), r = flat(t.rounded), at = (l, ...n) => { for (const x of n) { const h = l.find(([k]) => x.test(k)); if (h) return h[1]; } return null; }, btn = Object.entries(t.components || {}).find(([k]) => /^button/i.test(k))?.[1];
  const mo = Object.values(t.motion || {}).filter((v) => v && typeof v === 'object').map((v) => [parseFloat(real(v.duration)) || 0, real(v.timingFunction)]).filter(([d]) => d).sort((a, b) => a[0] - b[0]), name = t.name || 'This project';
  return {
    id: String(name).toLowerCase().replace(/[^a-z\d]+/g, '-').replace(/^-|-$/g, '') || 'design', name: `${name}, from ${from}`, says: t.description || `The design this project already has, in ${from}`, modes: ['persuade', 'operate', 'read', 'experience'], light, ...(dark.length > 2 && { dark: theme(dark) }), display: face(head), body: face(body),
    set: { weight: head?.weight || 600, tracking: /em$/.test(head?.tr || '') && !/rem$/.test(head.tr) ? head.tr : `${+(px(head?.tr, 0) / big).toFixed(3)}em`, leading: +Math.max(0.9, Math.min(1.4, lh || 1.1)).toFixed(2) },
    text: [rem(faces.find((f) => /small|caption|label/i.test(f.k))?.size || Math.max(12, b - 2)), rem(b), rem(Math.round(b * 1.35)), `clamp(${rem(Math.min(big, 26))}, ${(big * 0.6 / 14.4).toFixed(1)}vw, ${rem(Math.max(24, big * 0.6))})`, `clamp(${rem(Math.min(big, small?.size || 40))}, ${(big / 14.4).toFixed(1)}vw, ${rem(big)})`],
    shape: { id: `from ${from}`, r1: `${(btn && px(real(btn.rounded), null)) ?? at(r, /^(?:control|button)$/, /^(?:md|medium|base|default)$/, /^(?:sm|small)$/) ?? r[0]?.[1] ?? 4}px`, r2: `${at(r, /^(?:plate|card|panel)$/, /^(?:lg|large)$/, /^(?:md|medium)$/) ?? r.at(-1)?.[1] ?? 0}px`, border: '1px', base: 4 },
    motion: { press: mo[0]?.[0] || 120, small: mo[1]?.[0] || mo[0]?.[0] || 160, panel: mo.at(-1)?.[0] || 260, out: mo.find(([, c]) => c)?.[1] || 'cubic-bezier(0.23, 1, 0.32, 1)', move: 'cubic-bezier(0.4, 0, 0.2, 1)', spring: [450, 1] },
    known: `its own ${from}. Read all of it before drawing: the words in it settle what the numbers cannot`, lazy: 'the right tokens on a page that ignores what the file says in words', better: ['Use what is there. A new colour, face or size needs a reason you can say in one line.', 'Where the file is silent, look at a page this project already has.'], moves: 'as the file says', never: 'a value that is not in the file, without saying so', ours: [...notes, ...(odd.length ? [`could not read: ${odd.slice(0, 4).join(' | ')}`] : [])].join('; ') || 'nothing', from: [from],
  };
}

/** The project's own DESIGN.md, when it settles a look. */
export function designHere(file = 'DESIGN.md') { try { return existsSync(file) && fromDesign(readFileSync(file, 'utf8'), file) ? file : undefined; } catch { return undefined; } }

const biggest = (s) => { const m = /clamp\(\s*([\d.]+)rem.*?([\d.]+)rem\s*\)$/.exec(s); return m ? [+m[1] * 16, +m[2] * 16] : [px(s), px(s)]; };
/** A house, a page that was read, or a dealt direction, as DESIGN.md. */
export function toDesign(h, { name = h.name.split(',')[0], idea = '', users = '', moves = h.moves } = {}) {
  const n = (v) => JSON.stringify(String(v)), q = (v) => `"${v}"`, k = (t, pad) => [['primary', t.accent], ['on-primary', t['accent-ink']], ['background', t.ground], ['surface', t.surface], ['ink', t.ink], ['muted', t.muted], ['line', t.line], ['field', t.field], ['on-field', t['field-ink']], ...['good', 'careful', 'wrong'].filter((x) => t[x]).map((x) => [x, t[x]])].map(([a, b]) => `${pad}${a}: ${q(b)}`).join('\n');
  const fam = (f) => n(`${f.family}${f.fallback ? `, ${f.fallback}` : ''}`.replace(/"/g, "'")), [phone, big] = biggest(h.text[4]), b = biggest(h.text[1])[1], type = (id, f, size, w, lh, tr) => `  ${id}:\n    fontFamily: ${fam(f)}\n    fontSize: ${+size.toFixed(2)}px\n    fontWeight: ${w}\n    lineHeight: ${lh}${tr ? `\n    letterSpacing: ${tr}` : ''}`, base = h.shape.base || 4;
  return `---
version: alpha
name: ${n(name)}
description: ${n(idea || h.says)}
colors:
${k(h.light, '  ')}${h.dark ? `\n  dark:\n${k(h.dark, '    ')}` : ''}
typography:
${[type('display', h.display, big, h.set.weight, h.set.leading, h.set.tracking), type('display-phone', h.display, phone, h.set.weight, h.set.leading, h.set.tracking), type('heading', h.display, biggest(h.text[3])[1], h.set.weight, Math.max(h.set.leading, 1.1), h.set.tracking), type('body', h.body, b, 400, 1.5), type('small', h.body, biggest(h.text[0])[1], 400, 1.4)].join('\n')}
rounded:
  control: ${h.shape.r1}
  plate: ${h.shape.r2}
spacing:
${[1, 2, 4, 6, 10, 16].map((m, i) => `  s${i + 1}: ${m * base}px`).join('\n')}
motion:
  press:
    duration: ${h.motion.press}ms
    timingFunction: ${n(h.motion.out.length > 60 ? 'cubic-bezier(0.23, 1, 0.32, 1)' : h.motion.out)}
  small:
    duration: ${h.motion.small}ms
    timingFunction: ${n(h.motion.out.length > 60 ? 'cubic-bezier(0.23, 1, 0.32, 1)' : h.motion.out)}
  panel:
    duration: ${h.motion.panel}ms
    timingFunction: ${n(h.motion.out.length > 60 ? 'cubic-bezier(0.23, 1, 0.32, 1)' : h.motion.out)}
components:
  button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    height: 44px
  field:
    backgroundColor: "{colors.field}"
    textColor: "{colors.on-field}"
    rounded: "{rounded.plate}"
---

## Overview

${idea || h.says}${users ? `\n\nWho it is for: ${users}` : ''}

## Colors

Ink on background for reading. Primary is for the one thing to press. Field is for a large area that carries the page's own colour. Every pair above was measured: at least 7:1 for ink, 4.5:1 for everything else people read.

## Typography

${h.display.family} speaks; ${h.body.family} explains. The display size is the largest it gets; between phone and desktop it grows with the window.

## Shapes

Controls ${h.shape.r1}, plates ${h.shape.r2}. A corner inside another is smaller by the gap between them.

## Motion & Micro-interaction

${moves ? `${moves.replace(/\.?$/, '.')} ` : ''}People who ask for less motion get none that travels.

## Do's and Don'ts

- Do use what is here before adding anything. A new value needs a reason that fits in one line.
- Do check a finished page at phone and desktop size with real words in it.
- Don't let colour be the only sign of a state.
- Don't add a second primary button to a view.
`;
}
