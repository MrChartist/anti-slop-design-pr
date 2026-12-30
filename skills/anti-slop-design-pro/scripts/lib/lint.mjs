// Static engine: reads source (HTML, CSS, JSX, TSX, Vue, Svelte, Astro) without running it.
// It is deliberately conservative. What needs layout or computed colour is left to look.mjs.
import { RULE } from './rules.mjs';
import { proseFindings, isStockCta, hasGluedArrow, dotChain, isFalseNumber, isTwoBeat, leadsWithEmoji, hasSparkle } from './copy.mjs';
import { REFLEX_FACES, WORN_FACES } from './voices.mjs';
import { isCream, isClay, isAiViolet } from './grounds.mjs';
import { lintSwift } from './swift.mjs';
import { lch } from './color.mjs';

/** Dots, rings and beads: the colour stops and the next one starts at the same place, so nothing glows. */
const hardEdge = (bg) => { const m = [...bg.matchAll(/(\d*\.?\d+)(px|%|em|rem|vw)\s*,\s*(?:transparent|#0000|rgba?\([^)]*[,/]\s*0\s*\))\s*(\d*\.?\d+)?/g)]; return m.length > 0 && m.every((x) => x[3] === undefined ? false : +x[3] - +x[1] <= (x[2] === 'px' ? 1.5 : 1)); };

export const EXT = /\.(html?|css|scss|less|jsx|tsx|vue|svelte|astro|mdx|swift)$/i;
const STOCK = /#(?:6366f1|4f46e5|818cf8|8b5cf6|7c3aed|a78bfa|a855f7|9333ea|c084fc|667eea|764ba2|d946ef)\b/gi;
const VIOLET_NAMES = 'indigo|violet|purple|fuchsia';
const VOID = new Set('area base br col embed hr img input link meta source track wbr path circle rect line polyline polygon ellipse stop use'.split(' '));

const lineAt = (src) => {
  const starts = [0];
  for (let i = 0; i < src.length; i++) if (src[i] === '\n') starts.push(i + 1);
  return (i) => { let a = 0, b = starts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (starts[m] <= i) a = m; else b = m - 1; } return a + 1; };
};
const blank = (s) => s.replace(/[^\n]/g, ' ');

/** Splits a source file into css, markup and script, each padded so offsets still match the file. */
function split(src, name) {
  if (/\.(css|scss|less)$/i.test(name)) return { css: src, markup: blank(src), script: blank(src) };
  let css = blank(src), script = blank(src), markup = src;
  const put = (s, i, t) => s.slice(0, i) + t + s.slice(i + t.length);
  markup = markup.replace(/<!--[\s\S]*?-->/g, blank);
  markup = markup.replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, (m, a, b, c, i) => { css = put(css, i + a.length, b); return blank(m); });
  if (/\.[jt]sx$/i.test(name)) {
    // JSX lives inside the script, so the whole file is both.
    script = markup;
    markup = markup.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/^\s*\/\/.*$/gm, blank);
  } else {
    markup = markup.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (m, a, b, c, i) => { script = put(script, i + a.length, b); return a + blank(b) + c; });
    if (/\.astro$/i.test(name)) markup = markup.replace(/^---[\s\S]*?\n---/, blank);
  }
  for (const m of markup.matchAll(/\sstyle\s*=\s*"([^"]*)"/gi)) css = put(css, m.index, `x{${m[1]}}`.padEnd(m[0].length).slice(0, m[0].length));
  return { css: css.replace(/\/\*[\s\S]*?\*\//g, blank), markup, script };
}

/** Tags with their attributes, class list, text and depth. Tolerant of JSX expressions inside attributes. */
function tags(markup) {
  const out = [], stack = [];
  const re = /<(\/?)([A-Za-z][\w.:-]*)((?:"[^"]*"|'[^']*'|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|[^<>"'{}])*?)(\/?)>/g;
  let m;
  while ((m = re.exec(markup))) {
    const [, close, name, attrs, self] = m;
    if (close) {
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].name === name) { while (stack.length > i) { const t = stack.pop(); t.end = m.index; } break; }
      continue;
    }
    const cls = /\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^]*?)\}(?=\s|$))/.exec(attrs);
    const t = { name, attrs, cls: cls ? (cls[1] ?? cls[2] ?? cls[3]) : '', at: m.index, start: re.lastIndex, end: re.lastIndex, parent: stack.at(-1) || null, kids: [] };
    if (t.parent) t.parent.kids.push(t);
    out.push(t);
    if (!self && !VOID.has(name.toLowerCase())) stack.push(t);
  }
  while (stack.length) stack.pop().end = markup.length;
  for (const t of out) t.text = textOf(markup.slice(t.start, t.end));
  return out;
}
const textOf = (html) => html
  .replace(/<(script|style|code|pre|textarea)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[A-Za-z/](?:"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}|[^<>"'{}])*>/g, ' ').replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ').replace(/\{\s*["'`]([^"'`{}]*)["'`]\s*\}/g, '$1').replace(/\{(?!\{)[^{}]*\}(?!\})/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&middot;/g, '·').replace(/&rarr;/g, '→').replace(/&[a-z#\d]+;/gi, ' ').replace(/\s+/g, ' ').trim();

/** Flat list of css rules: selector, body, offset. Handles one level of nesting (media, supports, layers). */
function cssRules(css) {
  const out = [], stack = [];
  let buf = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '"' || c === "'") { const j = css.indexOf(c, i + 1); if (j > 0 && j - i < 5000) i = j; continue; }
    if (c === ';' ) { if (!stack.length) buf = i + 1; else stack.at(-1).segStart = i + 1; }
    else if (c === '{') {
      const from = stack.length ? stack.at(-1).segStart : buf;
      stack.push({ sel: css.slice(from, i).trim(), at: from + (css.slice(from, i).length - css.slice(from, i).trimStart().length), open: i + 1, segStart: i + 1, nested: [] });
    } else if (c === '}') {
      const r = stack.pop();
      if (!r) { buf = i + 1; continue; }
      let body = css.slice(r.open, i);
      for (const n of r.nested) body = body.slice(0, n[0] - r.open) + ' '.repeat(n[1] - n[0]) + body.slice(n[1] - r.open);
      out.push({ sel: r.sel, body, at: r.at, open: r.open, ctx: stack.map((s) => s.sel).join(' ') });
      if (stack.length) { stack.at(-1).nested.push([r.at, i + 1]); stack.at(-1).segStart = i + 1; } else buf = i + 1;
    }
  }
  return out;
}
const decl = (body, prop) => { const m = new RegExp(`(?:^|[;{\\s])${prop}\\s*:\\s*([^;]+)`, 'i').exec(body); return m ? m[1].trim() : null; };
const COLOR = /#[0-9a-f]{3,8}\b|(?:rgb|hsl|oklch|oklab|lch)a?\([^)]*\)/gi;
const colours = (s) => (s.match(COLOR) || []).map((c) => { try { return lch(c); } catch { return null; } }).filter(Boolean);

/** A list such as a box-shadow, cut at its own commas and not at those inside a colour, however deep. */
const layers = (v) => { const out = ['']; let deep = 0; for (const ch of v) { if (ch === '(') deep++; else if (ch === ')') deep--; if (ch === ',' && !deep) out.push(''); else out[out.length - 1] += ch; } return out; };
/** The same without its colours, so that only lengths are left to read. */
const bare = (v) => { let was; do { was = v; v = v.replace(/[a-z-]+\([^()]*\)/gi, ''); } while (v !== was); return v.replace(COLOR, ''); };

export function lintSource(src, name = 'input.html', opts = {}) {
  const at = lineAt(src);
  const found = new Map();
  const hit = (id, index, sample) => {
    if (!RULE[id]) throw new Error(`unknown rule ${id}`);
    const f = found.get(id);
    const s = sample ? String(sample).replace(/\s+/g, ' ').trim().slice(0, 90) : undefined;
    if (f) { f.count++; if (s && f.samples.length < 3 && !f.samples.includes(s)) f.samples.push(s); }
    else found.set(id, { id, line: at(index), count: 1, samples: s ? [s] : [] });
  };
  if (/\.swift$/i.test(name)) { lintSwift(src, hit); return finish([...found.values()], src, at, opts.config); }
  const { css, markup, script } = split(src, name);
  const T = tags(markup);
  const rules = cssRules(css);
  const vars = {};
  for (const r of rules) for (const m of r.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) vars[m[1]] ??= m[2].trim();
  const resolve = (v, n = 0) => (v && n < 6 ? v.replace(/var\((--[\w-]+)(?:\s*,\s*([^()]*))?\)/g, (_, k, d) => resolve(vars[k] ?? d ?? '', n + 1)) : v || '');
  const isDoc = /<html\b|<!doctype/i.test(markup);
  const cls = T.filter((t) => t.cls);

  // ---- colour and surface
  for (const r of rules) {
    const bg = resolve(decl(r.body, 'background(?:-image)?'));
    if (/gradient\(/i.test(bg)) {
      const violet = colours(bg).filter(isAiViolet);
      if (violet.length && colours(bg).length > 1) hit('ai-gradient', r.at, `${r.sel} ${bg}`);
      if (/(?:-webkit-)?background-clip\s*:\s*text/i.test(r.body)) hit('gradient-text', r.at, r.sel);
    }
    if (/radial-gradient\([^;]*(?:transparent|\/\s*0%?\)|,\s*0\))/i.test(bg) && colours(bg).some((c) => c.c > 0.09) && !hardEdge(bg) && !/text|btn|button/i.test(r.sel)) hit('glow-orb', r.at, r.sel);
    const sh = resolve(decl(r.body, 'box-shadow'));
    if (sh) {
      for (const part of layers(sh)) {
        const px = (bare(part).match(/-?\d*\.?\d+(?:px|rem|em)?/g) || []).map(parseFloat);
        const col = colours(part)[0];
        if (px[0] === 0 && px[1] === 0 && px[2] >= 12 && col && col.c > 0.08) hit('glow-shadow', r.at, `${r.sel} ${part}`);
        if (Math.abs(px[0]) >= 3 && Math.abs(px[1]) >= 3 && (px[2] ?? 0) === 0 && !/inset/.test(part)) hit('kit-brutalism', r.at, `${r.sel} ${part}`);
      }
    }
    const blur = /filter\s*:[^;]*blur\((\d+)px\)/i.exec(r.body);
    if (blur && +blur[1] >= 40 && !/backdrop-filter/i.test(blur[0])) hit('glow-orb', r.at, r.sel);
    if (/backdrop-filter\s*:[^;]*blur/i.test(r.body) && /card|panel|tile|feature|glass|box/i.test(r.sel)) hit('glass-card', r.at, r.sel);
    const side = /border-(?:left|right|inline-start|inline-end)\s*:\s*(\d+)px\s+solid\s+([^;]+)/i.exec(r.body);
    if (side && +side[1] >= 3 && +side[1] <= 12 && !/blockquote|quote|\btr\b|\btd\b|event|role="?alert/i.test(r.sel)) {
      const c = colours(resolve(side[2]))[0];
      if (!c || c.c > 0.05) hit('side-stripe', r.at, r.sel);
    }
    if ((bg.match(/linear-gradient|radial-gradient/g) || []).length && /background-size\s*:\s*(?:[1-9]|[1-7]\d)px|\/\s*(?:[1-9]|[1-7]\d)px\s+(?:[1-9]|[1-7]\d)px/.test(resolve(r.body)) && /1px|2px/.test(bg) && !/btn|button|grab|handle|input|check/i.test(r.sel)) hit('grid-backdrop', r.at, r.sel);
    if (/feTurbulence|(?:grain|noise)[\w-]*\.(?:png|svg|webp|jpe?g)/i.test(r.body)) hit('paper-grain', r.at, r.sel);
    // type
    const ff = resolve(decl(r.body, 'font-family') || decl(r.body, 'font') || '');
    if (ff && /^(?:|.*[\s,>])(?:h1|h2)\b|display|headline|hero-title|\.h1\b/i.test(r.sel)) faceCheck(ff, r.at, r.sel);
    // motion
    const tr = decl(r.body, 'transition(?:-property)?');
    if (tr && /(?:^|,|\s)all(?:\s|,|$)/.test(tr)) hit('transition-all', r.at, r.sel);
    if (tr && /(?:^|[\s,])(?:width|height|max-height|top|left|right|bottom|margin[\w-]*|padding[\w-]*)(?=[\s,]|$)/.test(tr)) hit('layout-animation', r.at, `${r.sel} ${tr}`);
    if (/animation(?:-iteration-count)?\s*:[^;]*\binfinite\b/i.test(r.body) && !/spin|load|progress|skeleton|shimmer|busy|record|typing|caret|cursor|busy|pending/i.test(r.sel + r.body)) hit('ambient-loop', r.at, r.sel);
    if (/:hover/.test(r.sel) && /card|tile|feature|item|panel/i.test(r.sel) && /translate(?:Y|3d)?\([^)]*-\d|scale\(1\.\d/i.test(r.body)) hit('hover-lift', r.at, r.sel);
    // access
    if (/outline\s*:\s*(?:none|0)\b/i.test(r.body) && /:focus\b(?!-visible)|:focus-visible/.test(r.sel) && !/box-shadow|border|background|outline-offset|text-decoration/i.test(r.body.replace(/outline\s*:\s*(?:none|0)[^;]*/i, ''))) {
      const base = r.sel.replace(/:not\(:focus-visible\)/g, '');
      // The ring may be drawn on a part (a slider thumb, a pseudo-element) or on a neighbour of the focused control.
      const stem = r.sel.split(/:focus/)[0].trim(), root = stem.split(/\s/)[0];
      const drawn = rules.some((q) => q !== r && /:focus/.test(q.sel) && /outline\s*:\s*(?!none|0\b)|box-shadow|border|background/.test(q.body) && ((q.sel.startsWith(stem) && /::|:focus(?:-visible)?\)?\s*[+~>\s]\s*[.\w]|:focus-visible/.test(q.sel)) || (/:has\([^)]*:focus|:focus-within/.test(q.sel) && q.sel.split(/[\s:]/)[0] === root)));
      // A heading or panel that only a script can focus needs no ring: nobody tabs to it.
      if (!drawn && !/(?:^|[\s>])(?:h[1-6]|main|section|article|\[tabindex=["']?-1["']?\])$/.test(stem) && !/:not\(:focus-visible\)/.test(r.sel) && !(base !== r.sel)) hit('focus-removed', r.at, r.sel);
    }
    if (/outline\s*:\s*(?:none|0)\b/i.test(r.body) && /^\*|(?:^|,)\s*(?:a|button|input|select|textarea)\s*(?:,|$)/.test(r.sel) && !/:focus-visible|:focus(?:-within)?\s*(?:::|[+~>]|\s+[.\w])/.test(css)) hit('focus-removed', r.at, r.sel);
  }
  for (const m of css.matchAll(STOCK)) hit('stock-swatch', m.index, m[0]);
  if (/feTurbulence/i.test(markup)) hit('paper-grain', markup.search(/feTurbulence/i), 'feTurbulence');

  function faceCheck(stack, i, where) {
    const first = stack.replace(/^[^"'a-z-]*(?:\d[\w./%]*\s+)*/i, '').split(',')[0].replace(/["']|\s*!important/g, '').trim().toLowerCase().replace(/ variable$/, '');
    if (REFLEX_FACES.includes(first)) hit('reflex-face', i, `${where}: ${first}`);
    else if (WORN_FACES.includes(first)) hit('worn-face', i, `${where}: ${first}`);
  }
  // A page that never names a heading face inherits the body one.
  const headed = rules.some((r) => /(?:^|[\s,])h1\b|display|headline/i.test(r.sel) && /font-family|(?:^|[;\s])font\s*:/i.test(r.body));
  if (!headed) {
    const body = rules.find((r) => /(?:^|[\s,])(?:body|html|:root)\b/.test(r.sel) && /font(?:-family)?\s*:/.test(r.body));
    if (body) faceCheck(resolve(decl(body.body, 'font-family') || decl(body.body, 'font')), body.at, body.sel);
  }
  for (const [k, v] of Object.entries(vars)) if (/--(?:font-)?(?:display|heading|headline|title|serif)\b/.test(k)) faceCheck(resolve(v), src.indexOf(k), k);
  for (const m of (script + markup).matchAll(/from\s+['"]next\/font\/google['"]/g)) {
    const im = /import\s*\{([^}]+)\}\s*from\s+['"]next\/font\/google['"]/.exec(script);
    if (im) for (const n of im[1].split(',')) faceCheck(n.trim().split(/\s+as\s+/)[0].replace(/_/g, ' '), Math.min(m.index, src.length - 1), 'next/font');
  }

  // cream + serif + clay, from the tokens alone
  const pageBg = rules.filter((r) => /(?:^|[\s,])(?:body|html)\b/.test(r.sel)).map((r) => colours(resolve(decl(r.body, 'background(?:-color)?')))[0]).filter(Boolean)[0]
    || colours(resolve(vars['--bg'] || vars['--background'] || vars['--paper'] || vars['--ground'] || ''))[0];
  if (pageBg && isCream(pageBg)) {
    const clay = colours(Object.values(vars).join(' ') + rules.map((r) => decl(r.body, 'background(?:-color)?') || '').join(' ')).some(isClay);
    const serif = rules.some((r) => /(?:^|[\s,])h1|display|headline/i.test(r.sel) && /(?<!sans-)\bserif\b/i.test(resolve(decl(r.body, 'font-family') || decl(r.body, 'font') || '')));
    if (clay && serif) hit('cream-serif-clay', 0, 'cream page, serif headings, clay accent');
  }

  // ---- utility classes
  for (const t of cls) {
    const c = t.cls;
    if (/bg-gradient-|bg-linear-/.test(c) || /\bfrom-/.test(c)) {
      if (new RegExp(`\\b(?:from|via|to)-(?:${VIOLET_NAMES})-`).test(c)) hit('ai-gradient', t.at, c);
      if (/bg-clip-text/.test(c)) hit('gradient-text', t.at, c);
    }
    if (new RegExp(`(?:^|\\s)(?:bg|text|border|ring)-(?:indigo|violet|purple)-(?:[4-7]00)\\b`).test(c)) hit('stock-swatch', t.at, c);
    if (/\bblur-(?:2xl|3xl|\[\d{2,}px\])/.test(c) && /\babsolute|fixed\b/.test(c)) hit('glow-orb', t.at, c);
    if (/\bbackdrop-blur/.test(c) && /\brounded/.test(c) && !/\b(?:fixed|sticky)\b/.test(c) && !/^(?:nav|header|dialog)$/i.test(t.name)) hit('glass-card', t.at, c);
    if (/\bborder-[lr]-(?:2|4|8)\b/.test(c) && !/blockquote/i.test(t.name) && /\bborder-(?:[lr]-)?(?!gray|slate|zinc|neutral|stone|border|muted|transparent)[a-z]+-\d00\b|border-(?:primary|accent)/.test(c)) hit('side-stripe', t.at, c);
    if (/\btransition-all\b/.test(c)) hit('transition-all', t.at, c);
    if (/hover:-translate-y-|hover:scale-1/.test(c) && /\brounded/.test(c) && !/^(?:a|button|Link|Button)$/.test(t.name)) hit('hover-lift', t.at, c);
    if (/\banimate-(?:pulse|bounce|ping)\b/.test(c) && !/skeleton|loading|bg-(?:muted|gray-200|neutral-200)/i.test(c)) hit('ambient-loop', t.at, c);
    if (/\b(?:focus:)?outline-none\b/.test(c) && !/focus(?:-visible)?:(?:ring|outline-(?!none)|border|bg|shadow|underline)/.test(c) && /^(?:button|a|input|select|textarea)$/i.test(t.name)) hit('focus-removed', t.at, c);
    if (/shadow-\[\s*-?\d+px_-?\d+px_0/.test(c)) hit('kit-brutalism', t.at, c);
    if (/^h1$/i.test(t.name) && /font-\[?['"]?(?:Inter|Space_Grotesk|Instrument_Serif)/.test(c)) hit(/Inter/.test(c) ? 'reflex-face' : 'worn-face', t.at, c);
  }

  // ---- structure
  const isIcon = (t) => /^(?:svg|i|img)$/i.test(t.name) || /icon/i.test(t.name + t.cls) || (t.text && [...t.text].length <= 3 && /\p{Extended_Pictographic}/u.test(t.text));
  const headed3 = (t) => t.kids.find((k) => /^h[3-5]$/i.test(k.name));
  for (const p of T) {
    const cards = p.kids.filter((k) => headed3(k) && k.kids.some((x) => /^p$/i.test(x.name)) && k.text.length < 260 && !/^t[rdh]$/i.test(k.name));
    if (cards.length === 3 || cards.length === 6) {
      const iconed = cards.filter((k) => k.kids.slice(0, 2).some((x) => isIcon(x) || x.kids.some(isIcon)));
      if (iconed.length >= 3) hit('card-trio', p.at, cards.slice(0, 3).map((k) => headed3(k).text).join(' / '));
    }
    // generated with .map(): one card in source, many on screen
    if (/\{[^{}]*\.map\(/.test(markup.slice(p.start, Math.min(p.end, p.start + 400))) && /grid-cols-3|repeat\(3/.test(p.cls + (/style=\{?[^>]*/.exec(p.attrs) || '')) && p.kids.some((k) => headed3(k) && k.kids.slice(0, 2).some((x) => isIcon(x) || x.kids.length))) hit('card-trio', p.at, p.cls);
  }
  for (const t of T) {
    if (!isIcon(t) || !t.parent || t.parent.kids.length !== 1) continue;
    const box = t.parent.cls;
    if (/\brounded/.test(box) && /\bbg-/.test(box) && /\b(?:w|size|h)-(?:8|9|10|11|12|14|16)\b/.test(box)) hit('icon-tile', t.parent.at, box);
    else if (/icon/i.test(box) && t.parent.parent && headed3(t.parent.parent)) {
      const cl = box.split(/\s+/)[0];
      const r = rules.find((x) => x.sel.split(',').some((s) => s.trim().endsWith(`.${cl}`)));
      if (r && /border-radius/.test(r.body) && /background/.test(r.body)) hit('icon-tile', t.parent.at, `.${cl}`);
    }
  }
  const h1 = T.find((t) => /^h1$/i.test(t.name));
  const caps = (t) => {
    if (/\buppercase\b/.test(t.cls) && /\btracking-(?:wide|wider|widest|\[)/.test(t.cls)) return true;
    return t.cls && t.cls.split(/\s+/).some((c) => /^[\w-]+$/.test(c) && rules.some((r) => r.sel.split(',').some((s) => s.trim().endsWith(`.${c}`)) && /text-transform\s*:\s*uppercase/i.test(r.body) && /letter-spacing\s*:\s*(?:0?\.(?:0[4-9]|[1-9])\d*em|[1-9]\d*(?:\.\d+)?px)/i.test(r.body)));
  };
  for (const t of T) {
    if (!/^h[1-3]$/i.test(t.name) || !t.parent) continue;
    const sib = t.parent.kids, i = sib.indexOf(t), prev = sib[i - 1];
    if (prev && !/^h\d|nav|img|svg|a|button|time|figure$/i.test(prev.name) && prev.text && prev.text.length <= 48 && prev.end < t.at) {
      const small = caps(prev) || /eyebrow|kicker|overline|pretitle|section-(?:label|tag)|tagline/i.test(prev.cls) || /\btext-(?:xs|sm)\b/.test(prev.cls);
      const pill = /pill|badge|chip/i.test(prev.cls) || /\brounded-full\b/.test(prev.cls);
      if (t === h1 && pill) hit('hero-pill', prev.at, prev.text);
      else if (small) hit('eyebrow', prev.at, prev.text);
      if (isFalseNumber(prev.text)) hit('false-numbering', prev.at, prev.text);
    }
    const em = t.kids.filter((k) => /^(?:em|i|span|mark)$/i.test(k.name) && k.text && k.text.length < t.text.length * 0.7);
    if (/^h1$/i.test(t.name) && em.some((k) => {
      if (/^(?:em|i)$/i.test(k.name)) return true;
      if (/\bitalic\b|\btext-(?:primary|accent|[a-z]+-\d00)\b|bg-clip-text/.test(k.cls)) return true;
      return k.cls.split(/\s+/).some((c) => c && rules.some((r) => r.sel.includes(`.${c}`) && /(?:^|[;\s])color\s*:|font-style\s*:\s*italic|background/i.test(r.body)));
    })) hit('accent-word', t.at, em[0].text);
    if (isTwoBeat(t.text)) hit('two-beat-heading', t.at, t.text);
    if (/^h[1-6]$/i.test(t.name) && leadsWithEmoji(t.text)) hit('emoji-icon', t.at, t.text);
  }
  const nums = T.filter((t) => t.kids.length === 0 && isFalseNumber(t.text));
  if (new Set(nums.map((t) => t.text)).size >= 2) nums.forEach((t) => hit('false-numbering', t.at, t.text));
  if (T.filter((t) => t.kids.length === 0 && caps(t)).length >= 3) { const c = T.filter((t) => t.kids.length === 0 && caps(t)); c.forEach((t) => hit('tracked-caps', t.at, t.text)); }
  const cta = T.filter((t) => /^(?:a|button|Link|Button)$/.test(t.name));
  const stock = cta.filter((t) => isStockCta(t.text));
  if (new Set(stock.map((t) => t.text.toLowerCase().replace(/\W+$/, ''))).size >= 2) stock.forEach((t) => hit('two-cta', t.at, t.text));
  const arrows = cta.filter((t) => hasGluedArrow(t.text) && t.text.length > 2);
  if (arrows.length >= 2) arrows.forEach((t) => hit('glued-arrow', t.at, t.text));
  const leaf = T.filter((t) => /^(?:p|span|div|li|small|footer|figcaption|a)$/i.test(t.name) && t.text && !t.kids.some((k) => /^(?:p|div|ul|li|section|h\d)$/i.test(k.name)));
  const dots = leaf.filter((t) => dotChain(t.text) && !(t.parent && leaf.includes(t.parent) && dotChain(t.parent.text)));
  dots.forEach((t) => hit('dot-meta', t.at, t.text));
  for (const t of leaf) {
    const s = t.text;
    if (hasSparkle(s) || /^(?:Sparkles?|WandSparkles)$/.test(t.name)) hit('ai-sparkle', t.at, s);
    if (t.kids.length === 0 && [...s].length <= 3 && /\p{Extended_Pictographic}/u.test(s) && !/[©®™↗→←✓✕]/.test(s)) hit('emoji-icon', t.at, s);
  }
  for (const t of T) if (/^(?:Sparkles?|WandSparkles)$/.test(t.name)) hit('ai-sparkle', t.at, `<${t.name}>`);
  for (const t of T) if (/^(?:button|label|option|h[1-6])$/i.test(t.name) && hasSparkle(t.text || '')) hit('ai-sparkle', t.at, t.text);
  const reveal = [...markup.matchAll(/data-aos\b|whileInView|\b(?:fade-?up|fade-in-up|reveal|animate-on-scroll|scroll-reveal)\b(?=[^<>]*>)/gi)];
  if (reveal.length >= 4) reveal.forEach((m) => hit('reveal-everything', m.index, m[0]));
  for (const t of T) if (t.kids.length === 3 && t.kids.every((k) => !k.text && !k.kids.length && /dot|bg-(?:red|yellow|amber|green)|red|yellow|green/i.test(k.cls)) && t.kids.length === t.kids.filter((k) => /^(?:span|div|i)$/i.test(k.name)).length && /chrome|browser|window|terminal|titlebar|dots|toolbar|traffic|flex/i.test(t.cls + (t.parent?.cls || ''))) hit('fake-chrome', t.at, t.cls);

  for (const m of markup.matchAll(/https?:\/\/(?:[\w-]+\.)?(?:picsum\.photos|i\.pravatar\.cc|pravatar\.cc|api\.dicebear\.com|avatars\.dicebear\.com|placehold\.co|via\.placeholder\.com|placekitten\.com|randomuser\.me|loremflickr\.com|source\.unsplash\.com|ui-avatars\.com)[^\s"'`)]*/gi)) hit('stand-in-picture', m.index, m[0]);
  for (const m of (script + '\n' + markup).matchAll(/<CountUp\b|\buse(?:Count|Counter)Up\b|\bcountUp\(|\bdata-count(?:-?up|-to)?=|\banimate(?:Count|Number|Counter)s?\(/g)) hit('count-up', Math.min(m.index, src.length - 1), m[0]);

  // ---- prose
  const visible = textOf(markup.replace(/<head\b[\s\S]*?<\/head>/i, blank));
  const prose = /\.(css|scss|less)$/i.test(name) ? '' : visible;
  for (const p of proseFindings(prose)) {
    const first = p.sample.split(' | ')[0];
    found.set(p.id, { id: p.id, line: at(Math.max(0, markup.indexOf(first))), count: p.count, samples: [p.sample] });
  }
  const tb = /\b(?:trusted|loved|used) by\b.{0,60}\b(?:teams|companies|leaders|brands|startups|professionals)/i.exec(prose);
  if (tb) hit('logo-strip', Math.max(0, markup.indexOf(tb[0].slice(0, 10))), tb[0]);

  // ---- floor in markup
  if (isDoc) {
    const miss = [!/<html[^>]*\blang=/i.test(markup) && 'lang', !/<title>\s*\S/i.test(src) && 'title', !/name=["']viewport/i.test(markup) && 'viewport'].filter(Boolean);
    if (miss.length) hit('page-basics', 0, `missing ${miss.join(', ')}`);
  }
  const vp = /<meta[^>]+viewport[^>]*>/i.exec(markup);
  if (vp && /user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0)?\b/i.test(vp[0])) hit('zoom-locked', vp.index, vp[0]);
  const labels = new Set([...markup.matchAll(/\b(?:for|htmlFor)=["'{]*([\w-]+)/g)].map((m) => m[1]));
  for (const t of T) {
    const n = t.name.toLowerCase();
    if (n === 'img' && t.name === 'img' && !/\balt\b/.test(t.attrs) && !/\{\s*\.\.\./.test(t.attrs)) hit('missing-alt', t.at, t.attrs.trim());
    if (/^(?:div|span|li|section|article)$/.test(t.name) && /\bon(?:c|C)lick\s*=/.test(t.attrs) && !/role=|tabindex/i.test(t.attrs) && !/stopPropagation|aria-hidden|backdrop|overlay/i.test(t.attrs)) hit('fake-control', t.at, t.cls || t.text);
    if (/^(?:input|select|textarea)$/.test(t.name) && !/type=["'](?:hidden|submit|button|reset|image)/i.test(t.attrs) && !/aria-label|\btitle=|\{\s*\.\.\./.test(t.attrs)) {
      const id = /\bid=["'{]*([\w-]+)/.exec(t.attrs)?.[1];
      let up = t.parent, inLabel = false;
      while (up) { if (/^(?:label|Label|Field|FormItem|FormField)$/.test(up.name)) inLabel = true; up = up.parent; }
      if (!inLabel && !(id && labels.has(id))) hit('unlabelled-field', t.at, t.attrs.trim());
    }
  }
  if (!opts.fragment || /@keyframes/.test(css)) {
    const moves = /@keyframes[\s\S]{0,600}?(?:translate|scale|rotate|\btop\b|\bleft\b)/i.test(css) && /animation(?:-name)?\s*:/i.test(css);
    if (moves && !/prefers-reduced-motion/i.test(css + script)) hit('no-reduced-motion', Math.max(0, css.search(/@keyframes/)), '@keyframes');
  }
  for (const r of rules) if (/@keyframes/.test(r.ctx) && /(?:^|[;\s])(?:width|height|top|left|margin[\w-]*|padding[\w-]*)\s*:/i.test(r.body)) hit('layout-animation', r.at, `${r.ctx.trim()} ${r.sel}`);

  return finish([...found.values()], src, at, opts.config);
}

/** Applies on-purpose exceptions: an inline comment, or antislop.json. A reason is required; the floor cannot be waived, bar one. */
export const WAIVABLE_FLOOR = new Set(['layout-animation']);
export function waivers(src) {
  const out = {};
  for (const m of src.matchAll(/antislop-allow:\s*([\w-]+)\s*(?:—|--|-|:)\s*([^\n]*?)\s*(?:-->|\*\/|\*\/\}|$)/gm)) out[m[1]] = m[2].trim();
  return out;
}
export function applyWaivers(findings, given) {
  return findings.map((f) => {
    const why = given[f.id];
    if (why === undefined) return f;
    if (RULE[f.id].family === 'floor' && !WAIVABLE_FLOOR.has(f.id)) return { ...f, note: 'the floor cannot be waived' };
    if (why.length < 20) return { ...f, note: 'waiver ignored: say why, in a sentence' };
    return { ...f, waived: why };
  });
}
function finish(list, src, at, config = {}) {
  const out = list.map(({ samples, ...f }) => ({ ...f, sample: samples.join(' | ') || undefined }));
  return applyWaivers(out, { ...(config.allow || {}), ...waivers(src) });
}
