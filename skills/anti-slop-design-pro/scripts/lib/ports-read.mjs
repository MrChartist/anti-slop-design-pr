// Reads the markup and the scripts of the parts well enough to rewrite them. No packages: the kit is copied into projects without node_modules.

const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const CLOSES = { li: ['li'], dt: ['dt', 'dd'], dd: ['dt', 'dd'], option: ['option'], optgroup: ['option', 'optgroup'], tr: ['tr', 'td', 'th'], td: ['td', 'th'], th: ['td', 'th'], tbody: ['thead', 'tbody', 'tr', 'td', 'th', 'colgroup', 'caption'], tfoot: ['tbody', 'thead', 'tr', 'td', 'th'], thead: ['caption', 'colgroup'], rt: ['rt', 'rp'], rp: ['rt', 'rp'] };
const STOPS = { li: ['ul', 'ol', 'menu'], dt: ['dl', 'div'], dd: ['dl', 'div'], option: ['select', 'datalist', 'optgroup'], optgroup: ['select'], rt: ['ruby'], rp: ['ruby'] };
const ENDS_P = new Set('address article aside blockquote details dialog div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr main menu nav ol p pre search section table ul'.split(' '));
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', shy: '\u00ad', middot: '·', mdash: '—', ndash: '–', hellip: '…', times: '×', larr: '←', rarr: '→', uarr: '↑', darr: '↓', copy: '©', reg: '®', deg: '°', euro: '€', pound: '£', zwj: '\u200d', zwnj: '\u200c', thinsp: '\u2009', ensp: '\u2002', emsp: '\u2003', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', bull: '•', minus: '−', frac12: '½', frac14: '¼', frac34: '¾', check: '✓', hairsp: '\u200a', ouml: 'ö', auml: 'ä', uuml: 'ü', eacute: 'é' };
export const decode = (t) => t.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (all, n) => { if (n[0] !== '#') { if (!(n in NAMED)) throw new Error(`Unknown entity ${all}`); return NAMED[n]; } return String.fromCodePoint(/^#x/i.test(n) ? parseInt(n.slice(2), 16) : +n.slice(1)); });

const sticky = (re, s, i) => { re.lastIndex = i; return re.exec(s); };
const TAG = /<(\/?)([a-zA-Z][\w:-]*)/y, ATTR = /\s*(?:(\/?)>|([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?|\/)/y;
const SPACE = /\s+/y, WORD = /[\p{ID_Start}$_#][\p{ID_Continue}$\u200c\u200d]*/uy, NUM = /0[xXbBoO][\da-fA-F_]+n?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?n?/y;

/** Markup to a tree: { tag, attrs: [[name, value | true]], kids, svg } | { text } | { comment }. */
export function readHtml(src) {
  const top = { tag: '#top', attrs: [], kids: [] }, stack = [top]; let i = 0;
  const at = () => stack[stack.length - 1], text = (t) => { const l = at().kids.at(-1); if (l?.text != null) l.text += t; else if (t) at().kids.push({ text: t }); };
  const until = (names, stops) => { for (let k = stack.length - 1; k > 0; k--) { if (names.includes(stack[k].tag)) return k; if (stops.includes(stack[k].tag)) return 0; } return 0; };
  while (i < src.length) {
    const lt = src.indexOf('<', i); if (lt < 0) { text(decode(src.slice(i))); break; }
    if (lt > i) text(decode(src.slice(i, lt)));
    if (src.startsWith('<!--', lt)) { const e = src.indexOf('-->', lt); at().kids.push({ comment: src.slice(lt + 4, e) }); i = e + 3; continue; }
    const m = sticky(TAG, src, lt); if (!m) { text('<'); i = lt + 1; continue; }
    i = lt + m[0].length;
    if (m[1]) { const k = until([m[2]], []); if (k) stack.length = k; i = src.indexOf('>', i) + 1; continue; }
    const attrs = []; let self = false;
    for (;;) {
      const a = sticky(ATTR, src, i); i += a[0].length;
      if (a[0].endsWith('>') && a[2] == null) { self = !!a[1]; break; }
      if (a[2]) attrs.push([a[2], a[3] ?? a[4] ?? a[5] ?? null]);
    }
    for (const a of attrs) a[1] = a[1] == null ? true : decode(a[1]);
    const tag = m[2], svg = tag === 'svg' || (at().svg && at().tag !== 'foreignObject');
    if (!svg) {
      if (ENDS_P.has(tag)) { const k = until(['p'], ['button', 'td', 'th']); if (k) stack.length = k; }
      if (CLOSES[tag]) for (let k; (k = until(CLOSES[tag], STOPS[tag] || ['table', ...(/^t[dh]$/.test(tag) ? ['tr'] : tag === 'tr' ? ['tbody', 'thead', 'tfoot'] : [])]));) stack.length = k;
      if (tag === 'tr' && at().tag === 'table') { const b = { tag: 'tbody', attrs: [], kids: [] }; at().kids.push(b); stack.push(b); }
    }
    const el = { tag, attrs, kids: [], ...(svg && { svg: true }) }; at().kids.push(el);
    if (tag === 'style' || tag === 'script' || tag === 'textarea') { const e = src.indexOf(`</${tag}`, i); if (e > i) el.kids.push({ text: tag === 'textarea' ? decode(src.slice(i, e).replace(/^\n/, '')) : src.slice(i, e) }); i = src.indexOf('>', e) + 1; continue; }
    if (svg ? !self : !VOID.has(tag)) stack.push(el);
  }
  return top.kids;
}
export const isVoid = (tag) => VOID.has(tag);
export const walk = (kids, fn, up = null) => { for (const k of kids) { fn(k, up); if (k.kids) walk(k.kids, fn, k); } };

const BEFORE_REGEX = /^(?:return|typeof|case|in|do|else|void|delete|throw|new|await|yield|instanceof)$/;
/** A script to pieces: { t: 'word'|'num'|'str'|'tpl'|'re'|'com'|'sp'|'op', v, at }. A template is cut at its ${…}: its text comes as 'tpl', what is inside as ordinary pieces. */
export function readJs(src) {
  const out = [], deep = []; let i = 0, last = null, dot = false;
  const push = (t, end) => { if (end > src.length) throw new Error('The script ends in the middle of a string.'); const p = { t, v: src.slice(i, end), at: i }; out.push(p); if (t !== 'com' && t !== 'sp') { dot = last?.v === '.' || last?.v === '?.'; last = p; } i = end; };
  const tpl = () => { let k = i + 1; for (; ; k++) { if (k > src.length) push('tpl', k); if (src[k] === '\\') { k++; continue; } if (src[k] === '`') { push('tpl', k + 1); return; } if (src[k] === '$' && src[k + 1] === '{') { push('tpl', k + 2); deep.push(0); return; } } };
  while (i < src.length) {
    const c = src[i], two = src.slice(i, i + 2); let m;
    if ((m = sticky(SPACE, src, i))) push('sp', i + m[0].length);
    else if (two === '//') { const e = src.indexOf('\n', i); push('com', e < 0 ? src.length : e); }
    else if (two === '/*') push('com', src.indexOf('*/', i) + 2);
    else if (c === '"' || c === "'") { let k = i + 1; while (k < src.length && src[k] !== c) k += src[k] === '\\' ? 2 : 1; push('str', k + 1); }
    else if (c === '`') tpl();
    else if (c === '}' && deep.length && deep[deep.length - 1] === 0) { deep.pop(); tpl(); }
    else if ((m = sticky(WORD, src, i))) push('word', i + m[0].length);
    else if ((m = sticky(NUM, src, i))) push('num', i + m[0].length);
    else if (c === '/' && (!last || (last.t === 'op' && !/^(?:[)\]}]|\+\+|--)$/.test(last.v)) || (last.t === 'tpl' && last.v.endsWith('${')) || (last.t === 'word' && !dot && BEFORE_REGEX.test(last.v)))) { let k = i + 1, set = false; for (; k < src.length && (set || src[k] !== '/'); k++) { if (src[k] === '\\') k++; else if (src[k] === '[') set = true; else if (src[k] === ']') set = false; } k++; while (/[a-z]/.test(src[k] || '')) k++; push('re', k); }
    else { if (deep.length) { if (c === '{') deep[deep.length - 1]++; else if (c === '}') deep[deep.length - 1]--; } push('op', two === '=>' || two === '++' || two === '--' || two === '?.' && !/\d/.test(src[i + 2] || '') ? i + 2 : src.startsWith('...', i) ? i + 3 : i + 1); }
  }
  return out;
}
/** For every opening piece the index of its closing one, and back. Pieces of a template pair up too. */
export function pairs(p) {
  const pair = new Map(), open = [];
  p.forEach((x, i) => {
    if (x.t === 'tpl') { if (!/^`/.test(x.v)) { const o = open.pop(); pair.set(o, i); pair.set(i, o); } if (x.v.endsWith('${') ) open.push(i); return; }
    if (x.t !== 'op') return;
    if (/^[([{]$/.test(x.v)) open.push(i); else if (/^[)\]}]$/.test(x.v)) { const o = open.pop(); pair.set(o, i); pair.set(i, o); }
  });
  if (open.length) throw new Error('Brackets do not pair up.');
  return pair;
}
