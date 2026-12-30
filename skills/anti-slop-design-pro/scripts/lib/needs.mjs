// A site that is to be redesigned already says what people need from it: its menus, its pages, its words.
// `needs <address>` writes them all down before anybody draws; `needs check <new pages>` says what got lost on the way.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { hueDist, lch, parse, toHex } from './color.mjs';

export const NEEDS = '.antislop/needs.md';
const UA = { 'user-agent': 'on-purpose-design-kit/1.0', accept: 'text/html' };
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—', copy: '©' };
const plain = (t) => t.replace(/<[^>]*>/g, ' ').replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => { const c = parseInt(n, x ? 16 : 10); return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : ' '; }).replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? ' ').replace(/\s+/g, ' ').trim();
const attr = (tag, name) => { const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag); return m ? plain(m[2] ?? m[3] ?? m[4] ?? '') : ''; };
const key = (t) => t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/licen[cs]e/g, 'licence').replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ').trim();
const EMPTY = /^(?:read more|more|more details|click here|here|learn more|know more|view all|see all|details|a[+-]?|next|previous|skip to .*|#|x|×|close|top|back to top)$/i;

/** Every way on from a page, in its order: { name, to, under, where }. `where` is top, page or foot. */
export function waysOf(html, base = '') {
  const s = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1\s*>/gi, ' ');
  const out = [], seen = new Set(), depth = { nav: 0, header: 0, footer: 0 }; let under = '', open = null, first = true;
  for (const m of s.matchAll(/<(\/?)([a-z][a-z0-9]*)\b([^>]*)>|([^<]+)/gi)) {
    if (m[4]) { if (open) open.text += m[4]; continue; }
    const t = m[2].toLowerCase(), end = m[1] === '/';
    if (t in depth) { depth[t] = Math.max(0, depth[t] + (end ? -1 : 1)); if (t === 'footer' && !end) under = ''; }
    if (/^h[1-6]$/.test(t) && !end) open = { h: true, text: '', up: open }; else if (/^h[1-6]$/.test(t) && open?.h) { under = plain(open.text) || under; if (open.up) open.up.text += ` ${open.text}`; open = open.up || null; first = false; }
    if ((t === 'a' || t === 'button') && !end) open = { tag: m[3], t, text: '', up: open?.h ? open : null, extra: '' };
    if (t === 'img' && open && !open.h) open.extra ||= attr(m[3], 'alt');
    if ((t === 'a' || t === 'button') && end && open && !open.h) {
      const name = plain(open.text) || attr(open.tag, 'aria-label') || open.extra || attr(open.tag, 'title'), raw = attr(open.tag, 'href'); let to = raw; try { to = raw && base ? new URL(raw, base).href : raw; } catch { /* as it stands */ }
      const up = open.up; if (up) up.text += ` ${open.text}`; open = up;
      if (!name || name.length > 90 || EMPTY.test(name) || /^(?:javascript|data):/i.test(to) && t === 'a' && !name) continue;
      const where = depth.footer ? 'foot' : depth.nav || depth.header || first ? 'top' : 'page', k = `${key(name)}|${to}`; if (seen.has(k)) continue; seen.add(k);
      out.push({ name, to: /^(?:javascript:|#)/i.test(raw) ? '' : to, under: where === 'top' ? '' : under, where });
    }
  }
  return out;
}

/** A menu on the page says its groups by lines that lead nowhere: they become the headings of what follows. */
const grouped = (ways, base = '') => { const home = base.replace(/\/+$/, ''); let g = ''; return ways.map((w) => { if (w.where !== 'top') return w; const nowhere = !w.to || w.to.replace(/[/#]+$/, '') === home; if (nowhere) { g = w.name; return { ...w, group: true }; } return { ...w, under: g }; }); };

/** The page from top to foot: each main heading, what stands under it, and how many pictures it has. */
export function partsOf(html) {
  const s = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1\s*>/gi, ' '), heads = [...s.matchAll(/<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1\s*>|<img\b|<(footer)\b/gi)];
  const main = heads.filter((m) => m[1] === '2').length > 1 ? 2 : 3, out = []; let foot = false;
  for (const m of heads) { if (m[3]) { foot = true; continue; } if (!m[1]) { if (out.length) out.at(-1).pictures++; continue; } const n = +m[1], name = plain(m[2]); if (foot || !name || name.length > 90 || /pop ?up|modal|cookie|visitor|menu|navigation|search/i.test(name)) continue; if (n === main && out.some((p) => p.name === name)) continue; if (n === main) out.push({ name, has: [], pictures: 0 }); else if (n > main && out.length) out.at(-1).has.push(name); }
  return out;
}
// what a framework brings along is nobody's own colour
const FRAME = new Set('#007bff #0d6efd #0b5ed7 #0a58ca #6610f2 #6f42c1 #e83e8c #d63384 #dc3545 #fd7e14 #ffc107 #28a745 #198754 #20c997 #17a2b8 #0dcaf0 #0056b3 #0069d9 #80bdff #86b7fe #117a8b #1e7e34 #bd2130 #0000ff #ff0000 #842029 #664d03 #055160 #0f5132 #721c24 #155724 #856404 #0c5460 #004085 #084298 #f5c2c7 #badbcc #b6effb #b6d4fe #ffecb5'.split(' '));
const COLOUR = /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|(?:rgb|hsl|oklch)a?\([^)]{5,60}\)/gi;
/** The real colours of a page, the most used first; greys are left out, and near ones count as one. */
export function coloursOf(css, most = 6) {
  const by = new Map(); for (const [c] of css.matchAll(COLOUR)) { let h = ''; try { h = toHex(parse(c).rgb).toLowerCase(); } catch { continue; } if (!FRAME.has(h)) by.set(h, (by.get(h) || 0) + 1); }
  const out = []; for (const [h, n] of [...by].sort((a, b) => b[1] - a[1])) { let v; try { v = lch(h); } catch { continue; } if (!v || !(v.c > 0.045) || v.l > 0.93) continue; const near = out.find((o) => hueDist(o.v.h, v.h) < 14 && Math.abs(o.v.l - v.l) < 0.12); if (near) near.n += n; else out.push({ h, v, n }); }
  return out.sort((a, b) => b.n - a.n).slice(0, most).map((o) => o.h);
}
const styles = (html) => [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|\sstyle\s*=\s*"([^"]*)"/gi)].map((m) => m[1] || m[2]).join('\n');
async function sheets(html, base) {
  const at = [...html.matchAll(/<link\b[^>]*rel\s*=\s*["']?stylesheet[^>]*>/gi)].map((m) => attr(m[0], 'href')).filter(Boolean).filter((h) => !/bootstrap|font-?awesome|swiper|slick|animate|jquery|fonts\.g/i.test(h)).slice(0, 8);
  return (await Promise.all(at.map(async (h) => { try { const r = await fetch(new URL(h, base), { headers: { ...UA, accept: 'text/css' }, signal: AbortSignal.timeout(12000) }); return r.ok ? await r.text() : ''; } catch { return ''; } }))).join('\n');
}

export async function readSite(where) {
  if (!/^https?:/i.test(where)) { if (!existsSync(where)) throw new Error(`No file “${where}”. An address (https://…) or a saved page.`); const html = readFileSync(where, 'utf8'); return { html, base: '', css: styles(html) }; }
  let r; try { r = await fetch(where, { headers: UA, signal: AbortSignal.timeout(30000) }); } catch (e) { throw new Error(`${where} did not answer (${e.cause?.code || e.message}). Save the page from your browser and give me the file: antislop needs saved.html`); }
  if (!r.ok) throw new Error(`${where} answered ${r.status}. If it opens in your browser, save it there (one HTML file) and give me the file: antislop needs saved.html`);
  const html = await r.text(); return { html, base: r.url, css: `${styles(html)}\n${await sheets(html, r.url)}` };
}

export function needsText(html, base = '', subject = '', css = styles(html)) {
  const parts = partsOf(html), colours = coloursOf(css), pictures = [...html.matchAll(/<img\b/gi)].length, marks = [...new Set([...html.matchAll(/<img\b[^>]*>/gi)].filter((m) => /logo|emblem|brand/i.test(m[0])).map((m) => attr(m[0], 'alt') || attr(m[0], 'src').split('/').pop()).filter(Boolean))].slice(0, 6);
  const ways = grouped(waysOf(html, base), base), title = plain(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || ''), fields = [...html.matchAll(/<input\b[^>]*>/gi)].map((m) => attr(m[0], 'placeholder')).filter(Boolean);
  const list = (where) => { const by = new Map(); for (const w of ways.filter((x) => x.where === where && !x.group)) { const g = w.under || ''; by.set(g, [...(by.get(g) || []), w]); } return [...by].map(([g, l]) => `${g ? `### ${g}\n` : ''}${l.map((w) => `- ${w.name}${w.to ? ` <${w.to}>` : ''}`).join('\n')}`).join('\n\n') || '(nothing found: if the page is built by a script, save it from your browser and give me the file)'; };
  return { ways: ways.filter((w) => !w.group), text: `# What people need from ${subject || title || base || 'this site'}

Read from ${base || 'a saved page'}. This file leads the design: the needs first, the look after. Nothing on it may get lost (antislop needs check <new pages>).

## Who they are
<!-- A redesign is still them: somebody who was here last month knows the place at once. Look at the page and finish these lines. -->
Name: ${title || '?'}
Colours: ${colours.join(' ') || '?'}
Marks: ${marks.join('; ') || '?'}
Pictures: ${pictures}
Keep: <!-- the name as they write it, in every language; the one colour people know them by; what their pictures show; their words for things. A state emblem, a seal or somebody else's logo only with the right to use it: else set the name in type, and leave the place free. -->
Better: <!-- what of their look is only noise: say so here, and it may go -->

## Their page, top to foot
<!-- Every section has a reason or it would not be there. Each comes back, better, or gets “dropped: why” behind it, or “now: its new heading”. -->
${parts.map((p) => `- Section: ${p.name}${p.has.length ? ` (${p.has.join('; ')})` : ''}${p.pictures ? `, ${p.pictures} picture${p.pictures > 1 ? 's' : ''}` : ''}`).join('\n') || '(no headings found: write the sections down from what you see)'}

## Who comes
<!-- three or four kinds of people, in their words: what brings them, how often, on what, in which language, how worried -->

## The ten things they come for
<!-- The real ones, the most frequent first. today: presses from opening the page to the place where the thing is done, counted on the site itself; a search counts as one, and its answer as one. new: the same on your page, by really doing it. Goal: two at most, the first five in one. -->
| | They want to | today | new |
|---|---|---|---|
${Array.from({ length: 10 }, (_, i) => `| ${i + 1} | | | |`).join('\n')}

## What goes wrong there today
<!-- by using it at both sizes: what covers the page, what is said in office language, what is asked twice, what is out of date, where one gets lost -->

## All of it, ${ways.filter((w) => !w.group).length} ways on${fields.length ? `; fields: ${[...new Set(fields)].join(', ')}` : ''}

## Menus
${list('top')}

## On the page
${list('page')}

## At the foot
${list('foot')}
` };
}

const files = (p) => (statSync(p).isDirectory() ? readdirSync(p).filter((n) => !/^(?:\.|node_modules$|old$|shots$)/.test(n)).flatMap((n) => files(join(p, n))) : /\.(?:html?|m?jsx?|tsx?|vue|svelte|astro|json|php)$/.test(extname(p)) ? [p] : []);
/** What stands in needs.md and is neither named nor linked on the new pages. A line in it that says “dropped: why” is left alone. */
export function lost(needs, paths) {
  const all = paths.flatMap((p) => { if (!existsSync(p)) throw new Error(`No file or folder “${p}”.`); return files(p); }).filter((f) => !f.endsWith('needs.md')).map((f) => readFileSync(f, 'utf8')).join('\n');
  const words = ` ${key(all.replace(/&amp;/g, '&').replace(/<[^>]{0,400}>/g, ' '))} `, links = all.replace(/&amp;/g, '&'), seen = new Set(), out = []; let n = 0;
  // pages often keep their addresses in pieces: https://site + '/content/' + 'renewal'; a last piece that is long enough speaks for itself
  const tail = (p) => { const t = p.split('/').pop(); return t.length > 7 && !/^(?:index|home|welcome|login|default|download)\b/i.test(t) && new RegExp(`['"\`/]${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"\`#?]`).test(links); };
  for (const l of needs.split('\n')) {
    if (/^- Section: /.test(l)) continue;
    const m = /^- (.+?)(?: <([^>\s]+)>)?(\s+dropped:.*)?$/.exec(l); if (!m || seen.has(key(m[1]))) continue; seen.add(key(m[1])); n++; if (m[3]) continue;
    const path = (m[2] || '').replace(/^https?:\/\/(?:www\.)?/, '').replace(/[/#?]+$/, '');
    if (words.includes(` ${key(m[1])} `) || (path.includes('/') ? links.includes(path) || tail(path) : path.includes('.') && !/^[#?]/.test(m[2]) && new RegExp(`//(?:www\\.)?${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/?['"\`#?]`, 'i').test(links))) continue; out.push({ name: m[1], to: m[2] || '' });
  }
  return { of: n, lost: out, who: whoLost(needs, paths, words) };
}
const FILL = new Set('and the of for our your with other related services service section latest more all to a in'.split(' ')), bare = (t) => key(t).split(' ').filter((w) => w.length > 2 && !FILL.has(w)).map((w) => w.replace(/(?:ies|s)$/, ''));
/** Whether it is still them: the name, one of their colours, their sections, their pictures. */
function whoLost(needs, paths, words) {
  const line = (k) => new RegExp(`^${k}: (.*)$`, 'm').exec(needs)?.[1]?.replace(/<!--.*?-->/g, '').trim() || '', walk = (p) => (statSync(p).isDirectory() ? readdirSync(p).filter((n) => !/^(?:\.|node_modules$|old$|shots$)/.test(n)).flatMap((n) => walk(join(p, n))) : [p]);
  const all = paths.flatMap(walk), text = all.filter((f) => /\.(?:css|scss|html?|m?jsx?|tsx?|vue|svelte|astro)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n'), stem = ` ${words.split(' ').map((w) => w.replace(/(?:ies|s)$/, '')).join(' ')} `, has = (t) => { const b = bare(t); return !b.length || b.every((w) => stem.includes(` ${w} `)); };
  const theirs = coloursOf(line('Colours'), 9), ours = coloursOf(text, 8).map(lch), out = {};
  const name = line('Name').split(/\s[|–—:-]\s/).filter((t) => !/^(?:welcome|home)\W*$/i.test(t.trim())); if (name.length && name[0] !== '?' && !name.some((n) => has(n) || words.replace(/ /g, '').includes(key(n).replace(/ /g, '')))) out.name = name.join(' | ');
  if (theirs.length && !theirs.slice(0, 4).some((c) => { const a = lch(c); return ours.some((b) => hueDist(a.h, b.h) < 16 && Math.abs(a.l - b.l) < 0.16); })) out.colours = theirs.slice(0, 4);
  out.parts = needs.split('\n').filter((l) => /^- Section: /.test(l) && !/\sdropped:/.test(l)).filter((l) => { const now = /\snow: *(.+)$/.exec(l); return !has(now ? now[1] : l.slice(11).replace(/ \(.*$|, \d+ pictures?$/, '')); }).map((l) => l.slice(11));
  const then = +line('Pictures') || 0, now = new Set([...text.matchAll(/[\w./%-]+\.(?:avif|webp|jpe?g|png)\b/gi)].map((m) => m[0].split('/').pop().replace(/[-@_]?\d*(?:x|w)?\.\w+$/, ''))).size; if (then > 7 && now < 3) out.pictures = [then, now];
  return out;
}
function whoText(w = {}) {
  const t = [w.name && `  - Their name is not on it: ${w.name}`, w.colours && `  - None of the colours people know them by: ${w.colours.join(' ')}`, w.pictures && `  - Their page shows ${w.pictures[0]} pictures, this one ${w.pictures[1]}: does it still show what it is about?`, ...(w.parts || []).map((p) => `  - A section is gone: ${p}`)].filter(Boolean);
  return t.length ? `Is it still them?\n${t.join('\n')}\nA redesign is them on their best day, not somebody else. Bring it back, better, or write in ${NEEDS} why not (“dropped: why” or “now: the new heading” behind the section).\n\n` : '';
}
export function lostText({ of, lost: l, who }) { return whoText(who) + waysText({ of, lost: l }); }
function waysText({ of, lost: l }) {
  if (!of) return `${NEEDS} lists nothing yet. antislop needs <address of today's site>`;
  return l.length ? `${l.length} of the ${of} things on today's site are not on the new pages, by name or by address:\n${l.map((w) => `  - ${w.name}${w.to ? `  ${w.to}` : ''}`).join('\n')}\n\nFor each: give it a place, or a plainer name with the old one beside it, or write “dropped: why” behind its line in ${NEEDS}. If a script writes your links, check the page as the browser draws it (save it once with its menus open). Then the ten tasks: do each on the new page and write the presses into the table.` : `All ${of} things on today's site have a place on the new pages. Now the ten tasks: do each and write the presses into the table in ${NEEDS}.`;
}
export function saveNeeds(text, cwd = process.cwd()) { const f = join(cwd, NEEDS); if (existsSync(f)) return false; mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); return true; }
