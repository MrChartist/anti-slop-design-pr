// The first page: the room, the wall, one part of each kind running, the looks, the comparison, how a page came to be, the apps, and the way to take it.
import { $, $$, el, calm, GUIDE, packed, d, now, LOOKS, HOUSE, wear, onWear, LIB, items, at, pic, search, stage, night, lights } from './core.mjs';
import { deal } from './looks.mjs';
import { mountWall } from './wall.mjs';
import { live, mountRoom } from './stage.mjs';
import { room } from './room.mjs';

export function home() {
room();

/* the switch in the first sentence turns the lights of the whole page off, and gives back the look that was on */
$('#lamp').onclick = lights; onWear(() => { $('#lamp').ariaChecked = String(night()); });

/* the film: nothing of it is fetched before somebody wants it */
{ const film = $('#movie'), reel = $('#reel'); if (film) {
  const cuts = $$('[data-cut]'), at = () => { const t = film.currentTime + .2; let now; for (const c of cuts) if (+c.dataset.cut <= t) now = c; for (const c of cuts) c === now && reel.classList.contains('on') ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'); };
  const play = (t) => { if (!reel.classList.contains('on')) { reel.classList.add('on'); film.controls = true; film.focus({ preventScroll: true }); } if (t !== undefined) film.currentTime = t; film.play().catch(() => {}); };
  $('#reel-go').onclick = () => play(); for (const c of cuts) c.onclick = () => { play(+c.dataset.cut); reel.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  film.ontimeupdate = at; film.onended = () => { reel.classList.remove('on'); film.controls = false; film.load(); at(); };
} }

/* the wall */
const wallBox = $('#wall'), order = LIB.order, wall = mountWall({ canvas: $('canvas', wallBox), label: $('.lens-name', wallBox), sheet: packed ? `${GUIDE}wall.webp` : `${GUIDE}wall.avif`, across: LIB.across, size: LIB.size, items: order.map((id) => items[at.get(id)] ?? { id, t: id, k: '', g: 0, c: [128, 128, 128] }), pic, open: (id) => { stage.among(); stage.go(id); } }), onWall = new Map(order.map((id, i) => [id, i]));
for (const b of $$('[data-sort]')) b.onclick = () => { for (const x of $$('[data-sort]')) x.ariaPressed = String(x === b); field.value = ''; field.ariaExpanded = 'false'; $('#sorted').textContent = b.dataset.sort; wall.sort(b.dataset.sort); };


/* the field on the wall */
const field = $('#q'), hits = $('#hits'); let found = [], on = 0;
const point = (n) => { on = (n + found.length) % found.length; $$('li', hits).forEach((l, i) => { l.ariaSelected = String(i === on); }); field.setAttribute('aria-activedescendant', `hit-${on}`); wall.choose(onWall.get(items[found[on]].id)); };
const ask = () => { const q = field.value.trim(); found = search(q, innerWidth < 700 ? 24 : 40); const none = q && !found.length; wall.show(found.map((i) => onWall.get(items[i].id)).filter((i) => i !== undefined)); hits.replaceChildren(...found.map((i, n) => { const l = el('li', { id: `hit-${n}`, role: 'option', textContent: `${items[i].t}, ${items[i].k}` }); l.onclick = () => stage.go(items[i].id); return l; })); field.ariaExpanded = String(found.length > 0); if (found.length) point(0); else field.removeAttribute('aria-activedescendant'); $('#hits-say').textContent = none ? 'Nothing goes by that name' : q ? `${found.length} fit` : ''; wallBox.classList.toggle('none', Boolean(none)); };
field.oninput = ask; field.onkeydown = (e) => { if (!found.length) return; if (e.key === 'ArrowDown' || (e.key === 'ArrowRight' && field.selectionStart === field.value.length)) { e.preventDefault(); point(on + 1); } if (e.key === 'ArrowUp') { e.preventDefault(); point(on - 1); } };
$('#ask-wall').onsubmit = (e) => { e.preventDefault(); if (!found.length) return; stage.among(found); stage.go(items[found[on]].id); };

/* ---- four kits, one brief: a picture is as wide as its mark */
const KITS = { ours: 'On Purpose', frontend: 'frontend-design', impeccable: 'Impeccable', promax: 'UI UX Pro Max' };
const BRIEFS = {
  ferry: { say: 'New for everybody. Ours let the island be as long as the hours you get on it; all three judges put it first.', marks: { ours: 8.7, impeccable: 7, frontend: 6 }, alt: 'the first screen of a ferry company' },
  dogs: { say: 'Ours was a second try, made after reading what the judges said about the first: that one had got 5.7.', marks: { ours: 9, frontend: 7.7, impeccable: 6.7, promax: 5.3 }, alt: 'the first screen of a dog groomer' },
  crypto: { say: 'Sellers above the price, buyers below it, in the chart itself. It took us six tries, and three of them lost to frontend-design. The others show their first.', marks: { ours: 8.7, frontend: 7.3, promax: 7, impeccable: 5.7 }, alt: 'a dashboard for crypto traders' },
};
function brief(id) {
  const b = BRIEFS[id], sum = Object.values(b.marks).reduce((a, x) => a + x, 0); for (const x of $$('[data-brief]')) x.ariaPressed = String(x.dataset.brief === id); $('#brief-say').textContent = b.say;
  $('#race-kits').replaceChildren(...Object.entries(b.marks).map(([k, m], i) => { const p = el('button', { type: 'button', className: k === 'ours' ? 'mine' : '' }, el('img', { src: `${GUIDE}../img/proof/${id}-${k}.webp`, width: 1280, height: 800, loading: 'lazy', alt: `${KITS[k]}: ${b.alt}` }), el('span', {}, el('b', { textContent: m.toFixed(1) }), el('i', { textContent: KITS[k] }))); p.style.setProperty('--m', m); p.style.setProperty('--share', m / sum); p.style.setProperty('--n', i); p.onclick = () => { const l = $('#large'); $('img', l).src = `${GUIDE}../img/proof/${id}-${k}.webp`; $('img', l).alt = `${KITS[k]}: ${b.alt}`; $('p', l).textContent = `${KITS[k]}, ${m.toFixed(1)} of 10`; l.showModal(); }; return p; }));
}
for (const b of $$('[data-brief]')) b.onclick = () => brief(b.dataset.brief); brief('ferry'); $('#l-shut').onclick = () => $('#large').close();
/* ---- how one page came to be */
const MARKS = [[120, 270, 120, 360, 'The foam beside the hull was cut off straight at the stern.'], [64, 85, 210, 100, '£48 started 4px right of the heading above it.'], [556, 505, 60, 95, 'The toilet wall touched the first row of seats.'], [880, 320, 180, 280, 'The cabin roof hung over the side of the hull at the front.'], [64, 715, 430, 30, 'Sample data sat 4px from the words here and 14px in the first picture.'], [960, 760, 440, 130, 'Small headings of this column sat 1px lower than the rows beside them.']];
$('#marks').append(...MARKS.map(([x, y, w, h, t], i) => { const b = el('button', { type: 'button', textContent: i + 1, ariaLabel: `${i + 1}: ${t}` }); b.style.cssText = `left:max(${(x + w / 2) / 14.4}%, 23px);top:clamp(23px, ${(y + h / 2) / 9}%, 100% - 23px)`; b.onclick = () => { const f = $('#marks'), z = $('.box', f) ?? f.appendChild(el('i', { className: 'box' })); z.style.cssText = `left:${x / 14.4}%;top:${y / 9}%;width:${w / 14.4}%;height:${h / 9}%`; for (const o of $$('button', f)) o.ariaPressed = String(o === b); $('#mark-say').textContent = `${t} Mended.`; }; return b; }));
// A row to go along: its two arrows move it by what fits, and rest at the ends.
const along = (row, name, many) => { const [a, z] = $$(`[data-${name}]`), step = () => row.children[1].offsetLeft - row.children[0].offsetLeft, ends = () => { a.disabled = row.scrollLeft < 8; z.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8; }; for (const b of [a, z]) b.onclick = () => row.scrollBy({ left: (b === a ? -1 : 1) * step() * (many ? Math.max(1, Math.floor(row.clientWidth / step()) - 1) : 1), behavior: calm() ? 'auto' : 'smooth' }); row.addEventListener('scroll', ends, { passive: true }); new ResizeObserver(ends).observe(row); };
along($('#way'), 'way'); along($('#phones'), 'apps', true);

/* ---- one of each kind, running in the page */
{
  const room = mountRoom($('#play'), { look: live }), strip = $('#strip'), all = $$('a', strip), go = $('#p-all'), wide = $('#p-wide'); let on = null;
  const pick = (a, { quiet } = {}) => {
    if (on === a) return; on = a; for (const x of all) if (x === a) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
    const g = LIB.kinds.find((k) => k.id === a.dataset.kind), id = a.dataset.shows; $('#p-name').textContent = g.name; $('#p-text').textContent = g.say; go.textContent = `See all ${g.n}`; go.href = a.getAttribute('href'); wide.dataset.part = id;
    room.show({ id, title: items[at.get(id)].t, file: `${GUIDE}show/${g.id}.js`, picture: $('img', a).currentSrc || $('img', a).src });
    if (!quiet) { const l = a.offsetLeft - (strip.clientWidth - a.offsetWidth) / 2; strip.scrollTo({ left: l, behavior: calm() ? 'auto' : 'smooth' }); }
  };
  for (const a of all) a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); e.stopPropagation(); pick(a); });
  strip.addEventListener('keydown', (e) => { const i = all.indexOf(document.activeElement); if (i < 0 || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); const n = all[(i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length]; n.focus({ preventScroll: true }); pick(n); });
  for (const b of $$('[data-kinds]')) b.onclick = () => { pick(all[(all.indexOf(on) + +b.dataset.kinds + all.length) % all.length]); };
  // The part is fetched when somebody comes near, and rests when nobody can see it.
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); pick($(`a[data-kind="${strip.dataset.first}"]`, strip), { quiet: true }); } }, { rootMargin: '500px' }).observe($('#play'));
  onWear(() => room.wear());
}

