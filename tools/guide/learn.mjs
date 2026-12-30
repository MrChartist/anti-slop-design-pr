// The nine chapters of what is worth knowing. Each has one large room, a way to pick what stands in it, and the rest behind a press.
import { VOICES, fontUrl } from '../../skills/anti-slop-design-pro/scripts/lib/voices.mjs';
import { SCHEMES } from '../../skills/anti-slop-design-pro/scripts/lib/scheme.mjs';
import { HOUSES } from '../../skills/anti-slop-design-pro/scripts/lib/houses.mjs';
import { MAKES } from '../../skills/anti-slop-design-pro/scripts/lib/makes.mjs';
import { USES } from '../../skills/anti-slop-design-pro/scripts/lib/uses.mjs';
import { bring, inOrder, trades, tradesOf, world } from '../../skills/anti-slop-design-pro/scripts/lib/world.mjs';
import { contrast } from '../../skills/anti-slop-design-pro/scripts/lib/color.mjs';
import { tokensCss } from '../../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { $, $$, el, calm, GUIDE, d, now, wear, tune, say, load, img, onWear } from './core.mjs';
import { deal } from './looks.mjs';

const PICS = 'skills/anti-slop-design-pro/assets/pictures/', big = (t) => t.replace(/^./, (x) => x.toUpperCase()), plain = (t) => t.replace(/`([^`]+)`/g, '$1');
const press = (list, on) => { for (const b of list) b.ariaPressed = String(b === on); };
const p = (t) => el('p', { textContent: t }), part = (h, ...kids) => el('div', {}, el('h4', { textContent: h }), ...kids);

/** A row to pick from. The chosen one comes to the middle; the arrow keys go along it, and Tab goes past it. */
function row(box, onPick) {
  const all = () => $$('button', box);
  const mark = (b, still) => { for (const x of all()) { x.ariaPressed = String(x === b); x.tabIndex = x === b ? 0 : -1; } if (b && !still) box.scrollTo({ left: b.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: calm() ? 'auto' : 'smooth' }); };
  box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { mark(b); onPick(b, e); } });
  box.addEventListener('keydown', (e) => { const l = all(), i = l.indexOf(document.activeElement), to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: l.length - 1 }[e.key]; if (i < 0 || to === undefined) return; e.preventDefault(); const b = l[(to + l.length) % l.length]; b.focus({ preventScroll: true }); mark(b); onPick(b, e); });
  return { mark, all, step: (n) => { const l = all(), b = l[(l.findIndex((x) => x.ariaPressed === 'true') + n + l.length) % l.length]; mark(b); onPick(b); } };
}
/** Something that waits until somebody comes near. */
const near = (e, f, margin = '700px') => { const o = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: margin }); o.observe(e); };

export function learn() {
const face = (v) => v.display.family.startsWith('-') ? v.display.family : `"${v.display.family}", ${v.display.fallback}`, set = (e, v) => { e.style.fontFamily = face(v); e.style.fontWeight = v.set.weight; e.style.fontStretch = v.set.stretch ?? '100%'; e.style.letterSpacing = v.set.tracking; };

/* ---- the nine tiles live while they can be seen, and hold still when asked */
{
  const nine = $('#nine'), still = $('#still'), q = $$('.n-turn q', nine), letter = $('.n-face', nine), key = $('.n-house', nine); let seen = false, held = calm(), i = 0;
  const FACES = ['fat-face', 'quiet', 'wide-plate', 'broadsheet', 'round-counter', 'bazaar-slab'].map((id) => VOICES.find((v) => v.id === id));
  const LOOKS9 = HOUSES.map((h) => { const x = deal({}, h.id), t = tokensCss(x), of = (k) => t.match(new RegExp(`--${k}: ([^;]+);`))?.[1]; return { background: of('accent'), color: of('accent-ink'), borderRadius: of('radius-control').replace(/^(9\d\d|\d{4})px$/, '60px'), fontFamily: of('font-body') }; });
  const beat = () => { if (!seen || held || document.hidden) return; i++; q.forEach((x, n) => x.classList.toggle('on', n === i % q.length)); if (i % 2) { const v = FACES[((i - 1) / 2) % FACES.length]; document.fonts.load(`${v.set.weight} 40px ${face(v)}`, 'Rg').then(() => set(letter, v), () => {}); } else Object.assign(key.style, LOOKS9[(i / 2) % LOOKS9.length]); };
  const hold = (on) => { held = on; nine.classList.toggle('held', on); still.ariaPressed = String(on); still.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${on ? 'M8 5.500v13L18.500 12z' : 'M9 6v12M15 6v12'}"/></svg>`; };
  Object.assign(key.style, LOOKS9[0]); still.onclick = () => hold(!held); hold(held); setInterval(beat, 1700);
  new IntersectionObserver((l) => { seen = l.at(-1).isIntersecting; nine.classList.toggle('away', !seen); }).observe(nine);
  addEventListener('load', () => setTimeout(() => FACES.forEach((v) => load(fontUrl(v))), 600)); if (document.readyState === 'complete') FACES.forEach((v) => load(fontUrl(v)));
}

