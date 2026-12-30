// Puts a finished page through the content and sizes it will meet in use.
import { findPlaywright } from './look.mjs';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

/** Runs in the page: what overflows, what is cut, which words sit on other words. */
function breakage() {
  const name = (e) => `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''} “${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 32)}”`;
  const de = document.documentElement, out = []; let hidden = false;
  if (de.scrollWidth > innerWidth + 1 && !/hidden|clip/.test(getComputedStyle(de).overflowX + getComputedStyle(document.body).overflowX)) {
    const all = [...document.body.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && ![...ancestors(e)].some((p) => /auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX))).sort((a, b) => a.getBoundingClientRect().right - b.getBoundingClientRect().right || b.querySelectorAll('*').length - a.querySelectorAll('*').length);
    // A neighbour in the same row is stretched along: blame the longest word that cannot break, if there is one.
    const word = (e) => { let m = 0; for (const n of e.childNodes) if (n.nodeType === 3) for (const x of n.data.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(n, x.index); r.setEnd(n, x.index + x[0].length); const b = r.getClientRects(); if (b.length === 1) m = Math.max(m, b[0].width); } return m; };
    const long = all.map((e) => [word(e), e]).sort((a, b) => b[0] - a[0])[0], w = long && long[0] > innerWidth * 0.6 ? long[1] : all.pop();
    out.push(`page scrolls sideways by ${de.scrollWidth - innerWidth}px${w ? `, from ${name(w)}` : ''}`);
  }
  // A page that hides its overflow does not scroll sideways: it cuts the words off instead, which is worse and harder to notice.
  else if (de.scrollWidth > innerWidth + 1 || /hidden|clip/.test(getComputedStyle(de).overflowX + getComputedStyle(document.body).overflowX)) hidden = true;
  function* ancestors(e) { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) yield p; }
  function srOnly(e) { for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n), b = n.getBoundingClientRect(); if ((b.width <= 2 || b.height <= 2) && s.overflow !== 'visible') return true; if (/inset\(50%|rect\((?:0px|1px)/.test(s.clipPath + s.clip)) return true; } return false; }
  // The part of a line that shows, after every scrolling or clipping ancestor has had its say.
  // What an element lets through: its box when it clips overflow, less any clip-path inset. Other shapes return their bounds.
  const window_ = (p) => {
    const s = getComputedStyle(p), b = p.getBoundingClientRect(); let o = null; if (s.overflow !== 'visible') o = { left: b.left, right: b.right, top: b.top, bottom: b.bottom };
    if (s.clipPath && s.clipPath !== 'none') {
      const w = { left: b.left, right: b.right, top: b.top, bottom: b.bottom }, m = /^inset\(([^)]*?)(?:\s+round[^)]*)?\)/.exec(s.clipPath);
      if (m) { const v = m[1].trim().split(/\s+(?![^(]*\))/), at = (i) => v[i] ?? v[i - 2] ?? v[0], px = (x, d) => (x.endsWith('%') ? (parseFloat(x) / 100) * d : parseFloat(x) || 0); w.top += px(at(0), b.height); w.right -= px(at(1), b.width); w.bottom -= px(at(2), b.height); w.left += px(at(3), b.width); }
      o = w;
    }
    return o;
  };
  function seen(e, b) { let q = { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; for (const p of [e, ...ancestors(e)]) { const c = window_(p); if (!c) continue; q = { left: Math.max(q.left, c.left), right: Math.min(q.right, c.right), top: Math.max(q.top, c.top), bottom: Math.min(q.bottom, c.bottom) }; } return { ...q, width: q.right - q.left, height: q.bottom - q.top }; }
  const leaf = [...document.body.querySelectorAll('*')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && !e.closest('svg,script,style,option,[aria-hidden="true"]') && e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false && !srOnly(e));
  if (hidden) { const off = leaf.filter((e) => ![...ancestors(e)].some((p) => /auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) && [...e.childNodes].some((n) => { if (n.nodeType !== 3 || !n.textContent.trim()) return false; const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()].some((b) => b.width > 4 && b.left < innerWidth && b.right > innerWidth + 3); })); if (off.length) out.push(`${off.length} text runs off the edge of the page: ${off.slice(0, 3).map(name).join('; ')}`); }
  const cut = leaf.filter((e) => { const s = getComputedStyle(e); if (e.clientWidth < 4 || e.clientHeight < 4) return false; return (/hidden|clip/.test(s.overflowX) && s.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2) || (/hidden|clip/.test(s.overflowY) && !(s.webkitLineClamp > 0) && e.scrollHeight > e.clientHeight + 4); });
  // A box with a fixed height cuts what no longer fits, though the lines themselves are whole.
  for (const e of leaf) { const b = e.getBoundingClientRect(); let k = 0; for (const p of ancestors(e)) { if (++k > 4) break; const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY)) break; if (!/hidden|clip/.test(s.overflowY)) continue; const q = p.getBoundingClientRect(); if (q.height > 30 && b.bottom > q.bottom + 8 && b.left < q.right && b.right > q.left && !cut.includes(e) && !p.querySelector('[aria-expanded=false]')) cut.push(e); break; } }
  if (cut.length) out.push(`${cut.length} text cut off: ${cut.slice(0, 3).map(name).join('; ')}`);
  const spill = leaf.filter((e) => /^(?:BUTTON|A|TD|TH|LABEL)$/.test(e.tagName) && getComputedStyle(e).display !== 'inline' && getComputedStyle(e).overflowX === 'visible' && e.scrollWidth > e.clientWidth + 3 && e.clientWidth > 0 && [...e.childNodes].some((n) => { if (n.nodeType !== 3 || !n.textContent.trim()) return false; const r = document.createRange(), q = e.getBoundingClientRect(); r.selectNodeContents(n); return [...r.getClientRects()].some((b) => b.right > q.right + 2 || b.left < q.left - 2); }));
  if (spill.length) out.push(`${spill.length} text spills out of its box: ${spill.slice(0, 3).map(name).join('; ')}`);
  // Large letters sit in a much taller box than their ink. Two boxes may overlap by a line while the words are far apart, so measure the ink.
  const pen = document.createElement('canvas').getContext('2d'), ink = (e, n, b) => { const c = getComputedStyle(e), z = parseFloat(c.fontSize); if (z < 30) return b; pen.font = `${c.fontStyle} ${c.fontWeight} ${z}px ${c.fontFamily}`; const m = pen.measureText(c.textTransform === 'uppercase' ? n.data.toUpperCase() : n.data), up = Math.max(0, m.fontBoundingBoxAscent - m.actualBoundingBoxAscent), down = Math.max(0, m.fontBoundingBoxDescent - m.actualBoundingBoxDescent); return up + down < b.height * 0.8 ? { left: b.left, right: b.right, top: b.top + up, bottom: b.bottom - down } : b; };
  const rects = leaf.slice(0, 900).flatMap((e) => [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).flatMap((n) => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()].slice(0, 3).map((b) => [e, seen(e, ink(e, n, b))]); })).filter(([, r]) => r.width > 4 && r.height > 4);
  // The back of a turned card is there and is not seen, and two layers of one word are one word.
  const away = (e) => { let back = false; for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.backfaceVisibility === 'hidden') { let q = new DOMMatrix(); for (let u = p; u && u !== document.body; u = u.parentElement) { const v = getComputedStyle(u); if (v.transform !== 'none') q = new DOMMatrix(v.transform).multiply(q); if (v.rotate !== 'none') { const r = v.rotate.split(' '), g = parseFloat(r.at(-1)), [x, y, z] = r.length === 4 ? r.map(Number) : [r[0] === 'x', r[0] === 'y', r.length === 1].map(Number); q = new DOMMatrix().rotateAxisAngle(x, y, z, g).multiply(q); } if (u !== p && v.transformStyle !== 'preserve-3d') break; } if (q.m33 < 0) back = true; } } return back; };
  const clear = (e) => /(?:rgba\([^)]*, 0\)|transparent)/.test(getComputedStyle(e).webkitTextFillColor), words = (e) => e.textContent.trim().toLowerCase(), hid = new Map(); const gone = (e) => { if (!hid.has(e)) hid.set(e, clear(e) && getComputedStyle(e).backgroundClip !== 'text' || away(e)); return hid.get(e); };
  const over = [];
  for (let i = 0; i < rects.length && over.length < 6; i++) for (let j = i + 1; j < rects.length; j++) {
    const [a, p] = rects[i], [b, q] = rects[j]; if (a === b || a.contains(b) || b.contains(a) || words(a) === words(b)) continue;
    if ([a, b].some((e) => { for (let n = e; n; n = n.parentElement) if (/fixed|sticky/.test(getComputedStyle(n).position)) return true; return false; })) continue;
    const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (x > 6 && y > Math.min(p.height, q.height) * 0.45 && !gone(a) && !gone(b)) { over.push(`${name(a)} over ${name(b)}`); break; }
  }
  if (over.length) out.push(`words on top of words: ${over.slice(0, 3).join('; ')}`);
  return out;
}

