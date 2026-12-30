// Rendered engine: opens the page in Chromium and measures what a reader gets.
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { RULE } from './rules.mjs';
import { proseFindings, isStockCta, hasGluedArrow, dotChain, isFalseNumber, isTwoBeat, onlyEmoji, leadsWithEmoji, hasSparkle } from './copy.mjs';
import { REFLEX_FACES, WORN_FACES } from './voices.mjs';
import { stranger } from './stranger.mjs';
import { isCream, isClay, isAiViolet } from './grounds.mjs';
import { rgbToOklch, contrast, hueName, toHex } from './color.mjs';
import { readMarket, marketFaults } from './market.mjs';
import { applyWaivers, waivers, lintSource } from './lint.mjs';

export async function findPlaywright() {
  for (const base of [join(process.cwd(), 'x.js'), import.meta.url, '/x.js']) {
    for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
      try { const p = createRequire(base)(name); if (p.chromium) return p; } catch { /* try the next place */ }
    }
  }
  throw new Error('`look` needs Playwright, which this kit does not bundle.\n  npm i -D playwright && npx playwright install chromium');
}

/** Runs in the page. Returns plain measurements; every judgement is made outside, in judge(). */
function measure() {
  const probe = document.createElement('canvas'); probe.width = probe.height = 1;
  const cx = probe.getContext('2d', { willReadFrequently: true });
  const memo = new Map();
  const rgba = (c) => {
    if (!c || c === 'transparent') return [0, 0, 0, 0];
    if (memo.has(c)) return memo.get(c);
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data, v = [d[0], d[1], d[2], d[3] / 255];
    memo.set(c, v); return v;
  };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const W = innerWidth, H = innerHeight;
  const els = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,template,head')).slice(0, 6000);
  const cs = new Map(), box = new Map();
  for (const e of els) { cs.set(e, getComputedStyle(e)); const r = e.getBoundingClientRect(); box.set(e, { x: r.x, y: r.y + scrollY, w: r.width, h: r.height }); }
  const shown = (e) => {
    const b = box.get(e); if (!b || b.w < 2 || b.h < 2) return false;
    return e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : cs.get(e).visibility !== 'hidden';
  };
  const srOnly = (e) => { for (let n = e; n && cs.has(n); n = n.parentElement) { const b = box.get(n), s = cs.get(n); if ((b.w <= 2 || b.h <= 2) && s.overflow !== 'visible') return true; if (/inset\(50%|rect\((?:0px|1px)/.test(s.clipPath + s.clip)) return true; if (b.x + b.w < 0 || b.y + b.h < 0) return true; } return false; };
  const say = (e) => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim();
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
  const name = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`;
  const rootBg = (() => { const h = rgba(getComputedStyle(document.documentElement).backgroundColor), b = rgba(getComputedStyle(document.body).backgroundColor); return b[3] > 0 ? over(b, h[3] ? h : [255, 255, 255, 1]) : h[3] ? h : [255, 255, 255, 1]; })();
  const face = (s) => s.fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase();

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
  // Where the words really are, cut down to what the ancestors do not clip. null when nothing shows.
  const inkBox = (e) => {
    const n = [...e.childNodes].find((k) => k.nodeType === 3 && k.textContent.trim()); if (!n) return null;
    const r = document.createRange(); r.selectNodeContents(n); const q = [...r.getClientRects()].sort((a, b) => b.width - a.width)[0]; if (!q) return null;
    let x0 = q.left, x1 = q.right, y0 = q.top, y1 = q.bottom;
    for (let p = e; p && cs.has(p); p = p.parentElement) { const c = window_(p); if (!c) continue; x0 = Math.max(x0, c.left); x1 = Math.min(x1, c.right); y0 = Math.max(y0, c.top); y1 = Math.min(y1, c.bottom); }
    x0 = Math.max(x0, 0); x1 = Math.min(x1, W); if (x1 - x0 < 3 || y1 - y0 < 3) return null;
    if (y0 >= 0 && y1 <= H && Number.isFinite(x0 + x1 + y0 + y1)) { const top = document.elementFromPoint((x0 + x1) / 2, (y0 + y1) / 2); if (top && !e.contains(top) && !top.contains(e) && getComputedStyle(e).pointerEvents !== 'none') return null; }
    return [x0, y0 + scrollY, x1 - x0, y1 - y0].map(Math.round);
  };

  const twins = els.filter((e) => e.closest('[aria-hidden="true"]') && own(e)).slice(0, 200).map((e) => ({ e, t: own(e) })), texts = [];
  window.__inked = [];
  for (const e of els) {
    if (e.closest('svg') || /^(?:option|select)$/i.test(e.tagName)) continue;
    const t = own(e); if (!t || !shown(e) || srOnly(e)) continue;
    const s = cs.get(e), b = box.get(e);
    let op = 1; for (let n = e; n && cs.has(n); n = n.parentElement) op *= +cs.get(n).opacity;
    const clip = s.webkitBackgroundClip === 'text' || s.backgroundClip === 'text';
    const c = rgba(s.webkitTextFillColor || s.color);
    // The same words drawn a second time on top (a sliding highlight) are what is read; the copy underneath is not.
    const ink = clip ? null : inkBox(e), twin = ink && !e.closest('[aria-hidden="true"]') && twins.find((k) => k.t === t && k.e !== e && (k.b ??= inkBox(k.e)) && Math.abs(k.b[0] - ink[0]) < 3 && Math.abs(k.b[1] - ink[1]) < 3 && Math.abs(k.b[2] - ink[2]) < 4);
    // A bar that stays while the page scrolls is not where a picture of the whole page shows it: take its own ground.
    let flat = null; for (let n = e, solid = null; n && cs.has(n); n = n.parentElement) { const z = cs.get(n), g = rgba(z.backgroundColor); if (z.backgroundImage !== 'none') break; if (!solid && g[3] > 0.99) solid = g.slice(0, 3); if (z.position === 'fixed') { flat = solid; break; } }
    texts.push({ flat, at: window.__inked.push(e) - 1,
      t: t.slice(0, 200), n: name(e), tag: e.tagName.toLowerCase(), size: parseFloat(s.fontSize), weight: +s.fontWeight, face: face(s), serif: /(?<!sans-)\bserif\b/.test(s.fontFamily), stack: s.fontFamily,
      caps: s.textTransform === 'uppercase' || (t.length > 3 && t === t.toUpperCase() && /[A-Z]{3}/.test(t)), cssCaps: s.textTransform === 'uppercase', track: (parseFloat(s.letterSpacing) || 0) / parseFloat(s.fontSize),
      align: s.textAlign, raw: [c[0], c[1], c[2], c[3] * op], ink: twin ? null : ink, clip, bgImage: clip ? s.backgroundImage : '', y: b.y, x: b.x, w: b.w, h: b.h,
      off: !!e.closest('[disabled],[aria-disabled="true"]') || !!e.closest('[aria-hidden="true"]') || !!e.closest('label')?.control?.disabled, code: !!e.closest('code,pre,kbd,samp,table,time,[role="table"]'), italic: s.fontStyle === 'italic', chars: t.length,
    });
  }

  const boxes = els.filter((e) => shown(e) && !e.closest('svg'));
  const plate = (e) => {
    const s = cs.get(e), b = box.get(e); if (b.w < 120 || b.h < 60 || b.w > W * 0.96) return false;
    if (/^(?:button|a|input|select|textarea|img|video|canvas|table|tr|td|th|pre|iframe)$/i.test(e.tagName)) return false;
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(s[`border${k}Width`]) > 0 && rgba(s[`border${k}Color`])[3] > 0.04).length;
    return sides === 4 || s.boxShadow !== 'none' || (parseFloat(s.borderTopLeftRadius) >= 6 && rgba(s.backgroundColor)[3] > 0.02);
  };
  const plates = boxes.filter(plate);
  const says = (e) => !!e.querySelector('h2,h3,h4,h5,p') && !e.closest('[aria-hidden="true"],[role="img"],figure');
  const nested = plates.filter((e) => { if (!says(e)) return false; let n = e.parentElement; while (n) { if (plates.includes(n)) return !/^(?:dialog|fieldset|form)$/i.test(n.tagName) && box.get(n).h < H * 1.2 && box.get(e).w * box.get(e).h > 0.06 * box.get(n).w * box.get(n).h; n = n.parentElement; } return false; });

  const heads = [...document.querySelectorAll('h1,h2,h3,h4')].filter((e) => cs.has(e) && shown(e) && !srOnly(e));
  // The label over a heading: small text close above it, in the same column, that is not a control.
  const above = heads.filter((h) => /H[12]/.test(h.tagName)).map((h) => {
    const b = box.get(h), hs = parseFloat(cs.get(h).fontSize);
    let c = null;
    let p = h.previousElementSibling; for (let n = h; !p && n.parentElement && box.has(n.parentElement) && box.get(n.parentElement).h < H; n = n.parentElement) p = n.previousElementSibling;
    if (p && cs.has(p) && shown(p) && !srOnly(p) && !/^(?:nav|header|img|svg|picture|figure|video|button|time)$/i.test(p.tagName) && !p.querySelector('img,video,input,h1,h2,h3')) {
      const t = say(p), pb = box.get(p); const leafish = p.querySelector('*') ? [...p.querySelectorAll('*')].find((k) => own(k)) || p : p; const s = cs.get(leafish) || cs.get(p);
      if (t && t.length <= 60 && parseFloat(s.fontSize) <= Math.min(18, hs * 0.6) && b.y - (pb.y + pb.h) < 48 && b.y >= pb.y + pb.h - 4 && Math.abs(pb.x - b.x) < b.w) {
        const pill = [p, leafish, ...p.children].some((k) => { const q = cs.get(k); return q && parseFloat(q.borderTopLeftRadius) >= box.get(k).h / 2 - 1 && (rgba(q.backgroundColor)[3] > 0.02 || parseFloat(q.borderTopWidth) > 0) && box.get(k).h > 16 && box.get(k).w < 480; });
        c = { t, pill, h: say(h).slice(0, 60), link: !!p.closest('a') || !!p.querySelector('a,time') };
      }
    }
    return c && { ...c, first: h === heads[0] };
  }).filter(Boolean);

  // Groups of siblings that look alike.
  const trios = [], kpis = []; let tiles = [];
  const iconish = (e) => { if (!e) return false; const b = box.get(e); if (!b || b.w > 72 || b.h > 72 || b.w < 12) return false; return /^(?:svg|img|i)$/i.test(e.tagName) || !!e.querySelector('svg,img,i') || (/^\p{Extended_Pictographic}/u.test(say(e)) && say(e).length <= 4); };
  for (const p of boxes) {
    const k = [...p.children].filter((e) => box.has(e) && shown(e)); if (k.length < 3 || k.length > 6) continue;
    const b = k.map((e) => box.get(e)); const row = b.filter((q) => Math.abs(q.y - b[0].y) < 6);
    if (row.length < 3 || row.length > 5 || Math.max(...row.map((q) => q.w)) - Math.min(...row.map((q) => q.w)) > 8 || row[0].w < 130) continue;
    const kin = k.slice(0, row.length);
    if (kin.every((e) => { const h = e.querySelector('h2,h3,h4,h5,strong,b'); return h && iconish([...e.querySelectorAll('*')].find((x) => box.has(x) && (x.tagName === 'svg' || iconish(x)))) && e.querySelector('p') && say(e).length < 240 && !e.querySelector('img[width],video,input,table'); })) trios.push(kin.map((e) => say(e.querySelector('h2,h3,h4,h5,strong,b')).slice(0, 30)));
    if (kin.length === 3 && kin.every((e) => /[$€£₹]\s?\d|\bfree\b/i.test(say(e)) && e.querySelectorAll('li').length >= 3 && e.querySelector('a,button')) && kin.some((e) => /most popular|recommended|best value/i.test(say(e)))) tiers.push(kin.map((e) => say(e).slice(0, 24)));
    const figure = (e) => [...e.querySelectorAll('*')].concat(e).some((x) => cs.has(x) && parseFloat(cs.get(x).fontSize) >= 20 && /^[^\w]{0,3}[\d,.]+[^\s]{0,3}(\s\w{1,6})?$/.test(own(x)));
    if (row.length >= 3 && kin.filter(figure).length >= Math.max(3, kin.length * 0.75) && kin.every((e) => say(e).length < 110 && box.get(e).h < 260)) kpis.push({ y: b[0].y, n: row.length, t: kin.map((e) => say(e).slice(0, 26)) });
  }
  for (const e of boxes) {
    const b = box.get(e), s = cs.get(e);
    if (b.w >= 28 && b.w <= 80 && Math.abs(b.w - b.h) < 4 && parseFloat(s.borderTopLeftRadius) >= 6 && rgba(s.backgroundColor)[3] > 0.02 && e.children.length === 1 && /^(?:svg|i|img)$/i.test(e.children[0].tagName) && !e.closest('a,button,nav')) {
      const next = heads.find((h) => { const q = box.get(h); return q.y >= b.y + b.h - 2 && q.y - (b.y + b.h) < 40 && Math.abs(q.x - b.x) < 60; }); if (next) tiles.push(say(next).slice(0, 30));
    }
  }

  // Lines and hatching the first view is drawn with. Lines that hold rows apart in a table or a list have a job, so they are not counted.
  const sheet = { rules: 0, hatch: 0 };
  for (const e of boxes) {
    const s = cs.get(e), b = box.get(e); if (/repeating-linear-gradient\((?:-?45|135|-?60|120)deg/.test(s.backgroundImage)) sheet.hatch++;
    if (b.y + b.h < 0 || b.y > H || b.w < 8 || e.closest('table,[role=row],[role=table],[role=grid],li,dl,select,input')) continue;
    const seen = (k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none' && rgba(s[`border${k}Color`])[3] > 0.04, [t, r, d, l] = ['Top', 'Right', 'Bottom', 'Left'].map(seen);
    if (((t || d) && b.w > 160 && !(r && l)) || ((l || r) && b.h > 120 && !(t && d)) || (b.h <= 1.5 && b.h > 0 && b.w > 160 && rgba(s.backgroundColor)[3] > 0.04)) sheet.rules++;
  }
  const grids = [], pillNav = [], tiers = [];
  const surf = { gradients: [], glow: [], hard: [], orbs: [], stripes: [], glass: 0, radii: {}, hairlines: 0, dots: 0 };
  for (const e of boxes) {
    const s = cs.get(e), b = box.get(e);
    const cellOf = s.backgroundSize.match(/(\d+(?:\.\d+)?)px/); if (/gradient\(/.test(s.backgroundImage) && cellOf && +cellOf[1] >= 6 && +cellOf[1] <= 100 && b.w > W * 0.5 && b.h > 260 && /[12](?:\.\d+)?px/.test(s.backgroundImage)) grids.push(name(e));
    if (/^(?:fixed|sticky)$/.test(s.position) && b.w > W * 0.3 && b.w < W * 0.94 && b.h < 90 && b.y < 60 && b.y > 4 && parseFloat(s.borderTopLeftRadius) >= b.h / 2 - 6 && e.querySelector('a')) pillNav.push(name(e));
    if (/gradient\(/.test(s.backgroundImage) && b.w * b.h > 8000) surf.gradients.push({ n: name(e), stops: (s.backgroundImage.match(/(?:rgba?|oklch|oklab|lab|lch|color|hsla?)\([^)]*\)/g) || []).map(rgba), clip: s.webkitBackgroundClip === 'text', area: b.w * b.h });
    for (const part of s.boxShadow === 'none' ? [] : s.boxShadow.split(/,(?![^(]*\))/)) {
      const c = rgba((part.match(/(?:rgba?|oklch|oklab|lab|color)\([^)]*\)/) || ['rgba(0,0,0,0)'])[0]), px = (part.replace(/(?:rgba?|oklch|oklab|lab|color)\([^)]*\)/, '').match(/-?[\d.]+px/g) || []).map(parseFloat);
      if (c[3] > 0.1 && px[0] === 0 && Math.abs(px[1]) <= 1 && px[2] >= 12) surf.glow.push({ n: name(e), c });
      if (c[3] > 0.8 && Math.abs(px[0]) >= 3 && Math.abs(px[1]) >= 3 && px[2] === 0 && !/inset/.test(part)) surf.hard.push(name(e));
    }
    const bl = /blur\((\d+(?:\.\d+)?)px\)/.exec(s.filter); if (bl && +bl[1] >= 40 && b.w > 100 && !say(e)) surf.orbs.push(name(e));
    if (/blur/.test(s.backdropFilter || '') && !/fixed|sticky/.test(s.position) && !e.closest('nav,header,dialog') && b.w > 160 && b.h > 80) surf.glass++;
    const lw = parseFloat(s.borderLeftWidth); if (lw >= 3 && lw <= 12 && parseFloat(s.borderRightWidth) < lw && b.h > 40 && b.w > 160 && !/^(?:blockquote|td|th|tr)$/i.test(e.tagName) && !e.closest('blockquote,[role="alert"],[role="status"]')) surf.stripes.push({ n: name(e), c: rgba(s.borderLeftColor) });
    if (plates.includes(e) || /^(?:button|input|select|textarea)$/i.test(e.tagName)) { const r = Math.round(parseFloat(s.borderTopLeftRadius)); surf.radii[r] = (surf.radii[r] || 0) + 1; if (plates.includes(e) && !/^(?:button|input|select|textarea|a)$/i.test(e.tagName)) surf.boxes = (surf.boxes || 0) + 1; }
    if (!/^t(?:able|r|d|h|body|head)$/i.test(e.tagName) && !e.closest('table') && b.w > 240) { const top = parseFloat(s.borderTopWidth), bot = parseFloat(s.borderBottomWidth), l = parseFloat(s.borderLeftWidth); if (l === 0 && ((top > 0 && top <= 2) || (bot > 0 && bot <= 2) || (e.tagName === 'HR'))) surf.hairlines++; }
    if (b.w >= 4 && b.w <= 12 && Math.abs(b.w - b.h) < 1 && parseFloat(s.borderTopLeftRadius) >= b.w / 2 - 0.5 && rgba(s.backgroundColor)[3] > 0.5 && !say(e) && e.parentElement && say(e.parentElement).length > 2 && say(e.parentElement).length < 60) surf.dots++;
  }
  // Glows are often drawn on a pseudo-element or as a radial gradient that fades to nothing.
  const soft = (s, w, h) => { if (!/radial-gradient\(/.test(s.backgroundImage) || w * h < 40000) return false; const st = (s.backgroundImage.match(/(?:rgba?|oklch|oklab|lab|color)\([^)]*\)/g) || []).map(rgba); return st.some((c) => c[3] === 0) && st.some((c) => c[3] > 0.05 && Math.max(...c.slice(0, 3)) - Math.min(...c.slice(0, 3)) > 50); };
  for (const e of [document.body, ...boxes].filter((k) => k === document.body || (box.get(k).w > 200 && box.get(k).h > 200))) {
    const r = e.getBoundingClientRect(); if (soft(getComputedStyle(e), r.width, r.height)) surf.orbs.push(name(e));
    for (const q of ['::before', '::after']) { const s = getComputedStyle(e, q); if (s.content === 'none') continue; const w = parseFloat(s.width) || 0, h = parseFloat(s.height) || 0; const bl = /blur\((\d+)/.exec(s.filter); if (soft(s, w, h) || (bl && +bl[1] >= 40 && w > 100)) surf.orbs.push(name(e) + q); }
  }
  const chrome = boxes.some((e) => { const k = [...e.children].filter((x) => box.has(x)); if (k.length !== 3) return false; return k.every((x) => { const b = box.get(x), s = cs.get(x); return b.w >= 6 && b.w <= 16 && Math.abs(b.w - b.h) < 1 && parseFloat(s.borderTopLeftRadius) >= b.w / 2 - 0.5 && !say(x); }) && box.get(k[2]).x - box.get(k[0]).x < 60; });

  const act = [...document.querySelectorAll('a[href],button,[role="button"],input,select,textarea,summary')].filter((e) => cs.has(e) && shown(e) && !srOnly(e));
  const accName = (e) => (e.getAttribute('aria-label') || (e.getAttribute('aria-labelledby') || '').split(' ').map((i) => document.getElementById(i)?.textContent || '').join(' ') || e.title || e.textContent || '').trim() || [...e.querySelectorAll('img[alt],svg title')].map((x) => x.alt || x.textContent).join(' ').trim() || (e.tagName === 'INPUT' && /submit|button|reset|image/.test(e.type) ? e.value || e.alt : '');
  const unnamed = act.filter((e) => /^(?:a|button|summary)$/i.test(e.tagName) || e.getAttribute('role') === 'button').filter((e) => !accName(e) && e.tabIndex >= 0 && !e.closest('[aria-hidden="true"]')).map(name);
  const fields = act.filter((e) => /^(?:input|select|textarea)$/i.test(e.tagName) && !/submit|button|reset|image|hidden/.test(e.type) && !(e.labels && e.labels.length) && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title).map((e) => `${name(e)} ${e.placeholder || ''}`.trim());
  const small = act.filter((e) => { let b = box.get(e); if (e.labels?.length) { const l = e.labels[0].getBoundingClientRect(); b = { w: Math.max(b.w, l.width), h: Math.max(b.h, l.height) }; } if (b.w >= 24 && b.h >= 24) return false; if (e.tagName === 'A' && cs.get(e).display === 'inline') return false; if (/range|checkbox|radio/.test(e.type || '') && e.labels?.length) return false; const q = box.get(e); // WCAG 2.5.8 spacing exception
    return act.some((o) => { if (o === e || e.contains(o) || o.contains(e)) return false; const c = box.get(o); return Math.hypot(c.x + c.w / 2 - q.x - q.w / 2, c.y + c.h / 2 - q.y - q.h / 2) < 24; }) || b.h < 16; }).map((e) => `${name(e)} ${Math.round(box.get(e).w)}x${Math.round(box.get(e).h)}`);
  const de = document.documentElement;
  const wide = de.scrollWidth > W + 1 && !/hidden|clip/.test(getComputedStyle(de).overflowX + getComputedStyle(document.body).overflowX) ? boxes.filter((e) => box.get(e).x + box.get(e).w > W + 1 && !(function s(n) { for (n = n.parentElement; n && cs.has(n); n = n.parentElement) if (/auto|scroll|hidden|clip/.test(cs.get(n).overflowX)) return true; return false; })(e)).sort((a, b) => box.get(b).w - box.get(a).w).slice(0, 3).map(name) : null;

  // Which side of a heading its picture is on, if there is one of any size beside it.
  const pics = [...document.querySelectorAll('img,video,canvas,svg,figure')].filter((e) => box.has(e) && box.get(e).w > W * 0.22 && box.get(e).w < W * 0.7 && box.get(e).h > 160 && shown(e)).slice(0, 80);
  const beside = (h) => { const b = box.get(h), p = pics.find((e) => { const q = box.get(e); return !e.contains(h) && q.y < b.y + b.h + 160 && q.y + q.h > b.y - 40 && (q.x + q.w <= b.x + 4 || q.x >= b.x + Math.min(b.w, W * 0.3)); }); return p && (box.get(p).x < b.x ? 'left' : 'right'); };
  const h1 = heads.find((h) => h.tagName === 'H1') || heads.sort((a, b) => parseFloat(cs.get(b).fontSize) - parseFloat(cs.get(a).fontSize))[0];
  const h1b = h1 && box.get(h1);
  // Is any plate or field of colour other than the page visible? Used for the accent.
  const fills = {}; for (const e of boxes) { const c = rgba(cs.get(e).backgroundColor); if (c[3] > 0.6) { const k = c.slice(0, 3).join(); fills[k] = (fills[k] || 0) + box.get(e).w * box.get(e).h; } }
  let shown2 = 0;
  // A note, ticket or screen drawn in HTML is a picture too: a figure, or one framed object that is not a form and has no lookalike beside it.
  const object = (e) => { const b = box.get(e); if (b.w * b.h < 0.08 * W * H || b.h > H * 1.2) return false; if (/^figure$/i.test(e.tagName) || e.getAttribute('role') === 'img') return true; return plates.includes(e) && !e.closest('form,dialog,nav,header,footer') && !e.querySelector('form,input:not([type=checkbox]),select,textarea') && e.querySelectorAll('*').length >= 8 && ![...(e.parentElement?.children || [])].some((k) => k !== e && plates.includes(k)); };
  const objects = boxes.filter(object); for (const e of objects) if (!objects.some((o) => o !== e && o.contains(e)) && !e.querySelector('img,video,canvas,svg')) shown2 += box.get(e).w * box.get(e).h;
  const drawn = boxes.concat([...document.querySelectorAll('svg')].filter((e) => cs.has(e) && shown(e))); for (const e of new Set(drawn)) if (/^(?:img|video|canvas|svg)$/i.test(e.tagName) || /url\(/.test(cs.get(e).backgroundImage)) { const b = box.get(e); if (b.w * b.h > 25000) shown2 += b.w * b.h; }
  let vis = 0; for (const e of boxes) if (/^(?:img|video|canvas|picture|svg)$/i.test(e.tagName)) { const b = box.get(e); if (b.y < H && b.w * b.h > 20000) vis += b.w * Math.min(b.h, H - b.y); }
  return {
    W, H, height: de.scrollHeight, sheet, grids, pillNav, tiers, title: document.title, page: rootBg.slice(0, 3), texts, heads: heads.map((h) => ({ tag: h.tagName, t: say(h).slice(0, 200), y: box.get(h).y, x: box.get(h).x, s: parseFloat(cs.get(h).fontSize), pic: h.tagName === 'H2' ? beside(h) : undefined })), above, trios, kpis, tiles, nested: nested.map(name), plates: plates.length, surf, chrome, unnamed, fields, small, wide, wideBy: de.scrollWidth - W,
    h1: h1 && { t: say(h1), x: h1b.x, y: h1b.y, w: h1b.w, h: h1b.h, align: cs.get(h1).textAlign, size: parseFloat(cs.get(h1).fontSize), face: face(cs.get(h1)), serif: /(?<!sans-)\bserif\b/.test(cs.get(h1).fontFamily), stack: cs.get(h1).fontFamily, color: rgba(cs.get(h1).color).slice(0, 3),
      odd: [...h1.querySelectorAll('*')].filter((k) => cs.has(k) && say(k) && say(k).length < say(h1).length * 0.7 && (cs.get(k).color !== cs.get(h1).color || cs.get(k).fontStyle !== cs.get(h1).fontStyle || face(cs.get(k)) !== face(cs.get(h1)) || cs.get(k).backgroundImage !== 'none' || rgba(cs.get(k).backgroundColor)[3] > 0.1)).map(say) },
    bodyFace: (() => { const n = {}; for (const t of texts) if (t.size >= 13 && t.size <= 22) n[t.face] = (n[t.face] || 0) + t.chars; return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0]; })(),
    fills: Object.entries(fills).map(([k, a]) => ({ c: k.split(',').map(Number), a })), picture: vis / (W * H), pictureAll: shown2 / (W * H), h1words: h1 ? say(h1).split(' ').length : 0,
    actions: act.filter((e) => /^(?:a|button)$/i.test(e.tagName)).map((e) => ({ t: say(e), y: box.get(e).y, x: box.get(e).x, w: box.get(e).w, h: box.get(e).h, fill: [e, ...e.children].some((k) => cs.has(k) && rgba(cs.get(k).backgroundColor)[3] > 0.3) })), words: say(document.body), cardLinks: boxes.length,
    transAll: boxes.filter((e) => cs.get(e).transitionProperty === 'all' && parseFloat(cs.get(e).transitionDuration) > 0).length, sample: boxes.length, table: !!document.querySelector('table'),
  };
}

const large = (t) => t.size >= 24 || (t.size >= 18.66 && t.weight >= 700);
const unit = (rgb) => rgb.slice(0, 3).map((v) => v / 255);
const ok = (rgb) => rgbToOklch(unit(rgb));
const hx = (rgb) => toHex(unit(rgb));

/** Runs in a blank page: reads what is painted behind each line of text from a picture taken with the text removed. */
async function readBehind({ png, boxes, top }) {
  const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const cx = c.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0); const all = cx.getImageData(0, 0, c.width, c.height).data, W = c.width;
  // How much of the picture is plainly coloured, however the colour got there: a fill, a gradient, a canvas or a photo.
  let seen = 0, vivid = 0; for (let i = 0; i < all.length; i += 4 * 97) { seen++; const hi = Math.max(all[i], all[i + 1], all[i + 2]); if (hi > 60 && hi - Math.min(all[i], all[i + 1], all[i + 2]) > hi * 0.22) vivid++; }
  const px = boxes.map((box) => {
    const [x, y, w, h] = [Math.max(0, Math.round(box[0])), box[1], Math.max(1, Math.round(box[2])), Math.max(1, Math.round(box[3]))];
    if (y - top + h > img.height || y < top) return null;
    // One read of the whole strip, sampled per box: a read per box took minutes on long articles.
    const y0 = Math.max(0, Math.round(y - top)), n = w * h, step = Math.max(1, Math.floor(n / (boxes.length > 500 ? 30 : 160))), px = [];
    for (let i = 0; i < n; i += step) { const k = ((y0 + Math.floor(i / w)) * W + x + (i % w)) * 4; if (k + 2 < all.length) px.push([all[k], all[k + 1], all[k + 2]]); }
    return px;
  });
  return { px, seen, vivid };
}
const SLICE = 8000;
async function paint(page, m) {
  const list = m.texts.filter((t) => t.ink); if (!list.length) return;
  await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;content-visibility:visible!important}body *:not(svg *){color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}' });
  // A bar that stays on the screen lies over whatever is under it in a picture of the whole page. Its own words are judged on its own ground (flat), so it can go.
  await page.evaluate(() => { const plain = (e) => getComputedStyle(e).backgroundImage === 'none'; for (const e of document.body.querySelectorAll('*')) { const z = getComputedStyle(e); if (z.position === 'fixed' && plain(e) && /^rgb\(/.test(z.backgroundColor) && [...e.querySelectorAll('*')].every((k) => plain(k) || !k.textContent.trim())) e.style.setProperty('display', 'none', 'important'); } }).catch(() => {});
  const blank = await page.context().newPage();
  let seen = 0, vivid = 0; const slices = []; for (let top = 0; top < Math.min(m.height, SLICE * 3); top += SLICE - 200) slices.push(top);
  for (const top of slices) {
    const mine = list.filter((t) => !t.px && t.ink[1] >= top && t.ink[1] + t.ink[3] <= top + SLICE); if (!mine.length) continue;
    const png = (await page.screenshot({ fullPage: true, scale: 'css', animations: 'disabled', clip: { x: 0, y: top, width: m.W, height: Math.min(SLICE, m.height - top) } })).toString('base64');
    const got = await blank.evaluate(readBehind, { png, top, boxes: mine.map((t) => t.ink) }); mine.forEach((t, i) => { t.px = got.px[i]; }); seen += got.seen; vivid += got.vivid;
  }
  if (seen) m.vivid = vivid / seen;
  for (const t of list) {
    if (t.flat) t.px = [t.flat]; if (!t.px) continue;
    // Judge on the poorer fifth of the backdrop, so a line crossing a bright patch in a photo is caught and an edge pixel is not.
    const row = t.px.map((bg) => { const fg = bg.map((v, i) => t.raw[i] * t.raw[3] + v * (1 - t.raw[3])); return { r: contrast(unit(fg), unit(bg)), fg, bg }; }).sort((a, b) => a.r - b.r);
    Object.assign(t, row[Math.floor(row.length * 0.2)]); delete t.px;
  }
  // Before a line is called too pale it is looked at a second time where a reader meets it, in the middle of the screen: by then it may have moved, or lie under something, or stand on another ground.
  for (const t of list.filter((t) => t.r < (large(t) ? 3 : 4.5) && !t.flat && !t.off && t.at != null).slice(0, 24)) {
    const spot = await page.evaluate((i) => {
      const e = window.__inked?.[i], n = e?.isConnected && [...e.childNodes].find((k) => k.nodeType === 3 && k.textContent.trim()); if (!n) return null; e.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      const r = document.createRange(); r.selectNodeContents(n); const q = [...r.getClientRects()].sort((a, b) => b.width - a.width)[0]; if (!q || q.width < 3 || q.height < 3) return null;
      let x0 = Math.max(0, q.left), x1 = Math.min(innerWidth, q.right), y0 = Math.max(0, q.top), y1 = Math.min(innerHeight, q.bottom);
      for (let p = e; p && p !== document.body; p = p.parentElement) { if (getComputedStyle(p).overflow === 'visible') continue; const b = p.getBoundingClientRect(); x0 = Math.max(x0, b.left); x1 = Math.min(x1, b.right); y0 = Math.max(y0, b.top); y1 = Math.min(y1, b.bottom); }
      if (x1 - x0 < 3 || y1 - y0 < 3) return 'gone';
      const over = [0.15, 0.5, 0.85].every((k) => { const top = document.elementFromPoint(x0 + (x1 - x0) * k, (y0 + y1) / 2); return top && !e.contains(top) && !top.contains(e); });
      return over && getComputedStyle(e).pointerEvents !== 'none' ? 'gone' : [x0, y0, x1 - x0, y1 - y0].map(Math.round);
    }, t.at).catch(() => null);
    if (spot === 'gone') { delete t.fg; continue; } if (!spot) continue;
    const png = await page.screenshot({ scale: 'css', animations: 'disabled' }).then((b) => b.toString('base64'), () => null); if (!png) continue;
    const px = (await blank.evaluate(readBehind, { png, top: 0, boxes: [spot] }).catch(() => null))?.px?.[0]; if (!px?.length) continue;
    const row = px.map((bg) => { const fg = bg.map((v, i) => t.raw[i] * t.raw[3] + v * (1 - t.raw[3])); return { r: contrast(unit(fg), unit(bg)), fg, bg }; }).sort((a, b) => a.r - b.r), now = row[Math.floor(row.length * 0.2)]; if (now.r > t.r) Object.assign(t, now);
  }
  // Big letters may pass behind something on purpose. Judge those only where they show: paint them one loud colour and see where it lands.
  const big = list.filter((t) => t.size >= 56 && t.r < 3 && t.ink[2] > 1 && t.ink[3] > 1).slice(0, 8), shot = (t) => page.screenshot({ fullPage: true, scale: 'css', animations: 'disabled', clip: { x: Math.max(0, t.ink[0]), y: Math.max(0, t.ink[1]), width: Math.max(1, Math.min(m.W - Math.max(0, t.ink[0]), t.ink[2])), height: t.ink[3] } }).then((b) => b.toString('base64'), () => null);
  if (big.length) {
    const under = []; for (const t of big) under.push(await shot(t));
    const loud = await page.addStyleTag({ content: 'body *:not(svg *){color:#f0f!important;-webkit-text-fill-color:#f0f!important}' });
    for (const [i, t] of big.entries()) {
      const over = await shot(t); if (!over || !under[i]) continue;
      const bgs = await blank.evaluate(async ([a, b]) => { const read = async (d) => { const i = new Image(); i.src = `data:image/png;base64,${d}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; }, A = await read(a), B = await read(b), out = []; for (let k = 0; k < B.length; k += 4) if (B[k] > 225 && B[k + 1] < 40 && B[k + 2] > 225) out.push([A[k], A[k + 1], A[k + 2]]); const step = Math.max(1, Math.floor(out.length / 400)); return out.filter((_, n) => n % step === 0); }, [under[i], over]);
      if (bgs.length < 40) continue; const row = bgs.map((bg) => { const fg = bg.map((v, k) => t.raw[k] * t.raw[3] + v * (1 - t.raw[3])); return { r: contrast(unit(fg), unit(bg)), fg, bg }; }).sort((x, y) => x.r - y.r); Object.assign(t, row[Math.floor(row.length * 0.2)]);
    }
    await loud.evaluate((e) => e.remove()).catch(() => {});
  }
}

