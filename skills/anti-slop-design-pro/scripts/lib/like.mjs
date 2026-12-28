// References: sites, companies or pictures the person likes, and which part of each they like.
// "Like Apple" is five different wishes. Asking which one is the difference between learning from a page and copying it.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { HOUSES, house } from './houses.mjs';
import { siteOf } from './world.mjs';
import { VOICES } from './voices.mjs';

export const PARTS = { colour: 'colours and their jobs', type: 'typefaces and sizes', shape: 'corners, lines and spacing', motion: 'how things move and answer', layout: 'how the first screen is arranged', feel: 'the mood, the voice, the nerve' };
const MEASURED = ['colour', 'type', 'shape', 'motion'], FILE = '.antislop/references.json', PICS = '.antislop/references';

// A public page where the look can be seen. Front doors are often a login or an empty feed.
const DOORS = { youtube: 'https://www.youtube.com/@YouTube/videos', spotify: 'https://www.spotify.com', netflix: 'https://www.netflix.com', airbnb: 'https://www.airbnb.com', stripe: 'https://stripe.com', linear: 'https://linear.app', notion: 'https://www.notion.com', figma: 'https://www.figma.com', duolingo: 'https://www.duolingo.com', vercel: 'https://vercel.com', framer: 'https://www.framer.com', nike: 'https://www.nike.com', govuk: 'https://www.gov.uk', 'gov.uk': 'https://www.gov.uk', apple: 'https://www.apple.com', ios: 'https://www.apple.com/ios/', macos: 'https://www.apple.com/macos/', google: 'https://about.google', microsoft: 'https://www.microsoft.com', ibm: 'https://www.ibm.com', github: 'https://github.com', atlassian: 'https://www.atlassian.com', adobe: 'https://www.adobe.com' };

const at = (cwd, f = FILE) => join(cwd, f), PICTURE = /\.(?:png|jpe?g|webp)$/i;
const known = (what) => { const q = what.toLowerCase().trim(); return HOUSES.find((h) => h.id === q || new RegExp(`^(?:${h.aka})$`, 'i').test(q)); };
export const readLikes = (cwd = process.cwd()) => { try { const l = JSON.parse(readFileSync(at(cwd), 'utf8')); return Array.isArray(l) ? l : []; } catch { return []; } };
const save = (l, cwd) => { mkdirSync(dirname(at(cwd)), { recursive: true }); writeFileSync(at(cwd), `${JSON.stringify(l, null, 2)}\n`); };

export function partsIn(text) {
  if (!text || /^(?:all|everything|the look)$/i.test(text.trim())) return Object.keys(PARTS);
  const want = text.toLowerCase().split(/[\s,+&]+|\band\b/).filter(Boolean).map((w) => ({ color: 'colour', colors: 'colour', colours: 'colour', font: 'type', fonts: 'type', typography: 'type', corners: 'shape', spacing: 'shape', animation: 'motion', animations: 'motion', movement: 'motion', composition: 'layout', structure: 'layout', mood: 'feel', vibe: 'feel', tone: 'feel' })[w] || w), bad = want.filter((w) => !PARTS[w]);
  if (bad.length) throw new Error(`"${bad.join(', ')}" is not something to take. Use: ${Object.keys(PARTS).join(', ')}, or all.`); return [...new Set(want)];
}

/** Where to look for a name, an address or a file. */
export function doorOf(what) {
  if (/^(?:https?|file):/.test(what)) return what; if (existsSync(resolve(what))) return resolve(what);
  const q = what.toLowerCase().trim(), h = known(what), key = h?.id || q.replace(/^www\./, '').replace(/\.com$/, ''); if (DOORS[key]) return DOORS[key];
  if (/^[\w-]+(?:\.[\w-]+)+(?:\/\S*)?$/.test(q)) return `https://${q}`;
  const s = siteOf(q); if (s) return s.u;
  throw new Error(`I do not know where to see "${what}". Give the address, or a picture of it.`);
}

