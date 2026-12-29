// The small things. A first build gets the big thing right and forgets the rest, so a finished page is gone through three times, close up,
// and every small fault gets a number drawn on the picture itself. What was marked last time is looked for again: mended, or still there.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const DETAILS = '.antislop/details.json';
export const ROUNDS = [
  ['Edges and gaps', 'Edges that nearly line up, gaps that are nearly equal, things nearly in the middle, corners inside corners, anything that touches, is cut, or lies on something else. Follow each edge with your eye from the top of the page to the bottom.'],
  ['Words, pictures, colour', 'Every line as a reader: a word alone on the last line, bad breaks, straight quotes, two sizes that nearly match, a label that says nothing, units, plurals, a name spelt two ways. Then every picture: what is crude, soft, crooked, lit from another side, not the thing the words say. Then colours that nearly match.'],
  ['Everything that changes', 'Open, press, hover, focus, empty, fill wrongly, choose the longest, the last, none. What jumps, what covers something, what loses its name, what comes too late, what is left behind afterwards. Then the phone from top to bottom with a thumb, and the 4K screen.'],
];
const at = (cwd) => join(cwd, DETAILS);
export const readDetails = (cwd = process.cwd()) => { try { return JSON.parse(readFileSync(at(cwd), 'utf8')); } catch { return { rounds: [], marks: [] }; } };
const save = (d, cwd) => { mkdirSync(join(cwd, '.antislop'), { recursive: true }); writeFileSync(at(cwd), `${JSON.stringify(d, null, 1)}\n`); };

