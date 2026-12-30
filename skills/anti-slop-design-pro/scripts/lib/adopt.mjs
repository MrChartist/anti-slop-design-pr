// Reads the theme of any page: its colours by role, type, corners, spacing and motion, light and dark, as a house.
// It takes the grammar of a design and never the page: no pictures, words, names, logos or font files.
import { findPlaywright } from './look.mjs';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hex, lch, contrast, solve, hueName } from './color.mjs';
import { PAIRS } from './houses.mjs';

function read() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const px = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return d[3] < 128 ? null : `#${[d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`; };
  const add = (o, k, v) => { if (k) o[k] = (o[k] || 0) + v; }, W = innerWidth, H = Math.min(document.documentElement.scrollHeight, innerHeight * 8);
  const fills = {}, inks = {}, lines = {}, acts = {}, faces = {}, heads = [], sizes = {}, r1 = {}, r2 = {}, dur = {}, ease = {}, gaps = {}, shadows = {};
  for (const e of [document.body, ...document.body.querySelectorAll('*')].slice(0, 9000)) {
    if (e.closest('svg,script,style,noscript,iframe')) continue; const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || b.top + scrollY > H || s.visibility === 'hidden' || +s.opacity < 0.1) continue;
    const talk = e.closest('[id*="cookie" i],[class*="cookie" i],[id*="consent" i],[class*="consent" i]'); if (talk && !/^(?:BODY|HTML|MAIN)$/.test(talk.tagName) && talk.offsetHeight < innerHeight * 1.1) continue;
    const wash = /gradient\(/.test(s.backgroundImage) && /^(?:A|BUTTON)$/.test(e.tagName) ? (s.backgroundImage.match(/(?:rgba?|oklch|oklab|lab|lch|color)\([^)]*\)/g) || [])[0] : null, bg = px(wash || s.backgroundColor), area = Math.min(b.width, W) * Math.min(b.height, 4000), size = parseFloat(s.fontSize);
    if (bg && b.width > 60) add(fills, bg, area);
    const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data.trim()).join(''), act = e.closest('a,button,[role=button]');
    if (t && size >= 22) add(inks, px(s.color), t.length * 3); if (t) { const fam = s.fontFamily; if (!act || e.closest('p,li')) add(inks, px(s.color), t.length); add(faces, fam, t.length); add(sizes, size, t.length); if (size >= 22 && b.width > 40) heads.push({ size, fam, w: +s.fontWeight, tr: (parseFloat(s.letterSpacing) || 0) / size, lh: (parseFloat(s.lineHeight) || size * 1.2) / size, n: t.length }); if (e.closest('a') && !bg) { const c = px(s.color); add(acts, `link|${c}|${c}`, t.length); } }
    if (/^(?:A|BUTTON)$/.test(e.tagName) && b.height >= 26 && b.height <= 80 && b.width >= 44 && b.width < 420) { const under = bg || ['::before', '::after'].map((w) => { const q = getComputedStyle(e, w); return q.content !== 'none' && parseFloat(q.width) > b.width * 0.8 && parseFloat(q.height) > b.height * 0.6 ? px(q.backgroundColor) : null; }).find(Boolean); /* some paint the button on a layer underneath */ if (under) add(acts, `fill|${under}|${px(s.color)}`, 30); if (bg || parseFloat(s.borderTopWidth)) add(r1, parseFloat(s.borderTopLeftRadius) >= b.height / 2 - 1 ? 999 : Math.round(parseFloat(s.borderTopLeftRadius)), 1); }
    else if (b.width > 160 && b.height > 90 && b.width < W * 0.9 && (bg || parseFloat(s.borderTopWidth) || s.boxShadow !== 'none' || s.overflow !== 'visible')) add(r2, Math.round(parseFloat(s.borderTopLeftRadius)), 1);
    if (parseFloat(s.borderTopWidth) || parseFloat(s.borderBottomWidth)) add(lines, px(parseFloat(s.borderTopWidth) ? s.borderTopColor : s.borderBottomColor), 1);
    if (s.transitionDuration !== '0s') { const d = parseFloat(s.transitionDuration) * (/ms/.test(s.transitionDuration.split(',')[0]) ? 1 : 1000); if (d) { add(dur, Math.round(d), 1); add(ease, s.transitionTimingFunction.split(/,(?![^(]*\))/)[0], 1); } }
    if (s.boxShadow !== 'none') add(shadows, s.boxShadow.slice(0, 120), 1); if (/flex|grid/.test(s.display) && parseFloat(s.columnGap)) add(gaps, parseFloat(s.columnGap), 1);
  }
  const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
  return { title: document.title, page: px(getComputedStyle(document.body).backgroundColor) || px(getComputedStyle(document.documentElement).backgroundColor) || '#ffffff', fills: top(fills).slice(0, 14), inks: top(inks).slice(0, 8), lines: top(lines).slice(0, 5), acts: [...top(acts).filter(([k]) => k[0] === 'f').slice(0, 12), ...top(acts).filter(([k]) => k[0] === 'l').slice(0, 8)], faces: top(faces).slice(0, 4), sizes: top(sizes).slice(0, 6), heads: heads.sort((a, b) => b.size - a.size).slice(0, 12), r1: top(r1), r2: top(r2), dur: top(dur).slice(0, 5), ease: top(ease).slice(0, 5), gaps: top(gaps).slice(0, 6), words: document.body.innerText.length };
}

