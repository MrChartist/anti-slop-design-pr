// The mark of On Purpose, in every size and place it is needed.
//   node tools/brand.mjs           draws docs/img/brand/ and the plugin's picture
//   node tools/brand.mjs --share   photographs the finished guide for the picture people see when they share a link
//
// An O of four pieces, all leaning to one point, and one of them chosen. Everything calm, one thing on purpose.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const INK = '#12171d', CHOSEN = '#f0503f';
const f = (n) => String(+n.toFixed(2)), ring = (x, y, r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0z`, U = Math.SQRT1_2;
// n rings, T thick on one side and t on the other, an even gap between them; what is left in the middle is the chosen one.
const lean = (n, T, t, gap, k = .86) => { let x = 50, y = 50, r = 48, d = ''; for (let i = 0; i < n; i++) { const s = (T - t) / 2, q = r - (T + t) / 2; d += ring(x, y, r) + ring(x += U * s, y -= U * s, q); r = q - gap; T *= k; } return { d, dot: [x, y, r].map(f) }; };
const FULL = lean(3, 14, 3.6, 3.8, .84), SMALL = lean(1, 27, 9, 9);
// Below 40 pixels the thin gaps close, so there the mark has two pieces.
export const mark = ({ small = false, ink = 'currentColor', chosen = CHOSEN } = {}) => { const m = small ? SMALL : FULL; return `<path fill="${ink}" fill-rule="evenodd" d="${m.d}"/><circle fill="${chosen}" cx="${m.dot[0]}" cy="${m.dot[1]}" r="${m.dot[2]}"/>`; };
const svg = (inner, box = '0 0 100 100', more = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"${more}><title>On Purpose</title>${inner}</svg>\n`;

// The icon with light on it: the same four pieces as shallow bowls.
const tile = (dark, full) => { const G = dark ? ['#2a313b', '#07090c'] : ['#ffffff', '#dfe4ea'], C = dark ? [['#ffffff', '#c3cbd5'], ['#f3f6f9', '#aab4c0'], ['#e4e9ee', '#8f9ba9']] : [['#3b4552', '#0c1016'], ['#566171', '#19202a'], ['#7d8a9a', '#323c49']], all = [...C, ['#ff9470', '#e23a45']]; let x = 50, y = 50, r = 48, T = 17; const discs = all.map((_, i) => { const o = [x, y, r]; const s = (T - 4.8) / 2; x += U * s; y -= U * s; r -= (T + 4.8) / 2; T *= .84; return o; });
  return svg(`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${G[0]}"/><stop offset="1" stop-color="${G[1]}"/></linearGradient><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="-1.500" dy="2.600" stdDeviation="2.600" flood-opacity="${dark ? .38 : .46}"/></filter>${all.map(([a, b], i) => `<linearGradient id="c${i}" x1=".85" y1=".08" x2=".15" y2=".95"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}</defs><rect width="160" height="160"${full ? '' : ' rx="36"'} fill="url(#g)"/><g transform="translate(${full ? '34 34) scale(.92' : '26 26) scale(1.08'})">${discs.map(([x, y, r], i) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#c${i})" filter="url(#s)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r - .35)}" fill="none" stroke="#fff" stroke-opacity="${dark ? .5 : .3}" stroke-width=".7"/>`).join('')}</g>`, '0 0 160 160'); };

export const favicon = svg(`<style>path{fill:${INK}}@media(prefers-color-scheme:dark){path{fill:#fff}}</style>${mark({ small: true, ink: INK })}`);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { default: sharp } = await import('sharp'), root = new URL('../', import.meta.url), at = (p) => fileURLToPath(new URL(p, root)), B = 'docs/img/brand/'; mkdirSync(new URL(B, root), { recursive: true });
  if (process.argv.includes('--share')) {
    const { findPlaywright } = await import('../skills/anti-slop-design-pro/scripts/lib/look.mjs'), { chromium } = await findPlaywright(), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
    await p.goto(pathToFileURL(at('index.html')).href); await p.addStyleTag({ content: `.bar,.dock,.say .copy,.lens-name{display:none!important}.top{height:630px!important;min-height:0!important;padding-top:44px!important}.say{display:flex!important;align-items:center!important;gap:44px!important;padding-inline:48px!important;margin:0!important}.say>div{flex:1;min-width:0}h1{font-size:98px!important;flex:none}.say p{font-size:24px!important;line-height:1.35!important}` });
    await p.evaluate((m) => { document.querySelector('.say p').innerHTML = m + '<b>On Purpose</b><br>A design kit for people who build with AI. 929 working parts, and a check of the finished site.'; Object.assign(document.querySelector('.say p svg').style, { width: '46px', display: 'block', margin: '0 0 10px -7px' }); }, svg(mark({}), '0 0 100 100')); await p.waitForTimeout(3400); const shot = await p.screenshot(); await b.close(); await sharp(shot).resize(1200).jpeg({ quality: 86, mozjpeg: true }).toFile(at(`${B}share.jpg`)); console.log('wrote share.jpg');
  } else {
    const put = (n, s) => writeFileSync(at(B + n), s), png = (s, w, to, bg) => { const i = sharp(Buffer.from(s), { density: 600 }).resize(w); return (bg ? i.flatten({ background: bg }) : i).png({ compressionLevel: 9 }).toFile(at(to)); };
    put('mark.svg', svg(mark({ ink: INK }))); put('mark-on-dark.svg', svg(mark({ ink: '#fff' }))); put('mark-one-colour.svg', svg(mark({ chosen: 'currentColor' }))); put('mark-small.svg', svg(mark({ small: true, ink: INK }))); put('favicon.svg', favicon); put('icon.svg', tile(false)); put('icon-dark.svg', tile(true));
    await Promise.all([png(tile(false, true), 180, `${B}touch.png`), png(tile(false), 192, `${B}icon-192.png`), png(tile(false), 512, `${B}icon-512.png`), png(tile(false, true), 512, `${B}icon-maskable.png`), png(tile(false), 512, '.claude-plugin/icon.png'), png(favicon, 32, `${B}favicon-32.png`)]); console.log('wrote the mark');
  }
}