/** Runs in the page. Small faults that can be measured, each with its place: [{ kind, say, box, about }] */
function small() {
  const W = innerWidth, out = [], css = (e, p) => getComputedStyle(e, p), top = scrollY;
  const box = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top + top, w: b.width, h: b.height, r: b.right, b: b.bottom + top }; };
  const seen = (e) => { const b = e.getBoundingClientRect(); return b.width > 2 && b.height > 2 && b.right > 0 && b.left < W && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !e.closest('[aria-hidden=true],[inert],svg,noscript,template'); };
  const say = (e) => (e.getAttribute('aria-label') || e.innerText || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 34), add = (kind, e, text, b = box(e)) => { if (b.y + b.h > 0 && out.filter((o) => o.kind === kind).length < 12) out.push({ kind, about: say(e), say: text, box: [b.x, b.y, b.w, b.h].map(Math.round) }); };
  const lines = (n) => { const r = document.createRange(); r.selectNodeContents(n); const l = []; for (const b of r.getClientRects()) { if (b.width < 1) continue; const k = l.find((x) => Math.abs(x.y - b.top) < b.height * 0.6); if (k) { k.l = Math.min(k.l, b.left); k.r = Math.max(k.r, b.right); } else l.push({ y: b.top, l: b.left, r: b.right, h: b.height }); } return l; };
  const all = [...document.body.querySelectorAll('*')].filter(seen).slice(0, 5000), own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), words = all.filter((e) => own(e) && !/^(?:script|style|option|select|textarea)$/i.test(e.tagName));
  const moved = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const s = css(n); if (/(?:fixed|absolute)/.test(s.position) || (s.transform !== 'none' && !/^matrix\(1, 0, 0, 1/.test(s.transform)) || s.rotate !== 'none') return true; } return false; };
  // Left edges that nearly meet, inside one block
  const solid = (e) => { const s = css(e); return !/^(?:rgba\(0, 0, 0, 0\)|transparent)$/.test(s.backgroundColor) || parseFloat(s.borderLeftWidth) > 0 || s.backgroundImage !== 'none'; };
  for (const part of document.querySelectorAll('section,header,footer,main>div,article,form,dialog[open]')) {
    if (!seen(part) || part.querySelector('section,article')) continue; const starts = words.filter((e) => part.contains(e) && !moved(e) && /^(?:start|left|justify|-webkit-auto)$/.test(css(e).textAlign) && !/inline/.test(css(e).display) && !e.closest('button,a,td,th,label,li,nav,table')).map((e) => ({ e, x: e.getBoundingClientRect().left + (solid(e) ? 0 : parseFloat(css(e).paddingLeft)) }));
    for (const a of starts) { const near = starts.filter((o) => o.e !== a.e && Math.abs(o.x - a.x) >= 1 && Math.abs(o.x - a.x) <= 6), same = starts.filter((o) => Math.abs(o.x - a.x) < 1).length; const o = near.find((k) => starts.filter((z) => Math.abs(z.x - k.x) < 1).length > same); if (o) add('edge', a.e, `starts ${Math.abs(o.x - a.x).toFixed(0)}px ${a.x > o.x ? 'right' : 'left'} of “${say(o.e)}”: one edge`); }
  }
  // Gaps and tops in a row or a column of like things
  for (const p of all) {
    const k = [...p.children].filter((e) => seen(e) && !/absolute|fixed/.test(css(e).position)); if (k.length < 3 || k.length > 24 || k.some((e) => e.tagName !== k[0].tagName) || moved(p)) continue; const b = k.map(box);
    const row = b.every((q, i) => !i || (q.x >= b[i - 1].r - 1 && q.y < b[i - 1].b)), col = !row && b.every((q, i) => !i || (q.y >= b[i - 1].b - 1 && Math.abs(q.x - b[0].x) < 1)); if (!row && !col) continue;
    const g = b.slice(1).map((q, i) => (row ? q.x - b[i].r : q.y - b[i].b)), mid = [...g].sort((x, y) => x - y)[g.length >> 1], odd = g.findIndex((v) => Math.abs(v - mid) >= 2 && Math.abs(v - mid) <= 12); if (odd >= 0 && g.filter((v) => Math.abs(v - mid) < 1).length >= g.length - 1 && g.length > 2) add('gap', k[odd + 1], `${Math.round(g[odd])}px ${row ? 'before' : 'above'} it, ${Math.round(mid)}px between the others`);
    if (row) { const t = b.map((q) => q.y), m = [...t].sort((x, y) => x - y)[t.length >> 1], hs = b.map((q) => q.h), low = t.findIndex((v, i) => Math.abs(v - m) >= 1.5 && Math.abs(v - m) <= 7 && Math.abs(hs[i] - hs[(i + 1) % hs.length]) < 1); if (low >= 0) add('row', k[low], `stands ${Math.abs(t[low] - m).toFixed(0)}px ${t[low] > m ? 'lower' : 'higher'} than the others in its row`); }
  }
  // Nearly in the middle: the one thing in a button or a round plate
  for (const e of all.filter((x) => /^(?:button|a|summary)$/i.test(x.tagName) || (parseFloat(css(x).borderTopLeftRadius) >= x.offsetHeight / 2 && x.offsetHeight < 90 && solid(x)))) {
    if (!solid(e)) continue; const b = box(e), s = css(e), inside = [...e.querySelectorAll('svg,img')].filter((i) => i.getBoundingClientRect().width > 6), text = [...e.childNodes].filter((n) => n.nodeType === 3 && n.data.trim()); if (b.h > 120 || b.w > 420) continue;
    if (inside.length === 1 && !e.innerText.trim() && !/^(?:start|left)$/.test(s.justifyContent)) { const i = inside[0].getBoundingClientRect(), dx = i.left + i.width / 2 - (b.x + b.w / 2), dy = i.top + top + i.height / 2 - (b.y + b.h / 2); if ((Math.abs(dx) > 1.2 || Math.abs(dy) > 1.2) && Math.abs(dx) < 8 && Math.abs(dy) < 8) add('middle', e, `the sign in it sits ${[Math.abs(dx) > 1.2 && `${Math.abs(dx).toFixed(1)}px ${dx > 0 ? 'right' : 'left'}`, Math.abs(dy) > 1.2 && `${Math.abs(dy).toFixed(1)}px ${dy > 0 ? 'low' : 'high'}`].filter(Boolean).join(' and ')}`); }
    else if (text.length === 1 && !e.children.length) { const l = lines(text[0]); if (l.length === 1) { const dx = (l[0].l + l[0].r) / 2 - (b.x + b.w / 2), dy = l[0].y + top + l[0].h / 2 - (b.y + b.h / 2); if (s.textAlign === 'center' && Math.abs(dx) > 1.5 && Math.abs(dx) < 10 && !(parseFloat(s.letterSpacing) > 1)) add('middle', e, `its word sits ${Math.abs(dx).toFixed(1)}px ${dx > 0 ? 'right' : 'left'} of the middle`); if (Math.abs(dy) > 1.6 && Math.abs(dy) < 10) add('middle', e, `its word sits ${Math.abs(dy).toFixed(1)}px too ${dy > 0 ? 'low' : 'high'}`); } }
  }
  // Corners inside corners
  for (const e of all) { const p = e.parentElement; if (!p || !solid(e) || !solid(p) || p === document.body) continue; const r = parseFloat(css(e).borderTopLeftRadius), R = parseFloat(css(p).borderTopLeftRadius), a = box(e), b = box(p), d = Math.min(a.x - b.x, a.y - b.y); if (R < 6 || d < 0 || d > 12 || Math.abs(a.x - b.x - (a.y - b.y)) > 3 || r >= a.h / 2 - 1 || a.w < 40) continue; const want = Math.max(0, R - d); if (Math.abs(r - want) > 5) add('corner', e, `corner ${Math.round(r)}px, ${Math.round(d)}px inside a corner of ${Math.round(R)}px: ${Math.round(want)}px would share its centre`); }
  // One word left over
  for (const e of words) { if (!/^(?:h[1-6]|p|li|figcaption|blockquote)$/i.test(e.tagName) || e.children.length > 3) continue; const l = lines(e).filter((q) => q.h > 6); if (l.length < 2) continue; const last = l.at(-1), wide = Math.max(...l.map((q) => q.r - q.l)), size = parseFloat(css(e).fontSize), tail = e.innerText.trim().split(/\s+/).at(-1); if (last.r - last.l < Math.min(wide * 0.16, size * 6) && last.r - last.l < tail.length * size * 0.75) add('alone', e, `“${tail.slice(0, 18)}” stands alone on the last line`, { x: last.l, y: last.y + top, w: last.r - last.l, h: last.h }); }
  // Sizes that nearly match, faint small type, straight quotes
  const size = new Map(); for (const e of words) { const z = Math.round(parseFloat(css(e).fontSize) * 10) / 10; if (!size.has(z)) size.set(z, []); size.get(z).push(e); }
  const zs = [...size.keys()].filter((z) => z < 40).sort((a, b) => a - b), runs = []; for (const z of zs) { const r = runs.at(-1); if (r && z - r.at(-1) < 1.2) r.push(z); else runs.push([z]); }
  for (const r of runs.filter((x) => x.length > 1)) { const few = [...r].sort((a, b) => size.get(a).length - size.get(b).length)[0]; add('size', size.get(few)[0], `${r.join(', ')}px on one page: ${r.length > 3 ? 'two of them are enough' : 'one of them'}`); } for (const z of zs) if (z < 12 && !/^(?:sup|sub)$/i.test(size.get(z)[0].tagName)) add('tiny', size.get(z)[0], `${z}px letters`);
  for (const e of words) { if (e.closest('code,pre,kbd,input')) continue; const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' ').replace(/\d\s?["']/g, ''); if (/[A-Za-z]'[A-Za-z]|(?:^|\s)"\S|\S"(?:\s|$|[.,])/.test(t)) add('quote', e, 'typewriter quotes: ’ “ ”'); if (/\.\.\./.test(t)) add('quote', e, 'three full stops: …'); if (/\b1 (?:hours|minutes|seats|people|days|items|nights|adults|dogs)\b/i.test(t)) add('plural', e, `“${/\b1 \w+/.exec(t)[0]}”`); if ([...e.childNodes].some((n) => n.nodeType === 3 && /\S\s+[,.;:!?](?:\s|$)/.test(n.data))) add('space', e, 'a space before the point'); }
  // A picture squeezed out of shape, or cut to a sliver by the lower edge of the screen
  for (const i of document.images) { if (!seen(i) || !i.naturalWidth || /\.svg|svg\+xml/.test(i.currentSrc)) continue; const b = i.getBoundingClientRect(), k = b.width / b.height / (i.naturalWidth / i.naturalHeight); if (css(i).objectFit === 'fill' && (k > 1.03 || k < 0.97)) add('shape', i, `drawn ${Math.round(Math.abs(k - 1) * 100)}% ${k > 1 ? 'too wide' : 'too narrow'}`); }
  // Twelve buttons from one rule are one fault: the first carries the mark.
  const one = new Map(); for (const o of out) { const k = o.kind === 'size' || o.kind === 'alone' ? `${o.kind}${o.about}` : `${o.kind}${o.say}`, h = one.get(k); if (h) h.also = (h.also || 0) + 1; else one.set(k, o); }
  return [...one.values()].map(({ also, ...o }) => ({ ...o, say: also ? `${o.say} (and ${also} more like it)` : o.say }));
}

const key = (m) => `${m.view}|${m.kind}|${m.about}`, VIEWS = [['desktop', 1440, 900], ['phone', 390, 844]];

/** One round: photographs the page close up, draws every mark on it, and says what became of the last round's. */
export async function details(target, { cwd = process.cwd(), out = '.antislop/details', state = '', browser: given } = {}) {
  const { findPlaywright } = await import('./look.mjs'), { sheet } = await import('./peek.mjs'), url = /^(?:https?|file):/.test(target) ? target : existsSync(resolve(cwd, target)) ? pathToFileURL(resolve(cwd, target)).href : null; if (!url) throw new Error(`Nothing to open at ${target}`);
  const browser = given || await (await findPlaywright()).chromium.launch(), dir = resolve(cwd, out), d = readDetails(cwd), found = [], shots = [], close = []; mkdirSync(dir, { recursive: true }); for (const f of readdirSync(dir)) if (/^(?:(?:desktop|phone)-\d+|close)\.jpg$/.test(f)) rmSync(join(dir, f)); let print = '';
  try {
    for (const [view, w, h] of VIEWS) {
      const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, reducedMotion: 'reduce', bypassCSP: true, ...(view === 'phone' && { hasTouch: true, isMobile: true }) }), p = await c.newPage(); await p.goto(url, { waitUntil: 'load' }); await p.addStyleTag({ content: '*{content-visibility:visible!important}' }).catch(() => {}); await p.evaluate(() => document.fonts?.ready.then(() => 0)); await p.waitForTimeout(900);
      const H = Math.min(await p.evaluate(() => document.documentElement.scrollHeight), 16000); for (let y = 0; y < H; y += h * 0.8) { await p.evaluate((n) => scrollTo(0, n), y); await p.waitForTimeout(60); } await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(250);
      print += await p.evaluate(() => document.documentElement.outerHTML.replace(/\s+/g, ' ')); const here = (await p.evaluate(small)).map((m) => ({ ...m, view, by: 'tool' })); found.push(...here); d.pending ??= []; const eyes = d.marks.filter((m) => m.by === 'eyes' && m.view === view && m.state === 'open');
      c.marks = [here, eyes]; for (const m of [...here, ...eyes]) { const old = d.marks.find((o) => key(o) === key(m)); m.n = old?.n ?? (d.last = (d.last || 0) + 1); if (old?.state === 'left') m.left = true; }
      // One picture for each screen height, so that a pixel can be seen; the marks lie over it as numbered frames.
      await p.evaluate((ms) => { const l = document.createElement('div'); l.id = '__marks'; l.style.cssText = 'position:absolute;inset:0 0 auto 0;height:0;z-index:2147483647;pointer-events:none'; for (const m of ms) { const [x, y, a, b] = m.box, f = document.createElement('div'); f.style.cssText = `position:absolute;left:${x - 4}px;top:${y - 4}px;width:${a + 8}px;height:${b + 8}px;border:2px ${m.by === 'eyes' ? 'dashed' : 'solid'} #ff0a78;border-radius:4px;box-sizing:border-box`; const t = document.createElement('b'); t.textContent = m.n; t.style.cssText = `position:absolute;left:${x > 30 ? -2 : a + 8}px;top:-18px;background:#ff0a78;color:#fff;font:700 12px/16px system-ui;padding:0 5px;border-radius:3px`; f.append(t); l.append(f); } document.body.append(l); }, [...here, ...eyes].filter((m) => !m.left));
      // At the size of the screen, not twice that: a model pays for a picture by its size. What is marked is shown sharp on a sheet of its own.
      const step = Math.round(h * 0.92), tiles = [], marked = [...here, ...eyes].filter((m) => !m.left); for (let y = 0, i = 1; y < H && i <= 14; y += step, i++) {
        const clip = { x: 0, y, width: w, height: Math.min(h, H - y) }, data = await p.screenshot({ type: 'jpeg', quality: 80, fullPage: true, clip, animations: 'disabled', ...(view === 'desktop' && { scale: 'css' }) }), k = `${view}-${i}`, print = createHash('sha1').update(data).digest('hex').slice(0, 12); d.seen ??= {};
        const old = d.seen[k] === print; d.seen[k] = print;
        if (view === 'desktop') { const f = join(dir, `${k}.jpg`); writeFileSync(f, data); shots.push({ file: f, say: `the page from ${y} down`, old }); } else tiles.push({ data, old, width: 378, label: `phone, from ${y} down` });
      }
      for (let i = 0; i < tiles.length; i += 4) { const f = join(dir, `phone-${i / 4 + 1}.jpg`); await sheet(browser, tiles.slice(i, i + 4), f); shots.push({ file: f, say: tiles.slice(i, i + 4).map((q) => q.label.slice(7)).join('; '), old: tiles.slice(i, i + 4).every((q) => q.old) }); }
      for (const m of marked.slice(0, 18 - close.length)) { const [x, y, a, b] = m.box, W2 = Math.min(w, 250), H2 = 150, cx = Math.max(0, Math.min(w - W2, x + Math.min(a, W2) / 2 - W2 / 2)), cy = Math.max(0, Math.min(H - H2, y + Math.min(b, H2) / 2 - H2 / 2)); close.push({ data: await p.screenshot({ type: 'jpeg', quality: 86, fullPage: true, clip: { x: cx, y: cy, width: W2, height: H2 }, animations: 'disabled' }), width: W2 * 2, label: `${m.n}  ${m.kind === 'eyes' ? m.say : m.about}` }); }
      await c.close();
    }
    if (close.length) { const f = join(dir, 'close.jpg'); await sheet(browser, close, f); shots.unshift({ file: f, say: 'every mark, twice as sharp' }); }
  } finally { if (!given) await browser.close(); }
  delete d.pending; const sum = createHash('sha1').update(print + state).digest('hex').slice(0, 12), again = d.rounds.at(-1)?.sum === sum, before = d.marks.filter((m) => m.state === 'open');
  for (const m of d.marks) if (m.by === 'tool' && m.state === 'open' && !found.some((f) => key(f) === key(m))) m.state = 'mended';
  const fresh = []; for (const f of found) { const o = d.marks.find((m) => key(m) === key(f)); if (o) { if (o.state === 'mended') { o.state = 'open'; fresh.push(o); } Object.assign(o, { say: f.say, box: f.box }); } else { d.marks.push({ ...f, state: 'open', round: d.rounds.length + 1 }); fresh.push(f); } }
  if (!again) d.rounds.push({ sum, marked: 0 }); const open = d.marks.filter((m) => m.state === 'open'); d.rounds.at(-1).marked = open.length; save(d, cwd);
  return { round: d.rounds.length, again, open, mended: before.filter((m) => d.marks.find((x) => x.n === m.n)?.state === 'mended'), shots: again ? shots : shots.filter((s) => !s.old), same: again ? 0 : shots.filter((s) => s.old).length };
}

