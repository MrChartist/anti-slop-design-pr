// The parts: finished behaviour that takes its whole appearance from the dealt tokens, so it never becomes a house style.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { direct, tokensFile } from './direct.mjs';

// Two places, because the MCP server is bundled into one file that sits elsewhere.
const DIR = ['../../assets/components/', '../skills/anti-slop-design-pro/assets/components/'].map((p) => new URL(p, import.meta.url)).find((u) => existsSync(u));
const FIELDS = ['id', 'title', 'use', 'not', 'motion', 'keys', 'picture', 'scene'];
const PICTURES = DIR && new URL('../pictures/', DIR);
/** Parts this project made itself and kept (antislop component keep). They come before ours when something is looked for. */
export const OWN_PARTS = '.antislop/parts';
export function readPart(src, name = 'part') {
  const head = /^<!--\r?\n([\s\S]*?)\r?\n-->\r?\n/.exec(src); if (!head) throw new Error(`${name} has no header comment. It begins with <!--, then a line each: id, title, use, not, motion, keys, then -->.`);
  const c = Object.fromEntries(FIELDS.map((k) => [k, (new RegExp(`^${k}: (.+?)\\r?$`, 'm').exec(head[1]) || [])[1]])); return { ...c, src, html: src.slice(head[0].length) };
}
let all;
/** Every part with its header fields and its html (header comment removed). */
export function components() {
  if (all) return all; const own = join(process.cwd(), OWN_PARTS), mine = existsSync(own) ? readdirSync(own).filter((f) => f.endsWith('.html')).sort().map((f) => ({ ...readPart(readFileSync(join(own, f), 'utf8'), f), own: true })) : [];
  return (all = [...mine, ...readdirSync(DIR).filter((f) => f.endsWith('.html')).sort().map((f) => readPart(readFileSync(new URL(f, DIR), 'utf8'), f)).filter((c) => !mine.some((m) => m.id === c.id))]);
}
export const component = (id) => { const c = components().find((x) => x.id === id); if (!c) throw new Error(`No part called "${id}". ${near(id)}`); return c; };
/** The parts that fit a few words, best first. Nobody has to read a list of a thousand. */
// What people call a kind of part, and what they say for a thing the parts call something else.
const SAID = [[/\bnav(?:igation|bar)?s?\b|\bmenu bar|\btop bar|\bsite menu/, 'nav'], [/\bhero\b|first screen|landing/, 'hero'], [/\bfooters?\b/, 'foot'], [/\bheaders?\b/, 'head'], [/\bbuttons?\b|\bcta\b/, 'btn'], [/\bforms?\b|sign.?up|check.?out|address|password|\bfields?\b/, 'form'], [/\blog.?in\b|sign.?in\b|\bsettings?\b|\baccount\b|\bprofile/, 'acc'], [/\bcharts?\b|\bgraphs?\b|\bplots?\b|\bdata\b|\bstatistics/, 'dat'], [/\bdashboards?\b|\boverview\b|\banalytics|\bwidgets?\b/, 'dash'], [/\bfilters?\b/, 'filter'], [/\bsearch/, 'find'], [/\bclocks?\b|\btimers?\b|\bcountdown/, 'clock'], [/\bcalendars?\b/, 'cal'], [/\bchat|\bassistant|\bmessag/, 'chat'], [/\bteam\b|\bpeople\b|\bstaff\b/, 'ppl'], [/\bvideo|\bplayer\b|\bmusic|\baudio|\bpodcast|\bgallery/, 'media'], [/\bdrop.?downs?\b|\bselect\b/, 'drop'], [/\bbackgrounds?\b/, 'ground'], [/\bcards?\b/, 'card'], [/\bshop|\bbasket|\bcart\b|\bproduct|\bdelivery|\btracking/, 'shop'], [/\bempty\b|no results?/, 'empty'], [/\bsliders?\b|\bswitch(?:es)?\b|\btoggles?\b|\bstepper/, 'ctl'], [/\bdialogs?\b|\bmodals?\b|\bpop.?ups?\b/, 'ask'], [/\bnotif|\btoasts?\b|\balerts?\b/, 'say'], [/\bshare\b|\bsocial\b/, 'soc'], [/\btabs?\b/, 'nav'], [/\bfeatures?\b/, 'feature'], [/\bloading|\bskeleton|\bprogress/, 'wait'], [/\bsection|\bfaq\b|\bquestions\b|\bpricing\b|\bprices?\b|\btimeline/, 'sec']];
const LIKE = [['timetable', 'schedule departure train bus programme times leave'], ['schedule', 'timetable programme week plan'], ['login', 'sign code password back account'], ['signin', 'sign code password account'], ['signup', 'join account email'], ['stock', 'price shares market'], ['share', 'price market'], ['crypto', 'price market money'], ['trading', 'price market money'], ['review', 'say customers stars praise'], ['testimonial', 'quote said voices'], ['pricing', 'price plans pay'], ['price', 'cost plans'], ['plan', 'price compare'], ['video', 'film play chapters'], ['music', 'song play listen'], ['opening', 'open hours today shut'], ['booking', 'pick day hour reserve seats'], ['book', 'pick day hour reserve'], ['reserve', 'pick day hour seats'], ['table', 'seats evening'], ['map', 'place walk route near'], ['location', 'map place walk'], ['faq', 'questions answers'], ['question', 'answer'], ['checkout', 'pay card address basket'], ['cart', 'basket bag'], ['payment', 'pay card'], ['tracking', 'parcel way delivery'], ['delivery', 'parcel way day'], ['weather', 'sun rain hours'], ['upload', 'drop picture file'], ['photo', 'picture'], ['image', 'picture'], ['gallery', 'pictures wall'], ['team', 'people who work'], ['staff', 'people who work'], ['newsletter', 'email letter'], ['subscribe', 'email letter'], ['contact', 'write call reach'], ['notification', 'notice bell'], ['health', 'body sleep steps'], ['fitness', 'body run steps'], ['energy', 'house battery kwh'], ['menu', 'dishes courses'], ['recipe', 'steps cook'], ['donate', 'give money'], ['calculator', 'slide costs save']];
/** Parts for what somebody says they need: their words first, then the kind they name, then words that mean the same. */
export function find(words, most = 8) {
  const said = String(words).toLowerCase(), root = (w) => w.replace(/(?:ies)$/, 'y').replace(/(?<=[a-z]{3})s$/, ''), split = (s) => s.split(/[^a-z0-9€]+/).filter((w) => w.length > 2 && !/^(?:the|and|for|with|that|this|from|some|part|section)$/.test(w)).map(root);
  const ask = split(said.replace(/\blog in\b/g, 'login').replace(/\bbook(?:ing)?\b(?= (?:a|an|in|the|time|day)\b)/, 'book')), kinds = new Set(SAID.filter(([re]) => re.test(said)).map(([, k]) => k)), also = [...new Set(LIKE.filter(([w]) => ask.includes(root(w))).flatMap(([, l]) => split(l)))].filter((w) => !ask.includes(w));
  // A word that few parts have says more than one that fits a hundred, and a whole word more than a beginning.
  const all = components(), fit = (text, w) => (new RegExp(`\\b${w}s?\\b`, 'i').test(text) ? 1 : new RegExp(`\\b${w}`, 'i').test(text) ? 0.4 : 0), worth = Object.fromEntries([...ask, ...also].map((w) => [w, Math.log((all.length + 1) / (1 + all.filter((c) => fit(`${c.id} ${c.title} ${c.use}`, w)).length))]));
  const mark = (c, l) => l.reduce((n, w) => n + worth[w] * (3 * fit(c.id.replaceAll('-', ' '), w) + 3 * fit(c.title, w) + 2 * fit(c.use, w) - fit(c.not, w)), 0);
  const score = (c) => { const n = mark(c, ask) + 0.45 * mark(c, also), k = kinds.has(c.id.split('-')[0]) || (kinds.has('media') && /^med-/.test(c.id)); return (n + (k ? 9 : 0)) * (k && n > 0 ? 1.35 : 1) * (c.own ? 1.2 : 1); };
  const hits = all.map((c) => [score(c), c]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0] || a[1].id.length - b[1].id.length); return hits.slice(0, most).map(([, c]) => c);
}
const near = (id) => { const l = find(id.replaceAll('-', ' '), 5); return l.length ? `Close to it: ${l.map((x) => x.id).join(', ')}` : 'Look for one: antislop component find "price list"'; };
export const findText = (words) => { const l = find(words); return l.length ? `${l.map((c) => `${c.id}  ${c.title}${c.own ? ' (made here)' : ''}\n  use: ${c.use}\n  not: ${c.not}`).join('\n')}\n\nOne in full: antislop component ${l[0].id}` : `Nothing fits “${words}”. Say what people do with it: “choose a size”, “compare plans”.`; };
const KIND = { nav: 'navigation bars, menus', head: 'headers of pages', foot: 'footers', hero: 'first screens', sec: 'sections of a page', feature: 'what it does', card: 'cards', btn: 'buttons, calls to act', say: 'quotes, statements', page: 'whole pages', form: 'forms and fields', ctl: 'switches, sliders, choices', drop: 'dropdowns', ask: 'dialogs, questions', find: 'search', filter: 'filters', shop: 'shop, basket, paying', dash: 'dashboards', dat: 'charts, tables, figures', clock: 'clocks, timers', cal: 'calendars', chat: 'chat and assistants', soc: 'social posts, sharing', ppl: 'people, teams', team: 'teams', acc: 'accounts, sign-in', media: 'pictures, film, sound', move: 'motion effects', ground: 'backgrounds', wait: 'loading, empty, wrong', way: 'steps, tabs, paths', tiny: 'badges, tips, small things', float: 'things that float' };
/** What there is, on one screen. */
export function kindsText() {
  const n = {}; for (const c of components()) { const k = c.id.split('-')[0]; (n[KIND[k] ? k : 'other'] ??= []).push(c.id); }
  return `${components().length} parts. Say what you need: antislop component find "compare prices"\n\n${Object.keys(KIND).filter((k) => n[k]).map((k) => `  ${k.padEnd(8)} ${String(n[k].length).padStart(3)}  ${KIND[k]}`).join('\n')}\n  other    ${String(n.other?.length || 0).padStart(3)}  ${(n.other || []).slice(0, 12).join(', ')}…\n\nEvery one with when to use it is very long: antislop component all`;
}
export const listText = () => components().map((c) => `${c.id}  ${c.title}\n  use:    ${c.use}\n  not:    ${c.not}\n  motion: ${c.motion}`).join('\n\n');