/** Judges one desktop measurement (and the phone one) into findings. */
export function judge(m, phone, bare) {
  const out = [];
  const hit = (id, sample, count = 1, view) => out.push({ id, count, sample: sample && String(sample).slice(0, 260), ...(view ? { view } : {}) });
  const list = (a) => [...new Set(a)].slice(0, 3).join(' | ');

  for (const [v, x] of [['desktop', m], ['phone', phone]]) {
    if (!x) continue;
    const bad = x.texts.filter((t) => t.fg && !t.off && t.raw[3] > 0.02 && /[\p{L}\p{N}]/u.test(t.t)).map((t) => ({ t, r: t.r })).filter(({ t, r }) => r < (large(t) ? 3 : 4.5) - 0.05);
    if (bad.length) hit('low-contrast', list(bad.sort((a, b) => a.r - b.r).map(({ t, r }) => `${t.n} “${t.t.slice(0, 28)}” ${r.toFixed(2)}:1 ${hx(t.fg)} on ${hx(t.bg)}`)), bad.length, v);
    if (x.wide) hit('sideways-scroll', `${x.wideBy}px too wide: ${x.wide.join(', ')}`, 1, v);
    const tiny = x.texts.filter((t) => t.size >= 2 && t.size < 10.9 && t.chars > 2 && !t.off && /\p{L}{2}/u.test(t.t)); if (tiny.length) hit('tiny-text', list(tiny.map((t) => `“${t.t.slice(0, 24)}” ${t.size.toFixed(1)}px`)), tiny.length, v);
  }
  for (const [v, x] of [['desktop', m], ['phone', phone]]) {
    const edge = (x?.texts || []).filter((t) => t.ink && !t.off && t.chars > 12 && t.size <= 40 && t.ink[0] <= 3 && t.w > 60 && !/^skip to/i.test(t.t)); if (edge.length >= 3) hit('text-on-edge', list(edge.map((t) => `“${t.t.slice(0, 28)}”`)), edge.length, v);
  }
  if (phone?.small.length) hit('small-target', list(phone.small), phone.small.length, 'phone');
  if (m.unnamed.length) hit('unnamed-button', list(m.unnamed), m.unnamed.length);
  if (m.fields.length) hit('unlabelled-field', list(m.fields), m.fields.length);
  if (bare && bare.all > 200 && bare.unseen > bare.all * 0.25) hit('hidden-at-rest', `${Math.round(100 * bare.unseen / bare.all)}% of the text on the page is transparent with scripts off`);

  // surface
  const { surf } = m;
  const vio = surf.gradients.filter((g) => g.stops.length > 1 && g.stops.some((c) => c[3] > 0.3 && isAiViolet(ok(c)))); if (vio.length) hit('ai-gradient', list(vio.map((g) => g.n)), vio.length);
  const clip = m.texts.filter((t) => t.clip && /gradient/.test(t.bgImage)); if (clip.length) hit('gradient-text', list(clip.map((t) => t.t)), clip.length);
  if (surf.orbs.length) hit('glow-orb', list(surf.orbs), surf.orbs.length);
  const glow = surf.glow.filter((g) => ok(g.c).c > 0.09); if (glow.length) hit('glow-shadow', list(glow.map((g) => g.n)), glow.length);
  if (surf.glass >= 2) hit('glass-card', undefined, surf.glass);
  const st = surf.stripes.filter((s) => s.c[3] > 0.5 && ok(s.c).c > 0.06); if (st.length) hit('side-stripe', list(st.map((s) => s.n)), st.length);
  if (surf.hard.length >= 2) hit('kit-brutalism', list(surf.hard), surf.hard.length);
  const rad = Object.entries(surf.radii).map(([r, n]) => [+r, n]).sort((a, b) => b[1] - a[1]); const nr = rad.reduce((a, [, n]) => a + n, 0);
  if (nr >= 8 && surf.boxes >= 3 && rad[0][0] >= 10 && rad[0][1] / nr > 0.85) hit('uniform-radius', `${rad[0][0]}px on ${rad[0][1]} of ${nr} boxes`);
  const page = ok(m.page), area = m.W * m.height;
  const spots = m.fills.filter((f) => f.a < area * 0.25).map((f) => ({ ...f, k: ok(f.c) })).filter((f) => f.k.c > 0.07);
  const inks = m.texts.map((t) => ok(t.raw)).filter((k) => k.c > 0.07);
  if (page.l < 0.24) {
    const neon = [...spots.map((s) => s.k), ...inks].filter((k) => k.l > 0.75 && k.c > 0.13 && (k.h > 90 && k.h < 215)); const hues = new Set([...spots.map((s) => s.k), ...inks].map((k) => Math.round(k.h / 40)));
    if (neon.length >= 2 && hues.size <= 2 && m.picture < 0.2) hit('neon-on-black', `${hx(m.page)} with ${hueName(neon[0].h)}`, 1);
  }
  const cream = isCream(page) && page.c < 0.035;
  if (cream) {
    const clay = [...spots.map((s) => s.k), ...inks].some(isClay);
    if (clay && m.h1?.serif) hit('cream-serif-clay', `${hx(m.page)}, ${m.h1.face}, clay accent`); else hit('cream-paper', hx(m.page));
  }
  // type
  if (m.h1) {
    const f = m.h1.face.replace(/ variable$|-variable$/, '').replace(/^__|_[0-9a-f]{6}$/g, '').replace(/_/g, ' ');
    if (REFLEX_FACES.includes(f)) hit('reflex-face', `${f} on “${m.h1.t.slice(0, 40)}”`); else if (WORN_FACES.includes(f)) hit('worn-face', `${f} on “${m.h1.t.slice(0, 40)}”`);
    if (m.h1.odd.length) hit('accent-word', list(m.h1.odd));
  }
  const brows = m.above.filter((a) => !a.link || a.pill); const pill = brows.find((a) => a.pill && a.first); if (pill) hit('hero-pill', pill.t);
  const eb = brows.filter((a) => a !== pill); if (eb.length >= 2 || eb.some((a) => a.first)) hit('eyebrow', list(eb.map((a) => `“${a.t}” over “${a.h}”`)), eb.length);
  const caps = m.texts.filter((t) => t.caps && t.track >= 0.04 && t.size <= 15 && t.chars > 2); if (caps.length >= 3) hit('tracked-caps', list(caps.map((t) => t.t.slice(0, 30))), caps.length);
  const mono = m.texts.filter((t) => /mono|courier|consol|menlo/.test(t.face) && !t.code && t.size < 18 && /[a-z]{3}/i.test(t.t) && !/^[\d\s.,:%$€£₹+−-]+\w{0,4}$/.test(t.t)); if (mono.length >= 4 && !/mono|courier|consol|menlo/.test(m.bodyFace || '')) hit('mono-costume', list(mono.map((t) => t.t.slice(0, 30))), mono.length);
  // structure
  if (m.trios.length) hit('card-trio', list(m.trios.map((t) => t.join(' / '))), m.trios.length);
  if (m.tiles.length >= 2) hit('icon-tile', list(m.tiles), m.tiles.length);
  if (m.nested.length >= 2) hit('nested-cards', list(m.nested), m.nested.length);
  const kpi = m.kpis.find((k) => k.y < m.H * 0.6 && k.n >= 3); if (kpi) hit('kpi-row', kpi.t.join(' / '));
  if (surf.hairlines >= 14 && surf.hairlines > m.sample * 0.05) hit('ruled-ledger', `${surf.hairlines} hairline rows outside a table`, 1);
  if (m.sheet.rules >= 7 || m.sheet.hatch >= 3) hit('drawn-sheet', [m.sheet.rules >= 7 && `${m.sheet.rules} lines in the first view, tables and lists not counted`, m.sheet.hatch >= 3 && `${m.sheet.hatch} hatched areas`].filter(Boolean).join(', '), 1);
  if (surf.dots >= 2) hit('status-dot', undefined, surf.dots);
  if (m.chrome) hit('fake-chrome');
  if (m.grids.length) hit('grid-backdrop', list(m.grids), m.grids.length);
  if (m.pillNav.length) hit('pill-nav', list(m.pillNav), m.pillNav.length);
  if (m.tiers.length) hit('stock-pricing', m.tiers[0].join(' / '));
  // Headings of the second level that take turns, left and right, four times or more.
  const side = m.heads.filter((x) => x.tag === 'H2').map((x, i, all) => (!x.pic || (i && x.y - all[i - 1].y < 200) ? null : x.pic === 'left' ? 1 : 0)); let run = 1, best = 1; for (let i = 1; i < side.length; i++) { run = side[i] !== null && side[i - 1] !== null && side[i] !== side[i - 1] ? run + 1 : 1; best = Math.max(best, run); } if (best >= 4) hit('zigzag', `${best} sections in a row swap sides`, best);
  if (m.loops?.length) hit('no-reduced-motion', `still moving with reduced motion on: ${list(m.loops)}`, m.loops.length);
  if (m.unseen?.length) hit('focus-removed', `no visible change on Tab: ${list(m.unseen)}`, m.unseen.length);
  const h = m.h1; if (h && /center/.test(h.align) && h.y < m.H * 0.6) { const near = m.actions.filter((a) => a.y > h.y && a.y < h.y + h.h + 260 && a.w > 70 && a.h > 30 && a.x > m.W * 0.2 && a.x < m.W * 0.8); if (near.length >= 2) hit('centred-stack', near.slice(0, 2).map((a) => a.t).join(' + ')); }
  // copy
  const seen = new Set(); const stock = m.actions.filter((a) => isStockCta(a.t)); for (const a of stock) seen.add(a.t.toLowerCase().replace(/\W+$/, '')); if (seen.size >= 2) hit('two-cta', [...seen].slice(0, 4).join(' | '), stock.length);
  const arr = m.actions.filter((a) => hasGluedArrow(a.t) && a.t.length > 2); if (arr.length >= 2) hit('glued-arrow', list(arr.map((a) => a.t)), arr.length);
  const lines = m.texts; const dots = lines.filter((t) => dotChain(t.t)); if (dots.length) hit('dot-meta', list(dots.map((t) => t.t)), dots.length);
  const num = lines.filter((t) => isFalseNumber(t.t)); if (new Set(num.map((t) => t.t)).size >= 2) hit('false-numbering', list(num.map((t) => t.t)), num.length);
  const two = m.heads.filter((x) => isTwoBeat(x.t)); if (two.length) hit('two-beat-heading', list(two.map((x) => x.t)), two.length);
  const raw = lines.filter((t) => !t.code && (/^(?:undefined|null|NaN|Invalid Date)$|\[object Object\]|\bNaN\b/.test(t.t) || /^[A-Z]{3,}(?:_[A-Z]+)+$/.test(t.t))); if (raw.length) hit('residue', list(raw.map((t) => t.t)), raw.length);
  const em = lines.filter((t) => onlyEmoji(t.t) || (/^h\d$/.test(t.tag) && leadsWithEmoji(t.t))); if (em.length) hit('emoji-icon', list(em.map((t) => t.t)), em.length);
  if (lines.some((t) => hasSparkle(t.t))) hit('ai-sparkle');
  if (/\b(?:trusted|loved|used) by\b.{0,60}\b(?:teams|companies|leaders|brands|startups|professionals)/i.test(m.words)) hit('logo-strip', /\b(?:trusted|loved|used) by\b.{0,60}/i.exec(m.words)[0]);
  for (const p of proseFindings(m.words)) hit(p.id, p.sample, p.count);
  if (m.transAll >= 5) hit('transition-all', undefined, m.transAll);
  return out;
}

