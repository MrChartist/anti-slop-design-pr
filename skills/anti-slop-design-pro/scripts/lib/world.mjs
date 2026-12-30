// Who to study in every trade. Someone building a charting platform should have TradingView open before the first line is drawn.
// The list (assets/world.json) says what to look at in each site; every address was opened when it was made.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), FILE = [join(HERE, '../../assets/world.json'), join(HERE, '../skills/anti-slop-design-pro/assets/world.json')].find(existsSync);
let kept; const NONE = { groups: [] }, disk = () => { const t = readFileSync(FILE, 'utf8'); return t ? JSON.parse(t) : null; };
/** In a page there is no disk: until the list is handed over there are no trades, and nothing that asks for one may stop. */
export const world = () => (kept ??= disk()) ?? NONE;
export const bring = (data) => { kept = data; index = rare = parts = undefined; };
export const trades = () => world().groups.flatMap((g) => g.trades.map((t) => ({ ...t, group: g.name })));

// What people say for a trade when they name what one does there.
const SAYS = [[/\b(?:buy(?:ing)? (?:and|or|&) sell(?:ing)?|buy sell|second ?hand goods|olx)\b/, ['marketplace', 'classifieds']], [/\b(?:shopping|online shop|online store|e ?commerce|ecom)\b/, ['marketplace', 'grocery']], [/\b(?:trading|traders?|stock market)\b/, ['charting', 'broker']], [/\btak(?:e|es|ing) orders\b/, ['shop-platform']]];
// Next door: somebody building one should look at the other too.
const NEAR = [['charting', 'broker', 'crypto-exchange'], ['marketplace', 'classifieds', 'quick-commerce'], ['quick-commerce', 'grocery', 'food-delivery'], ['phones', 'computers', 'refurbished'], ['bank', 'neobank', 'payments']];
const plain = (t) => String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f’'´]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const stem = (w) => (w.length > 4 ? w.replace(/ies$/, 'y').replace(/(ch|sh|x|ss)es$/, '$1').replace(/(?:ing|ed)$/, '').replace(/([^s])s$/, '$1') : w.length > 3 ? w.replace(/([^s])s$/, '$1') : w);
const words = (t) => plain(t).split(' ').filter((w) => w && !STOP.has(w) && !(/(?:ing|ed)$/.test(w) && STOP.has(stem(w)))).map(stem);
const STOP = new Set('a an the of for and or to in on with my our your their his her where who that which people website websites site sites page pages app apps platform platforms web online create build make want need like any from by is are it be can new best company business brand home get find book buy sell service services world big small one old good use using customers users india indian mumbai delhi pune bangalore bengaluru chennai kolkata hyderabad goa jaipur london york paris berlin dubai my online near shop store'.split(' '));
let index; const indexed = () => (index ??= trades().map((t) => ({ t, name: words(t.name), id: words(t.id), phrases: t.words.map((w) => [plain(w), words(w)]), sites: t.sites.map((s) => plain(s.n)) })));
let rare; const weight = (w) => { if (!rare) { rare = {}; for (const x of indexed()) for (const k of new Set([...x.name, ...x.id, ...x.phrases.flatMap(([, p]) => p)])) rare[k] = (rare[k] || 0) + 1; } return 1 / Math.sqrt(rare[w] || 1); };

/** “Instamart” is enough for Swiggy Instamart: a part of a name counts when only one trade has it. */
let parts; const partOf = (w) => { if (!parts) { parts = {}; for (const x of indexed()) for (const n of x.sites) for (const k of n.split(' ')) if (k.length > 4 && n.includes(' ') && !STOP.has(k)) (parts[k] ??= new Set()).add(x.t.id); for (const x of indexed()) for (const k of [...x.name, ...x.id, ...x.phrases.flatMap(([, p]) => p)]) delete parts[k]; } return parts[w]?.size === 1 ? [...parts[w]][0] : null; };

