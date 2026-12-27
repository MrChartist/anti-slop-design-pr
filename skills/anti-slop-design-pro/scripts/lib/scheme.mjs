// How many colours a page has, and what each is for. Dealt like everything else, so no page is forced into one colour
// and none is forced out of it. Every colour comes as three: the fill, the ink that reads on it, and itself as readable text.
import { hex, lch, solve, contrast, hueDist, hueName } from './color.mjs';

export const SCHEMES = [
  { id: 'one', n: 1, name: 'One colour', tags: ['plain', 'civic', 'news', 'read', 'publishing', 'finance'],
    say: 'One colour, and everything else steps back for it.', jobs: ['whatever matters most'] },
  { id: 'pair', n: 2, name: 'Two equals', tags: ['bold', 'sport', 'product', 'retail', 'trade', 'property', 'transport', 'tech'],
    say: 'Two colours of the same importance, far apart. They meet at an edge and neither is the garnish.', jobs: ['the place', 'the thing in it'] },
  { id: 'neighbours', n: 3, name: 'Neighbours', tags: ['fashion', 'craft', 'home', 'food', 'warm', 'health', 'music', 'night'],
    say: 'Three colours that sit side by side on the wheel, far apart in lightness. Red on pink on orange: rich, and never a rainbow.', jobs: ['the large area', 'the shape on it', 'the spark'] },
  { id: 'chord', n: 3, name: 'Three with jobs', tags: ['product', 'education', 'community', 'local', 'event', 'tool', 'health', 'industrial'],
    say: 'Three unrelated colours, one for each kind of thing on the page: where you are, what you do, what you get.', jobs: ['where you are', 'what you do', 'what you get'] },
  { id: 'full', n: 5, name: 'Full set', tags: ['kids', 'play', 'india', 'culture', 'food', 'event', 'transport', 'data', 'education', 'logistics', 'community'],
    say: 'Five colours: one deep, one bright, one pale and two strong. Each belongs to one kind of thing, everywhere it appears.', jobs: ['the first kind', 'the second', 'the third', 'the fourth', 'the fifth'] },
];

// Lightness and strength by role. Hues keep the lightness at which they are most themselves: yellow bright, blue deep.
const best = (h) => 0.60 + 0.26 * Math.max(0, Math.cos(Math.min(1, hueDist(h, 98) / 70) * (Math.PI / 2))) - 0.07 * Math.max(0, 1 - hueDist(h, 265) / 50);
const ROLE = { strong: (h) => ({ l: best(h), c: 0.19 }), deep: (h) => ({ l: hueDist(h, 95) < 40 ? 0.42 : 0.35, c: 0.11 }), bright: (h) => ({ l: Math.max(0.76, best(h) + 0.06), c: 0.17 }), pale: () => ({ l: 0.9, c: 0.07 }) };
const OFFSETS = { one: [[0]], neighbours: [[0, 34, -28], [0, -36, 30], [0, 40, 72]], chord: [[0, null, 85], [0, null, -70], [0, null, 60]], full: [[0, null, 62, -48, 115], [0, null, 48, 100, -80], [0, null, -60, 80, 130]] };
const CAST = { one: ['strong'], pair: ['strong', 'strong'], neighbours: ['strong', 'pale', 'bright'], chord: ['strong', 'strong', 'bright'], full: ['strong', 'strong', 'bright', 'pale', 'deep'] };
const violet = (h) => h > 272 && h < 316;

/** A given colour as fill, ink and text for this page. The fill never changes; the other two are solved. */
export function triple(fill, tokens, job = '') {
  const c = lch(fill); let on = [hex({ l: 0.17, c: Math.min(0.05, c.c * 0.4), h: c.h }), hex({ l: 0.99, c: 0.01, h: c.h })].sort((a, b) => contrast(b, fill) - contrast(a, fill))[0];
  if (contrast(on, fill) < 4.8) on = contrast('#000000', fill) > contrast('#ffffff', fill) ? '#000000' : '#ffffff'; // one of the two always clears 4.5
  const dark = lch(tokens.ground).l < 0.55; let t = { ...c }; const ok = (x) => contrast(hex(x), tokens.ground) >= 4.55 && contrast(hex(x), tokens.surface) >= 4.55;
  for (let i = 0; i < 200 && !ok(t); i++) t = { ...t, l: t.l + (dark ? 0.005 : -0.005) }; if (!ok(t)) t = lch(tokens.ink);
  return { fill, ink: on, text: hex(t), name: hueName(c.h), job };
}

/** The colours of one dealt page. `rand` is a seeded roll, so the same brief gives the same set. */
export function colours(scheme, hue, accent, tokens, rand = () => 0.3) {
  const list = OFFSETS[scheme.id] || [[0, null]], offs = list[Math.floor(rand() * list.length)], g = lch(tokens.ground), got = [];
  offs.forEach((o, i) => {
    let h = o === null ? accent : (hue + o + 360) % 360; if (scheme.n <= 3 && violet(h) && i) h = h < 294 ? 262 : 330;
    for (let k = 0; k < 8 && got.some((x) => hueDist(x.h, h) < (scheme.id === 'neighbours' ? 18 : 28)); k++) h = (h + 23) % 360;
    // On a page that is itself a colour, the first of the set is that colour's other end, or it would vanish.
    const role = !i && g.c > 0.05 ? (g.l > 0.55 ? 'deep' : 'bright') : CAST[scheme.id][i]; let c = { ...ROLE[role](h), h };
    // A fill that melts into the page is not there. Step it away from the ground until it is.
    for (let k = 0; k < 60 && contrast(hex(c), tokens.ground) < (CAST[scheme.id][i] === 'pale' ? 1.25 : 1.6) && (hueDist(c.h, g.h) < 45 || g.c < 0.05); k++) c = { ...c, l: c.l + (g.l > 0.6 ? -0.01 : 0.01) };
    got.push(c);
  });
  return got.map((c, i) => triple(hex(c), tokens, scheme.jobs[i]));
}

/** Good, careful, wrong: readable as text on both the page and its panels. Never one of the page's own colours. */
export function states(tokens) {
  const dark = lch(tokens.ground).l < 0.55; const s = (h, c) => triple(hex({ l: dark ? 0.8 : 0.5, c, h }), tokens).text; return { good: s(150, 0.13), careful: s(72, 0.12), wrong: s(27, 0.18) };
}
export const colourTokens = (list, st) => Object.fromEntries([...list.flatMap((c, i) => [[`color-${i + 1}`, c.fill], [`color-${i + 1}-ink`, c.ink], [`color-${i + 1}-text`, c.text]]), ...Object.entries(st)]);