/** When a transition is half done, in ms: what a person feels as its speed. `list` holds the four computed values. */
export function halfDone({ prop, dur, delay, ease }) {
  const cut = (s) => s.split(/,(?![^(]*\))/).map((x) => x.trim()), time = (s) => parseFloat(s) * (/ms$/.test(s) ? 1 : 1000), D = cut(dur), W = cut(delay), E = cut(ease), at = (l, i) => l[i % l.length]; let worst = 0;
  cut(prop).forEach((p, i) => {
    if (!/^(?:all|transform|translate|scale|rotate|opacity|background|background-color|color|box-shadow|border-color|filter)$/.test(p)) return; const d = time(at(D, i)), e = at(E, i); if (!d) return; let t = 0.5, m;
    if ((m = /cubic-bezier\(([^)]+)\)/.exec(e))) { const [x1, y1, x2, y2] = m[1].split(',').map(Number), f = (a, b, u) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3; for (let u = 0; u <= 1; u += 0.005) if (f(y1, y2, u) >= 0.5) { t = f(x1, x2, u); break; } }
    else if ((m = /linear\((.+)\)/.exec(e))) { const v = m[1].split(',').map((x) => parseFloat(x)), k = v.findIndex((x) => x >= 0.5); if (k > 0) t = (k - 1 + (0.5 - v[k - 1]) / (v[k] - v[k - 1])) / (v.length - 1); }
    else t = { ease: 0.29, 'ease-in': 0.68, 'ease-out': 0.32, 'ease-in-out': 0.5 }[e] ?? 0.5;
    worst = Math.max(worst, Math.max(0, time(at(W, i))) + d * t);
  });
  return Math.round(worst);
}

