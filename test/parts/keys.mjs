// Walks through every part with nothing but the Tab key, on a computer and on a phone's width: is everything reached, seen when it is reached, and left again?
//   npm run test:keys             all of them (a few minutes)
//   npm run test:keys -- nav-lamp only the parts named
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentsPage } from '../../skills/anti-slop-design-pro/scripts/lib/components.mjs';

let pw; for (const from of [import.meta.url, '/']) try { pw = createRequire(from)('playwright'); break; } catch { /* try the next place */ }
if (!pw) { console.error('Needs a browser: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
const at = fileURLToPath(new URL('../../skills/anti-slop-design-pro/assets/components/', import.meta.url)), named = process.argv.slice(2);
const ids = named.length ? named : readdirSync(at).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)), dir = mkdtempSync(join(tmpdir(), 'keys-')), browser = await pw.chromium.launch();
let good = 0, bad = 0, stops = 0, still = 0;

/** In the page: what can take the keyboard, and how each looks before it has it. */
function ready(id) {
  const root = document.getElementById(`part-${id}`), K = (window.K = { root, met: new Set() }), css = getComputedStyle, all = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex],[contenteditable=true],audio[controls],video[controls]';
  K.seen = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && e.checkVisibility({ visibilityProperty: true }) && !e.closest('[inert],[aria-hidden=true]'); };
  K.look = (e) => { const one = (q, p) => { const s = css(q, p); return [s.outlineStyle === 'none' ? '' : `${s.outlineStyle}${s.outlineWidth}${s.outlineColor}`, s.boxShadow, s.borderColor, s.borderWidth, s.backgroundColor, s.backgroundImage.length, s.color, s.textDecorationLine, s.transform, s.opacity, s.filter, s.width].join(); }; const l = [e, ...(e.labels || []), e.parentElement, e.parentElement?.parentElement, e.previousElementSibling, e.nextElementSibling, ...e.children].filter((q) => q && root.contains(q)); return l.map((q) => one(q) + one(q, '::before') + one(q, '::after')).join('|'); };
  const list = () => [...root.querySelectorAll(all)].filter((e) => !e.disabled && e.tabIndex >= 0 && K.seen(e) && !(e.type === 'radio' && [...root.querySelectorAll('input[type=radio]')].some((r) => r !== e && r.name === e.name && r.form === e.form && (r.checked || (!e.checked && K.met.has(r))))));
  K.list = list; K.off = new Set(root.querySelectorAll(':disabled')); K.was = new Map(list().map((e) => [e, K.look(e)])); const s = document.createElement('span'); s.tabIndex = -1; root.prepend(s); s.focus(); K.start = s; const end = document.createElement('button'); end.textContent = 'after'; end.id = 'after-the-part'; root.after(end);
  K.name = (e) => `${e.tagName.toLowerCase()} “${(e.getAttribute('aria-label') || e.labels?.[0]?.innerText || e.innerText || e.name || '').replace(/\s+/g, ' ').trim().slice(0, 30)}”`;
  // Looks pressable, and only a mouse can: nothing in it, round it or beside it takes the keyboard.
  K.mouse = [...root.querySelectorAll('*')].filter((e) => K.seen(e) && css(e).cursor === 'pointer' && css(e.parentElement).cursor !== 'pointer' && !e.closest(`${all},label`) && !e.querySelector(`${all}`));
  // What the part says just now: words on show, states and values. And one press of the mouse, giving back only what it newly said.
  const facts = () => new Set([...root.querySelectorAll('*')].flatMap((e) => { let at = ''; for (let n = e; n !== root; n = n.parentElement) at = `${[...n.parentElement.children].indexOf(n)}.${at}`; const words = e.checkVisibility({ visibilityProperty: true }) ? [...e.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim() : ''; return [...['aria-current', 'aria-selected', 'aria-pressed', 'aria-checked', 'aria-expanded', 'aria-label', 'aria-valuenow', 'aria-valuetext', 'open'].filter((a) => e.hasAttribute(a)).map((a) => `${at} ${a}=${e.getAttribute(a)}`), ...(words ? [`${at} says ${words}`] : []), ...(e.matches('input,textarea,select') ? [`${at} holds ${e.value} ${e.checked}`] : [])]; }));
  K.news = (was) => [...facts()].filter((f) => !was.has(f)); K.facts = facts;
  K.press = (e) => { const was = facts(), b = e.getBoundingClientRect(), o = { bubbles: true, button: 0, pointerType: 'mouse', clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 }; for (const t of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(t, o)); e.dispatchEvent(new MouseEvent('click', o)); return K.news(was); };
  return K.was.size;
}
/** A button that is off when the page opens (“Previous” at the start of a row) is right to be passed by, if Enter on another button wakes it and Shift+Tab from there lands on it. */
async function woken(p, id, i) {
  const [off, at] = await p.evaluate((i) => [K.off.has(K.left[i]), [...K.root.querySelectorAll('*')].indexOf(K.left[i])], i); if (!off) return false;
  const fresh = async () => { await p.reload(); await p.waitForTimeout(300); await p.evaluate(ready, id); }; await fresh(); const many = await p.evaluate(() => K.list().filter((e) => e.matches('button')).length);
  for (let b = 0; b < many; b++) { await fresh(); await p.evaluate((b) => K.list().filter((e) => e.matches('button'))[b].focus(), b); await p.keyboard.press('Enter'); await p.keyboard.press('Shift+Tab'); if (await p.evaluate((at) => document.activeElement === [...K.root.querySelectorAll('*')][at], at)) return true; }
  return false;
}
/** What only a mouse seems able to press, less what the keyboard does another way: an option that the arrow keys walk to from a stop, or a press whose whole effect the part’s own buttons and sliders also have. */
async function keyless(p, id) {
  // Options of a list are not Tab stops: go to what holds the keyboard for the list, walk down it and see which ones are chosen on the way.
  const lists = await p.evaluate(() => { K.owners = [...new Set(K.mouse.map((e) => e.closest('[role=option]')?.closest('[role=listbox]')).filter(Boolean))].map((l) => [l, [l, ...(l.id ? K.root.querySelectorAll(`[aria-controls~="${l.id}"]`) : [])].find((o) => K.met.has(o))]).filter(([, o]) => o); K.chosen = new Set(); return K.owners.map(([l]) => l.querySelectorAll('[role=option]').length); });
  for (const [n, many] of lists.entries()) { await p.evaluate((n) => K.owners[n][1].focus(), n); for (let k = 0; k <= many; k++) { await p.keyboard.press('ArrowDown'); await p.evaluate((n) => { const [l, o] = K.owners[n], a = o.getAttribute('aria-activedescendant'), e = a ? document.getElementById(a) : l.contains(document.activeElement) ? document.activeElement : null; if (e && l.contains(e)) K.chosen.add(e); }, n); } }
  const left = await p.evaluate(() => K.mouse.map((e, i) => [i, K.name(e), K.chosen.has(e.closest('[role=option]'))]).filter((x) => !x[2])); if (!left.length) return [];
  // The rest: try every button once and every slider step by step, each on a fresh page, and gather what they can make the part say.
  const fresh = async () => { await p.reload(); await p.waitForTimeout(300); await p.evaluate(ready, id); }, can = new Set(), add = (l) => l.forEach((f) => can.add(f)); await fresh();
  const [buttons, sliders] = await p.evaluate(() => ['button,[role=button]', '[role=slider],input[type=range]'].map((q) => K.list().filter((e) => e.matches(q)).length));
  for (let i = 0; i < buttons; i++) { await fresh(); add(await p.evaluate((i) => K.press(K.list().filter((e) => e.matches('button,[role=button]'))[i]), i)); }
  for (let i = 0; i < sliders; i++) { await fresh(); await p.evaluate((i) => { K.list().filter((e) => e.matches('[role=slider],input[type=range]'))[i].focus(); K.before = K.facts(); }, i); for (let k = 0; k < 60; k++) { await p.keyboard.press('ArrowRight'); add(await p.evaluate(() => K.news(K.before))); } }
  const only = []; for (const [i, name] of left) { await fresh(); const did = await p.evaluate((i) => K.press(K.mouse[i]), i); if (!did.length || !did.every((f) => can.has(f))) only.push(name); } return only;
}
const walk = async (id, n, width) => {
  const c = await browser.newContext({ viewport: { width, height: 860 }, reducedMotion: 'reduce' }), p = await c.newPage(), f = join(dir, `${n}.html`), wrong = []; writeFileSync(f, componentsPage([id], {}));
  try {
    await p.goto(`file://${f}`); await p.waitForTimeout(500); const many = await p.evaluate(ready, id); let out = false, pale = [], last = null, same = 0;
    for (let k = 0; k < many + 40; k++) {
      await p.keyboard.press('Tab'); const r = await p.evaluate(() => { const e = document.activeElement; if (!K.root.contains(e)) return { out: true }; const first = !K.met.has(e); K.met.add(e); const b = e.getBoundingClientRect(); return { first, i: K.met.size, name: K.name(e), look: K.was.has(e) ? K.was.get(e) !== K.look(e) : true, off: b.right < 1 || b.left > innerWidth - 1 || b.bottom < 1 || b.top > innerHeight - 1, field: e.matches('input:not([type=checkbox],[type=radio],[type=range]),textarea,select,audio,video,[contenteditable]') }; });
      if (r.out) { out = true; break; } if (r.first) stops++; if (r.off && r.first) { await p.waitForTimeout(350); if (await p.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return b.right < 1 || b.left > innerWidth - 1 || b.bottom < 1 || b.top > innerHeight - 1; })) wrong.push(`${r.name} has the keyboard outside the screen`); }
      if (!r.look && r.first) { await p.waitForTimeout(220); // nothing in its style has changed: ask the picture
        const box = await p.evaluate(() => { const b = document.activeElement.getBoundingClientRect(); return { x: Math.max(0, b.x - 10), y: Math.max(0, b.y - 10), width: Math.min(innerWidth, b.width + 20), height: Math.min(innerHeight, b.height + 20) }; }), shot = () => p.screenshot({ clip: box, animations: 'disabled', caret: 'initial' }).catch(() => Buffer.from(String(Math.random()))), a = await shot(); await p.evaluate(() => { K.now = document.activeElement; K.now.blur(); }); const b = await shot(); await p.evaluate(() => K.now.focus({ focusVisible: true })); if (a.equals(b)) pale.push(r.name); }
      same = r.name === last ? same + 1 : 0; last = r.name;
    }
    if (!out) wrong.push('Tab does not get out of it'); if (pale.length) wrong.push(`nothing shows on ${pale.slice(0, 3).join(', ')}${pale.length > 3 ? ` and ${pale.length - 3} more` : ''}`);
    const r = await p.evaluate(() => { K.left = K.list().filter((e) => !K.met.has(e) && !(e.type === 'radio')); return { left: K.left.length, mouse: K.mouse.length, met: K.met.size }; }); if (!r.met && !r.mouse) still++;
    // A control can come to life behind the keyboard (“Previous”, once the row has moved on): then one step from its neighbour, on or back, must land on it.
    if (r.left && out) { const missed = []; for (let i = 0; i < r.left; i++) { let got = false; for (const [side, key] of [[1, 'Shift+Tab'], [-1, 'Tab']]) { if (got) break; if (!(await p.evaluate(([i, side]) => { const e = K.left[i], l = K.list(), n = l[l.indexOf(e) + side] ?? (side > 0 ? document.getElementById('after-the-part') : null); if (!l.includes(e) || !n) return false; n.focus(); return true; }, [i, side]))) continue; await p.waitForTimeout(120); await p.keyboard.press(key); got = await p.evaluate((i) => document.activeElement === K.left[i], i); } if (!got && !(await woken(p, id, i))) missed.push(await p.evaluate((i) => K.name(K.left[i]), i)); } if (missed.length) wrong.push(`never reached: ${missed.slice(0, 3).join(', ')}`); }
    const only = r.mouse ? await keyless(p, id) : []; if (only.length) wrong.push(`only a mouse can press ${only.slice(0, 3).join(', ')}`);
  } catch (e) { wrong.push(e.message.split('\n')[0]); } finally { await c.close(); } return wrong;
};
await Promise.all([0, 1, 2, 3].map(async (n) => { for (let id; (id = ids.shift());) { const w = []; for (const width of [1000, 390]) for (const x of await walk(id, n, width)) if (!w.some((y) => y.startsWith(x))) w.push(`${x} [${width}px]`); if (w.length) { bad++; console.log(`FAIL ${id}: ${w.join('; ')}`); } else good++; } }));
await browser.close(); rmSync(dir, { recursive: true }); console.log(`${good} parts can be used with the Tab key alone, ${bad} cannot; ${stops} stops made, ${still / 2} parts have nothing to press`); process.exitCode = bad ? 1 : 0;