const LONG = 'Thiruvananthapuram-Kazhakkoottam';
const CASES = [
  ['320px phone', 320, 640], ['390px phone', 390, 844], ['768px tablet', 768, 1024], ['1024px laptop', 1024, 720], ['1920px desktop', 1920, 1080], ['2560px, a 4K screen', 2560, 1440],
  ['long words, phone', 390, 844, (w) => { for (const e of document.querySelectorAll('h1,h2,h3,button,a,td,th,label,li')) { const n = [...e.childNodes].filter((k) => k.nodeType === 3 && k.textContent.trim()).pop(); if (n && /\p{L}{4}/u.test(n.data)) n.textContent += ` ${/^(?:BUTTON|A)$/.test(e.tagName) && n.data.trim().length < 10 ? w.slice(0, 6) : w}`; } }],
  ['long words, desktop', 1440, 900, (w) => { for (const e of document.querySelectorAll('h1,h2,h3,button,a,td,th,label,li')) { const n = [...e.childNodes].filter((k) => k.nodeType === 3 && k.textContent.trim()).pop(); if (n && /\p{L}{4}/u.test(n.data)) n.textContent += ` ${/^(?:BUTTON|A)$/.test(e.tagName) && n.data.trim().length < 10 ? w.slice(0, 6) : w}`; } }],
  ['text at 200%', 1280, 900, () => { document.documentElement.style.fontSize = '200%'; }],
];