/** The colour that covers most of the first screens as painted, whatever layer it came from. null when a picture does. */
async function painted(page, ctx) {
  const png = (await page.screenshot({ fullPage: true, scale: 'css', animations: 'disabled', clip: { x: 0, y: 0, width: 1440, height: Math.min(3600, await page.evaluate(() => document.documentElement.scrollHeight)) } })).toString('base64'), blank = await ctx.newPage();
  return blank.evaluate(async (d) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${d}`)).blob()), c = document.createElement('canvas'); c.width = 240; c.height = Math.round((240 * i.height) / i.width); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(i, 0, 0, c.width, c.height); const p = x.getImageData(0, 0, c.width, c.height).data, n = {}; for (let k = 0; k < p.length; k += 4) { const h = `#${[p[k], p[k + 1], p[k + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`; n[h] = (n[h] || 0) + 1; } const [h, v] = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return v > p.length / 4 * 0.3 ? h : null; }, png);
}

/** Raw counts into roles. Every pair is repaired to be readable, and each repair is reported. */
export function roles(m) {
  const notes = [], L = (c) => lch(c), area = m.fills.reduce((a, [, n]) => a + n, 0) || 1, ground = m.painted || (m.fills[0] && m.fills[0][1] > area * 0.5 ? m.fills[0][0] : m.page), dark = L(ground).l < 0.5;
  const inks = m.inks.map(([c]) => c).filter(Boolean), seen = inks.filter((c) => contrast(c, ground) >= 7), ink = seen.slice(0, 3).sort((p, q) => contrast(q, ground) - contrast(p, ground))[0] || (dark ? '#f5f5f5' : '#1a1a1a');
  const muted = inks.find((c) => c !== ink && contrast(c, ground) < contrast(ink, ground) * 0.8 && contrast(c, ground) >= 3 && L(c).c < 0.09) || hex({ ...L(ink), l: L(ink).l + (dark ? -0.22 : 0.24) });
  const surface = m.fills.map(([c]) => c).find((c) => c !== ground && Math.abs(L(c).l - L(ground).l) < 0.14 && L(c).c < 0.06) || hex({ ...L(ground), l: L(ground).l + (dark ? 0.06 : -0.03) });
  const score = {}; for (const [k, n] of m.acts) { const [how, c] = k.split('|'); if (c && c !== 'null' && c !== '#0000ee' && L(c).c > 0.07) score[c] = (score[c] || 0) + n * (how === 'fill' ? 3 : 0.4) * L(c).c; }
  const solid = m.acts.find(([k]) => k.startsWith('fill|') && contrast(k.split('|')[1], ground) > 6)?.[0].split('|')[1];
  const accent = Object.entries(score).sort((a, b) => b[1] - a[1])[0]?.[0] || solid || ink; const given = m.acts.find(([k]) => k.startsWith(`fill|${accent}|`))?.[0].split('|')[2];
  const accentInk = given && given !== 'null' && contrast(given, accent) >= 4.5 ? given : contrast('#ffffff', accent) >= contrast('#111111', accent) ? '#ffffff' : '#111111';
  const field = m.fills.find(([c, n]) => c !== ground && c !== surface && n > area * 0.01 && (L(c).c > 0.05 || Math.abs(L(c).l - L(ground).l) > 0.4))?.[0] || accent, fieldInk = contrast('#ffffff', field) >= contrast('#111111', field) ? '#ffffff' : '#111111';
  const line = m.lines.map(([c]) => c).find((c) => c && contrast(c, ground) > 1.08 && contrast(c, ground) < 3) || hex({ ...L(ground), l: L(ground).l + (dark ? 0.14 : -0.12), c: Math.min(0.02, L(ground).c) });
  const t = { ground, surface, ink, muted, line, accent, 'accent-ink': accentInk, field, 'field-ink': fieldInk };
  for (const [a, b, min] of PAIRS) if (contrast(t[a], t[b]) < min) { const was = t[a], c = L(was), up = L(t[b]).l < 0.55 ? 1 : -1, s = solve(c, t[b], min + 0.05, up) ?? solve(c, t[b], min + 0.05, -up); if (s) { t[a] = hex(s); notes.push(`${a} was ${was}, ${contrast(was, t[b]).toFixed(1)}:1 on ${b}; now ${t[a]}`); } }
  return { tokens: t, notes };
}

const GENERIC = /^(?:-apple-system|blinkmacsystemfont|system-ui|ui-[\w-]+|sans-serif|serif|monospace)$/i;
const stack = (s, fallback) => { const p = s.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean); return { family: p[0], fallback: [...p.slice(1, 5).map((x) => (/\s|\d/.test(x) && !GENERIC.test(x) ? `"${x}"` : x)), ...(p.some((x) => /^(?:sans-)?serif$/.test(x)) ? [] : [fallback])].filter((x, i, a) => a.indexOf(x) === i).join(', ') }; };
const near = (list, ok) => list.map(([k, n]) => [+k, n]).filter(([k]) => ok(k)).sort((a, b) => b[1] - a[1])[0]?.[0];

