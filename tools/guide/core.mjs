// What every page of the site can do: wear a look, find anything, show a part live.
import { direct, tokensFile, tokensCss, SHAPES } from '../../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { VOICES } from '../../skills/anti-slop-design-pro/scripts/lib/voices.mjs';
import { GROUNDS } from '../../skills/anti-slop-design-pro/scripts/lib/grounds.mjs';
import { SCHEMES } from '../../skills/anti-slop-design-pro/scripts/lib/scheme.mjs';
import { HOUSES } from '../../skills/anti-slop-design-pro/scripts/lib/houses.mjs';
import { MAKES } from '../../skills/anti-slop-design-pro/scripts/lib/makes.mjs';
import { mountStage } from './stage.mjs';
import { OWN, SUBJECT, deal } from './looks.mjs';

export { OWN };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Where this page stands: ROOT is the way to the folder of the site, GUIDE to what is fetched only when wanted.
export const ROOT = document.documentElement.dataset.root || '', GUIDE = document.documentElement.dataset.guide, packed = 'packed' in document.documentElement.dataset;

export let now = { name: OWN[0][0], pins: OWN[0][1], house: undefined }, d; const worn = [];
// Told each time the page has changed its clothes.
export const onWear = (f) => { worn.push(f); if (d) f(); };

