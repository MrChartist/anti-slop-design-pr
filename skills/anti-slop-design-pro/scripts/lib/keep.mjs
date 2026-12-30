// The most common complaint about AI edits is not ugliness. It is that something nobody mentioned changed, or stopped working.
// `keep` remembers a page as it stands; `kept` opens it again after the edit and says what is different, broken things first.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { findPlaywright } from './look.mjs';

const DIR = '.antislop/kept', SIZES = [['desktop', { viewport: { width: 1440, height: 900 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]];
const LOCAL = /^file:|^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?:[:/]|$)/;
const urlOf = (t) => /^(?:https?|file):/.test(t) ? t : existsSync(resolve(t)) ? pathToFileURL(resolve(t)).href : null;
const slug = (t) => t.replace(/^\w+:\/+/, '').replace(/[?#].*$/, '').replace(/\.html?$/, '').split('/').filter(Boolean).slice(-2).join('-').replace(/[^\w-]+/g, '-').toLowerCase() || 'page';

/* Runs in the page. Places are measured inside their own section, so a section that merely got pushed down does not count as changed. */
function read(asked) {
  const clean = (s) => (s || '').trim().replace(/\s+/g, ' ').slice(0, 90), out = [], seen = {}, sections = new Map();
  const CONTROL = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=switch],[role=menuitem]';
  const home = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) if (/^(?:SECTION|HEADER|FOOTER|NAV|ASIDE|ARTICLE|FORM|DIALOG)$/.test(n.tagName) && n.parentElement?.closest('section,article,aside,dialog') == null) return n; return e.closest('main') || document.body; };
  const called = (s) => { if (!sections.has(s)) sections.set(s, s.id || clean(s.getAttribute('aria-label')) || clean(s.querySelector('h1,h2,h3')?.textContent) || s.tagName.toLowerCase()); return sections.get(s); };
  const path = (e, top) => { const p = []; for (let n = e; n && n !== top; n = n.parentElement) p.unshift(`${n.tagName}${[...n.parentElement.children].filter((x) => x.tagName === n.tagName).indexOf(n)}`); return p.join('>'); };
  const name = (e) => clean(e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.innerText || e.placeholder || e.alt || e.querySelector('[aria-label],title')?.textContent || e.name || e.type || e.getAttribute('role'));
  let n = 0;
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest('script,style,template,noscript') || !e.checkVisibility?.({ visibilityProperty: true })) continue; if (n > 2500) break;
    const control = e.matches(CONTROL), pic = !control && (e.matches('img,video,canvas,iframe') || (e.tagName === 'svg' && !e.parentElement.closest('svg') && e.matches('[role=img],[aria-label]')));
    const words = !control && !pic && !e.closest('svg') && [...e.childNodes].some((k) => k.nodeType === 3 && k.data.trim()); if (!control && !pic && !words) continue;
    const kind = control ? 'control' : pic ? 'picture' : 'words', text = control ? name(e) : pic ? clean(e.alt || e.getAttribute('aria-label') || (e.currentSrc || e.src || '').split('/').pop() || e.tagName) : clean(e.innerText); if (!text) continue;
    const s = home(e), a = s.getBoundingClientRect(), b = e.getBoundingClientRect(), c = getComputedStyle(e), k = `${kind}|${text}`; seen[k] = (seen[k] || 0) + 1; n++;
    if (control) e.dataset.kept = out.length;
    out.push({ kind, text, nth: seen[k], path: path(e, s), in: called(s), asked: Boolean(asked && e.closest(asked)), box: [b.left - a.left, b.top - a.top, b.width, b.height].map(Math.round), ...(control && { to: e.getAttribute('href') || '', off: e.disabled || e.ariaDisabled === 'true' }),
      style: { colour: c.color, background: c.backgroundColor, font: c.fontFamily.split(',')[0].replace(/["']/g, ''), size: c.fontSize, weight: c.fontWeight, tracking: c.letterSpacing, corners: c.borderTopLeftRadius, border: c.borderTopWidth } });
  }
  return { items: out, wide: document.documentElement.scrollWidth - innerWidth };
}
/* Presses each button once and notes whether anything answered. Nothing is ever sent: only reads leave the page, and links are not followed. */
async function press() {
  addEventListener('click', (e) => { if (e.target.closest?.('a[href]')) e.preventDefault(); }, true); addEventListener('submit', (e) => e.preventDefault(), true);
  const answers = {}, look = () => `${document.documentElement.className}|${document.activeElement?.tagName}${document.activeElement?.id}|${scrollY | 0}`;
  for (const e of [...document.querySelectorAll('[data-kept]')].filter((x) => x.matches('button,summary,[role=button],[role=tab],[role=switch]') && !x.disabled).slice(0, 60)) {
    if (!e.isConnected || !e.checkVisibility()) continue; let hit = false; const was = look(), o = new MutationObserver(() => { hit = true; }); o.observe(document, { subtree: true, childList: true, attributes: true, characterData: true }); const open = document.querySelectorAll(':popover-open,dialog[open]').length, state = () => [...document.querySelectorAll('[data-kept]')].length;
    const n = state(); e.click(); await new Promise((r) => setTimeout(r, 90)); o.disconnect(); answers[e.dataset.kept] = hit || was !== look() || open !== document.querySelectorAll(':popover-open,dialog[open]').length || n !== state() || document.getAnimations().length > 0;
    document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll(':popover-open').forEach((d) => d.hidePopover());
  }
  return answers;
}

async function snap(target, { asked, when, shots }) {
  const url = urlOf(target); if (!url) throw new Error(`Nothing to open at ${target}`);
  const { chromium } = await findPlaywright(), b = await chromium.launch();
  try {
    return Object.fromEntries(await Promise.all(SIZES.map(async ([size, o]) => {
      const c = await b.newContext({ ...o, reducedMotion: 'reduce', bypassCSP: true, serviceWorkers: 'block' }), p = await c.newPage(), threw = [];
      p.on('pageerror', (e) => threw.push(e.message.split('\n')[0].slice(0, 160))); p.on('dialog', (d) => d.dismiss().catch(() => {}));
      await p.clock.setFixedTime(new Date(when)); await p.addInitScript(() => { let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; });
      await p.goto(url, { waitUntil: 'load', timeout: 30000 }); await p.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {}); await p.evaluate(() => document.fonts.ready.then(() => 0)); await p.waitForTimeout(400);
      if (asked && !await p.locator(asked).count()) throw new Error(`Nothing on the page matches "${asked}".`);
      const r = await p.evaluate(read, asked || ''); await p.screenshot({ path: `${shots}-${size}.png`, fullPage: true });
      await p.route('**/*', (q) => q.request().method() === 'GET' && !q.request().isNavigationRequest() ? q.continue() : q.abort());
      const answers = LOCAL.test(url) ? await p.evaluate(press).catch(() => ({})) : {}; for (const [i, yes] of Object.entries(answers)) r.items[i].answers = yes;
      return [size, { ...r, threw: [...new Set(threw)] }];
    })));
  } finally { await b.close(); }
}

export async function keep(target, { as, cwd = process.cwd() } = {}) {
  const id = as || slug(target), dir = join(cwd, DIR); mkdirSync(dir, { recursive: true }); const when = new Date().toISOString(), pages = await snap(target, { when, shots: join(dir, `${id}-before`) });
  writeFileSync(join(dir, `${id}.json`), JSON.stringify({ id, target, when, pages })); const d = pages.desktop.items;
  return { id, target, words: d.filter((x) => x.kind === 'words').length, controls: d.filter((x) => x.kind === 'control').length, pressed: d.filter((x) => x.answers !== undefined).length, dead: d.filter((x) => x.answers === false).map((x) => x.text), shots: SIZES.map(([s]) => `${DIR}/${id}-before-${s}.png`) };
}

const LOOKS = { colour: 'text colour', background: 'background', font: 'typeface', size: 'text size', weight: 'weight', tracking: 'letter spacing', corners: 'corners', border: 'border' };
export function compare(before, after, wanted = []) {
  const broken = [], said = [], looks = {}, moved = {}, meant = new Set();
  for (const [size] of SIZES) {
    const a = before[size], b = after[size], left = new Set(b.items), key = (x) => `${x.kind}|${x.text}|${x.nth}`, by = new Map(b.items.map((x) => [key(x), x])), pairs = [], lost = [];
    for (const x of a.items) { const y = by.get(key(x)); if (y && left.delete(y)) pairs.push([x, y]); else lost.push(x); }
    // Same place, same kind, new words: changed rather than gone.
    for (const x of lost.splice(0)) { const y = [...left].find((z) => z.kind === x.kind && z.in === x.in && z.path === x.path) || [...left].find((z) => z.kind === x.kind && z.path === x.path && x.path); if (y) { left.delete(y); pairs.push([x, y]); } else lost.push(x); }
    const hers = (x) => wanted.some((w) => x.text.toLowerCase().includes(w)); const areas = new Set(b.items.filter((x) => x.asked).map((x) => x.in)), ok = (x) => hers(x) || x.asked || (areas.has(x.in) && !b.items.some((y) => y.in === x.in && !y.asked));
    const add = (list, where, text, mine) => { if (mine) { meant.add(where); return; } const hit = list.find((l) => l.text === text && l.where === where); if (hit) hit.sizes.add(size); else list.push({ where, text, sizes: new Set([size]) }); };
    for (const x of lost) add(x.kind === 'control' ? broken : said, x.in, x.kind === 'control' ? `“${x.text}” cannot be used any more: it is gone or hidden` : x.kind === 'picture' ? `the picture “${x.text}” is gone` : `gone: “${x.text}”`, ok(x));
    for (const x of left) add(said, x.in, `new ${x.kind === 'words' ? 'words' : x.kind}: “${x.text}”`, x.asked || hers(x));
    for (const [x, y] of pairs) {
      const mine = ok(y) || hers(x); if (x.text !== y.text) add(said, y.in, `“${x.text}” now says “${y.text}”`, mine);
      if (x.answers && y.answers === false) add(broken, y.in, `“${y.text}” did something when pressed, and now does nothing`, false);
      if (x.kind === 'control' && !x.off && y.off) add(broken, y.in, `“${y.text}” is switched off`, false); if (x.to && x.to !== y.to) add(broken, y.in, `“${y.text}” went to ${x.to} and now goes to ${y.to || 'nowhere'}`, mine);
      for (const k of Object.keys(LOOKS)) if (x.style[k] !== y.style[k]) { if (mine) { meant.add(y.in); continue; } const g = (looks[`${k}|${x.style[k]}|${y.style[k]}`] ||= { what: LOOKS[k], from: x.style[k], to: y.style[k], in: new Set(), items: new Set() }); g.in.add(y.in); g.items.add(y.text); }
      if (x.text === y.text && x.box.some((v, i) => Math.abs(v - y.box[i]) > 4)) { if (mine) meant.add(y.in); else { const g = (moved[y.in] ||= { items: new Set(), sizes: new Set() }); g.items.add(y.text); g.sizes.add(size); } }
    }
    for (const t of b.threw) if (!a.threw.includes(t)) add(broken, 'script', `a new error: ${t}`, false); if (b.wide > 1 && a.wide <= 1) add(broken, 'page', `it now scrolls sideways by ${b.wide}px`, false);
  }
  return { broken, said, looks: Object.values(looks).sort((x, y) => y.items.size - x.items.size), moved: Object.entries(moved).map(([where, m]) => ({ where, ...m })), meant: [...meant] };
}

export async function kept(target, { as, asked, words, cwd = process.cwd() } = {}) {
  const id = as || slug(target), file = join(cwd, DIR, `${id}.json`); if (!existsSync(file)) throw new Error(`Nothing kept for "${id}". Run \`antislop keep ${target}\` before editing, not after.`);
  const was = JSON.parse(readFileSync(file, 'utf8')), now = await snap(target, { asked, when: was.when, shots: join(cwd, DIR, `${id}-after`) }), r = compare(was.pages, now, String(words || '').split('|').map((w) => w.trim().toLowerCase()).filter(Boolean));
  return { id, asked: asked || null, ...r, clean: !(r.broken.length + r.said.length + r.looks.length + r.moved.length), shots: ['before', 'after'].map((s) => `${DIR}/${id}-${s}-desktop.png`) };
}

const only = (s) => s.size === 1 ? ` (${[...s][0]} only)` : '', few = (s, n = 3) => { const l = [...s]; return `${l.slice(0, n).map((t) => `“${t.slice(0, 40)}”`).join(', ')}${l.length > n ? ` and ${l.length - n} more` : ''}`; };
export function keepText(r) { return `Kept ${r.id}: ${r.words} pieces of text, ${r.controls} controls${r.pressed ? `, ${r.pressed} of them pressed to see what they do` : ''}, at desktop and phone size.${r.dead.length ? `\nAlready doing nothing when pressed: ${few(new Set(r.dead), 6)}.` : ''}\nNow make the change. Then: antislop kept ${r.target} --asked "<selector of the part you were asked to change>"`; }
export function keptText(r) {
  const rows = (l) => l.slice(0, 14).map((x) => `  - ${x.where}: ${x.text}${only(x.sizes)}`).concat(l.length > 14 ? [`  … ${l.length - 14} more`] : []), out = [];
  if (r.clean) return `${r.asked ? `Only ${r.asked} changed.` : 'Nothing changed.'} Everything else reads, sits and works as it did, at desktop and phone size.\nbefore ${r.shots[0]}\nafter  ${r.shots[1]}`;
  if (r.broken.length) out.push('BROKEN. Put these right before anything else.', ...rows(r.broken), '');
  const rest = []; if (r.said.length) rest.push('  Words and pictures', ...rows(r.said).map((x) => `  ${x}`)); if (r.looks.length) rest.push('  Looks', ...r.looks.slice(0, 12).map((g) => `    - ${g.what} ${g.from} → ${g.to} on ${few(g.items)} in ${[...g.in].slice(0, 3).join(', ')}`)); if (r.moved.length) rest.push('  Places and sizes', ...r.moved.slice(0, 10).map((m) => `    - ${m.where}: ${few(m.items)}${only(m.sizes)}`));
  if (rest.length) out.push(r.asked ? `Changed outside ${r.asked}. Nobody asked for these: undo each one, or say plainly why it had to change.` : 'Different from before. Which of these were asked for? Undo the rest. (--asked "<selector>" sets the asked-for part aside.)', ...rest, '');
  if (r.meant.length) out.push(`Changed where asked: ${r.meant.join(', ')}.`); return [...out, `before ${r.shots[0]}`, `after  ${r.shots[1]}`].join('\n');
}