/** Cookie notices are not part of anyone's design, and they grey out the page behind them. This only hides them: it accepts nothing. */
export const quiet = (p) => p.evaluate(() => { const talk = /cookie|consent|privacy (?:choices|preferences)|gdpr/i; for (const e of document.querySelectorAll('[role=dialog],dialog,aside,div,section,form')) { const s = getComputedStyle(e); if (!/fixed|sticky/.test(s.position) && !e.matches('[role=dialog],dialog')) continue; if (/^(?:NAV|HEADER|MAIN)$/.test(e.tagName) || e.querySelector('main')) continue; if (talk.test(`${e.id} ${e.className} ${(e.textContent || '').slice(0, 1200)}`)) e.style.setProperty('display', 'none', 'important'); } for (const e of document.body.querySelectorAll(':scope > div:empty')) if (getComputedStyle(e).position === 'fixed') e.style.setProperty('display', 'none', 'important'); for (const e of [document.documentElement, document.body]) if (getComputedStyle(e).overflow === 'hidden') e.style.setProperty('overflow', 'auto', 'important'); }).catch(() => {});

export async function adopt(target, { name, timeout = 30000 } = {}) {
  const url = /^(?:https?|file):/.test(target) ? target : existsSync(resolve(target)) ? pathToFileURL(resolve(target)).href : null; if (!url) throw new Error(`Nothing to open at ${target}`);
  const { chromium } = await findPlaywright(), browser = await chromium.launch();
  try {
    const see = async (colorScheme) => { const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme, reducedMotion: 'no-preference' }), p = await c.newPage(); p.setDefaultTimeout(timeout); await p.goto(url, { waitUntil: 'load', timeout }); await p.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {}); await p.evaluate(async () => { await document.fonts?.ready; for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 7000); y += 800) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } scrollTo(0, 0); }); await quiet(p); const m = await p.evaluate(read); m.painted = await painted(p, c).catch(() => null); await c.close(); return m; };
    const [a, b] = await Promise.all([see('light'), see('dark')]);
    if (a.words < 200) throw new Error(`${url} showed almost no text, so it is probably a login wall or it blocked this browser (“${a.title.slice(0, 60)}”). Save the page and give the file instead.`);
    const one = roles(a), two = roles(b), l1 = lch(one.tokens.ground).l, own = Math.abs(l1 - lch(two.tokens.ground).l) > 0.4;
    const head = a.heads[0] ? a.heads.filter((h) => h.size > a.heads[0].size * 0.6).sort((x, y) => y.n * y.size - x.n * x.size)[0] : { size: 32, fam: a.faces[0][0], w: 700, tr: 0, lh: 1.15 };
    const body = near(a.sizes, (n) => n >= 13 && n <= 20) || 16, rem = (n) => `${+(n / 16).toFixed(4)}rem`, big = Math.min(112, head.size), c1 = near(a.r1, () => true) ?? 4, c2 = near(a.r2, (n) => n > 0) ?? 0;
    const small = near(a.dur, (n) => n <= 260) || 160, panel = near(a.dur, (n) => n > small && n <= 600) || Math.round(small * 1.6), curve = a.ease.map(([k]) => k).find((k) => /cubic|linear\(/.test(k)) || (/ease-in-out/.test(a.ease[0]?.[0]) ? 'cubic-bezier(0.42, 0, 0.58, 1)' : 'cubic-bezier(0.25, 0.1, 0.25, 1)');
    const paint = (c) => { const v = lch(c); return `${v.c < 0.03 ? (v.l > 0.92 ? 'white' : v.l < 0.25 ? 'black' : 'grey') : hueName(v.h)} (${c})`; };
    const label = name || new URL(url).hostname.replace(/^www\./, '').split('.')[0] || 'page', gap = near(a.gaps, (n) => n >= 4 && n <= 40) || 16;
    return {
      id: label.toLowerCase().replace(/[^a-z\d]+/g, '-'), name: `${label}, as read from its page`, says: `Adopted from ${new URL(url).hostname || 'a local file'}`, modes: ['persuade', 'operate', 'read', 'experience'],
      light: one.tokens, ...(own ? { dark: two.tokens } : {}), display: stack(head.fam, 'sans-serif'), body: stack(a.faces[0][0], 'sans-serif'),
      set: { weight: head.w, tracking: `${+head.tr.toFixed(3)}em`, leading: +Math.max(0.95, Math.min(1.3, head.lh)).toFixed(2) }, text: [rem(Math.max(12, body - 3)), rem(body), rem(Math.round(body * 1.35)), `clamp(${rem(Math.min(big, 28))}, ${(big * 0.6 / 14.4).toFixed(1)}vw, ${rem(big * 0.6 > 24 ? big * 0.6 : 24)})`, `clamp(${rem(Math.min(big, 40))}, ${(big / 14.4).toFixed(1)}vw, ${rem(big)})`],
      shape: { id: 'as measured', r1: `${c1}px`, r2: `${c2}px`, border: a.lines.length > 2 ? '1px' : '0', base: gap % 5 === 0 && gap % 4 ? 5 : 4 },
      motion: { press: Math.min(130, small), small, panel, out: curve, move: 'cubic-bezier(0.4, 0, 0.2, 1)', spring: [450, 1] },
      known: `${head.fam} at ${Math.round(head.size)}px and weight ${head.w}, on ${paint(one.tokens.ground)}, with ${paint(one.tokens.accent)} for what can be pressed. Those are only its numbers: look at the picture and add what you would know it by with the logo covered`, lazy: 'the same colours on a page that could belong to anyone',
      better: ['Keep their colour roles and corners. Take the idea and the layout from your own subject.', 'Ask what their page does badly, and do that well.'], moves: `${small}ms for small answers, ${panel}ms for panels, as measured`,
      never: 'the name, logo, pictures, words or font files, unless they are yours. If this is not your company, change the hue: --pin hue=…', ours: one.notes.join('; ') || 'nothing', from: [`${url}, ${new Date().toISOString().slice(0, 10)}`],
    };
  } finally { await browser.close(); }
}