/** What the page looks like in a few words, for the design log. */
export function fingerprint(m) {
  const page = ok(m.page);
  // A coloured page is its own strongest colour.
  const acc = page.c > 0.08 ? page : m.fills.map((f) => ({ k: ok(f.c), a: f.a })).filter((f) => f.k.c > 0.08).sort((a, b) => b.a - a.a)[0]?.k;
  return { page: hx(m.page), ground: page.l > 0.96 && page.c < 0.012 ? 'white' : page.l > 0.5 && page.c > 0.1 ? 'saturated' : page.l > 0.85 ? 'light tint' : page.l < 0.35 ? 'dark' : 'mid', display: m.h1?.face, body: m.bodyFace, hue: acc ? hueName(acc.h) : 'none', hero: m.h1 ? (/center/.test(m.h1.align) ? 'centred' : m.h1.x > m.W * 0.4 ? 'right' : 'left') : 'none', headline: m.h1 ? Math.round(m.h1.size) : 0 };
}

const page_quiet = (m, r) => { const big = m.texts.filter((t) => t.size >= 22).map((t) => ok(t.raw).c).sort((a, b) => a - b); return r.colourShare < 0.06 && ok(m.page).c < 0.03 && (big[big.length >> 1] || 0) < 0.08; };

/** One number for how loud, varied and pictured the first screen is. Descriptive only: it never fails a page. */
export function boldness(m) {
  const body = m.texts.filter((t) => t.size >= 13 && t.size <= 20).map((t) => t.size).sort((a, b) => a - b); const mid = body[body.length >> 1] || 16;
  const top = m.texts.filter((t) => t.y < m.H).reduce((a, t) => Math.max(a, t.size), 0);
  const r = { typeRatio: +(top / mid).toFixed(1), pictureShare: +Math.min(1, m.picture).toFixed(2), colourShare: ok(m.page).c > 0.06 ? 1 : +Math.max(m.vivid || 0, Math.min(1, m.fills.filter((f) => ok(f.c).c > 0.06).reduce((a, f) => a + f.a, 0) / (m.W * m.height))).toFixed(2), pictureScreens: +m.pictureAll.toFixed(2) };
  // Correct and forgettable is the failure left once the tells are gone. Tables and tools are excused.
  const thin = []; if (m.pictureAll < 0.15 && !m.table) thin.push('nothing to look at: no photograph, product, drawing or chart of any size (something drawn in HTML counts if it is a <figure>)'); if (page_quiet(m, r)) thin.push('almost no colour'); if (r.typeRatio < 4.5) thin.push(`the largest type is only ${r.typeRatio}x the text`);
  const same = {}; for (const h of m.heads.filter((x) => x.tag === 'H2')) { const k = `${Math.round(h.x / 40)}|${Math.round(h.s)}`; same[k] = (same[k] || 0) + 1; } const rep = Math.max(0, ...Object.values(same)); if (rep >= 4) thin.push(`${rep} sections open the same way: same heading, same size, same place`);
  return { ...r, thin };
}