/** The trades a sentence is about, best first. Naming a leading site counts as naming its trade. */
export function tradesOf(text, most = 3) {
  const q = plain(text), have = new Set(words(text)); if (!q) return []; const exact = trades().find((t) => t.id === String(text).trim().toLowerCase()); if (exact) return [exact];
  const named = q.split(' ').map(partOf).filter(Boolean), got = indexed().map((x) => { let s = named.includes(x.t.id) ? 1.6 : 0; const part = (l, k) => { const u = [...new Set(l)]; if (!u.length) return 0; const all = u.reduce((a, w) => a + weight(w), 0), hit = u.filter((w) => have.has(w)).reduce((a, w) => a + weight(w), 0); return hit === all ? k * (1 + Math.min(u.length, 3) * .35) * Math.max(.45, weight(u[0])) : k * .3 * (hit / all) * hit; };
    s += Math.max(part(x.name, 3), part(x.id, 3)); s += Math.max(0, ...x.phrases.map(([p, l]) => (p.includes(' ') && ` ${q} `.includes(` ${p} `) ? 4.6 : part(l, 2.6)))); if (x.sites.some((n) => n.length > 2 && ` ${q} `.includes(` ${n} `))) s += 1.4 + (x.sites.slice(0, 3).some((n) => ` ${q} `.includes(` ${n} `)) ? .5 : 0); return [s, x.t]; }).filter(([s]) => s > 1.05).sort((a, b) => b[0] - a[0]);
  const out = got.filter(([s]) => s > got[0][0] * .55).slice(0, most).map(([, t]) => t); if (out.length && got[0][0] > 2.2) return out;
  for (const [say, ids] of SAYS) if (say.test(q)) for (const id of ids) { const t = trades().find((x) => x.id === id); if (t && !out.includes(t)) out.push(t); }
  return out.slice(0, most);
}
export function trade(text) { const t = tradesOf(text, 1)[0]; if (!t) throw new Error(`No trade here sounds like "${text}". Say it another way, or see them all: antislop sites`); return t; }

/** A name that somebody in the list goes by: where to see it. */
export function siteOf(name) { const q = plain(name).replace(/ (?:com|in|co uk|org)$/, ''); for (const t of trades()) for (const s of t.sites) if (plain(s.n) === q || plain(new URL(s.u).hostname.replace(/^www\./, '').split('.')[0]) === q) return { ...s, trade: t }; return null; }

const lands = new Intl.DisplayNames(['en'], { type: 'region' }), where = (c) => (c === 'world' ? '' : ` (${lands.of(c)})`);
/** Their own country first, when they say it; the measure of the trade stays on top. */
export const inOrder = (t, land) => (land ? [...t.sites.slice(0, 2), ...t.sites.slice(2).sort((a, b) => (b.c === land) - (a.c === land))] : t.sites);
const near = (t) => { const ids = NEAR.find((l) => l[0] === t.id)?.slice(1) || [], l = ids.map((id) => trades().find((x) => x.id === id)).filter(Boolean); return l.length ? `\n\nNext door: ${l.map((x) => `${x.name.toLowerCase()} (${x.sites.slice(0, 3).map((s) => s.n).join(', ')}): antislop sites ${x.id}`).join('; ')}` : ''; };
export function tradeText(t, { land, short } = {}) {
  const l = inOrder(t, land).map((s) => `  ${s.n}${where(s.c)}  ${s.u}\n      ${s.shut ? 'known for' : 'look at'}: ${s.see}`).join('\n') + (t.sites.some((s) => s.shut) ? '\n\n“Known for” means the site would not open for our machine: nobody looked at it, so open it yourself.' : '');
  if (short) return `Who the trade measures itself against (${t.name.toLowerCase()}):\n${l}`;
  return `${t.name}\n\nThe visitor asks: ${t.asks.join(' ')}\nExpected, so keep it: ${t.all}\nWorth reaching for: ${t.best}\n\n${l}${near(t)}\n\nOpen at least three, one of them from outside the first two. Then: antislop like "${t.sites[0].n}" --for layout\nTake how it works, never the name, logo, words or pictures. What they all share is expected; what they all look like is what to leave.`;
}
export const tradesList = () => `${world().groups.map((g) => `${g.name}\n${g.trades.map((t) => `  ${t.id.padEnd(22)} ${t.sites.slice(0, 4).map((s) => s.n).join(', ')}`).join('\n')}`).join('\n\n')}\n\n${trades().length} trades, ${new Set(trades().flatMap((t) => t.sites.map((s) => s.u))).size} sites, looked at ${world().made}. One in full: antislop sites charting, or in your words: antislop sites "sell old phones". A country first: --in IN`;