/** The picture files a part needs, by name, and where they are on this disk. */
export const picturesOf = (c) => [...new Set(c.html.match(/pictures\/[\w-]+\.(?:webp|mp4)/g) || [])].map((p) => ({ name: p.slice(9), path: fileURLToPath(new URL(p.slice(9), PICTURES)) }));
/** Where the pictures of a part lie, said once, for whoever takes only its markup. */
export const picturesNote = (c) => { const l = PICTURES ? picturesOf(c) : []; return l.length ? `<!-- Its pictures are free to use (credits.json beside them). Copy into ./pictures/, or put your own there:\n${l.map((p) => `     ${p.path}`).join('\n')}\n-->` : ''; };
/** The same markup with its pictures inside it, for a page that has to stand alone. */
export const withPictures = (html) => html.replace(/pictures\/([\w-]+\.(webp|mp4))/g, (all, f, t) => `data:${t === 'mp4' ? 'video/mp4' : 'image/webp'};base64,${readFileSync(new URL(f, PICTURES)).toString('base64')}`);

/** One page holding the chosen parts (names, or parts themselves), dressed in one dealt direction. */
export function componentsPage(ids, brief = {}) {
  const d = direct({ subject: 'A repair shop that fixes bicycles the same day for people who ride to work', mode: 'operate', material: ['data', 'words'], count: 1, ...brief }).directions[0];
  const list = ids?.length ? ids.map((x) => (typeof x === 'string' ? component(x) : x)) : components();
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Parts in ${d.voice.display}</title>
<style>
${tokensFile(d)}
*{box-sizing:border-box}
body{margin:0;background:var(--ground);color:var(--ink);font:var(--text-2)/1.5 var(--font-body);padding:var(--space-4) max(var(--space-3),4vw) var(--space-6)}
main{display:grid;gap:var(--space-6);max-width:68rem}main:has(>.whole){margin-inline:auto}
main>section{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--space-3);align-content:start}
.about{margin:0;color:var(--muted);max-width:60ch}
main>.whole{margin-inline:calc(50% - 50vw)}main>.whole>.about{padding-inline:max(var(--space-3),4vw)}
body>h1{font:var(--display-weight) var(--text-4)/1.05 var(--font-display);font-stretch:var(--display-stretch);letter-spacing:var(--display-tracking);margin:0 0 var(--space-5)}
</style></head><body>
<h1>${list.length === 1 ? list[0].title : `${list.length} parts, one set of tokens`}</h1>
<main>
${list.map((c) => `<section id="part-${c.id}"${/^(hero|page)-/.test(c.id) ? ' class="whole"' : ''}><p class="about"><b>${c.title}.</b> For ${c.use}.</p>\n<div>\n${withPictures(c.html)}</div></section>`).join('\n')}
</main></body></html>`;
}
