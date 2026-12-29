// What every page of the site has in common: the bar, the foot and the three windows (a part live, the finder, the look).
import { readFileSync } from 'node:fs';
import { mark } from '../brand.mjs';

const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICON = { find: ic('M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500 20.500 20.500'), shut: ic('M6 6l12 12M18 6 6 18'), back: ic('M14.500 5.500 8 12l6.500 6.500'), on: ic('M9.500 5.500 16 12l-6.500 6.500'), down: ic('M12 5v13.500M6 12.500l6 6 6-6'), out: ic('M7 17 17 7M8.500 7H17v8.500'), wide: ic('M14 4.500h5.500V10M10 19.500H4.500V14M19 5l-5.500 5.500M5 19l5.500-5.500') };
export const LOGO = `<svg viewBox="0 0 100 100" class="logo" aria-hidden="true">${mark({ small: true, chosen: 'var(--accent)' })}</svg>`;
const MAKER = readFileSync(new URL('../../docs/img/brand/mrchartist.svg', import.meta.url), 'utf8').match(/<g.*<\/g>/s)[0], REPO = 'https://github.com/MrChartist/anti-slop-design-pr';

// up: the way to the folder the site stands in. here: which of the links is this page.
const LINKS = [['Parts', 'index.html#parts'], ['Looks', 'index.html#looks'], ['Compared', 'index.html#why'], ['How it works', 'index.html#how'], ['iPhone', 'index.html#iphone'], ['Learn', 'learn.html']], GET = ['Get it', 'index.html#get'];
const links = (up, here, all = LINKS) => all.map(([t, h]) => `<li><a href="${here === 'home' ? h.replace('index.html', '') : up + h}"${(here === 'learn' && t === 'Learn') || (here === 'kind' && t === 'Parts') ? ' aria-current="true"' : ''}>${t}</a></li>`).join('');

export const bar = ({ up = '', here = 'home', skip = '#main' }) => `<a class="g-skip" href="${skip}">Skip to the content</a>
<header class="bar" id="bar">
  <a class="mark isle" href="${here === 'home' ? '#top' : `${up}index.html`}">${LOGO}On Purpose</a>
  <nav class="isle" aria-label="The site"><i class="bead" aria-hidden="true"></i><ul>${links(up, here)}</ul></nav>
  <div class="isle acts">
  <button type="button" class="find" id="find" aria-label="Find anything" aria-keyshortcuts="Meta+K Control+K /">${ICON.find}<span>Find</span></button>
  <button type="button" class="wearing" id="open-dress" aria-haspopup="dialog"><i class="marble" id="marble" aria-hidden="true"></i><span>Look</span><span class="hush" id="worn"></span></button>
  <span class="get-in"><a class="go" href="${here === 'home' ? '#get' : `${up}${GET[1]}`}">Get it</a></span>
  <button type="button" class="menu" id="menu" aria-expanded="false" aria-controls="sheet" aria-label="Where to">${ic('M4 8.500h16M4 15.500h16')}</button></div>
</header>
<div class="sheet" id="sheet" hidden><ul>${links(up, here, [...LINKS, GET])}</ul></div>`;