/* ---- the looks: a row of finishes, as one picks the colour of a phone */
{
  const row = $('#finishes'), mk = (name) => {
    const l = LOOKS.get(name), dd = deal(l.pins, l.house), g = dd.ground.tokens, c = dd.colours.set, b = el('button', { type: 'button', ariaLabel: name, title: name });
    b.style.cssText = `--g:${g.ground};--i:${g.ink};--a:${g.accent};--p:${c[0].fill};--q:${(c[1] ?? c[0]).fill}`; b.dataset.look = name; b.onclick = (e) => wear(LOOKS.get(name), e); return el('li', {}, b);
  };
  const names = [...LOOKS.keys()], theirs = new Set(HOUSE.map((h) => h.name)), says = $('#finish'), told = (n) => { says.textContent = !LOOKS.has(n) ? 'Your own' : theirs.has(n) ? `${n}, a company’s own system` : `${n}, one of ours`; }; row.append(...names.map(mk));
  for (const ev of ['pointerover', 'focusin']) row.addEventListener(ev, (e) => { const b = e.target.closest('button'); if (b) told(b.dataset.look); }); for (const ev of ['pointerleave', 'focusout']) row.addEventListener(ev, () => told(now.name));
  // Every look has its own thing in front of it. The name is measured, so it fills the width in any letter.
  const THINGS = { 'Still water': 9, 'Lamp off': 4, 'Ferry timetable': 6, 'Bread by seven': 2, 'Twelve nights': 8, 'River maps': 7, 'Bike repair': 3, 'Late radio': 1, 'Object study': 5 }, thing = $('#w-thing'), title = $('#w-name'), pics = thing.src.replace(/thing-\d\.webp.*/, '');
  const fit = () => { title.style.setProperty('--n', title.textContent.length); title.style.setProperty('--wide', '.56'); const r = document.createRange(); r.selectNodeContents(title); const w = r.getBoundingClientRect().width / parseFloat(getComputedStyle(title).fontSize); if (w) title.style.setProperty('--wide', (w / title.textContent.length).toFixed(3)); };
  document.fonts.addEventListener('loadingdone', fit); // a new look brings its letters a moment later
  onWear(() => { const n = THINGS[now.name] ?? (names.indexOf(now.name) + 9) % 9 + 1, to = `${pics}thing-${n}.webp`; title.textContent = now.name; told(now.name); fit(); document.fonts.ready.then(fit); if (!thing.src.endsWith(`thing-${n}.webp`)) { thing.classList.remove('in'); thing.src = to; thing.decode().catch(() => {}).then(() => thing.classList.add('in')); } $('#w-kind').textContent = theirs.has(now.name) ? 'After that company’s own design system: colour, type, corners and motion. Never a logo or a page.' : LOOKS.has(now.name) ? 'One of our own nine.' : 'Yours, made with the dials.'; const [big, text] = [d.voice.display, d.voice.body].map((f) => f === '-apple-system' ? 'The system’s own (San Francisco on a Mac)' : f); $('#w-type').textContent = big === text ? big : `${big}, with ${text}`; $('#w-make').textContent = d.make.name; for (const b of $$('button', row)) b.ariaPressed = String(b.dataset.look === now.name); });
  for (const b of $$('.w-seg button')) b.onclick = () => { for (const x of $$('.w-seg button')) x.ariaPressed = String(x === b); $('#w-fare').textContent = b.dataset.fare; };
  for (const b of $$('[data-step-look]')) b.onclick = (e) => { const i = names.indexOf(now.name); wear(LOOKS.get(names[(Math.max(i, 0) + +b.dataset.stepLook + names.length) % names.length]), e); };
}