/** What your own eyes found: a place on the picture and what is wrong there. */
export function markDetail(say, where, cwd = process.cwd()) {
  const m = /^(desktop|phone)[:\s]+(-?\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)$/.exec(where || ''); if (!say || !m) throw new Error('Say what is wrong and where: details mark "the hull is a flat box" --at desktop:320,1480,420,160 (left, top, width, height, in points of the whole page)');
  const d = readDetails(cwd), n = (d.last = (d.last || 0) + 1); d.marks.push({ kind: 'eyes', by: 'eyes', view: m[1], about: say.slice(0, 60), say, box: m.slice(2).map(Number), n, state: 'open', round: Math.max(1, d.rounds.length) }); save(d, cwd); return n;
}
export function closeDetail(ns, state, why, cwd = process.cwd()) { if (state === 'left' && !why) throw new Error('Left as it is, because …? details leave 7 --why "the word hangs on purpose"'); const d = readDetails(cwd); for (const n of ns) { const m = d.marks.find((x) => x.n === Number(n)); if (!m) throw new Error(`No mark ${n}.`); Object.assign(m, { state, ...(why && { why }) }); } save(d, cwd); return d.marks.filter((m) => m.state === 'open').length; }

/** What still stands between the page and a stranger's eyes. */
export function detailFaults(cwd = process.cwd()) { const d = readDetails(cwd), open = d.marks.filter((m) => m.state === 'open').length, out = []; if (d.rounds.length < 3) out.push(`${d.rounds.length ? `Only ${d.rounds.length} of 3 rounds` : 'Nobody has gone through it'} for the small things. Next, ${ROUNDS[Math.min(d.rounds.length, 2)][0].toLowerCase()}.`); if (open) out.push(`${open} mark${open > 1 ? 's' : ''} open.`); return out; }