/** Runs in the page. Faults of execution: nothing here is a style, so nothing here counts toward drift. */
function finish() {
  const W = innerWidth, H = innerHeight, out = [], cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const els = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,template,[aria-hidden="true"]')).slice(0, 6000);
  const on = (e) => { const b = e.getBoundingClientRect(); return b.width > 2 && b.height > 2 && (!e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true })); };
  const words = (e) => [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
  const q = (e) => `“${(e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 36)}”`;
  const cell = 20, cols = Math.ceil(W / cell), full = document.documentElement.scrollHeight, rows = Math.ceil(full / cell), grid = new Uint8Array(cols * rows);
  const mark = (r) => { for (let y = Math.max(0, Math.floor((r.top + scrollY) / cell)); y < Math.min(rows, Math.ceil((r.bottom + scrollY) / cell)); y++) for (let x = Math.max(0, Math.floor(r.left / cell)); x < Math.min(cols, Math.ceil(r.right / cell)); x++) grid[y * cols + x] = 1; };
  const tight = [], clash = [], jam = [], cut = [];
  for (const e of document.querySelectorAll('h1,h2,h3,p,span,b,strong,div,a')) {
    const s = getComputedStyle(e), size = parseFloat(s.fontSize); if (size < 28 || e.closest('svg') || !words(e).length || !on(e)) continue;
    // Glyph by glyph: does a tail on one line touch a tall letter on the next?
    const font = `${s.fontStyle} ${s.fontWeight} ${size}px ${s.fontFamily}`; cx.font = font; const g = [], r = document.createRange();
    for (const n of words(e)) for (let i = 0; i < Math.min(n.length, 160); i++) { const ch = n.data[i]; if (!ch.trim()) continue; r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); if (!b.width) continue; const up = s.textTransform === 'uppercase' ? ch.toUpperCase() : ch, m = cx.measureText(up), k = m.width ? (b.width - (parseFloat(s.letterSpacing) || 0)) / m.width : 1; g.push([b.left, b.right, b.top, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent, up, 0, 0, k]); }
    // Neighbouring letters whose ink really overlaps: draw one, keep only where the other covers it. AV may sit close without touching.
    const meet = (a, c) => {
      if (a[8] < 0.96 || a[8] > 1.04) return false; const w = Math.ceil(size * 2.4), h = Math.ceil(size * 1.6); cx.canvas.width = w; cx.canvas.height = h; cx.font = font; const x = size * 0.2, y = size * 1.15;
      cx.fillText(a[5], x, y); cx.globalCompositeOperation = 'source-in'; cx.fillText(c[5], x + c[0] - a[0], y); cx.globalCompositeOperation = 'source-over';
      const d = cx.getImageData(0, 0, w, h).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 70) n++; return n >= size * 0.06;
    };
    const n = g.filter((a, i) => { const c = g[i + 1]; return c && c[2] === a[2] && /\p{Lu}|\p{Ll}/u.test(a[5]) && /\p{Lu}|\p{Ll}/u.test(c[5]) && !/^(?:f|r|t)$/.test(a[5]) && c[0] - a[1] < size * 0.05 && meet(a, c); }).length; if (n >= 2 && s.fontStyle === 'normal' && !/script|cursive/i.test(s.fontFamily)) clash.push(q(e));
    const hit = g.find((a) => a[4] > size * 0.08 && g.some((b) => b[2] > a[2] + size * 0.5 && b[2] < a[2] + size * 1.6 && b[0] < a[1] - 1 && b[1] > a[0] + 1 && a[4] + b[3] > b[2] - a[2] + 1));
    if (hit) tight.push(q(e));
  }
  for (const e of els) {
    if (!on(e)) continue; const s = getComputedStyle(e), b = e.getBoundingClientRect();
    const none = (c) => /^(?:transparent|rgba\(\d+, \d+, \d+, 0\))$/.test(c); let under = e.parentElement; while (under && none(getComputedStyle(under).backgroundColor)) under = under.parentElement;
    const clear = none(s.backgroundColor) || s.backgroundColor === (under ? getComputedStyle(under).backgroundColor : 'rgb(255, 255, 255)'), rim = ['Left', 'Right'].filter((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none').length;
    const own = words(e), rects = own.flatMap((n) => { const r = document.createRange(); r.selectNodeContents(n); return [...r.getClientRects()]; }); rects.forEach(mark);
    if (/^(?:img|svg|canvas|video|input|select|textarea|button|iframe|picture)$/i.test(e.tagName) || ((!clear || rim) && b.width < W * 0.9)) mark(b);
    if (rects.length && (!clear || rim === 2) && !/^inline/.test(s.display) && b.width < W * 0.9 && !e.closest('svg,code,pre,input') && !/^skip /i.test(e.textContent.trim())) {
      const l = Math.min(...rects.map((r) => r.left)) - b.left, rt = b.right - Math.max(...rects.map((r) => r.right));
      if (own.map((n) => n.data).join('').trim().length > 5 && Math.min(l, rt) < 5 && Math.min(l, rt) > -2 && (l < 5 || /right|end/.test(s.textAlign))) jam.push(q(e));
    }
    if (/^(?:a|button|input|select)$/i.test(e.tagName) && b.left < W - 4 && b.right > W + 4 && b.width < W) {
      let roll = false; for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX) && p !== document.body && p !== document.documentElement) roll = true;
      if (!roll && rects.some((r) => r.right > W + 2)) cut.push(q(e));
    }
  }
  // On a wide screen a table's last buttons can sit past the edge of the box it scrolls in, with nothing to say so. A carousel that snaps is meant to run on.
  if (W >= 1200) for (const box of document.querySelectorAll('*')) { if (box.scrollWidth <= box.clientWidth + 8 || box.clientWidth < 300) continue; const s = getComputedStyle(box); if (!/auto|scroll/.test(s.overflowX) || s.scrollSnapType !== 'none' || !on(box)) continue; const edge = box.getBoundingClientRect().right, lost = [...box.querySelectorAll('td a,td button,th button,td input,td select')].filter((e) => on(e) && e.getBoundingClientRect().right > edge + 4); if (lost.length) { out.push(`${lost.length} control${lost.length > 1 ? 's' : ''} in a table sit${lost.length > 1 ? '' : 's'} past the edge of the box it scrolls in: “${(lost[0].innerText || lost[0].getAttribute('aria-label') || lost[0].tagName).trim().slice(0, 30)}”. On a screen this wide, make the table fit`); break; } }
  const slim = [...document.querySelectorAll('input,select,textarea')].filter((e) => on(e) && !/^(?:checkbox|radio|range|color|file|hidden|submit|button|image|reset|number)$/i.test(e.type) && e.getBoundingClientRect().width < (e.matches('select') || (e.maxLength > 0 && e.maxLength < 5) ? 40 : 72)).map((e) => e.name || e.id || e.type); if (slim.length) out.push(`a field has collapsed too narrow to type in: ${slim.slice(0, 3).join(', ')}`);
  const lost = [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src') && on(i)).map((i) => i.getAttribute('src').slice(0, 60)); if (lost.length) out.push(`an image did not load: ${lost.slice(0, 3).join(', ')}`);
  for (const e of document.querySelectorAll('[aria-hidden="true"],[aria-hidden="true"] *')) { const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (on(e) && b.width < W * 0.9 && (!/^(?:transparent|rgba\(\d+, \d+, \d+, 0\))$/.test(s.backgroundColor) || s.backgroundImage !== 'none' || /^(?:svg|img|canvas|video)$/i.test(e.tagName))) mark(b); }
  // A held scene fills every screen it is held for, which a full-page picture cannot show.
  for (const e of els) if (getComputedStyle(e).position === 'sticky' && e.offsetHeight > H * 0.5 && e.parentElement.offsetHeight > e.offsetHeight * 1.3) { const b = e.parentElement.getBoundingClientRect(); mark({ top: b.top, bottom: b.bottom, left: Math.max(0, b.left), right: b.right }); }
  const links = [...document.querySelectorAll('a[href]')].filter(on), dead = links.filter((a) => { const h = a.getAttribute('href'); if (h === '#' || /^javascript:/i.test(h)) return true; return /^#./.test(h) && h !== '#top' && !/^#[!/]/.test(h) && !document.getElementById(decodeURIComponent(h.slice(1))) && !document.getElementsByName(h.slice(1)).length; });
  if (dead.length) out.push(`${dead.length} link${dead.length > 1 ? 's go' : ' goes'} nowhere: ${[...new Set(dead.map(q))].slice(0, 3).join(', ')}`);
  if (W < 500) {
    const wrap = [...document.querySelectorAll('a,button')].filter((e) => { if (!on(e) || e.children.length > 1 || e.closest('p,li p')) return false; const t = e.textContent.trim(); if (!t || t.split(/\s+/).length > 3 || t.length > 22) return false; const w = document.createTreeWalker(e, 4); let two = false; while (w.nextNode()) { if (!w.currentNode.data.trim() || !on(w.currentNode.parentElement)) continue; const r = document.createRange(); r.selectNodeContents(w.currentNode); const k = [...r.getClientRects()].filter((z) => z.width > 4); if (k.length > 1 && k.at(-1).top > k[0].top + 8 && k.every((z) => z.left >= 0 && z.right <= W + 4)) two = true; } return two; }).map(q); if (wrap.length) out.push(`a short label breaks onto two lines: ${[...new Set(wrap)].slice(0, 3).join(', ')}`);
    const zoom = [...document.querySelectorAll('input,select,textarea')].filter((e) => on(e) && !/^(?:checkbox|radio|range|color|file|submit|button|image|reset)$/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16); if (zoom.length) out.push(`an iPhone will zoom in when ${zoom.length > 1 ? `these ${zoom.length} fields are` : 'this field is'} tapped, because the text in ${zoom.length > 1 ? 'them' : 'it'} is under 16px: ${zoom.slice(0, 3).map((e) => e.name || e.id || e.type).join(', ')}`);
  }
  for (const t of document.querySelectorAll('table')) { const body = [...t.querySelectorAll('tbody tr')]; if (body.length < 6 || !on(t)) continue; for (let c = 0; c < (body[0].cells?.length || 0); c++) { const v = body.map((r) => r.cells[c]?.textContent.trim()); if (v[0] && v.every((x) => x === v[0])) { out.push(`a table column says “${v[0].slice(0, 24)}” in all ${v.length} rows; say it once above the table`); break; } } }
  const lum = (c) => { const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(c); return m && m[4] !== '0' ? (0.21 * m[1] + 0.72 * m[2] + 0.07 * m[3]) / 255 : null; }, ground = lum(getComputedStyle(document.body).backgroundColor) ?? lum(getComputedStyle(document.documentElement).backgroundColor);
  if (ground !== null && ground < 0.2 && /^(?:normal|light)$/.test(getComputedStyle(document.documentElement).colorScheme) && [...document.querySelectorAll('input,select,textarea')].some(on)) out.push('the page is dark but does not say so: add color-scheme: dark, or fields and scrollbars may be drawn light');
  const span = Math.min(rows, Math.floor((H * 0.85) / cell)); let gap = null;
  for (let y = 0; y + span <= rows; y += 2) { let n = 0; for (let i = y * cols; i < (y + span) * cols; i++) n += grid[i]; const share = n / (span * cols); if (!gap || share < gap[0]) gap = [share, y * cell]; }
  const say = (a) => [...new Set(a)].slice(0, 3).join(', ');
  if (tight.length) out.push(`lines of a heading touch each other: ${say(tight)}. Open the line height a little, or re-break the line`);
  if (clash.length) out.push(`letters run into each other: ${say(clash)}. Loosen the tracking`);
  if (jam.length) out.push(`text is jammed against the edge of its box: ${say(jam)}. Give it 8px or more`);
  if (cut.length) out.push(`a control is cut off by the edge of the screen: ${say(cut)}`);
  // Controls no eye can find. Hidden inputs dressed by a label, skip links and things covered by a visible twin are fine.
  const label = (e) => `“${(e.getAttribute('aria-label') || e.textContent || e.name || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 28)}”`, faint = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) if (parseFloat(getComputedStyle(n).opacity) < 0.05) return n; return null; };
  const rules = []; const walk = (list) => { for (const r of list) { if (r.selectorText) rules.push(r); if (r.cssRules?.length) walk(r.cssRules); } }; for (const sh of document.styleSheets) try { walk(sh.cssRules); } catch { /* another site's file */ }
  const shows = rules.filter((r) => { const o = r.style?.opacity, v = r.style?.visibility; return (o && parseFloat(o) > 0.05) || v === 'visible'; }).flatMap((r) => r.selectorText.split(/,(?![^(]*\))/).map((x) => x.trim()));
  const reach = (e, re) => shows.some((sel) => { if (!re.test(sel)) return false; try { return e.matches(sel.replace(/:(?:hover|focus-within|focus-visible|focus|active)/g, '') || '*'); } catch { return false; } });
  const ghost = [], hover = []; for (const e of document.querySelectorAll('a[href],button,summary,select,textarea,input:not([type=hidden]),[tabindex="0"]')) {
    if (e.closest('[inert]') || e.disabled || e.tabIndex < 0) continue; const b = e.getBoundingClientRect(), st = getComputedStyle(e); if (b.width < 8 || b.height < 8 || st.visibility === 'hidden' || b.right < 0 || b.bottom + scrollY < 0) continue;
    const f = faint(e); if (!f || (/^input$/i.test(e.tagName) && (e.labels?.length || e.parentElement.children.length > 1))) continue;
    const kin = [f, e]; if (kin.some((x) => reach(x, /:focus/))) continue; (kin.some((x) => reach(x, /:hover/)) ? hover : ghost).push(label(e));
  }
  if (hover.length) out.push(`shown only while the pointer is over it, so touch and keyboard never see it: ${say(hover)}. Show it always, or at least with :focus-within and @media (hover: none)`);
  if (ghost.length) out.push(`invisible, but the Tab key still lands on it: ${say(ghost)}. Use visibility: hidden or inert while it is closed`);
  const torn = els.filter((e) => words(e).length && parseFloat(getComputedStyle(e).letterSpacing) > 0.2 && /[\u0600-\u06FF\u0750-\u077F\u0900-\u0DFF]{3}/.test(words(e).map((n) => n.data).join(''))); if (torn.length) out.push(`letter-spacing pulls a joined script apart: ${say(torn.map(q))}. Set it to 0 for this language`);
  if (gap && gap[0] < 0.05 && full > H * 1.3) out.push(`almost nothing on the screen that starts ${gap[1]}px down (${Math.round(gap[0] * 100)}% used). If it is a pause, keep it; if content failed to appear or a heading is stranded, fix it`);
  return out;
}