export async function stress(target, { browser: given } = {}) {
  const url = /^(?:https?|file):/.test(target) ? target : existsSync(resolve(target)) ? pathToFileURL(resolve(target)).href : null;
  if (!url) throw new Error(`Nothing to open at ${target}`);
  const browser = given || await (await findPlaywright()).chromium.launch();
  try {
    return await Promise.all(CASES.map(async ([name, width, height, change]) => {
      const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', bypassCSP: true }); const page = await ctx.newPage(); const threw = new Set(); if (/^file:|^https?:\/\/(?:localhost|127\.0\.0\.1)/.test(url)) page.on('pageerror', (e) => threw.add(`a script threw: ${e.message.split('\n')[0]}`));
      await page.goto(url, { waitUntil: 'load' }); await page.evaluate(() => document.fonts?.ready.then(() => 0)); await page.addStyleTag({ content: '*{content-visibility:visible!important}' }).catch(() => {}); await page.waitForTimeout(500);
      const before = change ? await page.evaluate(breakage) : [];
      if (change) { await page.evaluate(change, LONG); await page.waitForTimeout(150); }
      let found = (await page.evaluate(breakage)).filter((x) => !before.includes(x));
      // Seen while the page was still moving to its new size? Only what is there at a second look counts.
      if (found.length) { await page.waitForTimeout(500); found = (await page.evaluate(breakage)).filter((x) => !before.includes(x)); }
      found = found.concat([...threw]); await ctx.close();
      return { name, broken: found };
    }));
  } finally { if (!given) await browser.close(); }
}