async function photograph(url, base, moves) {
  const { findPlaywright } = await import('./look.mjs'), pw = await findPlaywright(), b = await pw.chromium.launch();
  try { return (await Promise.all([['desktop', { viewport: { width: 1440, height: 900 } }], ['phone', { ...(pw.devices?.['Pixel 7'] || {}), viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]].map(async ([n, o]) => { try { const p = await (await b.newContext(o)).newPage(); await p.goto(url, { waitUntil: 'load', timeout: 25000 }); await p.waitForTimeout(1500); await (await import('./adopt.mjs')).quiet(p); const f = `${base}-${n}.png`; await p.screenshot({ path: f }); if (!moves || n === 'phone') return f;
    // Movement does not show in one picture: six more, going down the page, a third of a second apart.
    const all = [f]; for (let i = 1; i <= 6; i++) { await p.mouse.wheel(0, 420); await p.waitForTimeout(330); const g = `${base}-moving-${i}.png`; await p.screenshot({ path: g }); all.push(g); } return all; } catch { return null; } }))).flat().filter(Boolean); } finally { await b.close(); }
}

export async function addLike(what, { parts, why, cwd = process.cwd() } = {}) {
  const take = partsIn(parts), door = doorOf(what), h = known(what); mkdirSync(at(cwd, PICS), { recursive: true });
  const local = !/^\w+:/.test(door), id = h?.id || (local ? basename(door, extname(door)) : /^[\w .-]+$/.test(what) && !what.includes('.') ? what : new URL(door).hostname.replace(/^www\./, '').split('.')[0] || 'page').toLowerCase().replace(/[^a-z\d]+/g, '-');
  const e = { id, from: door, take, ...(why && { why }), added: new Date().toISOString().slice(0, 10) }, notes = [];
  if (PICTURE.test(door)) { const f = at(cwd, `${PICS}/${id}${extname(door)}`); if (resolve(f) !== door) copyFileSync(door, f); e.shots = [f]; e.system = null; }
  else {
    const jobs = [photograph(/^\w+:/.test(door) ? door : new URL(`file://${door}`).href, at(cwd, `${PICS}/${id}`), /motion/.test(String(take)))];
    if (h) e.system = h.id; else jobs.push(import('./adopt.mjs').then(({ adopt }) => adopt(door, { name: id })).then((g) => { const f = `.antislop/houses/${g.id}.json`; mkdirSync(dirname(at(cwd, f)), { recursive: true }); writeFileSync(at(cwd, f), `${JSON.stringify(g, null, 2)}\n`); e.system = f; }, (x) => { e.system = null; notes.push(x.message); }));
    [e.shots] = await Promise.all(jobs); if (!e.shots.length) { if (!e.system) throw new Error(`Could not open ${door}. ${notes[0] || ''} Save a picture of it and give that instead.`); notes.push('No picture could be taken. Open the site yourself.'); }
  }
  e.shots = (e.shots || []).map((f) => relative(cwd, f)); save([e, ...readLikes(cwd).filter((x) => x.id !== id)].slice(0, 8), cwd); return { ...e, notes };
}
export function dropLike(id, cwd = process.cwd()) { const l = readLikes(cwd), hit = l.find((x) => x.id === id); if (!hit) throw new Error(`No reference called "${id}".`); save(l.filter((x) => x !== hit), cwd); return hit; }

/** What the dealer can wear: which measured part comes from whom. The first named wins a part two of them offer. */
export function worn(likes, cwd = process.cwd()) {
  const out = {}; for (const part of MEASURED) { const l = likes.find((x) => x.take.includes(part) && x.system && x.take.length < 6) || likes.find((x) => x.take.includes(part) && x.system); if (!l) continue; const own = /\.json$/.test(l.system), h = house(own ? at(cwd, l.system) : l.system);
    // A face you cannot have is not a reference you can wear: use what that page itself falls back to.
    const free = (f) => VOICES.some((v) => [v.display.family, v.body.family].includes(f.family)) || /^(?:-apple-system|system-ui|Roboto|Inter|Arial|Helvetica|Georgia)$/i.test(f.family) ? f : { ...f, family: f.fallback.split(',')[0].replace(/["']/g, '').trim(), fallback: f.fallback.split(',').slice(1).join(',').trim() || 'sans-serif' };
    out[part] = { id: l.id, house: own && part === 'type' ? { ...h, display: free(h.display), body: free(h.body) } : h }; }
  return Object.keys(out).length ? out : null;
}

export const askText = (use) => `No references yet. Ask before designing, in one message:

  "Name one to three sites, apps or pictures you like: Apple, Google, YouTube, a competitor, anything. For each, what do you like: the colours, the type, the shapes, the way it moves, the layout, or the feel?"
${use ? `\nIf they have none, offer these for this kind of page (${use.name.toLowerCase()}): ${use.study.join(', ')}. Say what is good in each, and let them choose.` : '\nIf they have none, `antislop use <kind>` names good ones to offer.'}
Also offer one from outside their trade. The best ideas usually come from there.

  antislop like apple --for motion
  antislop like youtube --for "colour, layout" --why "the pictures do the talking"
  antislop like https://a-site-they-love.com
  antislop like ./a-screenshot.png --for feel`;

export function likeText(l) {
  return `${l.map((e) => `${e.id}  take: ${e.take.length === 6 ? 'the whole look' : e.take.map((p) => PARTS[p]).join('; ')}${e.why ? `\n  they said: ${e.why}` : ''}\n  from ${e.from}${e.system ? '' : '  (picture only: read the colours and type off it by eye)'}\n  look at: ${(e.shots || []).join('  ') || 'open it yourself'}`).join('\n\n')}

Open every picture before designing, and write one line for each: what would you still recognise with the logo covered? Take that idea, not the page. ${l.length > 1 ? 'One of them leads; the others lend one part each. ' : ''}Never their logo, name, words, photographs or fonts, and never a page someone could take for theirs.`;
}