export function detailsText(r) {
  const n = Math.min(r.round, 3), [name, what] = ROUNDS[n - 1], line = (m) => `  ${String(m.n).padStart(3)}  ${m.view.padEnd(8)}${m.kind === 'eyes' ? m.say : `“${m.about}” ${m.say}`}`;
  return [`Round ${r.round}${r.round <= 3 ? ' of 3' : ''}: ${name}.${r.again ? ' The page has not changed since the last look, so this is still the same round.' : ''}`, r.mended.length ? `Mended since: ${r.mended.map((m) => m.n).join(', ')}.` : '', r.open.length ? `\nMarked, each with its number on the picture:\n${r.open.map(line).join('\n')}` : '\nThe tool marks nothing. That is where your eyes begin.', `\nNow your eyes, on every picture:\n${what}\n${r.shots.map((s) => `  ${s.file}   ${s.say}`).join('\n')}${r.same ? `\n${r.same} more show not a pixel different from last time.` : ''}\nA place you are not sure of: antislop peek <page> desktop:left,top,width,height`,
    '\nPut a number on what you see:  antislop details mark "…" --at desktop:left,top,width,height\nMend all of them in one go.     antislop details done 4 7     antislop details leave 9 --why "…"', r.round < 3 ? `Then the same command again: round ${r.round + 1}, ${ROUNDS[r.round][0].toLowerCase()}.` : 'When nothing is open, a stranger may read it.'].filter(Boolean).join('\n');
}