const loaded = new Set();
export const load = (url) => { if (url && !loaded.has(url)) { loaded.add(url); document.head.append(el('link', { rel: 'stylesheet', href: url })); } };
export const say = (t) => { const e = $('#told'); e.textContent = t; e.classList.add('g-on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('g-on'), 2200); };
export const copy = async (t, what) => { try { await navigator.clipboard.writeText(t); say(`${what} copied`); } catch { say('This browser did not allow copying'); } };
const command = () => { const p = Object.entries(now.pins).filter(([k]) => k !== 'colours').map(([k, v]) => `${k}=${v}`).join(','); return `on-purpose direct "your subject"${now.house ? ` --house ${now.house}` : ''}${now.pins.colours ? ` --colours ${now.pins.colours}` : ''}${p ? ` --pin ${p}` : ''}`; };

/* ---- wearing a look: it spreads from where you pressed */
export function wear(next, from) {
  const put = () => {
    now = next; d = deal(now.pins, now.house); load(d.voice.css); $('#wear').textContent = tokensCss(d); paint(); stage.wear();
    try { localStorage.setItem('look', JSON.stringify(now)); localStorage.setItem('wear', tokensCss(d)); localStorage.setItem('font', d.voice.css); } catch { /* private window */ }
  };
  if (!document.startViewTransition || calm() || !from) return put();
  const x = from.clientX || innerWidth / 2, y = from.clientY || innerHeight / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const t = document.startViewTransition(put);
  t.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'cubic-bezier(.3,.7,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}
export const tune = (change, e) => wear({ ...now, name: now.house ? `${HOUSES.find((h) => h.id === now.house).name.split(',')[0]}, changed` : 'Your own', pins: { ...now.pins, ...change } }, e);
/* ---- dials */
const fill = (id, list) => $(id).append(...list.map(([v, t]) => el('option', { value: v, textContent: t })));
fill('#d-colours', SCHEMES.map((s) => [s.id, s.name])); fill('#d-ground', GROUNDS.map((g) => [g.id, g.name])); fill('#d-voice', VOICES.map((v) => [v.id, v.display.family])); fill('#d-shape', SHAPES.map((s) => [s.id, { square: 'Square', eased: 'Just eased', tool: 'Small', soft: 'Soft', smooth: 'Large and smooth', 'pill-and-plate': 'Round controls, crisp plates', thick: 'Square with a heavy line' }[s.id]]));
fill('#d-make', MAKES.map((m) => [m.id, m.name])); $('#d-make').onchange = (e) => tune({ make: e.target.value });
$('#d-hue').oninput = (e) => tune({ hue: +e.target.value, ...(now.house ? {} : { accent: (+e.target.value + 150) % 360 }) });
for (const [id, k] of [['#d-colours', 'colours'], ['#d-ground', 'ground'], ['#d-voice', 'voice'], ['#d-shape', 'shape']]) $(id).onchange = (e) => { if (now.house && k !== 'colours') wear({ name: 'Your own', pins: { voice: 'epi', ground: 'daylight', colours: 'chord', shape: 'eased', hue: d.ground.hue, accent: d.ground.accentHue, [k]: e.target.value } }); else tune({ [k]: e.target.value }); };
let round = 1; $('#roll').onclick = (e) => { const r = direct({ subject: SUBJECT, mode: 'persuade', material: ['words', 'data'], count: 1, round: round++ }).directions[0]; wear({ name: r.voice.display, pins: { voice: r.voice.id, ground: r.ground.id, hue: r.ground.hue, accent: Math.round(r.ground.accentHue), colours: r.colours.id, shape: r.shape.id, make: r.make.id } }, e); };
$('#copy-css').onclick = () => copy(tokensFile(d), 'Tokens'); $('#copy-cmd').onclick = () => copy(command(), 'Command');
document.addEventListener('click', (e) => { const b = e.target.closest('[data-take]'); if (b) copy(b.dataset.take, b.dataset.called || 'Command'); });
export const HOUSE = HOUSES.map((h) => ({ id: h.id, name: h.name.split(',')[0] }));
export const LOOKS = new Map([...OWN.map(([name, pins]) => [name, { name, pins }]), ...HOUSE.map((h) => [h.name, { name: h.name, pins: {}, house: h.id }])]);
$('#d-look').append(...[...LOOKS.keys()].map((n) => el('option', { value: n, textContent: n }))); $('#d-look').onchange = (e) => LOOKS.has(e.target.value) && wear(LOOKS.get(e.target.value));

// The lights of the whole site: out, and back on in the look that was worn before.
export const night = () => { const [r, g, b] = d.ground.tokens.ground.match(/\w\w/g).map((x) => parseInt(x, 16)); return .3 * r + .59 * g + .11 * b < 110; }; let day = LOOKS.get('Still water');
export const lights = (e) => { if (night()) wear(day, e); else { day = now; wear(LOOKS.get('Lamp off'), e); } };

function paint() {
  const t = d.ground.tokens; $('#worn').textContent = now.name; [t.accent, ...d.colours.set.map((s) => s.fill)].slice(0, 3).forEach((x, i) => $('#marble').style.setProperty(`--c${i + 1}`, x));
  if (!LOOKS.has(now.name)) { $('#d-look [data-own]')?.remove(); const o = el('option', { value: now.name, textContent: now.name }); o.dataset.own = ''; $('#d-look').prepend(o); }
  $('#d-look').value = now.name; $('#cmd').textContent = command(); $('#d-hue').value = d.ground.hue; $('#hue-out').textContent = `${d.ground.hue}°`; $('#d-make').value = d.make.id;
  if (!now.house) for (const k of ['colours', 'ground', 'voice', 'shape']) $(`#d-${k}`).value = now.pins[k] ?? d[k]?.id;
  worn.forEach((f) => f());
}

/* ---- the library: the wall, the shelves, the finder and the stage */
export const LIB = window.guideItems, items = LIB.items, at = new Map(items.map((it, i) => [it.id, i]));
// In the packed form the pictures of a chapter travel in one file, and each becomes an address of its own when it arrives.
const drawn = new Map(), asked = new Map(); let gotPics = () => {};
window.guidePics = (all) => { for (const [id, b] of Object.entries(all)) drawn.set(id, URL.createObjectURL(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], { type: 'image/webp' }))); gotPics(); };
export const pic = (id) => { if (!packed) return Promise.resolve(`${GUIDE}p/${id}.avif`); if (drawn.has(id)) return Promise.resolve(drawn.get(id)); const f = items[at.get(id)].f; if (!asked.has(f)) asked.set(f, new Promise((ok) => { const s = el('script', { src: `${GUIDE}pics-${f}.js` }); s.onload = ok; document.head.append(s); })); return asked.get(f).then(() => drawn.get(id)); };
export const img = (id) => { const i = el('img', { alt: '', width: 640, height: 427, loading: 'lazy', decoding: 'async' }); pic(id).then((s) => { i.src = s; }); return i; };
if (packed) { const o = new IntersectionObserver((l) => { for (const x of l) if (x.isIntersecting) { o.unobserve(x.target); pic(x.target.dataset.p).then((s) => { x.target.src = s; }); } }, { rootMargin: '900px' }); $$('img[data-p]').forEach((i) => o.observe(i)); }

export const stage = mountStage({ items, say, pictures: pic, root: ROOT, chapterFile: (f) => `${GUIDE}parts-${f}.js`, look: () => ({ css: tokensCss(d), font: d.voice.css }) });
// What people call things, next to what the list calls them.
const ALSO = { login: 'sign', signin: 'sign', signup: 'account', register: 'account', navbar: 'bar', nav: 'bar', menu: 'dropdown', popup: 'dialog', modal: 'dialog', toast: 'message', snackbar: 'message', alert: 'message', chart: 'data', graph: 'data', stats: 'data', price: 'pricing', pricing: 'price', carousel: 'gallery', slider: 'range', loader: 'waiting', loading: 'waiting', spinner: 'waiting', skeleton: 'waiting', testimonial: 'review', faq: 'questions', cart: 'basket', checkout: 'pay', hero: 'screens', landing: 'screens', toggle: 'switch', avatar: 'people', profile: 'account', map: 'place', calendar: 'date', upload: 'file' };
const words = items.map((it) => [` ${it.t} `.toLowerCase(), ` ${it.k} ${it.id.replaceAll('-', ' ')} `.toLowerCase(), ` ${it.u} `.toLowerCase()]);
export function search(q, most = 60) {
  const w = q.toLowerCase().match(/[\p{L}\d]+/gu) || []; if (!w.length) return []; const small = new Set(['a', 'an', 'the', 'of', 'for', 'to', 'in', 'on', 'with', 'and', 'my', 'some']), need = w.filter((x) => !small.has(x)); if (!need.length) return [];
  const stem = (x) => (x.length > 4 ? x.replace(/(ies|es|s)$/, '') : x), mark = (i, x) => { const s = ` ${stem(x)}`, [t, k, u] = words[i]; return (t.includes(s) ? 6 : 0) + (k.includes(s) ? 5 : 0) + (u.includes(s) ? 2 : 0); };
  const got = items.map((_, i) => { let sum = 0, hit = 0; for (const x of need) { const m = Math.max(mark(i, x), ALSO[x] ? mark(i, ALSO[x]) * .8 : 0); if (m) hit++; sum += m; } return [i, sum * hit * hit, hit]; }).filter((g) => g[1]), full = got.filter((g) => g[2] === need.length);
  return (full.length ? full : got).sort((a, b) => b[1] - a[1]).slice(0, most).map((g) => g[0]);
}

/* the finder, from anywhere */
const LEARN = [['uses', 'Uses'], ['study', 'Who to study'], ['colour', 'Colour'], ['fonts', 'Fonts'], ['materials', 'What a button is made of'], ['invent', 'A first screen nobody has'], ['motion', 'Motion'], ['ux', 'UX'], ['company', 'Company styles']];
const finder = $('#finder'), fq = $('#fq'), out = $('#f-out'), CHAPTERS = [...$$('.sheet a').map((a) => [a.getAttribute('href'), a.textContent]), ...LEARN.map(([h, t]) => [packed ? `#${h}` : `${ROOT}learn.html#${h}`, t]), ...LIB.kinds.map((g) => [packed ? `#kind-${g.id}` : `${ROOT}parts/${g.id}.html`, g.name])];
const card = (i) => { const a = el('a', { href: `#part-${items[i].id}` }, img(items[i].id), el('span', { textContent: items[i].t }), el('small', { textContent: items[i].k })); a.dataset.part = items[i].id; return a; };
const FIRST = ['hero-peak', 'clock-day-ring', 'btn-jelly', 'nav-lens', 'chat-box', 'page-event', 'dat-week-body', 'card-weather-sky'].filter((id) => at.has(id)).map((id) => at.get(id));
const look = () => { const q = fq.value.trim(), l = q ? search(q, 36) : FIRST, c = q ? CHAPTERS.filter(([, t]) => t.toLowerCase().includes(q.toLowerCase())) : CHAPTERS.slice(0, 7); out.replaceChildren(); if (c.length) out.append(el('ul', { className: 'f-chapters' }, ...c.map(([h, t]) => el('li', {}, el('a', { href: h, textContent: t }))))); if (l.length) out.append(el('div', { className: 'f-parts' }, ...l.map(card))); if (q && !l.length && !c.length) out.append(el('p', { className: 'f-none', textContent: `Nothing goes by “${q}”. Try what it does: choose, pay, wait, compare.` })); $('#f-say').textContent = q ? `${l.length} parts, ${c.length} chapters` : ''; };
const seek = () => { if ($('#stage').open) stage.shut(); if (!finder.open) finder.showModal(); fq.select(); look(); };
fq.oninput = look; $('#find').onclick = seek; $('#f-shut').onclick = () => finder.close(); $('form', finder).onsubmit = (e) => { e.preventDefault(); $('a[data-part], a', out.querySelector('.f-parts') ?? out)?.click(); };
finder.addEventListener('keydown', (e) => { const l = $$('a', out), i = l.indexOf(document.activeElement); if (e.key === 'ArrowDown' && document.activeElement === fq) { e.preventDefault(); l[0]?.focus(); } else if (i >= 0 && (e.key === 'ArrowRight' || e.key === 'ArrowDown')) { e.preventDefault(); l[Math.min(l.length - 1, i + 1)].focus(); } else if (i >= 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowUp')) { e.preventDefault(); (i ? l[i - 1] : fq).focus(); } });
addEventListener('keydown', (e) => { if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !e.target.closest('input,select,textarea,[contenteditable]'))) { e.preventDefault(); seek(); } });
for (const x of $$('dialog')) x.addEventListener('click', (e) => { if (e.target === x && x.id !== 'stage') x.close(); });

/* what it wears, from anywhere */
const dress = $('#dress'); $('#open-dress').onclick = $('#s-dress').onclick = () => dress.showModal(); $('#d-shut').onclick = () => dress.close();

/* a picture of a part runs it, here, among its neighbours */
document.addEventListener('click', (e) => { const a = e.target.closest('a[data-part]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); const id = a.dataset.part, many = a.closest('.among,.f-parts'); if (finder.open) finder.close(); stage.among(many ? [...new Set($$('a[data-part]', many).map((x) => at.get(x.dataset.part)))] : null); stage.go(id, $('img', a)); });
// In the packed form a kind has no page of its own; the finder shows it.
const kind = (id) => { const g = LIB.kinds.find((k) => k.id === id); if (!g) return; stage.shut(); if (!finder.open) finder.showModal(); fq.value = ''; out.replaceChildren(el('h2', { textContent: g.name }), el('div', { className: 'f-parts' }, ...items.flatMap((it, i) => it.f === id ? [card(i)] : []))); out.scrollTop = 0; };

/* where am I */
const menu = $('#menu'), sheetBox = $('#sheet'), closeMenu = () => { sheetBox.hidden = true; menu.ariaExpanded = 'false'; }; menu.onclick = () => { sheetBox.hidden = !sheetBox.hidden; menu.ariaExpanded = String(!sheetBox.hidden); }; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheetBox.hidden) { closeMenu(); menu.focus(); } }); document.addEventListener('click', (e) => { if (!e.target.closest('#menu')) closeMenu(); });
// The place may still move while pictures and fonts arrive above it. Go there, look again, stop when it holds or when the reader takes over.
export const reach = (e) => { let left = 60, still = 0, mine = true; const stop = () => { mine = false; }; for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, stop, { once: true, passive: true }); const gap = 84, step = () => { if (!mine) return; const off = e.id === 'top' ? -scrollY : e.getBoundingClientRect().top - gap; if (Math.abs(off) > 1 && !(off > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1)) { still = 0; scrollTo({ top: scrollY + off, behavior: 'instant' }); } else still++; if (still < 12 && --left) requestAnimationFrame(step); }; step(); };
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="#"]'); if (!a || a.hash.length < 2 || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (packed && a.hash.startsWith('#kind-')) { e.preventDefault(); kind(a.hash.slice(6)); return; }
  const to = !a.hash.startsWith('#part-') && document.getElementById(a.hash.slice(1)); if (!to) return;
  e.preventDefault(); a.closest('dialog')?.close(); history.pushState(null, '', a.hash); reach(to); if (!to.matches('a,button,input,[tabindex]')) to.tabIndex = -1; to.focus({ preventScroll: true });
});
// Every kind and every chapter used to be a place on the first page. Old links still arrive.
const route = () => {
  const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith('part-') && stage.has(h.slice(5))) { stage.go(h.slice(5), null, false); return; } stage.shut();
  if (packed && h.startsWith('kind-')) { kind(h.slice(5)); return; } const to = h && document.getElementById(h); if (to) { reach(to); return; } if (packed) return;
  if (LIB.kinds.some((g) => g.id === h)) location.replace(`${ROOT}parts/${h}.html`); else if (LEARN.some(([x]) => x === h)) location.replace(`${ROOT}learn.html#${h}`);
};
addEventListener('popstate', route);
// The link lights up for the section that crosses the upper third of the screen.
{
  const links = $$('.bar nav a, .sheet a').filter((a) => a.getAttribute('href')[0] === '#'), places = links.map((a) => document.getElementById(a.hash.slice(1))), all = $$('main > section'); let was;
  const see = () => { const line = innerHeight * .34, here = all.filter((s) => s.getBoundingClientRect().top <= line).at(-1); if (here === was) return; was = here; links.forEach((a, i) => { if (places[i] && places[i] === here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
  if (links.length) { addEventListener('scroll', see, { passive: true }); addEventListener('resize', see); see(); }
}

// A bead of light lies on the link that is meant: the one under the pointer or the keys, or else where the reader is.
{
  const nav = $('.bar nav'), bead = $('.bead', nav); let put = null;
  const go = (a) => { if (a === put) return; const first = !put; put = a; bead.classList.toggle('on', Boolean(a)); if (!a) return; if (first) bead.style.transition = 'opacity .2s'; bead.style.width = `${a.offsetWidth}px`; bead.style.translate = `${a.offsetLeft}px 0`; if (first) { bead.offsetWidth; bead.style.transition = ''; } };
  const rest = () => go($('a:focus-visible', nav) ?? $('a[aria-current]', nav)); nav.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (a && e.pointerType === 'mouse') go(a); }); nav.addEventListener('pointerleave', rest); nav.addEventListener('focusin', rest); nav.addEventListener('focusout', () => setTimeout(rest));
  new MutationObserver(() => { if (!nav.matches(':hover')) rest(); }).observe(nav, { attributes: true, subtree: true, attributeFilter: ['aria-current'] }); const again = () => { put = null; rest(); }; new ResizeObserver(again).observe(nav); rest();
  // The way to take it comes into the bar when the large one has left the screen.
  const big = $('.top .ways'), get = $('.get-in'); if (big) { get.inert = true; get.classList.add('away'); new IntersectionObserver((l) => { const on = l.at(-1).isIntersecting; get.inert = on; get.classList.toggle('away', on); }, { rootMargin: '-60px 0px 0px' }).observe(big); }
}
// Light on a button comes from where the pointer is.
document.addEventListener('pointermove', (e) => { const b = e.pointerType === 'mouse' && e.target.closest?.('.go'); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty('--mx', `${e.clientX - r.left}px`); }, { passive: true });

export function start() {
  let was; try { was = JSON.parse(localStorage.getItem('look')); } catch { /* first visit */ }
  try { wear(was?.pins ? was : now); } catch { wear({ name: OWN[0][0], pins: OWN[0][1] }); }
  if (location.hash.length > 1) requestAnimationFrame(route);
}