/** Runs in the page on a 4K screen (2560 by 1440 points, 1.5 dots each): what is soft there, and whether the room is used. */
function crisp() {
  const W = innerWidth, H = innerHeight, D = devicePixelRatio, out = [], on = (e) => { const b = e.getBoundingClientRect(); return b.width > 120 && b.height > 80 && b.right > 0 && b.left < W && (!e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true })); };
  const file = (u) => decodeURIComponent(String(u).split(/[?#]/)[0].split('/').pop()).slice(0, 40) || 'a picture', veiled = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) if (/blur\((?!0)/.test(getComputedStyle(n).filter)) return true; return false; };
  const soft = [...document.images].filter((i) => on(i) && i.naturalWidth && !/\.svg(?:$|[?#])|^data:image\/svg/.test(i.currentSrc) && !veiled(i)).map((i) => { const b = i.getBoundingClientRect(), fit = getComputedStyle(i).objectFit, k = fit === 'cover' ? Math.max(b.width / i.naturalWidth, b.height / i.naturalHeight) : fit === 'contain' ? Math.min(b.width / i.naturalWidth, b.height / i.naturalHeight) : b.width / i.naturalWidth; return { n: /^data:/.test(i.currentSrc) ? i.alt.slice(0, 30) || 'a picture inside the page' : file(i.currentSrc), k: k * D, has: i.naturalWidth, need: Math.round(i.naturalWidth * k * D) }; }).filter((x) => x.k > 1.5).sort((a, b) => b.k - a.k);
  if (soft.length) out.push(`soft on a 4K screen: ${soft.slice(0, 3).map((x) => `${x.n} has ${x.has} dots and is drawn over ${x.need}`).join('; ')}. Bring a larger file (srcset for phones) or show it smaller`);
  const dull = [...document.querySelectorAll('canvas')].filter((c) => on(c) && !veiled(c)).map((c) => ({ n: c.id || c.className || 'canvas', k: (c.getBoundingClientRect().width * D) / Math.max(1, c.width) })).filter((x) => x.k > 1.45);
  if (dull.length) out.push(`a drawing is blurred on a sharp screen: ${dull.slice(0, 2).map((x) => String(x.n).slice(0, 30)).join(', ')} has fewer dots than the screen. Size it by devicePixelRatio (up to 2)`);
  let l = W, r = 0; for (const e of document.body.querySelectorAll('*')) { const b = e.getBoundingClientRect(); if (b.width < 4 || b.height < 4 || b.top > H || b.bottom < 0 || !(e.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true)) continue; const s = getComputedStyle(e), has = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || /^(?:img|svg|canvas|video|input|button)$/i.test(e.tagName) || s.backgroundImage !== 'none'; if (has) { l = Math.min(l, Math.max(0, b.left)); r = Math.max(r, Math.min(W, b.right)); } }
  if (r > l && (r - l) / W < 0.42 && document.documentElement.scrollHeight > H * 1.2) out.push(`on a 4K screen the first view is a strip ${Math.round(((r - l) / W) * 100)}% wide in an empty room. Let the picture, or the type, grow with the screen`);
  return out;
}

const SOURCE_TOO = new Set(['no-reduced-motion', 'focus-removed']);
/** Runs in the page while reduced motion is on. Endless animations that still move something. */
function moving() {
  const travel = /^(?:transform|translate|scale|rotate|left|right|top|bottom|offsetDistance|marginLeft|marginTop|backgroundPosition(?:X|Y)?)$/;
  return [...new Set((document.getAnimations?.() || []).filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity && a.effect.target && !/spin|load|progress|busy/i.test(`${a.animationName || ''} ${a.effect.target.className?.baseVal ?? a.effect.target.className}`) && a.effect.getKeyframes().some((k) => Object.keys(k).some((p) => travel.test(p)))).map((a) => `${a.effect.target.tagName.toLowerCase()} (${a.animationName || a.id || 'script'})`))];
}
/** Tabs through the first controls and compares each with and without focus. Identical pictures mean a keyboard user is lost. */
const dress = (page) => page.evaluate(() => { let e = window.__at; if (!e.isConnected || !e.checkVisibility()) return null; const out = []; for (let k = 0; e && k < 5 && e !== document.body; k++, e = e.parentElement) { const c = getComputedStyle(e); out.push(c.outlineStyle === 'none' || c.outlineWidth === '0px' ? '' : [c.outlineStyle, c.outlineWidth, c.outlineColor].join(' '), c.boxShadow, c.borderColor, c.backgroundColor, c.textDecorationLine); } return out.join('|'); });
async function blindFocus(page, max = 14) {
  await page.evaluate(() => { document.activeElement?.blur?.(); scrollTo(0, 0); }); const bad = [], seen = new Set();
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab'); await page.waitForTimeout(25);
    const at = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body || e.tagName === 'IFRAME') return null; let b = e.getBoundingClientRect(); const l = e.labels?.[0]?.getBoundingClientRect(); if (l && l.width && (b.width < 4 || getComputedStyle(e).opacity === '0' || /^(?:radio|checkbox)$/.test(e.type) && l.height < 200)) { const x = Math.min(b.left, l.left), y = Math.min(b.top, l.top), w = Math.max(b.right, l.right) - x, h = Math.max(b.bottom, l.bottom) - y; b = b.width < 4 || h > 240 ? l : new DOMRect(x, y, w, h); } window.__at = e; const near = 14, x = Math.max(0, b.x - near), y = Math.max(0, b.y - near); return { key: `${e.tagName}${e.id}${e.textContent.slice(0, 40)}${Math.round(b.x)}${Math.round(b.y + scrollY)}`, n: `${e.tagName.toLowerCase()} “${(e.getAttribute('aria-label') || e.textContent || e.name || '').replace(/\s+/g, ' ').trim().slice(0, 28)}”`, clip: { x, y, width: Math.min(innerWidth - x, Math.min(b.width, 900) + near * 2), height: Math.min(innerHeight - y, Math.min(b.height, 500) + near * 2) }, field: /^(?:INPUT|TEXTAREA|SELECT)$/.test(e.tagName) }; });
    if (!at) break; if (seen.has(at.key)) break; seen.add(at.key); if (at.clip.width < 8 || at.clip.height < 8) continue;
    const opts = { clip: at.clip, animations: 'disabled', caret: 'hide', scale: 'css' };
    const a = await page.screenshot(opts); await page.evaluate(() => window.__at.blur()); await page.waitForTimeout(25); const b = await page.screenshot(opts); await page.evaluate(() => window.__at.focus({ preventScroll: true })); if (!a.equals(b)) continue;
    // The ring may stand on what holds the control (a knob, a card), or the page was still sliding to it: once more, wider and slower.
    const wide = async () => page.screenshot({ ...opts, clip: await page.evaluate(() => { let e = window.__at, b = e.getBoundingClientRect(); for (let p = e.parentElement, k = 0; p && k < 4 && p !== document.body; p = p.parentElement, k++) { const q = p.getBoundingClientRect(); if (q.width > 700 || q.height > 500) break; b = q; } const x = Math.max(0, b.x - 16), y = Math.max(0, b.y - 16); return { x, y, width: Math.max(8, Math.min(innerWidth - x, b.width + 32)), height: Math.max(8, Math.min(innerHeight - y, b.height + 32)) }; }) });
    await page.waitForTimeout(300); const on = await wide(), still = await wide(), worn = await dress(page); await page.evaluate(() => window.__at.blur()); await page.waitForTimeout(300); const off = await wide(), bare = await dress(page); await page.evaluate(() => window.__at.focus({ preventScroll: true }));
    if (bare === null || worn === null) continue; // it has left the page meanwhile, as a Stop button does
    // Something beside it keeps moving (a clock, an answer being written), so pictures prove nothing: compare what the control and its holders wear.
    if (on.equals(still) ? !on.equals(off) : worn !== bare) continue; bad.push(at.n);
  }
  await page.evaluate(() => { document.activeElement?.blur?.(); scrollTo({ top: 0, behavior: 'instant' }); }); await page.waitForTimeout(120);
  return bad;
}