/* ---- take it */
const wayIn = (b) => { for (const x of $$('[data-way-in]')) x.ariaPressed = String(x === b); for (const p of $$('[data-in]')) p.hidden = p.dataset.in !== b.dataset.wayIn; };
for (const b of $$('[data-way-in]')) b.onclick = () => wayIn(b);
/* The connector: its address, then the line each app wants. Beside a running connector (mcp/site.mjs marks the page) the address is the page's own. */
{
  const at = document.documentElement.matches('[data-served]') ? `${location.origin}/mcp` : 'https://onpurpose.mrchartist.com/mcp', first = $('#mcp-at'), take = $('#app-take'), apps = $$('[data-app]');
  if (first.dataset.take !== at) { first.dataset.take = at; $('code', first).textContent = at; }
  const LINES = {
    code: [`claude mcp add --transport http on-purpose ${at}`, 'In a terminal, in your project. Then /mcp in Claude Code shows it connected.'],
    cursor: [JSON.stringify({ mcpServers: { 'on-purpose': { url: at } } }), 'Save it as .cursor/mcp.json in your project. If you have that file, add only the “on-purpose” part.'],
    vscode: [JSON.stringify({ servers: { 'on-purpose': { type: 'http', url: at } } }), 'Save it as .vscode/mcp.json in your project. If you have that file, add only the “on-purpose” part.'],
    own: ['claude mcp add on-purpose -- npx -y github:MrChartist/on-purpose#kit mcp', 'Runs on your own computer, with Node.js 22 or newer. It can also open your pages and check them.'],
  };
  const app = (b) => { for (const x of apps) x.ariaPressed = String(x === b); const [line, says] = LINES[b.dataset.app]; take.dataset.take = line; $('code', take).textContent = line; $('#app-says').textContent = says; };
  for (const b of apps) b.onclick = () => app(b); app(apps[0]);
  const asked = () => { if (/^#(?:connector|mcp)$/.test(location.hash)) { wayIn($('[data-way-in=mcp]')); $('#get').scrollIntoView(); } }; addEventListener('hashchange', asked); asked();
}
}
