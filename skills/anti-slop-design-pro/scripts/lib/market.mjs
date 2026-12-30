// Market colours: buyers and sellers, up and down. Here colour carries the meaning, so it is worked out, held apart from
// the brand and the warnings, and never left alone. Where it comes from:
//   red rises in China, Japan and Taiwan  https://www.benzinga.com/general/education/21/10/23258001/did-you-know-you-dont-want-to-be-in-the-green-if-youre-trading-in-china-japan-or-taiwan
//   and in Korea                          https://view.asiae.co.kr/en/article/2026071309151503447
//   5 to 8 in 100 men cannot tell red from green well; hollow candles for up, solid for down  https://developer.android.com/stories/apps/futu
import { hex, lch, rgbToOklch } from './color.mjs';
import { triple } from './scheme.mjs';

const MARKET = /\b(trad(?:e|es|ing) (?:crypto|stocks?|shares|futures|options|forex|currenc\w+)|traders?|trading|crypto\w*|bitcoin|stock (?:market|exchange|broker\w*)|stocks|equit(?:y|ies) (?:desk|market|broker)|brokers?\b(?=.*\b(?:stock|share|trad|market|invest))|forex|order book|candlesticks?|futures|perpetuals?|options chain|mutual funds?|portfolio tracker|watchlist)\b/i;
export const isMarket = (text) => MARKET.test(text) && !/\b(trading cards?|fair trade|trade school|tradespeople|laughing stock|rolling stock|(?:used|car|horse|fur|spice|antiques?) (?:\w+ )?traders?)\b/i.test(text);
const RED_UP = { CN: 'China', JP: 'Japan', KR: 'Korea', TW: 'Taiwan' }, SAID = [['CN', /\b(china|chinese|shanghai|shenzhen)\b/i], ['JP', /\b(japan\w*|tokyo)\b/i], ['KR', /\b(korean?|seoul)\b/i], ['TW', /\b(taiwan\w*|taipei)\b/i]];
export const redUp = (text) => SAID.find(([, re]) => re.test(text))?.[0] || null;

