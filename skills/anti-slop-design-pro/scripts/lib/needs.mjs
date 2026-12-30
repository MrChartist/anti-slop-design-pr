// A site that is to be redesigned already says what people need from it: its menus, its pages, its words.
// `needs <address>` writes them all down before anybody draws; `needs check <new pages>` says what got lost on the way.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';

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

export async function readSite(where) {
  if (!/^https?:/i.test(where)) { if (!existsSync(where)) throw new Error(`No file “${where}”. An address (https://…) or a saved page.`); return { html: readFileSync(where, 'utf8'), base: '' }; }
  let r; try { r = await fetch(where, { headers: UA, signal: AbortSignal.timeout(30000) }); } catch (e) { throw new Error(`${where} did not answer (${e.cause?.code || e.message}). Save the page from your browser and give me the file: antislop needs saved.html`); }
  if (!r.ok) throw new Error(`${where} answered ${r.status}. If it opens in your browser, save it there (one HTML file) and give me the file: antislop needs saved.html`);
  return { html: await r.text(), base: r.url };
}

export function needsText(html, base = '', subject = '') {
  const ways = grouped(waysOf(html, base), base), title = plain(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] || ''), fields = [...html.matchAll(/<input\b[^>]*>/gi)].map((m) => attr(m[0], 'placeholder')).filter(Boolean);
  const list = (where) => { const by = new Map(); for (const w of ways.filter((x) => x.where === where && !x.group)) { const g = w.under || ''; by.set(g, [...(by.get(g) || []), w]); } return [...by].map(([g, l]) => `${g ? `### ${g}\n` : ''}${l.map((w) => `- ${w.name}${w.to ? ` <${w.to}>` : ''}`).join('\n')}`).join('\n\n') || '(nothing found: if the page is built by a script, save it from your browser and give me the file)'; };
  return { ways: ways.filter((w) => !w.group), text: `# What people need from ${subject || title || base || 'this site'}

Read from ${base || 'a saved page'}. This file leads the design: the needs first, the look after. Nothing on it may get lost (antislop needs check <new pages>).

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
    const m = /^- (.+?)(?: <([^>\s]+)>)?(\s+dropped:.*)?$/.exec(l); if (!m || seen.has(key(m[1]))) continue; seen.add(key(m[1])); n++; if (m[3]) continue;
    const path = (m[2] || '').replace(/^https?:\/\/(?:www\.)?/, '').replace(/[/#?]+$/, '');
    if (words.includes(` ${key(m[1])} `) || (path.includes('/') && (links.includes(path) || tail(path)))) continue; out.push({ name: m[1], to: m[2] || '' });
  }
  return { of: n, lost: out };
}
export function lostText({ of, lost: l }) {
  if (!of) return `${NEEDS} lists nothing yet. antislop needs <address of today's site>`;
  return l.length ? `${l.length} of the ${of} things on today's site are not on the new pages, by name or by address:\n${l.map((w) => `  - ${w.name}${w.to ? `  ${w.to}` : ''}`).join('\n')}\n\nFor each: give it a place, or a plainer name with the old one beside it, or write “dropped: why” behind its line in ${NEEDS}. Then the ten tasks: do each on the new page and write the presses into the table.` : `All ${of} things on today's site have a place on the new pages. Now the ten tasks: do each and write the presses into the table in ${NEEDS}.`;
}
export function saveNeeds(text, cwd = process.cwd()) { const f = join(cwd, NEEDS); if (existsSync(f)) return false; mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); return true; }