/* ---- what is behind a press opens under it, one at a time */
for (const box of $$('.l-more')) { const all = $$('[aria-controls]', box); for (const b of all) b.onclick = () => { const open = b.ariaExpanded !== 'true'; for (const x of all) { const on = open && x === b; x.ariaExpanded = String(on); const p = document.getElementById(x.getAttribute('aria-controls')); p.hidden = !on; if (on) requestAnimationFrame(() => { const r = p.getBoundingClientRect(); if (r.top > innerHeight - 160) scrollBy({ top: Math.min(r.bottom - innerHeight + 40, r.top - 110), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' }); }); } }; }

/* ---- uses: the questions are set in the order and at the size they matter, down to the fold */
{
  const SURE = { tested: 'Tested in studies with numbers.', guidance: 'Mostly expert advice, little of it measured.', thin: 'Little proper research exists. Your own look at real examples counts for more.' };
  // A photograph for the room, and a screen of that kind from the library for the row.
  const SEEN = { landing: ['work-3', 'hero-product-soft'], local: ['food-5', 'foot-open-now'], product: ['made-7', 'shop-page'], listing: ['city-5', 'find-panel'], checkout: ['made-4', 'shop-checkout-one'], booking: ['room-3', 'form-dates'], pricing: ['work-4', 'plans'], signup: ['room-5', 'acc-in'], market: ['city-2', 'dat-small'], dashboard: ['city-1', 'dash-shop-today'], table: ['laptop-1', 'sort-table'], settings: ['work-1', 'acc-settings-search'], mobile: ['city-3', 'dash-phone'], agent: ['sky-4', 'chat-box'], docs: ['person-paint', 'sec-code'], portfolio: ['made-5', 'page-work'], article: ['place-17', 'page-article'], event: ['seats', 'page-event'], service: ['city-4', 'form-one-question'], video: ['place-13', 'med-film'], done: ['place-7', 'say-done'] };
  const room = $('#first-room'), pic = $('#first-pic'), kinds = $('#kinds'), faces = $$('#use-face button'); let u, shown = 'ask', ready = false;
  const draw = () => {
    const list = (l, f) => el('ul', {}, ...l.map(f)), plate = (...k) => el('div', { className: 'l-pane' }, ...k), lead = (h, t) => el('div', { className: 'l-lead' }, el('h4', { textContent: h }), el('p', { textContent: t }));
    const take = el('button', { type: 'button', className: 'go', textContent: 'Copy the command' }); take.dataset.take = `on-purpose research ${u.id}`; take.title = take.dataset.take;
    const FACE = {
      ask: () => [el('ol', { className: 'l-asks' }, ...u.asks.map((q, i) => { const l = el('li', { textContent: q }); l.style.setProperty('--n', i); return l; })), plate(part('So the first screen has', p(`${big(u.first)}.`)), part('Below the fold', p(`${big(u.later)}.`)))],
      ways: () => [el('ol', { className: 'l-ways' }, ...u.ways.map((w) => el('li', { className: 'l-pane' }, p(w))))],
      wrong: () => [lead('The look to leave', u.leave), plate(part('What goes wrong', list(u.trips, ([t, l]) => el('li', {}, `${t}. `, el('a', { href: l, target: '_blank', rel: 'noopener', textContent: 'Source', ariaLabel: `Source: ${t}` })))), part('States people forget', p(`${big(u.states.join('; '))}.`)))],
      best: () => [lead('What the best do', u.best), plate(part('Whose work to study', p(`${big(u.study.join(', '))}.`)), part('How sure this is', p(SURE[u.sure])), take)],
    };
    $('#kind').className = `l-kind k-${shown}`; $('#kind').replaceChildren(...FACE[shown]());
  };
  const kind = (id) => { u = USES.find((x) => x.id === id); $('#use-name').textContent = u.name; if (ready) pic.src = `${PICS}${SEEN[id][0]}.webp`; draw(); };
  pic.onload = () => { if (!calm()) pic.animate([{ opacity: .3, scale: 1.04 }, { opacity: 1, scale: 1 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  for (const b of faces) b.onclick = () => { shown = b.dataset.face; press(faces, b); draw(); };
  const line = row(kinds, (b) => kind(b.dataset.kind));
  kinds.append(...USES.map((x) => { const b = el('button', { type: 'button' }, el('span', { textContent: x.name })); b.dataset.kind = x.id; return b; }));
  kind('booking'); line.mark($('[data-kind=booking]', kinds), true);
  near(room, () => { ready = true; kind(u.id); for (const b of line.all()) b.prepend(img(SEEN[b.dataset.kind][1])); requestAnimationFrame(() => line.mark($('[aria-pressed=true]', kinds))); });
}

/* ---- colour: one composed scene, in one to five colours */
{
  const scene = $('#scene'), count = $('#schemes'), inks = $('#palette'), NAMES = { one: 'One', pair: 'Two', neighbours: 'Three, close', chord: 'Three, far', full: 'Five' };
  count.append(...SCHEMES.map((s) => { const b = el('button', { type: 'button', textContent: NAMES[s.id] ?? s.name, title: s.name }); b.dataset.scheme = s.id; b.onclick = (e) => tune({ colours: s.id }, e); return b; }));
  let chosen = 0; const tell = (c) => { $('#ink-say').replaceChildren(el('b', { textContent: `${c.name}, ${c.bg}. ` }), `${c.use} Words on it stand at ${contrast(c.ink, c.bg).toFixed(1)} to 1.`); };
  onWear(() => {
    const dark = matchMedia('(prefers-color-scheme: dark)').matches && d.ground.dark, t = dark || d.ground.tokens, own = (dark && d.colours.dark) || d.colours.set, n = own.length, s = SCHEMES.find((x) => x.id === d.colours.id);
    press($$('button', count), $(`[data-scheme="${d.colours.id}"]`, count)); scene.dataset.n = n; scene.dataset.scheme = d.colours.id; $('#scheme-say').textContent = s ? s.say : big(d.colours.says || 'Their own set.');
    const list = [...own.map((c) => ({ name: big(c.name.split(' / ')[0]), bg: c.fill, ink: c.ink, use: c.job && n < 5 ? `For ${c.job}.` : 'For one kind of thing, everywhere it appears.' })), { name: 'Page', bg: t.ground, ink: t.ink, use: 'What everything sits on.' }, { name: 'Panel', bg: t.surface, ink: t.ink, use: 'One step off the page.' }, { name: 'Ink', bg: t.ink, ink: t.ground, use: 'Reading.' }, { name: 'Action', bg: t.accent, ink: t['accent-ink'], use: 'What you can press.' }];
    chosen = Math.min(chosen, list.length - 1);
    inks.replaceChildren(...list.map((c, i) => { const b = el('button', { type: 'button', ariaPressed: String(i === chosen) }, el('i'), el('span', { textContent: c.name })); b.firstChild.style.background = c.bg; b.onclick = () => { chosen = i; press($$('button', inks), b); tell(c); }; return el('li', {}, b); })); tell(list[chosen]);
  });
}

/* ---- fonts: one voice at a time, saying what you type */
{
  const WORDS = { 'wide-plate': 'Weight 12.5 kg', 'tall-shout': 'KICK OFF 19:45', shopfront: 'Punctures ₹120', elastic: 'Stretch', quiet: 'The tide is out', 'plain-dealer': 'Council votes tonight', 'ink-trap': 'Ink on cheap paper', 'nordic-shop': 'Two good chairs', host: 'Build passed, 41s', signal: 'Here is the 6 o’clock', 'compressed-plex': 'Load 88 of 120', 'narrow-desk': 'Bid 1,204.50', cockpit: 'ALT 11,250', 'field-manual': 'git push', 'round-counter': 'Soup of the day', gum: 'Extra cheese?', 'fat-bagel': 'YUM', 'devanagari-pair': 'नमस्ते, hello', 'news-ticker': 'Mangoes ₹80 a kilo', 'sign-painter': 'Platform 4', 'two-script-book': 'एक कहानी, a story', ladoo: 'Sweets by the kilo', 'bazaar-slab': 'Est. price £240', 'ledger-slab': 'One hundred pounds', hinge: 'River bursts its banks', 'book-room': 'She closed the book and', broadsheet: 'Death of a salesman', 'fat-face': 'Curtain up', playbill: 'Two shows on Sunday', young: 'Plum jam', 'stix-proof': 'Let x be a point', hyperlegible: 'Il1 O0 rn m', madefor: 'Open an account', flux: 'Leaning in', 'dot-board': 'NEXT TRAIN 4 MIN', 'expanded-sign': 'Exit 14B', epi: 'Room 3, new works' };
  const room = $('#voice'), field = $('#v-word'), faces = $('#voices'), ruler = document.createElement('canvas').getContext('2d'); let v, own = '';
  // As large as the room allows: measured, because every face runs at its own width.
  const fit = () => { const wide = field.clientWidth, s = getComputedStyle(field); if (!wide || !v) return; field.style.fontSize = '100px'; const probe = $('#v-probe') ?? field.parentElement.appendChild(el('span', { id: 'v-probe', ariaHidden: 'true' })); probe.textContent = field.value || field.placeholder || 'Your words'; for (const k of ['fontFamily', 'fontWeight', 'fontStretch', 'letterSpacing']) probe.style[k] = s[k]; let px = 100; for (let i = 0; i < 2; i++) { probe.style.fontSize = field.style.fontSize = `${px}px`; probe.style.letterSpacing = getComputedStyle(field).letterSpacing; px = Math.max(20, Math.min(field.parentElement.clientHeight * .36, px * .97 * (wide - 8) / probe.getBoundingClientRect().width)); } field.style.fontSize = `${px}px`; };
  const show = (id) => {
    v = VOICES.find((x) => x.id === id); load(fontUrl(v)); $('#v-name').textContent = v.display.family; $('#v-say').textContent = `${big(v.voice)}.${v.body.family === v.display.family ? '' : ` Text in ${v.body.family}.`}`;
    set(field, v); set($('#v-name'), v); field.placeholder = WORDS[v.id] ?? v.display.family; field.value = own || field.placeholder; $('#v-text').style.fontFamily = `"${v.body.family}", ${v.body.fallback ?? 'sans-serif'}`; worn(); fit();
    document.fonts.load(`${v.set.weight} 60px ${face(v)}`, field.value).then(fit, () => {}); setTimeout(fit, 500);
  };
  const worn = () => { const on = v && v.id === d.voice.id; $('#v-wear').textContent = on ? 'The site speaks in it' : 'Speak in it everywhere'; $('#v-wear').ariaPressed = String(on); };
  const line = row(faces, (b) => show(b.dataset.voice)), eye = new IntersectionObserver((l) => { for (const x of l) if (x.isIntersecting) { eye.unobserve(x.target); load(x.target.dataset.font); } }, { rootMargin: '400px' });
  faces.append(...VOICES.map((x) => { const a = el('b', { textContent: x.id === 'devanagari-pair' || x.id === 'two-script-book' ? 'अa' : 'Ag' }); set(a, x); const b = el('button', { type: 'button' }, a, el('span', { textContent: x.display.family })); b.dataset.voice = x.id; b.dataset.font = fontUrl(x); eye.observe(b); return b; }));
  for (const b of $$('[data-voice-step]')) b.onclick = () => line.step(+b.dataset.voiceStep);
  field.oninput = () => { own = field.value; fit(); }; field.onfocus = () => { if (!own) field.select(); };
  $('#v-wear').onclick = (e) => { if (now.house) wear({ name: 'Your own', pins: { voice: v.id, ground: 'daylight', colours: 'chord', shape: 'eased', hue: d.ground.hue, accent: d.ground.accentHue } }, e); else tune({ voice: v.id }, e); };
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(room);
  onWear(() => { const id = VOICES.some((x) => x.id === d.voice.id) ? d.voice.id : v?.id ?? 'quiet'; if (!v || id === d.voice.id) { show(id); line.mark($(`[data-voice="${id}"]`, faces), true); } worn(); });
  near(room, () => line.mark($('[aria-pressed=true]', faces)), '200px');
}

/* ---- buttons: one material at a time, at work */
{
  const mats = $('#mats'), faces = $$('#make-face button'); let m = MAKES.find((x) => x.id === 'glass'), shown = 'says';
  const put = () => { for (const x of $$('.l-make')) x.hidden = x.dataset.for !== m.id; $('#make-name').textContent = m.name; $('#make-text').textContent = m[shown]; worn(); };
  const worn = () => { const on = m.id === d.make.id, b = $('#make-wear'); b.textContent = on ? 'You are wearing it' : 'Use it everywhere'; b.ariaPressed = String(on); };
  const line = row(mats, (b) => { m = MAKES.find((x) => x.id === b.dataset.mat); put(); }); line.mark($('[data-mat=glass]', mats), true);
  for (const b of faces) b.onclick = () => { shown = b.dataset.says; press(faces, b); put(); };
  $('#make-wear').onclick = (e) => { tune({ make: m.id }, e); say(`Buttons are ${m.name.toLowerCase()} now`); };
  document.addEventListener('click', (e) => { if (e.target.closest('#materials :is(.l-bench,.l-states) .c-btn:not([disabled],[aria-disabled=true])')) say('A sample. There is nothing behind it.'); });
  let first = true; onWear(() => { if (first) put(); first = false; worn(); });
}

/* ---- a first screen, made in nine steps */
{
  const build = $('#build'), li = $$('#steps li'), nobody = $('#nobody'), pull = $('#b-near'), play = $('#from-none'); let at = 9, back = 9, timer = 0;
  const fit = () => { for (const w of $$('.b-word', build)) { const box = w.parentElement; w.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(w); const k = box.offsetWidth ? r.getBoundingClientRect().width / box.getBoundingClientRect().width * box.offsetWidth : 0; if (k) w.style.fontSize = `${Math.min(100 * box.offsetWidth * .9 / k, box.offsetHeight * .34)}px`; } };
  const go = (n, still) => {
    at = n; build.dataset.step = n; build.classList.toggle('still', !!still); li.forEach((l, i) => { l.hidden = i !== (n || 10) - 1; }); $('#step-n').textContent = n ? `${n} of 9` : 'None of them'; nobody.ariaPressed = String(!n); pull.hidden = n !== 6;
    if (n === 3) for (const i of $$('[data-src]', build)) { i.src = i.dataset.src; delete i.dataset.src; } if (n === 4) for (const s of $$('[data-thumb]', build)) { s.append(img(s.dataset.thumb)); delete s.dataset.thumb; }
    if (n !== 6) { $('input', pull).value = 0; build.style.setProperty('--near', 0); } fit();
  };
  for (const b of $$('[data-step]', build.parentElement)) if (b !== build) b.onclick = () => { stop(); go(at ? (at - 1 + +b.dataset.step + 9) % 9 + 1 : back); };
  const stop = () => { clearTimeout(timer); timer = 0; play.textContent = 'Build it from nothing'; }, on = (n) => { go(n); if (n === 6) setTimeout(() => { if (timer && at === 6) { $('input', pull).value = 70; build.style.setProperty('--near', .7); } }, 500); if (n < 9) timer = setTimeout(() => on(n + 1), 2600); else stop(); };
  play.onclick = () => { if (timer) stop(); else { play.textContent = 'Stop here'; on(1); } };
  nobody.onclick = () => { stop(); if (at) { back = at; go(0); } else go(back); }; $('input', pull).oninput = (e) => build.style.setProperty('--near', e.target.value / 100);
  onWear(() => { fit(); document.fonts.ready.then(fit); }); new ResizeObserver(() => requestAnimationFrame(fit)).observe(build); go(9, true);
}

/* ---- motion */
let speed = 1; for (const b of $$('[data-speed]')) b.onclick = () => { speed = +b.dataset.speed; for (const x of $$('[data-speed]')) x.ariaPressed = String(x === b); };
const go = (e, frames, o) => { const a = e.animate(frames, { fill: 'both', ...o, ...(calm() && { duration: 1, delay: 0 }) }); a.playbackRate = speed; return a; };
const css = (k) => getComputedStyle(document.documentElement).getPropertyValue(k).trim(), ms = (k) => parseFloat(css(k)) || 1, clear = (r) => $$('*', r).forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
const btn = (t) => el('button', { type: 'button', className: 'd-btn', textContent: t });
const flip = (items, change) => { const a = items.map((e) => e.getBoundingClientRect()); change(); items.forEach((e, i) => { const b = e.getBoundingClientRect(), x = a[i].left - b.left, y = a[i].top - b.top; if (x || y) go(e, [{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: ms('--t-spring'), easing: css('--spring') }); }); };
const shot = (f, alt = '') => `<img src="${PICS}${f}.webp" alt="${alt}" draggable="false">`;
const HUNG = () => (innerWidth < 740 ? 'translate(-20%,-66%) scale(.5)' : 'translate(-84%,-13%) scale(.38)');
const MOVES = [
  ['A press', 'The card that floats when you pass over it says “I can be clicked” about everything. A press answers the finger.',
    (s) => { const b = btn('Reserve'); b.classList.add('d-huge'); s.append(b); b.onpointerenter = () => go(b, [{ translate: '0 0', scale: 1, boxShadow: '0 0 0 #0000' }, { translate: '0 -10px', scale: 1.08, boxShadow: '0 24px 30px -8px #0006' }], { duration: 450, easing: 'ease-in-out' }); b.onpointerleave = () => go(b, [{ translate: '0 -10px', scale: 1.08 }, { translate: '0 0', scale: 1 }], { duration: 450, easing: 'ease-in-out' }); b.onclick = () => {}; },
    (s) => { const b = btn('Reserve'); b.classList.add('d-huge'); s.append(b); b.onpointerdown = () => go(b, [{ scale: 1 }, { scale: .95 }], { duration: ms('--t-press'), easing: css('--ease-out') }); b.onpointerup = b.onpointerleave = () => go(b, [{ scale: .95 }, { scale: 1 }], { duration: ms('--t-spring'), easing: css('--spring') }); b.onclick = () => { b.textContent = b.textContent === 'Reserve' ? 'Reserved' : 'Reserve'; }; }, 'press', 'seats'],
  ['A menu', 'Growing slowly out of nothing in the middle hides where it came from. From the button, nearly full size, it is there before you look.',
    (s) => { const b = btn('Options'), m = el('div', { className: 'd-menu' }); m.innerHTML = '<span>Rename</span><span>Move to</span><span>Archive</span>'; s.append(el('div', { className: 'd-pop' }, b, m)); let on = 1; b.onclick = () => { on = !on; m.style.visibility = 'visible'; go(m, on ? [{ opacity: 0, scale: 0 }, { opacity: 1, scale: 1 }] : [{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0 }], { duration: 500, easing: 'ease-in' }); }; },
    (s) => { const b = btn('Options'), m = el('div', { className: 'd-menu' }); m.innerHTML = '<span>Rename</span><span>Move to</span><span>Archive</span>'; m.style.transformOrigin = '1rem 0'; s.append(el('div', { className: 'd-pop' }, b, m)); let on = 1; b.onclick = () => { on = !on; m.style.visibility = 'visible'; go(m, on ? [{ opacity: 0, scale: .95 }, { opacity: 1, scale: 1 }] : [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .97 }], { duration: ms('--t-small') * (on ? 1 : .65), easing: css('--ease-out') }); }; }, 'menu', 'sea-2'],
  ['Something changes place', 'When everything fades out and in, you have to read the list again. When rows travel, you see what overtook what.',
    (s) => { const u = el('ul', { className: 'd-list' }); let r = [['Bay 1', 12], ['Bay 2', 31], ['Bay 3', 8], ['Bay 4', 24]]; const draw = () => u.replaceChildren(...r.map(([a, b]) => el('li', {}, a, el('b', { textContent: b })))); draw(); const b = btn('Sort by wait'); let k = 0; b.onclick = () => { go(u, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).finished.then(() => { r.sort((x, y) => (k ? x[0].localeCompare(y[0]) : y[1] - x[1])); k = !k; draw(); go(u, [{ opacity: 0, translate: '0 20px' }, { opacity: 1, translate: '0 0' }], { duration: 500, easing: 'ease' }); }); }; s.append(u, b); s.style.gap = '1rem'; },
    (s) => { const u = el('ul', { className: 'd-list' }), r = [['Bay 1', 12], ['Bay 2', 31], ['Bay 3', 8], ['Bay 4', 24]].map(([a, b]) => Object.assign(el('li', {}, a, el('b', { textContent: b })), { a, b })); u.append(...r); const b = btn('Sort by wait'); let k = 0; b.onclick = () => { flip(r, () => u.append(...[...r].sort((x, y) => (k ? x.a.localeCompare(y.a) : y.b - x.b)))); k = !k; }; s.append(u, b); s.style.gap = '1rem'; }, 'bays', 'bicycle-1'],
  ['A picture opens', 'Fading one picture out and another in makes two things. Moving the one you pressed keeps it one thing.',
    (s) => { const a = el('button', { type: 'button', ariaLabel: 'Open the picture', className: 'd-photo' }), z = el('button', { type: 'button', ariaLabel: 'Close the picture', className: 'd-photo' }); a.innerHTML = z.innerHTML = shot('place-12'); a.style.transform = HUNG(); z.style.visibility = 'hidden'; s.append(a, z); const t = (x, y) => { go(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).finished.then(() => { x.style.visibility = 'hidden'; y.style.visibility = 'visible'; go(y, [{ opacity: 0, scale: .8 }, { opacity: 1, scale: 1 }], { duration: 400 }); }); }; a.onclick = () => t(a, z); z.onclick = () => t(z, a); },
    (s) => { const a = el('button', { type: 'button', ariaLabel: 'Open or close the picture', className: 'd-photo' }); a.innerHTML = shot('place-12'); s.append(a); let on = 0; const rest = () => (on ? 'none' : HUNG()); a.style.transform = rest(); a.onclick = () => { const from = getComputedStyle(a).transform; on = !on; a.style.transform = rest(); go(a, [{ transform: from }, { transform: on ? 'scale(1)' : rest() }], { duration: ms('--t-spring'), easing: css('--spring'), fill: 'none' }); }; }, 'wall', 'made-8'],
  ['A number changes', 'Counting up shows a hundred wrong numbers first. Put the right one there and mark that it changed.',
    (s) => { const n = el('span', { className: 'd-num', textContent: '128' }), b = btn('Next reading'); s.append(n, b); let v = 128, id; b.onclick = () => { clearInterval(id); v = v === 128 ? 341 : 128; let i = 0; id = setInterval(() => { i++; n.textContent = Math.round((v * i) / 40); if (i === 40) clearInterval(id); }, 30 / speed); }; },
    (s) => { const n = el('span', { className: 'd-num', textContent: '128' }), b = btn('Next reading'); s.append(n, b); let v = 128; b.onclick = () => { v = v === 128 ? 341 : 128; n.textContent = v; go(n, [{ backgroundColor: css('--field'), color: css('--field-ink') }, { backgroundColor: css('--field'), color: css('--field-ink'), offset: .4 }, { backgroundColor: 'transparent', color: '#fff' }], { duration: 900 }); }; }, 'depth', 'water-under'],
  ['A sheet', 'One closes only when it feels like it. The other is in your hand: pull it, throw it, change your mind half way.',
    (s) => { const b = btn('Open the order'), h = el('div', { className: 'd-sheet' }); h.innerHTML = '<b>Order 8841</b><span>Three loaves, ready at 8.</span>'; const x = btn('Close'); h.append(x); s.style.position = 'static'; s.append(b, h); b.onclick = () => { h.style.visibility = 'visible'; go(h, [{ translate: '0 100%' }, { translate: '0 0' }], { duration: 700, easing: 'cubic-bezier(.68,-.55,.27,1.55)' }); }; x.onclick = () => go(h, [{ translate: '0 0' }, { translate: '0 100%' }], { duration: 700, easing: 'ease-in' }).finished.then(() => { h.style.visibility = 'hidden'; }); },
    (s) => { const b = btn('Open the order'), h = el('div', { className: 'd-sheet' }); h.innerHTML = '<b>Order 8841</b><span>Three loaves, ready at 8. Pull me down.</span>'; const x = btn('Close'); h.append(x); s.style.position = 'static'; s.append(b, h); let y = 0, a, grab = null; const set = (v) => { y = v; h.style.translate = `0 ${v}px`; }, H = () => h.offsetHeight; const at = () => new DOMMatrix(getComputedStyle(h).transform).f + (parseFloat(getComputedStyle(h).translate.split(' ')[1]) || 0); const to = (v, e = css('--ease-out'), t = ms('--t-panel')) => { const f = at(); a?.cancel(); set(v); a = go(h, [{ translate: `0 ${f}px` }, { translate: `0 ${v}px` }], { duration: t, easing: e, fill: 'none' }); return a.finished.then(() => { if (y > 1) h.style.visibility = 'hidden'; }, () => {}); }; b.onclick = () => { if (h.style.visibility === 'hidden') set(H()); h.style.visibility = 'visible'; to(0); x.focus({ preventScroll: true }); }; const shut = () => { to(H(), css('--ease-out'), ms('--t-panel') * .7); b.focus({ preventScroll: true }); }; x.onclick = shut; h.onkeydown = (e) => { if (e.key === 'Escape') shut(); };
      h.onpointerdown = (e) => { if (e.target === x) return; const f = at(); a?.cancel(); set(f); grab = { y: e.clientY - f, last: e.clientY, t: e.timeStamp, v: 0 }; h.setPointerCapture(e.pointerId); }; h.onpointermove = (e) => { if (!grab) return; const v = e.clientY - grab.y; set(v < 0 ? v / 3 : v); const dt = e.timeStamp - grab.t; if (dt > 0) { grab.v = (e.clientY - grab.last) / dt; grab.last = e.clientY; grab.t = e.timeStamp; } }; h.onpointerup = h.onpointercancel = () => { if (!grab) return; const v = grab.v; grab = null; if (v > .5 || (y > H() / 2 && v > -.3)) shut(); else to(0, css('--spring'), ms('--t-spring')); }; }, 'order', 'food-2'],
  ['Arriving', 'Sections that fade up make people wait for words that were already there. Let the words stand, and let the subject do one thing.',
    (s) => { const u = el('div', { className: 'd-list' }); u.innerHTML = '<b>Row with us</b><span>Tuesdays, from the lock.</span><span>No kit needed.</span>'; const b = btn('Arrive again'); s.append(u, b); s.style.gap = '1rem'; b.onclick = () => [...u.children].forEach((c, i) => go(c, [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }], { duration: 900, delay: i * 250, easing: 'ease-out' })); },
    (s) => { const u = el('div', { className: 'd-list' }); u.innerHTML = '<b>Row with us</b><span>Tuesdays, from the lock.</span><span>No kit needed.</span>'; const b = btn('Arrive again'); s.append(u, b); b.onclick = () => go($('.l-back', s.parentElement), [{ transform: 'translate(-7%,2%) scale(1.16)' }, { transform: 'none' }], { duration: 1500, easing: css('--ease-out'), fill: 'none' }); }, 'arrive', 'place-1'],
  ['Finishing', 'Confetti belongs to nobody. A mark that belongs to the work lands once and stays there as proof.',
    (s) => { const b = btn('Hand it in'); s.append(el('div', { className: 'd-paper' }, el('b', { textContent: 'The river in winter' }), el('span', { textContent: 'Essay, 1,940 words' })), b); b.onclick = () => { for (let i = 0; i < 40; i++) { const c = el('i'); c.style.cssText = `position:absolute;left:50%;top:50%;width:8px;height:8px;background:hsl(${i * 9} 90% 60%)`; s.append(c); const a = (i / 40) * 6.283, r = 70 + ((i * 37) % 90); go(c, [{ translate: '0 0', rotate: '0deg' }, { translate: `${Math.cos(a) * r}px ${Math.sin(a) * r}px`, rotate: '400deg', opacity: 1, offset: .5 }, { translate: `${Math.cos(a) * r}px ${Math.sin(a) * r + 120}px`, rotate: '900deg', opacity: 0 }], { duration: 1600 }).finished.then(() => c.remove()); } }; },
    (s) => { const b = btn('Hand it in'), m = el('span', { className: 'g-stamp', textContent: 'Received 9:41' }); s.append(el('div', { className: 'd-paper' }, el('b', { textContent: 'The river in winter' }), el('span', { textContent: 'Essay, 1,940 words' }), m), b); m.style.visibility = 'hidden'; b.onclick = () => { m.style.visibility = 'visible'; go(m, [{ opacity: 0, scale: 1.7 }, { opacity: 1, scale: .97, offset: .7 }, { opacity: 1, scale: 1 }], { duration: 260, easing: 'cubic-bezier(.4,0,.9,.6)' }); }; }, 'desk', 'work-3'],
];
const THINGS = [['Violin', 'thing-1'], ['Watch', 'thing-4'], ['Teapot', 'thing-2']], pic = (f) => { const i = el('i', { className: 'd-pic ' + f }); i.innerHTML = shot(f); return i; };
const head = (f, a, b) => { const d = el('div', { className: 'd-head' }, pic(f), el('p', {}, el('b', { textContent: a }), el('span', { textContent: b }))); if (/^(food|seats)/.test(f)) d.classList.add('full'); return d; };
const UX = [
  ['Taking something away', 'People click through “Are you sure?” without reading. Do it, and let them take it back.',
    (s) => { const u = el('ul', { className: 'd-list' }); const add = ([t, f]) => { const b = el('button', { type: 'button', textContent: 'Delete', ariaLabel: `Delete ${t}` }); b.onclick = () => { const d = el('dialog', { className: 'd-sure' }), end = (gone) => { d.close(); d.remove(); if (gone) li.remove(); else b.focus(); }; const no = btn('Cancel'), yes = btn('OK'); no.onclick = () => end(false); yes.onclick = () => end(true); d.oncancel = (e) => { e.preventDefault(); end(false); }; d.append(el('p', { textContent: 'Are you sure you want to delete this item? This action cannot be undone.' }), no, yes); s.append(d); d.showModal(); }; const li = el('li', {}, pic(f), el('b', { textContent: t }), b); u.append(li); }; THINGS.forEach(add); s.append(u); },
    (s) => { const u = el('ul', { className: 'd-list' }), n = el('p', { role: 'status', className: 'd-row d-back' });  THINGS.forEach(([t, f]) => { const b = el('button', { type: 'button', textContent: 'Delete', ariaLabel: `Delete ${t}` }), li = el('li', {}, pic(f), el('b', { textContent: t }), b); b.onclick = () => { const next = li.nextSibling; flip([...u.children].filter((x) => x !== li), () => li.remove()); const back = el('button', { type: 'button', textContent: 'Put it back' }); back.onclick = () => { flip([...u.children], () => u.insertBefore(li, next?.parentNode ? next : null)); n.replaceChildren(); b.focus(); }; n.replaceChildren(`${t} deleted.`, back); }; u.append(li); }); s.append(u, n); s.style.gap = '.8rem'; }],
  ['Saying what is wrong', 'A code and an exclamation mark blame the person. Say what happened, what was kept, and what to do.',
    (s) => { const f = el('form', { className: 'd-field', noValidate: true }); f.innerHTML = '<input placeholder="Card number" aria-label="Card number"><p class="err" role="alert"></p>'; f.append(btn('Submit')); f.prepend(head('seats', 'Two seats, row F', '£18')); f.onsubmit = (e) => { e.preventDefault(); $('input', f).value = ''; $('.err', f).textContent = 'Error 402: Invalid input!'; }; $('button', f).type = 'submit'; s.append(f); },
    (s) => { const f = el('form', { className: 'd-field', noValidate: true }); f.innerHTML = '<label for="g-card">Card number</label><input id="g-card" inputmode="numeric" autocomplete="cc-number" aria-describedby="g-err"><p class="err" id="g-err" role="alert"></p>'; f.append(btn('Pay £18')); f.prepend(head('seats', 'Two seats, row F', '£18')); const i = $('input', f), p = $('.err', f); f.onsubmit = (e) => { e.preventDefault(); const n = i.value.replace(/\D/g, '').length; i.ariaInvalid = String(n < 16); p.textContent = n < 16 ? (n ? `That is ${n} digits, and a card has 16. Your seats are still held.` : 'Type the 16 digits on the front. Your seats are still held.') : ''; if (n < 16) i.focus(); else say('This is where it would be paid'); }; i.oninput = () => { if (i.value.replace(/\D/g, '').length >= 16) { i.ariaInvalid = 'false'; p.textContent = ''; } }; $('button', f).type = 'submit'; s.append(f); }],
  ['Asking', 'Every field costs people. Work out what you can, and let them correct it.',
    (s) => { const f = el('div', { className: 'd-field many' }); f.innerHTML = ['Title', 'First name', 'Last name', 'Company', 'Address 1', 'Address 2', 'City', 'County', 'Postcode', 'Phone'].map((x) => `<input placeholder="${x} *" aria-label="${x}">`).join(''); f.prepend(head('loaf', 'One loaf a week', 'Where should it go?')); s.append(f); },
    (s) => { const f = el('div', { className: 'd-field' }); f.innerHTML = '<label for="g-n">Your name</label><input id="g-n" autocomplete="name"><label for="g-p">Postcode</label><input id="g-p" autocomplete="postal-code" value="LS1 4AP"><p>Leeds, West Yorkshire. We deliver Tuesday or Friday.</p>'; f.prepend(head('loaf', 'One loaf a week', 'Where should it go?')); s.append(f); }],
  ['Nothing here yet', 'An empty screen is where somebody starts. Show what it will be, and the one thing to do.',
    (s) => { s.innerHTML = '<div class="d-app"><h4>Visits</h4><p>No data available.</p></div>'; },
    (s) => { const u = el('div', { className: 'd-list d-first' }); u.innerHTML = '<b>Your first visit goes here</b><p>Add a client and a day. It will look like this:</p><ul class="d-list" aria-hidden="true"><li style="outline:2px dashed var(--muted);outline-offset:-2px;color:inherit;background:none"><span>Mrs Adeyemi, boiler</span><span>Tue 9:00</span></li></ul>'; const b = btn('Add a visit'); b.onclick = () => say('This is where the form would open'); u.append(b); s.append(el('div', { className: 'd-app' }, el('h4', { textContent: 'Visits' }), u)); }],
];
/* one example at a time, in one room; both sides are made anew each time, so nothing is left half way */
const stand = (s, f) => { s.replaceChildren(); s.removeAttribute('style'); f(s); };
const CURVES = [['ease-in', 'cubic-bezier(.42,0,1,1)', 'feels like lag'], ['linear', 'linear', 'feels like a machine'], ['ease', 'cubic-bezier(.25,.1,.25,1)', 'the browser’s default'], ['this look, arriving', '--ease-out', 'answers'], ['this look, spring', '--spring', 'answers, with weight']];
const race = (s) => {
  const box = el('div', { className: 'l-race' }, ...CURVES.map(([n, , f]) => el('div', {}, el('b', { textContent: n }), el('span', { className: 'l-track' }, el('i')), el('span', { textContent: f })))), b = btn('Run them together'); s.append(box, b);
  b.onclick = () => $$('.l-track', box).forEach((t, i) => { const [, c, f] = CURVES[i], e = c.startsWith('--') ? css(c) : c, ball = t.firstChild, x = t.clientWidth - ball.offsetWidth, probe = ball.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: e, fill: 'both' }); probe.pause(); let half = 0; for (let k = 0; k <= 300; k += 2) { probe.currentTime = k; if (+getComputedStyle(ball).opacity >= .5) { half = k; break; } } probe.cancel(); go(ball, [{ translate: '0 0' }, { translate: `${x}px 0` }], { duration: 300, easing: e }); t.nextSibling.textContent = `${f}, half done at ${half}ms`; });
};
const checks = (s) => s.append(el('ul', { className: 'l-checks' }, ...[['Five seconds.', 'Show someone the first screen, hide it, ask what it is and what they would do.'], ['One task.', 'Give the job in their words, say nothing, count the wrong turns.'], ['A bad day.', 'One hand, sunlight, slow network, wrong password, a long name.'], ['The return.', 'Close it half way. Come back. Is everything there?'], ['The removal.', 'Take one thing off each screen. If nobody notices, leave it off.']].map(([a, b]) => el('li', {}, el('label', {}, el('input', { type: 'checkbox' }), el('span', {}, el('b', { textContent: a }), ` ${b}`))))));
const theatre = (room, pills, list, name, why) => {
  const stages = $$('.l-demo', room), sides = $$('.l-side button', room); let at = 0, side = 1;
  const show = () => { const [n, w, bad, good, scene, back] = list[at]; $(name).textContent = n; $(why).textContent = w; room.dataset.on = side; room.classList.toggle('one', !good); if (stages.length < 2) { const i = $('.l-back', room); room.dataset.scene = scene ?? 'lit'; i.hidden = !back; if (back) i.src = `${PICS}${back}.webp`; i.getAnimations().forEach((a) => a.cancel()); } if (stages.length > 1 && good) { stand(stages[0], bad); stand(stages[1], good); } else { stand(stages[0], good && side ? good : bad); if (stages[1]) stages[1].replaceChildren(); } };
  pills.append(...list.map(([n], i) => { const b = el('button', { type: 'button', textContent: n }); b.dataset.at = i; return b; }));
  const line = row(pills, (b) => { at = +b.dataset.at; show(); }); line.mark($('button', pills), true);
  for (const b of sides) b.onclick = () => { side = +b.dataset.side; press(sides, b); if (stages.length > 1) room.dataset.on = side; else show(); };
  $(name).textContent = list[0][0]; $(why).textContent = list[0][1]; onWear(() => { room.dataset.wears = d.make.id; }); near(room, show, '900px');
};
theatre($('#move-room'), $('#moves'), [...MOVES, ['Half done by', 'Length is the wrong number. What a person feels is when the move is half done. All of these take 300ms.', race]], '#move-name', '#move-why');
theatre($('#ux-room'), $('#cases'), [...UX, ['Test it in ten minutes', 'Five checks, one person who has not seen it, and a clock.', checks]], '#ux-name', '#ux-why');

/* ---- a company at a time: the room itself wears its grammar */
{
  const room = $('#house'), box = $('#houses'), faces = $$('#house-face button'), short = (h) => h.name.split(',')[0]; let h = HOUSES[0], shown = 'better';
  const tell = () => $('#h-text').replaceChildren(shown === 'lazy' ? p(h.lazy) : el('ul', {}, ...h.better.map((x) => el('li', { textContent: plain(x) }))));
  const show = () => { const x = deal({}, h.id); load(x.voice.css); room.style.cssText = tokensCss(x).match(/:root\s*\{([\s\S]*?)\n\}/)[1].replace(/\/\*[\s\S]*?\*\//g, ''); room.dataset.house = h.id; $('#h-name').textContent = h.name; $('#h-says').textContent = h.says; worn(); tell(); };
  const worn = () => { const on = now.house === h.id, b = $('#h-wear'); b.textContent = on ? `You are wearing ${short(h)}` : `Wear ${short(h)}`; b.ariaPressed = String(on); };
  for (const b of faces) b.onclick = () => { shown = b.dataset.copy; press(faces, b); tell(); };
  box.append(...HOUSES.map((x) => { const b = el('button', { type: 'button', textContent: short(x) }); b.dataset.house = x.id; return b; }));
  const line = row(box, (b) => { h = HOUSES.find((x) => x.id === b.dataset.house); show(); }); line.mark($('button', box), true); show();
  $('#h-wear').onclick = (e) => wear({ name: short(h), pins: {}, house: h.id }, e); onWear(worn);
}

/* ---- who to study */
const MARK = { shut: 'By reputation', seen: 'Seen by us' }, NOTE = { shut: 'We looked at every site here except the ones marked “By reputation”. Those are described by what they are known for.', seen: 'We looked at the ones marked “Seen by us”. The others are described by what they are known for.', none: 'We have not looked at these ourselves. Each is described by what it is known for.', all: 'We looked at each of these ourselves.' };
window.guideWorld = (w) => {
  bring(w);
  const every = trades(), field = $('#trade'), found = $('#found'), box = $('#tradebox'), kinds = $('#lands'), faces = $$('#trade-face button'), lands = new Intl.DisplayNames(['en'], { type: 'region' }), mine = (navigator.language.split('-')[1] || '').toUpperCase(); let t, side = 'sites';
  const sites = () => { const l = inOrder(t, mine), ul = el('ul', { className: 'l-sites' }), n = l.filter((s) => s.shut).length, marked = !n || n === l.length ? '' : n * 2 <= l.length ? 'shut' : 'seen'; ul.dataset.rest = (l.length - 5) % 4; ul.append(...l.map((s) => el('li', {}, el('a', { href: s.u, target: '_blank', rel: 'noopener' }, el('b', { textContent: s.n }), el('span', { textContent: big(s.see).replace(/\.?$/, '.') }), el('small', {}, s.c === 'world' ? '' : lands.of(s.c), marked && !!s.shut === (marked === 'shut') ? el('i', { textContent: MARK[marked] }) : ''))))); return [ul, el('p', { className: 'l-note', textContent: marked ? NOTE[marked] : n ? NOTE.none : NOTE.all })]; };
  const asks = () => { const take = el('button', { type: 'button', className: 'go', textContent: 'Copy the command', title: `on-purpose sites ${t.id}` }); take.dataset.take = `on-purpose sites ${t.id}`; return el('div', { className: 'l-visitors' }, el('ol', { className: 'l-asks' }, ...t.asks.map((q, i) => { const l = el('li', { textContent: q }); l.style.setProperty('--n', i); return l; })), el('div', { className: 'l-pane' }, part('Expected, so keep it', p(t.all)), part('Worth reaching for', p(t.best)), take)); };
  const draw = () => { $('#trade-name').textContent = t.name; box.replaceChildren(...[side === 'sites' ? sites() : asks()].flat()); };
  for (const b of faces) b.onclick = () => { side = b.dataset.side; press(faces, b); draw(); };
  const line = row(found, (b) => { t = every.find((x) => x.id === b.dataset.trade); draw(); });
  const offer = (l, first = l[0]) => { found.replaceChildren(...l.map((x) => { const b = el('button', { type: 'button', textContent: x.name }); b.dataset.trade = x.id; return b; })); found.classList.toggle('few', l.length < 5); t = first; line.mark($(`[data-trade="${first.id}"]`, found)); draw(); };
  const group = (n, id) => { kinds.value = n; const l = every.filter((x) => x.group === n); offer(l, l.find((x) => x.id === id) ?? l[0]); };
  kinds.append(...world().groups.map((g) => el('option', { value: g.name, textContent: g.name }))); kinds.onchange = () => { field.value = ''; group(kinds.value); };
  const search = () => {
    const q = field.value.trim(); if (!q) { group(kinds.value); return; } const l = tradesOf(q, 6); if (l.length) { kinds.value = l[0].group; offer(l); return; }
    found.replaceChildren(); $('#trade-name').textContent = 'Nothing goes by that name'; box.replaceChildren(el('p', { className: 'l-none', textContent: `Nothing here goes by “${q}”. Say what is sold or done, such as shoes, teeth or parking, or pick a kind of trade beside it.` }));
  };
  field.oninput = search; field.form.onsubmit = (e) => { e.preventDefault(); search(); }; group(world().groups[0].name, 'charting');
};
// The trades are half a megabyte, so they come when somebody comes near them.
near($('#study'), () => document.head.append(el('script', { src: `${GUIDE}world.js` })), '1800px 0px');
}