/** Comments in the page, its styles and its inline scripts: where a reason for keeping a tell is written. */
const notes = () => {
  const out = [], w = document.createTreeWalker(document, NodeFilter.SHOW_COMMENT); while (w.nextNode()) out.push(w.currentNode.data);
  return [...out, ...[...document.querySelectorAll('style,script:not([src])')].map((e) => e.textContent)].filter((t) => t.includes('antislop-allow')).join('\n');
};
// fonts: false leaves out the jump a late web font makes: a part tried on a sample page does not answer for that page's font.
export async function look(target, { out, allow = {}, timeout = 30000, plain, scheme, browser: given, fonts = true } = {}) {
  const url = /^(?:https?|file):/.test(target) ? target : existsSync(resolve(target)) ? pathToFileURL(resolve(target)).href : null;
  if (!url) throw new Error(`Nothing to open at ${target}`);
  const crashes = new Set(), mine = /^file:|^https?:\/\/(?:localhost|127\.0\.0\.1)/.test(url);
  const browser = given || await (await findPlaywright()).chromium.launch();
  try {
    const open = async (width, height, extra = {}) => {
      const ctx = await browser.newContext({ viewport: { width, height }, bypassCSP: true, reducedMotion: extra.javaScriptEnabled === false ? 'no-preference' : 'reduce', ...(scheme && { colorScheme: scheme }), ...extra }); const page = await ctx.newPage(); page.setDefaultTimeout(timeout); await page.addInitScript(() => { try { window.__shift = 0; let quiet = false; addEventListener('scroll', () => { quiet = true; }, { once: true }); new PerformanceObserver((l) => { if (!quiet) for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__shift += e.value; (window.__jumps ??= []).push([e.startTime, e.value, e.sources?.length > 0 && e.sources.every((s) => s.node?.nodeType === 3)]); } }).observe({ type: 'layout-shift', buffered: true }); window.__swaps = []; document.fonts?.addEventListener?.('loadingdone', () => window.__swaps.push(performance.now())); } catch { /* not this browser */ } }); page.on('pageerror', (e) => crashes.add(String(e.message || e).split('\n')[0].slice(0, 160)));
      await page.goto(url, { waitUntil: 'load', timeout }).catch((e) => { if (mine && /Timeout/.test(e.message)) throw new Error(`${target} never finished loading in ${timeout / 1000}s. Most often a script on it never ends (a loop whose condition never turns false), or a file it asks for never answers.`); throw e; }); await page.waitForLoadState('networkidle', { timeout: 6000 }).catch(() => {});
      if (extra.javaScriptEnabled !== false) {
        await page.addStyleTag({ content: '*{content-visibility:visible!important}' }).catch(() => {}); await page.evaluate(async () => { await document.fonts?.ready; const h = Math.min(document.documentElement.scrollHeight, 20000); for (let y = 0; y < h; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); for (const a of document.getAnimations?.() || []) { try { if (Number.isFinite(a.effect?.getComputedTiming().endTime) && !(a.timeline && !(a.timeline instanceof DocumentTimeline))) a.finish(); } catch { /* a paused or odd one: leave it */ } } await new Promise((r) => setTimeout(r, 500)); });
      }
      return { page, ctx };
    };
    const said = {}, faults = []; const shots = []; if (out) mkdirSync(out, { recursive: true });
    const snap = async (page, name, fullPage) => { if (out) { const p = join(resolve(out), name); await page.screenshot({ path: p, fullPage, animations: 'disabled' }); shots.push(p); } };
    const view = async (label, w, h, extra) => {
      const { page, ctx } = await open(w, h, extra); const m = await page.evaluate(measure); m.loops = await page.evaluate(moving); if (label === 'desktop') { m.shift = await page.evaluate((swap) => (swap ? window.__shift || 0 : (window.__jumps || []).filter(([at, , words]) => !words && !window.__swaps.some((s) => Math.abs(s - at) < 700)).reduce((n, [, v]) => n + v, 0)), fonts); if (m.shift > 0.1) faults.push(`the page jumps while it loads (layout shift ${m.shift.toFixed(2)}; keep it under 0.1). Give pictures a size, keep room for what a script adds, and match the fallback font [desktop]`); } Object.assign(said, waivers(await page.evaluate(notes))); for (const f of await page.evaluate(finish)) faults.push(`${f} [${label}]`); for (const f of marketFaults(await page.evaluate(readMarket).catch(() => ({ sides: [], bare: [] })))) faults.push(`${f} [${label}]`);
      await snap(page, `${label}.png`, true); await snap(page, label === 'desktop' ? 'first-screen.png' : 'phone-top.png', false);
      if (label === 'desktop') { await page.evaluate(() => { window.__stood = [document.scrollingElement, ...document.querySelectorAll('*')].filter((e) => e && (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2)).map((e) => [e, e.scrollLeft, e.scrollTop]); }).catch(() => {}); m.unseen = await blindFocus(page).catch(() => []); await page.evaluate(() => { document.activeElement?.blur?.(); for (const [e, x, y] of window.__stood || []) if (e.scrollLeft !== x || e.scrollTop !== y) e.scrollTo({ left: x, top: y, behavior: 'instant' }); }).catch(() => {}); } await paint(page, m); await ctx.close(); return m;
    };
    // Text that is in the page but transparent before any script has run. Text a script writes later is another matter.
    const atRest = async () => {
      const { page, ctx } = await open(1440, 900, { javaScriptEnabled: false });
      const r = await page.evaluate(() => { const ids = [...document.querySelectorAll('[aria-expanded="false"][aria-controls]')].flatMap((b) => b.getAttribute('aria-controls').split(/\s+/)), shut = (e) => ids.some((i) => document.getElementById(i)?.contains(e)); let all = 0, unseen = 0; const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement, n = w.currentNode.textContent.trim().length; if (!n || !e || e.closest('script,style,noscript,template,dialog,[hidden],[aria-hidden="true"],[inert],[popover],[role=menu],[role=dialog],[role=listbox],[role=tooltip],[role=tabpanel]') || shut(e)) continue; let gone = false, off = false; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none') off = true; if (+s.opacity < 0.05) gone = true; } if (off) continue; all += n; if (gone) unseen += n; } return { all, unseen }; }).catch(() => null);
      const list = await page.evaluate(() => [...document.querySelectorAll('a,button,[role=button],summary,input,select')].slice(0, 400).map((e) => [e, getComputedStyle(e)]).filter(([e, s]) => s.transitionDuration !== '0s' && e.getBoundingClientRect().width > 8).map(([e, s]) => ({ n: (e.getAttribute('aria-label') || e.textContent || e.name || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 28), prop: s.transitionProperty, dur: s.transitionDuration, delay: s.transitionDelay, ease: s.transitionTimingFunction }))).catch(() => []);
      const late = list.map((x) => ({ n: x.n, ms: halfDone(x) })).filter((x) => x.ms > 130).sort((a, b) => b.ms - a.ms); if (late.length) faults.push(`${late.length === 1 ? 'a control answers' : `${late.length} controls answer`} late: “${late[0].n}” is only half way after ${late[0].ms}ms. Aim for 70; start fast and land softly`);
      await ctx.close(); return r;
    };
    const wide = async () => { const { page, ctx } = await open(2560, 1440, { deviceScaleFactor: 1.5 }); await snap(page, '4k.png', false); const l = await page.evaluate(crisp).catch(() => []); await ctx.close(); return l; };
    const [m, ph, bare, fourK] = await Promise.all([view('desktop', 1440, 900, {}), view('phone', 390, 844, { hasTouch: true, isMobile: true }), atRest(), wide()]); faults.push(...fourK);
    // On your own page a crash fails. On someone else's it may be this browser or the network, so it is only mentioned.
    if (crashes.size && !mine) faults.unshift(`a script threw while loading: ${[...crashes].slice(0, 2).join(' | ')}`);
    const crash = crashes.size && mine ? [{ id: 'script-crash', count: crashes.size, sample: [...crashes].slice(0, 2).join(' | ') }] : [];
    // Some faults, such as a removed focus ring, can only be read in the source. For a local file, read it as well.
    const source = url.startsWith('file:') ? lintSource(readFileSync(fileURLToPath(url), 'utf8'), 'page.html').filter((f) => RULE[f.id].by === 'static' || SOURCE_TOO.has(f.id)).map(({ waived, note, ...f }) => ({ ...f, view: 'source' })) : [];
    const findings = applyWaivers([...crash, ...judge(m, ph, bare), ...source], { ...allow, ...said }).filter((f) => RULE[f.id]);
    return { url, findings, fingerprint: fingerprint(m), boldness: boldness(m), stranger: stranger(m, ph, plain), faults, shots };
  } finally { if (!given) await browser.close(); }
}