// The last room: the name on the wall, and the o of Purpose is the lamp of the whole site. Drawn by tools/build-lamp.py, lit and unlit from the same spot.
const LINKS_OUT = (up) => [['On Purpose', [['Worth knowing', `${up}learn.html`], ['Every command', `${REPO}/blob/main/docs/COMMANDS.md`], ['The code', REPO], ['Report a fault', `${REPO}/issues`]]], ['mrchartist.com', [['Open source tools', 'https://mrchartist.com/open-source'], ['Free market lessons', 'https://mrchartist.com/learn'], ['Books', 'https://mrchartist.com/books'], ['About', 'https://mrchartist.com/about']]], ['Follow', [['GitHub', 'https://github.com/MrChartist'], ['YouTube', 'https://www.youtube.com/mr_chartist'], ['X', 'https://x.com/Mr_Chartist'], ['LinkedIn', 'https://www.linkedin.com/in/rohit-mrchartist/']]]];
const wall = (up, lit) => { const at = (w, k) => `${up}docs/guide/foot/${w}-${lit}-${k}.avif ${k}w`; return `<picture class="f-${lit}"><source media="(max-width:40rem)" srcset="${at('tall', 780)},${at('tall', 1290)}" sizes="100vw" width="1290" height="3483"><img srcset="${at('wide', 1600)},${at('wide', 2560)},${at('wide', 3840)}" sizes="100vw" src="${up}docs/guide/foot/wide-${lit}-1600.avif" width="3840" height="2496" loading="lazy" decoding="async" alt=""></picture>`; };
export const foot = ({ up = '', families, here = '' }) => `<footer class="foot">
<div class="f-wall" aria-hidden="true">${wall(up, 'on')}${wall(up, 'off')}</div><h2 class="hush">On Purpose</h2>
<button type="button" class="f-lamp" id="light" role="switch" aria-checked="true" aria-label="The light of this site"><i></i><span aria-hidden="true"><b>Turn off the light</b><b>Turn it back on</b></span></button>
<div class="f-links"><section class="f-by"><a href="https://mrchartist.com"><svg viewBox="0 0 1024 1024" aria-hidden="true">${MAKER}</svg><span>Made by<br>Mr. Chartist</span></a><p>Free lessons on how the stock market works, two books on reading charts, and tools with open code. This one is for design.</p></section>
${LINKS_OUT(up).map(([n, l]) => `<div><h3>${n}</h3><ul>${l.map(([w, to]) => `<li><a href="${to}">${w}</a></li>`).join('')}</ul></div>`).join('')}</div>
<div class="f-end"><details class="f-all"><summary>All ${families.reduce((n, [, l]) => n + l.length, 0)} kinds of parts${ic('M6 9.500l6 6 6-6')}</summary><nav aria-label="Every kind of part" class="kinds">${families.map(([n, l]) => `<div><h3>${n}</h3><ul>${l.map((g) => `<li><a href="${up}parts/${g.id}.html"${g.id === here ? ' aria-current="page"' : ''}>${g.name}</a></li>`).join('')}</ul></div>`).join('')}</nav></details>
<p>Free for anything, MIT. The pictures are free too, and <a href="${REPO}/blob/main/skills/anti-slop-design-pro/assets/pictures/CREDITS.md">their makers are named</a>.</p></div></footer>`;

export const windows = () => `<dialog id="stage" class="stage" aria-labelledby="s-name">
  <div class="s-bar"><p id="s-kind"></p><div class="by" role="group" aria-label="How wide"><button type="button" aria-pressed="true" data-wide="full">Desktop</button><button type="button" aria-pressed="false" data-wide="phone">Phone</button></div><button type="button" class="wearing" id="s-dress">Change the look</button><button type="button" class="ico" id="s-shut" aria-label="Close">${ICON.shut}</button></div>
  <div class="s-hold" id="s-hold"></div>
  <div class="s-note"><h2 id="s-name" tabindex="-1" autofocus></h2><p id="s-for"></p><dl><dt>Not for</dt><dd id="s-not"></dd><dt>What moves</dt><dd id="s-moves"></dd></dl><button type="button" class="copy" id="s-take"><code id="s-cmd"></code><span>Copy</span></button><div class="turn"><button type="button" class="ico" id="s-prev" aria-label="The part before">${ICON.back}</button><span id="s-count"></span><button type="button" class="ico" id="s-next" aria-label="The next part">${ICON.on}</button></div></div>
</dialog>
<dialog id="finder" class="finder" aria-label="Find anything"><form role="search" method="dialog"><label for="fq" class="hush">Find a part or a chapter</label>${ICON.find}<input id="fq" type="search" autocomplete="off" spellcheck="false" placeholder="Find a part or a chapter" enterkeyhint="search"><button type="button" class="ico" id="f-shut" aria-label="Close">${ICON.shut}</button></form><div id="f-out" class="f-out"></div><p id="f-say" class="hush" role="status"></p></dialog>
<dialog id="dress" class="dress" aria-labelledby="dress-h"><header><h2 id="dress-h">What it wears</h2><button type="button" class="ico" id="d-shut" aria-label="Close">${ICON.shut}</button></header>
  <form class="g-dials" aria-label="Change the look">
    <label>Look<select id="d-look"></select></label>
    <label>Hue <output id="hue-out"></output><input type="range" id="d-hue" min="0" max="359" step="1"></label>
    <label>How many colours<select id="d-colours"></select></label>
    <label>Ground<select id="d-ground"></select></label>
    <label>Font<select id="d-voice"></select></label>
    <label>Corners<select id="d-shape"></select></label>
    <label>Buttons made of<select id="d-make"></select></label>
    <div class="g-out"><button type="button" id="roll">Deal me another</button><button type="button" id="copy-css">Copy the tokens</button><button type="button" id="copy-cmd">Copy the command</button></div>
    <p id="cmd" class="g-cmd"></p>
  </form></dialog>
<p id="told" class="g-told" role="status"></p>`;