const lab = ([r, g, b]) => { const { l, c, h } = rgbToOklch([r, g, b]), a = (h * Math.PI) / 180; return [l, c * Math.cos(a), c * Math.sin(a)]; };
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => { const x = Math.min(1, Math.max(0, v)); return x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055; };
// Full red-blind and green-blind sight, after Machado, Oliveira and Fernandes (2009).
const SIGHT = { red: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]], green: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]] };
const seen = (rgb, m) => { const c = rgb.map(lin); return m.map((row) => gam(row[0] * c[0] + row[1] * c[1] + row[2] * c[2])); };
const gap = (a, b) => { const [p, q] = [lab(a), lab(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) * 100; };
/** How far apart two colours are (0 to about 100): for everybody, and for whoever sees them closest. Rgb from 0 to 1. */
export const apart = (a, b) => ({ all: gap(a, b), least: Math.min(gap(a, b), ...Object.values(SIGHT).map((m) => gap(seen(a, m), seen(b, m)))) });

/** Up and down as fill, ink on it, and text on the page. A green that leans to blue and a red that leans to orange stay two colours for everybody. */
export function marketColours(tokens, { land = null } = {}) {
  const dark = lch(tokens.ground).l < 0.55, one = (h, c, l) => triple(hex({ l, c, h }), tokens);
  const go = one(166, dark ? 0.15 : 0.13, dark ? 0.8 : 0.53), stop = one(dark ? 25 : 29, dark ? 0.17 : 0.21, dark ? 0.68 : 0.58), east = !!land;
  return { up: east ? stop : go, down: east ? go : stop, east };
}
export const marketTokens = (tokens, o) => { const { up, down } = marketColours(tokens, o); return { up: up.fill, 'up-ink': up.ink, 'up-text': up.text, down: down.fill, 'down-ink': down.ink, 'down-text': down.text }; };

export const marketText = (land) => [
  `Market colours (this is about buying and selling): ${land ? `red is up and green is down, as people in ${RED_UP[land]} read it` : 'green is up and buying, red is down and selling'}. In China, Japan, Korea and Taiwan red is up, so ask where they trade, and offer the switch. The tokens are --up and --down, each with -ink (words on it) and -text (words on the page).`,
  '  - One pair, one meaning, everywhere: the two order buttons, the two sides of the order book, candles, results. Buyers and sellers can be told apart from two metres away.',
  '  - Nobody else gets these two. The brand, links, the chosen tab and the chart’s own lines are neutral or a third colour. A warning, such as close to liquidation, is a third colour with a word: a falling price is not an error.',
  '  - Never the colour alone: + and − on every figure, the word on the button, sellers above and buyers below, hollow candles for up and solid for down. In grey it still reads.',
  '  - Full strength for what is pressed or decided, a pale tint of it for areas such as depth. Pale on both sides, or both sides brown and grey, is no difference.',
  '  - A long that is losing: the word long keeps its side, the result is red. Side and result are two facts, so give them two places.',
  '  - The button that sends the order wears the side it sends, and says it: “Buy 0.5 BTC”. Changing side changes the whole ticket at once.',
];

/** Read in the page. What the two sides are painted in, and results that are said by colour only. */
export function readMarket() {
  const seen = (e) => e.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) && e.getBoundingClientRect().width > 4, c2 = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (v) => { c2.clearRect(0, 0, 1, 1); c2.fillStyle = '#000'; c2.fillStyle = v; c2.fillRect(0, 0, 1, 1); const d = c2.getImageData(0, 0, 1, 1).data; return d[3] < 40 ? null : [d[0] / 255, d[1] / 255, d[2] / 255]; };
  const fill = (e) => { const s = getComputedStyle(e), g = s.backgroundImage.match(/(?:rgba?|oklch|oklab|color)\([^()]*\)/); return rgb(s.backgroundColor) || (g && rgb(g[0])); };
  const word = (e) => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ');
  const keys = [...document.querySelectorAll('button,a[role=button],[role=tab],[role=radio],label')].filter(seen).map((e) => ({ w: word(e), bg: fill(e), fg: rgb(getComputedStyle(e).color), y: e.getBoundingClientRect().top, x: e.getBoundingClientRect().left, on: ['true', 'page'].includes(e.getAttribute('aria-pressed') || e.getAttribute('aria-selected') || e.getAttribute('aria-checked') || '') || !!e.querySelector('input:checked') })).filter((k) => k.w && k.w.length < 40);
  const sides = [['buy', 'sell'], ['long', 'short'], ['bid', 'ask']].map(([a, b]) => { const f = (w) => keys.filter((k) => new RegExp(`^(?:${w})(?:ing)?\\b`, 'i').test(k.w)); return [f(a), f(b)]; }).filter(([a, b]) => a.length && b.length).map(([a, b]) => { let best; for (const p of a) for (const q of b) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (!best || d < best.d) best = { d, a: p, b: q }; } return best; });
  const bare = []; const w = document.createTreeWalker(document.body, 4); while (w.nextNode() && bare.length < 200) { const t = w.currentNode.textContent.trim(), e = w.currentNode.parentElement; if (!/^[^\w+\-−–▲▼↑↓]*[\d.,]+\s*%$/.test(t) || !e || !seen(e)) continue; const c = rgb(getComputedStyle(e).color); if (c) bare.push({ t, c, near: (e.closest('li,tr,p,div,td,button')?.innerText || '').slice(0, 80) }); }
  return { sides: sides.map(({ a, b }) => ({ a, b })), bare };
}
const colourful = (c) => { const o = rgbToOklch(c); return o.c > 0.07 ? o : null; }, hot = (h) => h < 50 || h > 340, cool = (h) => h > 125 && h < 185;
export function marketFaults({ sides, bare }) {
  const out = [];
  for (const { a, b } of sides) {
    const pa = [a.bg, a.fg].filter((c) => c && colourful(c)), pb = [b.bg, b.fg].filter((c) => c && colourful(c)), said = `“${a.w}” and “${b.w}”`;
    if (!pa.length && !pb.length) out.push(`${said} are both without a colour of their own: buyers and sellers are told apart by reading. Give each side its colour (--up, --down) and keep the word`);
    else if (pa.length && pb.length) { const d = apart(pa[0], pb[0]); if (d.all < 12) out.push(`${said} wear nearly the same colour (${d.all.toFixed(0)} apart; 25 or more is clear)`); else if (d.least < 9) out.push(`${said} are one colour for somebody who does not see red and green (${d.least.toFixed(0)} apart). Lean the green to blue and make one darker, or take blue and orange`); }
  }
  const mute = bare.filter((x) => { const o = colourful(x.c); return o && (hot(o.h) || cool(o.h)) && !/[+\-−–▲▼↑↓]|\b(?:up|down|gain|loss|lost|rise|fall|from|to|away|left|below|above)\b/i.test(x.near); });
  if (mute.length) out.push(`${mute.length === 1 ? 'a change is' : `${mute.length} changes are`} said by colour only: “${mute[0].t}” has no + or − and no word beside it`);
  return out;
}
