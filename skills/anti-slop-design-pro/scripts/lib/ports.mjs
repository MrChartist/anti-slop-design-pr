// A part as a component file: React, Vue, Svelte, Solid, Astro or a custom element. Same markup, same CSS, same behaviour,
// with ids of its own per copy and a true stop when it leaves the page. The script is kept as it was written; what changes is
// where it finds its element, that every listener carries a signal, and that timers, frames and observers come from antislop-scope.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { component, picturesOf } from './components.mjs';
import { isVoid, pairs, readHtml, readJs, walk } from './ports-read.mjs';

export const FORMS = ['react', 'vue', 'svelte', 'solid', 'astro', 'element'];
const HERE = ['./ports-runtime/', '../skills/anti-slop-design-pro/scripts/lib/ports-runtime/'].map((p) => new URL(p, import.meta.url)).find((u) => existsSync(u));
const SHARED = 'antislop-scope';
const pascal = (id) => id.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase()), lines = (n) => '  '.repeat(n);

// A few parts look at the whole page where they mean themselves, or number what they draw for the whole page. Said here once, so
// that a second copy is left alone. OWN_ID stands for the id of the copy.
const FIX = {
  'icon-set': [['x.id.slice(9)', 'x.id.slice(OWN_ID.length + 1)']],
  'fill-picture': [['`c-fill-${n++}`', '`${OWN_ID}-${n++}`']],
  'say-tin-telephone': [["'say-tin-telephone-a'", '`${OWN_ID}-a`'], ["'say-tin-telephone-b'", '`${OWN_ID}-b`']],
  'dialog-sheet': [["document.addEventListener('click'", "root.addEventListener('click'"], ['document.getElementById(b.dataset.open)', "root.querySelector('.c-sheet')"]],
};

// ── ids ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Every id of a part becomes `${id}-…`. A text that holds one is a list of plain strings and { id: 'the rest' }.

const REFS = new Set('id for href aria-labelledby aria-describedby aria-controls aria-owns aria-activedescendant aria-details aria-errormessage aria-flowto list form popovertarget commandfor headers'.split(' '));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function naming(part, prefixes, roots, js) {
  const known = new Set(), groups = new Set(), fields = new Set(), plain = new Set();
  walk(roots, (n, up) => {
    if (!n.tag) return; n.up = up; const at = Object.fromEntries(n.attrs);
    if (at.id && at.id !== true) known.add(at.id);
    if (n.tag === 'input' && at.type === 'radio' && at.name) { let f = n; while (f && f.tag !== 'form') f = f.up; if (!f) groups.add(at.name); }
    if (/^(?:input|select|textarea|button)$/.test(n.tag) && at.name) fields.add(at.name);
    if (n.tag === 'details' && at.name) groups.add(at.name);
  });
  const ids = new Set(known);
  js.forEach((x, i) => { if (x.t === 'str' && /\.id\s*=\s*$/.test(js.slice(Math.max(0, i - 5), i).map((y) => y.v).join('')) && /^.[\w-]+.$/.test(x.v)) known.add(x.v.slice(1, -1)); });
  for (const x of js) if (x.t === 'str' || x.t === 'tpl') for (const m of x.v.matchAll(/(?:\bid=["']|\btype="radio" name=")([\w-]+)["']/g)) known.add(m[1]);
  // A script that puts names together (`[name=buy-${k}]`): either all of them become the copy's own or, where a form keeps the copies apart already, none.
  for (const x of js) {
    const start = x.t === 'tpl' && /\bname=["']?([a-zA-Z][\w-]*-)\$\{$/.exec(x.v)?.[1]; if (!start) continue;
    const mine = [...fields].filter((n) => n.startsWith(start));
    if (mine.length && !mine.some((n) => groups.has(n))) { plain.add(start); for (const n of [...known]) if (n.startsWith(start) && !ids.has(n)) known.delete(n); } else mine.forEach((n) => groups.add(n));
  }
  const rest = (x) => { for (const p of prefixes) if (x.startsWith(`${p}-`)) return x.slice(p.length); return x === part ? '' : `-${x}`; };
  return { known, groups, plain, rest };
}
/** Cuts the known ids out of an attribute of the markup. */
function cut(tag, name, value, { known, groups, rest }) {
  if (value === true) return value;
  const whole = (x) => [{ id: rest(x) }];
  if (name === 'name' && groups.has(value)) return whole(value);
  if (name === 'href') return value[0] === '#' && known.has(value.slice(1)) ? ['#', ...whole(value.slice(1))] : value;
  if (REFS.has(name)) { const l = value.split(/(\s+)/); return l.some((x) => known.has(x)) ? l.flatMap((x) => known.has(x) ? whole(x) : [x]) : value; }
  if (name.startsWith('data-') && known.has(value)) return whole(value);
  if (/url\(#/.test(value)) return value.split(/(?<=url\(#)([\w-]+)/).flatMap((x, i) => i % 2 ? known.has(x) ? whole(x) : [x] : [x]);
  return value;
}

// ── the script ───────────────────────────────────────────────────────────────────────────────────────────────────────────────

const FROM_SCOPE = ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'ResizeObserver', 'IntersectionObserver', 'MutationObserver', 'AudioContext', 'SpeechRecognition', 'Worker', 'getUserMedia'];
const PAGE_WORDS = new Set('name top open close stop status length event scroll find print parent self history location screen focus blur origin performance innerWidth innerHeight scrollX scrollY scrollTo scrollBy devicePixelRatio document window navigator matchMedia getComputedStyle CSS Image Audio File Blob URL Intl Math Date JSON Number String Array Object Promise Set Map'.split(' '));

/** Names declared in p[from…to) itself, not in functions or blocks inside. */
function declared(p, pair, from, to) {
  const names = new Set(), over = (i) => { let e = pair.get(i); while (p[e].t === 'tpl' && p[e].v.endsWith('${')) e = pair.get(e); return e; };
  const opens = (x) => (x.t === 'op' && /^[([{]$/.test(x.v)) || (x.t === 'tpl' && x.v.endsWith('${')), real = (i) => { while (p[i] && (p[i].t === 'sp' || p[i].t === 'com')) i++; return i; };
  for (let i = from; i < to; i++) {
    if (opens(p[i])) { i = over(i); continue; }
    if (p[i].t !== 'word') continue;
    if (p[i].v === 'function' || p[i].v === 'class') { let k = real(i + 1); if (p[k].v === '*') k = real(k + 1); if (p[k].t === 'word') names.add(p[k].v); continue; }
    if (!/^(?:const|let|var)$/.test(p[i].v)) continue;
    for (i = real(i + 1); i < to;) {
      if (p[i].t === 'word') names.add(p[i].v); else if (opens(p[i])) { const e = over(i); for (let k = i; k < e; k++) if (p[k].t === 'word') names.add(p[k].v); i = e; }
      for (; i < to && p[i].v !== ',' && p[i].v !== ';'; i++) if (opens(p[i])) i = over(i);
      if (p[i]?.v !== ',') break; i = real(i + 1);
    }
  }
  return names;
}

function script(part, src, { prefixes, rootClass, wrapped, names }) {
  for (const [a, b] of FIX[part] || []) { if (!src.includes(a)) throw new Error(`${part}: the script changed, its line in FIX no longer fits.`); src = src.replace(a, () => b); }
  // Copies on one page keep their radio groups apart by renaming them. Here the names are the copy's own already, and React puts back the name it
  // wrote at every click, which would cut the group in two and take the arrow keys away.
  src = src.replace(/(?:if \([^()]*\) )?for \(const (\w+) of [^;{}]*?\) \1\.name \+?= [^;]+;[ \t]*/g, '').replace(/(?:if \([^()]*\) )?[\w$.]+(?:\((?:'[^']*')\))?\.forEach\(\((\w+)\) => \{ \1\.name \+?= (?:`[^`]*`|\w+); \}\);[ \t]*/g, '').replace(/(?<=[;{] ?)(?:if \(\w+ > 1\) )?\b\w+\.name \+= [^;}]+;[ \t]*/g, '');
  const p = readJs(src), pair = pairs(p), words = new Set(p.filter((x) => x.t === 'word').map((x) => x.v)), edits = [];
  const free = (...l) => l.find((n) => !words.has(n)) || (() => { throw new Error(`${part}: no free name left of ${l}.`); })();
  const real = (i, d = 1) => { do i += d; while (p[i] && (p[i].t === 'sp' || p[i].t === 'com')); return i; };
  const swap = (i, v) => edits.push([p[i].at, p[i].at + p[i].v.length, v]), text = (a, b) => src.slice(p[a].at, p[b].at + p[b].v.length);
  const over = (i) => { let e = pair.get(i); while (p[e].t === 'tpl' && p[e].v.endsWith('${')) e = pair.get(e); return e; };
  const id = free('id', 'copy', 'uid', 'ownId'), signal = free('signal', 'left', 'unmounted'), stop = free('stop', 'end', 'stopAll'), took = new Set(); let usesId = words.has('OWN_ID'), usesSignal = false;
  let rootName = part === 'dialog-sheet' ? 'root' : free('root', 'host', 'whole', 'self_');

  // Where the script goes through its copies. There is one now.
  const own = new RegExp(`^['"]\\.${esc(rootClass)}['"]$`); let loop = null, rest = 0;
  for (let i = 0; i < p.length; i++) {
    if (p[i].v !== 'document' || p[real(i)]?.v !== '.') continue; const what = p[real(real(i))]?.v, par = real(real(real(i)));
    if (what === 'querySelector' && !wrapped && own.test(p[real(par)]?.v) && over(par) === real(real(par))) { edits.push([p[i].at, p[over(par)].at + 1, rootName]); rest++; continue; } // itself
    if (what === 'querySelector' || what === 'getElementById') { swap(i, rootName); if (what === 'getElementById') { swap(real(real(i)), 'querySelector'); edits.push([p[par].at + 1, p[par].at + 1, '`#${'], [p[over(par)].at, p[over(par)].at, '}`']); } rest++; continue; }
    if (what !== 'querySelectorAll' || !/\.c-/.test(p[real(par)]?.v || '')) continue;
    if (wrapped || !own.test(p[real(par)].v)) { swap(i, rootName); rest++; continue; }
    const m = /\bfor \(const (?:(\w+)|\[(\w+), (\w+)\]) of (\[\.\.\.)?$/.exec(src.slice(0, p[i].at)); if (!m) { edits.push([p[i].at, p[over(par)].at + 1, '[\u0002]']); continue; } // it asks how many there are, or which it is
    if (loop) throw new Error(`${part}: goes through its copies twice.`);
    const head = p.findIndex((x) => x.at === m.index + 4), close = pair.get(head), body = real(close); let deep = 0; for (let k = 0; k < head; k++) if (p[k].t === 'op') deep += /^[([{]$/.test(p[k].v) ? 1 : /^[)\]}]$/.test(p[k].v) ? -1 : 0;
    loop = { from: m.index, head, close, body, s: m[1] || m[3], n: m[2], first: !deep }; edits.push([p[i].at - (m[4] ? 4 : 0), p[close].at, m[2] ? '[[0, \u0002]]' : '[\u0002]']); i = close;
  }

  // What a script gives to others stays inside the function now.
  p.forEach((x, i) => { if (x.t === 'word' && x.v === 'export' && p[real(i, -1)]?.v !== '.') edits.push([x.at, p[i + 1].at + p[i + 1].v.length, '']); });

  // Listeners leave with the signal.
  p.forEach((x, i) => {
    if (x.t !== 'word') return; const before = p[real(i, -1)]?.v, member = before === '.' || before === '?.';
    const call = p[real(i)]?.v === '?.' ? real(real(i)) : real(i);
    if (x.v === 'addEventListener' && p[call]?.v === '(') {
      usesSignal = true; const open = call, end = pair.get(open), commas = []; for (let k = open + 1; k < end; k++) { if (pair.get(k) > k) k = over(k); else if (p[k].v === ',' && p[k].t === 'op') commas.push(k); }
      const give = signal === 'signal' ? 'signal' : `signal: ${signal}`;
      if (commas.length === 1) edits.push([p[end].at, p[end].at, `, { ${give} }`]);
      else { const a = real(commas[1]), b = real(end, -1); if (p[a].v === '{' && pair.get(a) === b) { const last = real(b, -1), at = p[last].at + p[last].v.length; edits.push([at, at, `, ${give}`]); } else edits.push([p[a].at, p[b].at + p[b].v.length, `{ capture: ${text(a, b)}, ${give} }`]); }
    } else if (FROM_SCOPE.includes(x.v)) {
      if (!member) { if (p[real(i)]?.v !== ':') took.add(x.v); return; }
      if (p[real(real(i, -1), -1)]?.v === 'window') { took.add(x.v); const w = real(real(i, -1), -1); edits.push([p[w].at, x.at, '']); }
      else if (x.v === 'getUserMedia' && p[real(i)]?.v === '(') { took.add(x.v); const m = /navigator\.mediaDevices\.$/.exec(src.slice(0, x.at)); edits.push([m.index, x.at, '']); }
    }
  });

  // Ids and the names of radio groups, in the markup the script writes and where it looks for them.
  const list = [...names.known, ...names.groups].sort((a, b) => b.length - a.length), any = list.length ? new RegExp(`(^.|[#"'=\\s])(${list.map(esc).join('|')})(?![\\w-])`, 'g') : null;
  const starts = prefixes.map(esc).join('|'), made = new RegExp(`(^\`#?|#|\\b(?:id|for|name|aria-[a-z]+|list)=["']?)((?:${starts})-[\\w-]*|(?<=(?:id|for|name|aria-[a-z]+)=["']?)[a-zA-Z][\\w-]*-)(?=$|\\$\\{)`, 'g');
  p.forEach((x, i) => {
    if (x.t !== 'str' && x.t !== 'tpl') return; const tpl = x.t === 'tpl', from = x.v; let hit = false;
    const put = (r) => { hit = usesId = true; return `\u0001${r}`; };
    let v = any ? from.replace(any, (all, b, k, at) => { const whole = at + all.length === from.length - 1 && at === 0; const ctx = from.slice(0, at + b.length); return whole || /(?:#|\b(?:id|for|name|list|aria-[a-z]+)=["']?|\baria-[a-z]+="[\w\s-]*)$/.test(ctx) || (b === '#') ? `${b}${put(names.rest(k))}` : all; }) : from;
    if (tpl && x.v.endsWith('${')) v = v.replace(made, (all, b, k, at) => at + all.length !== v.length - 2 || (names.plain.has(k) && /^name=/.test(b)) ? all : `${b}${put(names.rest(k))}`);
    // e.target.name.startsWith('part-c'): the names it asks about begin with the copy's own id.
    const own = !tpl && !hit && /\.name\.startsWith\($/.test(src.slice(Math.max(0, x.at - 30), x.at)) && prefixes.find((q) => x.v.slice(1).startsWith(`${q}-`));
    if (own && !names.plain.has(`${own}-`)) v = `${x.v[0]}${put(names.rest(x.v.slice(1, -1)))}${x.v[0]}`;
    // element.id = `thing-${i}`, and whoever points at it: the copy's own id goes in front.
    const said = src.slice(Math.max(0, x.at - 80), x.at), named = /\.id\s*=\s*$/.test(said) && !/^`\$\{\w+\}/.test(src.slice(x.at, x.at + 40));
    const points = /^`[a-z]/i.test(x.v) && /setAttribute\('(?:id|for|list|aria-(?:activedescendant|controls|labelledby|describedby|owns))',\s*$/.test(said);
    if (tpl && !hit && (named || points)) v = `\`${put('-')}${v.slice(1)}`;
    v = v.replace(/(?<![\w./-])pictures\/(?=[\w$-])/g, '/pictures/').replace(/^(`)pictures\/$/, '$1/pictures/');
    if (hit && !tpl) v = `\`${v.slice(1, -1).replace(/\\(['"])/g, '$1').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')}\``;
    v = v.replaceAll('\u0001', `\${${id}}`); if (v !== from) swap(i, v);
  });

  // `for (const s of [root]) { … }` becomes the body itself where nothing speaks against it.
  let flat = false;
  if (loop && !rest && loop.first) {
    const b = loop.body, end = p[b].v === '{' || p[b].v === '(' ? over(b) : -1, after = end < 0 ? '' : src.slice(p[end].at + 1).trim();
    const start = p.findIndex((x) => x.at === loop.from);
    if (end > 0 && (p[b].v === '{' ? !after : /^\(\);?$/.test(after))) {
      const A = declared(p, pair, 0, start), B = p[b].v === '{' ? declared(p, pair, b + 1, end) : new Set(), used = new Set(p.slice(0, start).filter((x, i) => x.t === 'word' && PAGE_WORDS.has(x.v) && p[real(i, -1)]?.v !== '.').map((x) => x.v));
      const jumps = p.slice(b, end).some((x, i) => (x.v === 'continue' || x.v === 'break') && (() => { for (let k = b + i, d = 0; k > b; k--) { if (pair.get(k) < k) { k = pair.get(k); continue; } if (pair.get(k) > k && p[k].v === '{') d++; if (/^(?:for|while|do|switch)$/.test(p[k].v)) return false; } return true; })());
      const clash = [...B].some((n) => A.has(n) || used.has(n)) || A.has(loop.s) || B.has(loop.s) || [...B, ...A].some((n) => FROM_SCOPE.includes(n) || n === loop.n);
      if (!jumps && !clash) {
        flat = true; rootName = loop.s; const keep = edits.filter(([a]) => a < loop.from || a > p[loop.close].at); edits.length = 0; edits.push(...keep);
        edits.push([loop.from, p[b].at + (p[b].v === '{' ? 1 : 0), loop.n ? `const ${loop.n} = 0; // which copy this is; ids are its own already\n` : '']);
        if (p[b].v === '{') edits.push([p[end].at, src.length, '']);
        // Lines of the body move two to the left, but not the lines of a text.
        if (p[b].v === '{') for (let k = b; k < end; k++) if (p[k].t === 'sp' && /\n/.test(p[k].v)) edits.push([p[k].at, p[k].at + p[k].v.length, p[k].v.replace(/\n {2}/g, '\n')]);
      }
    }
  }
  edits.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let out = '', at = 0;
  for (const [a, b, v] of edits) { if (a < at) throw new Error(`${part}: two changes at one place in the script.`); out += src.slice(at, a) + v; at = b; } out = (out + src.slice(at)).trim().replaceAll('\u0002', rootName).replaceAll('OWN_ID', id);

  const says = [];
  if (/\bspeechSynthesis\b/.test(src)) { usesSignal = true; says.push(`${signal}.addEventListener('abort', () => speechSynthesis.cancel());`); }
  if (/\bmediaSession\.metadata\b/.test(src)) { usesSignal = true; says.push(`${signal}.addEventListener('abort', () => { if (navigator.mediaSession) navigator.mediaSession.metadata = null; });`); }
  if (/\bdocument\.title\s*=/.test(src)) { usesSignal = true; const t = free('titleBefore'); says.push(`const ${t} = document.title; ${signal}.addEventListener('abort', () => { document.title = ${t}; });`); }
  const take = [...(usesSignal ? [signal === 'signal' ? 'signal' : `signal: ${signal}`] : []), ...FROM_SCOPE.filter((n) => took.has(n)), stop === 'stop' ? 'stop' : `stop: ${stop}`];
  return { root: rootName, id: usesId ? id : null, flat, body: [`const { ${take.join(', ')} } = scope(${rootName});`, ...says, '', out, '', `return ${stop};`].join('\n') };
}
/** Moves the lines of a script in, but never a line inside a text. */
const indent = (code, n) => lines(n) + readJs(code).map((x) => x.t === 'sp' || x.t === 'com' ? x.v.replace(/\n[ \t]*(?=\n)/g, '\n').replace(/\n(?!\n)/g, `\n${lines(n)}`) : x.v).join('');

// ── the markup ───────────────────────────────────────────────────────────────────────────────────────────────────────────────

const BLOCK = new Set('address article aside blockquote details dialog div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr main menu nav ol p pre section table ul li dt dd legend option optgroup caption colgroup col thead tbody tfoot tr td th summary select datalist video audio source track br'.split(' '));
const TEXTS = new Set(['text', 'tspan', 'textPath']), RAW = new Set(['pre', 'textarea']);
/** Whitespace as a browser would show it. Where it cannot be seen it goes, so that the file can be set out in lines. */
function tidy(kids, parent, strict, cuts) {
  const loose = (n) => n.comment != null || (n.tag && !(cuts && n.tag === 'br') && (BLOCK.has(n.tag) || (n.svg && n.tag !== 'svg' && !TEXTS.has(parent?.tag)))), edge = parent && ((BLOCK.has(parent.tag) || parent.tag === 'button') || (parent.svg && !TEXTS.has(parent.tag)));
  const out = []; let gap = false; // a space was here and could not be seen
  kids.forEach((n, i) => {
    if (n.text == null) { out.push(n.kids && !RAW.has(n.tag) ? { ...n, kids: tidy(n.kids, n, strict, cuts), gap, end: /^\s*$/.test(n.kids.at(-1)?.text ?? 'x') } : { ...n, gap }); gap = false; return; }
    let t = n.text.replace(/[ \t\n\r\f]+/g, ' '); const a = kids[i - 1], b = kids[i + 1];
    if ((parent?.svg && !TEXTS.has(parent.tag)) || /^(?:table|thead|tbody|tfoot|tr|colgroup|select)$/.test(parent?.tag)) t = t.trim();
    else if (!strict || !t.trim()) { const l = a ? loose(a) : edge, r = b ? loose(b) : edge; if (strict && !(l && r && !parent?.tag)) { /* a script counts on it */ } else if (t === ' ') t = l || r ? '' : t; else { if (l) t = t.replace(/^ /, ''); if (r) t = t.replace(/ $/, ''); } }
    if (t) out.push({ text: t, gap }); gap = !t || / $/.test(n.text.replace(/\n/g, ' ')) && !/ $/.test(t);
  });
  return out;
}
const lit = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`, tplText = (l) => l.map((x) => typeof x === 'string' ? x.replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${') : `\${id}${x.id}`).join('');
const ODD = { '\u00a0': '&nbsp;', '\u00ad': '&shy;', '\u200b': '&#8203;', '\u2009': '&#8201;', '\u202f': '&#8239;', '\u200a': '&#8202;', '\u2002': '&#8194;', '\u2003': '&#8195;', '\u200d': '&#8205;', '\u200c': '&#8204;', '\u2060': '&#8288;' };
const odd = (s) => s.replace(/[\u00a0\u00ad\u200a-\u200d\u2002\u2003\u2009\u202f\u2060]/g, (c) => ODD[c] || c);
const attrText = (s) => odd(s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'));

// The names JSX wants. Everything with a dash in a drawing is turned by rule.
const JSX = Object.fromEntries('className:class htmlFor:for tabIndex readOnly maxLength minLength autoComplete autoFocus autoPlay playsInline contentEditable spellCheck colSpan rowSpan srcSet crossOrigin inputMode enterKeyHint noValidate dateTime allowFullScreen popoverTarget popoverTargetAction fetchPriority hrefLang srcLang acceptCharset httpEquiv autoCapitalize autoCorrect useMap disablePictureInPicture controlsList referrerPolicy formAction formNoValidate formMethod itemProp itemScope itemType accessKey encType frameBorder srcDoc'.split(' ').map((x) => { const [to, from = to.toLowerCase()] = x.split(':'); return [from, to]; }));
const NUMBER = new Set(['aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-level', 'aria-posinset', 'aria-setsize', 'aria-colcount', 'aria-rowcount', 'tabIndex', 'maxLength', 'minLength', 'rows', 'cols', 'colSpan', 'rowSpan', 'size', 'span']), YESNO = new Set(['spellCheck', 'draggable', 'contentEditable']);
const cssCamel = (k) => k.startsWith('--') ? `'${k}'` : k.replace(/^-(?=ms-)/, '').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
/** `a:b;c:d` to pairs. Brackets and quotes may hold both signs. */
export function styleList(s) {
  const out = []; let deep = 0, q = '', from = 0, colon = -1;
  const end = (i) => { const k = s.slice(from, colon).trim(); if (colon > 0 && k) out.push([k.startsWith('--') ? k : k.toLowerCase(), s.slice(colon + 1, i).trim()]); from = i + 1; colon = -1; };
  for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '(') deep++; else if (c === ')') deep--; else if (!deep && c === ':' && colon < 0) colon = i; else if (!deep && c === ';') end(i); }
  end(s.length); return out;
}

function jsx(kids, { react, n, root, strict }) {
  // Solid leaves &quot; and &amp; in an attribute as they are, so such a text is given as a string.
  const val = (v) => typeof v === 'string' ? !react && attrText(v) !== v ? `{${lit(v)}}` : `"${attrText(v)}"` : `{\`${tplText(v)}\`}`;
  const own = (el) => {
    const at = Object.fromEntries(el.attrs), out = []; let editable = false;
    for (const [k0, v] of el.attrs) {
      let k = k0;
      if (react) {
        k = JSX[k0.toLowerCase()] && !(el.svg && k0 === 'in') ? JSX[k0.toLowerCase()] : /^(?:aria|data)-/.test(k0) ? k0 : el.svg ? k0.replace(/[-:]([a-z])/g, (_, c) => c.toUpperCase()) : k0;
        if (k === 'style') { const flat = typeof v === 'string' ? v : tplText(v), l = styleList(flat), obj = `{ ${[...new Map(l)].map(([a, b]) => `${cssCamel(a)}: ${/\$\{id\}/.test(b) && typeof v !== 'string' ? `\`${b}\`` : lit(b)}`).join(', ')} }`; if (el === root) { root.style = obj; continue; } out.push(`style={${obj}${/'--|cornerShape|textBox|textWrap|interpolateSize/.test(obj) ? react.ts ? ' as CSSProperties' : '' : ''}}`); continue; }
        if (k === 'inert') { out.push(react.ts ? `{...({ inert: 'inert' } as object)}` : `inert="inert"`); continue; } // a word is right in 18 and in 19, true and '' are each wrong in one
        if (k === 'popover') { const w = v === true ? 'auto' : v; out.push(react.ts ? `{...({ popover: '${w}' } as object)}` : `popover="${w}"`); continue; } // the types of 18 do not know it yet
        if (k === 'checked') k = 'defaultChecked';
        if (k === 'value' && ((el.tag === 'input' && !/^(?:radio|checkbox|button|submit|reset|hidden|image)$/.test(at.type || 'text')) || el.tag === 'select')) k = 'defaultValue';
        if (k === 'selected') continue;
        if (k === 'contentEditable') editable = true;
        if (YESNO.has(k) && /^(?:true|false|)$/.test(v === true ? '' : v)) { out.push(`${k}={${v === true || v === '' ? 'true' : v}}`); continue; }
        if (NUMBER.has(k) && /^-?\d+(?:\.\d+)?$/.test(v)) { out.push(`${k}={${v}}`); continue; }
        if (v === true && k === 'download') { out.push('download=""'); continue; }
        if (v === true && k.startsWith('data-')) { out.push(`${k}=""`); continue; }
      } else if (el === root && k === 'class') continue;
      else if (el === root && k === 'style') { const flat = typeof v === 'string' ? v : tplText(v); root.style = [...new Map(styleList(flat))].map(([a, b]) => `'${a}': ${typeof v !== 'string' && b.includes('${id}') ? `\`${b}\`` : lit(b)}`).join(', '); continue; }
      else if (v === true && (k.startsWith('data-') || k === 'download' || k === 'popover')) { out.push(k === 'popover' ? 'popover="auto"' : `${k}=""`); continue; }
      if (el === root && k === 'className') continue;
      out.push(v === true ? k : `${k}=${val(v)}`);
    }
    if (editable) out.push('suppressContentEditableWarning');
    if (react && el.tag === 'select') { const s = []; walk(el.kids, (o) => { if (o.tag === 'option' && o.attrs.some(([k]) => k === 'selected')) s.push(o.attrs.find(([k]) => k === 'value')?.[1] ?? o.kids.map((x) => x.text).join('').trim()); }); if (s.length) out.push(`defaultValue=${val(s[0])}`); }
    if (react && el.tag === 'textarea' && el.kids.length) out.push(`defaultValue=${/["\\\n]/.test(el.kids[0].text) ? `{${lit(el.kids[0].text)}}` : val(el.kids[0].text)}`);
    return el === root ? [...out, ...root.extra] : out;
  };
  const text = (t, alone) => /[{}]|^ | $|  |\n/.test(t) && !(alone && !/[{}\n]|  /.test(t)) ? `{${lit(t)}}` : odd(t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&apos;').replace(/"/g, '&quot;'));
  const kidsOf = (el) => react && el.tag === 'textarea' ? [] : el.kids;
  const inline = (k) => k.comment != null ? `{/*${k.comment}*/}` : k.text != null ? text(k.text, true) : (() => { const a = own(k), o = `<${k.tag}${a.length ? ` ${a.join(' ')}` : ''}`, l = kidsOf(k); return l.length ? `${o}>${l.map(inline).join('')}</${k.tag}>` : isVoid(k.tag) || k.svg || react ? `${o} />` : `${o}></${k.tag}>`; })();
  const put = (k, d) => {
    if (k.text != null || k.comment != null) return lines(d) + (k.comment != null ? inline(k) : text(k.text, false));
    const l = kidsOf(k), one = inline(k); if (k !== root && (!l.some((x) => x.tag && BLOCK.has(x.tag)) || l.length < 2) && one.length + d * 2 <= 130) return lines(d) + one;
    const a = own(k), long = a.join(' ').length + d * 2 > 130 && a.length > 2, o = `${lines(d)}<${k.tag}${long ? a.map((x) => `\n${lines(d + 1)}${x}`).join('') + `\n${lines(d)}` : a.length ? ` ${a.join(' ')}` : ''}`;
    if (!l.length) return isVoid(k.tag) || k.svg || react ? `${o}${long ? '' : ' '}/>` : `${o}></${k.tag}>`;
    if (l.length === 1 && l[0].text != null) return `${o}>${inline(l[0])}</${k.tag}>`;
    return `${o}>\n${l.map((x) => put(x, d + 1)).join('\n')}\n${lines(d)}</${k.tag}>`;
  };
  return kids.map((k) => put(k, n)).join('\n');
}

/** Markup for the forms that take HTML. `hold` says how that form writes an attribute with an id in it, and what a text has to hide. */
function html(kids, { hold, hide = (t) => t, n, root, attr = () => null, glued = false }) {
  const attrs = (el) => { const l = el.attrs.filter(([k]) => el !== root || !root.skip?.includes(k)).map(([k, v]) => attr(el, k, v) ?? (v === true ? k : typeof v === 'string' ? `${k}="${hide(attrText(v))}"` : hold(k, v))); return el === root ? [...l, ...root.extra] : l; };
  const text = (t) => hide(odd(t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')));
  const shut = (k) => isVoid(k.tag) ? '' : `</${k.tag}>`;
  const inline = (k) => k.comment != null ? `<!--${k.comment}-->` : k.text != null ? text(k.text) : (() => { const a = attrs(k), o = `<${k.tag}${a.length ? ` ${a.join(' ')}` : ''}`; return k.svg && !k.kids.length ? `${o} />` : `${o}>${k.kids.map(inline).join('')}${shut(k)}`; })();
  const loose = (n, up) => n.comment != null || (n.tag && (BLOCK.has(n.tag) || (n.svg && n.tag !== 'svg' && !TEXTS.has(up.tag))));
  const put = (k, d) => {
    const one = inline(k), l = k.kids || []; if (k !== root && (!l.some((x) => x.tag && BLOCK.has(x.tag)) || l.length < 2) && one.length + d * 2 <= 130) return lines(d) + one;
    const a = attrs(k), long = a.join(' ').length + d * 2 > 130 && a.length > 2, o = `${lines(d)}<${k.tag}${long ? a.map((x) => `\n${lines(d + 1)}${x}`).join('') + `\n${lines(d)}` : a.length ? ` ${a.join(' ')}` : ''}`;
    if (!l.length) return k.svg ? `${o}${long ? '' : ' '}/>` : `${o}>${shut(k)}`;
    // A line may only end where a space cannot be seen.
    const free = (!glued || (l[0].gap && k.end)) && !RAW.has(k.tag) && !TEXTS.has(k.tag) && (BLOCK.has(k.tag) || k.tag === 'button' || k.svg), runs = [[]];
    l.forEach((x, i) => { if (i && (!glued || x.gap) && (loose(x, k) || loose(l[i - 1], k))) runs.push([]); runs.at(-1).push(x); });
    // Words that can be edited, or that a script takes apart, count every space: they stay tight between their tags.
    if (!free || k.attrs.some(([n]) => n === 'contenteditable') || (runs.length === 1 && (runs[0].length > 1 || !runs[0][0].tag))) return `${o}>${l.map(inline).join('')}${shut(k)}`;
    return `${o}>\n${runs.map((r) => r.length === 1 && r[0].tag ? put(r[0], d + 1) : lines(d + 1) + r.map(inline).join('')).join('\n')}\n${lines(d)}${shut(k)}`;
  };
  return kids.map((k) => put(k, n)).join('\n');
}

// ── a part, taken apart ──────────────────────────────────────────────────────────────────────────────────────────────────────

let kept; // the part asked for last: the six forms of one part are usually asked for together
function read(id) {
  if (kept?.part.id !== id) kept = take(id);
  return structuredClone(kept);
}
function take(id) {
  const part = component(id), all = readHtml(part.html).filter((n) => n.tag || n.text?.trim()), js = all.filter((n) => n.tag === 'script').map((n) => n.kids[0]?.text || '').join('\n').trim();
  let css = all.filter((n) => n.tag === 'style').map((n) => n.kids[0].text).join('\n').trim(), roots = all.filter((n) => n.tag && !/^(?:style|script)$/.test(n.tag));
  const cls = (n) => (n.attrs.find(([k]) => k === 'class') || [])[1] || '', rootClass = cls(roots[0]).split(/\s+/)[0], prefixes = [...new Set([part.id, rootClass.slice(2), rootClass])].sort((a, b) => b.length - a.length), wrapped = roots.length > 1;
  // More than one element side by side: one that has no box of its own holds them.
  if (wrapped) roots = [{ tag: 'div', attrs: [['style', 'display:contents']], kids: roots }];
  const pieces = js ? readJs(js) : [], names = naming(part.id, prefixes, roots, pieces), code = js && script(part.id, js, { prefixes, rootClass, wrapped, names });
  // Some scripts count the words of the page, so the spaces between its blocks stay; some walk from node to node, so none may be added.
  const strict = /textContent[^;]{0,60}?\.(?:split|match)\(/.test(js), glued = /\.(?:childNodes|firstChild|lastChild|nextSibling|previousSibling)\b/.test(js);
  const root = roots[0], lent = new Set();
  let usesId = !!code?.id;
  // A filter or a mask the stylesheet names by id: the element hands its own one down as a property.
  css = css.replace(/url\((["']?)#([\w-]+)\1\)/g, (whole, _, k) => { if (!names.known.has(k)) return whole; lent.add(k); return `var(--${k})`; }).replace(/url\((["']?)pictures\//g, 'url($1/pictures/');
  if (lent.size) { const s = root.attrs.find(([k]) => k === 'style'), more = [...lent].map((k) => `--${k}:url(#${k})`).join(';'); if (s) s[1] = `${s[1].replace(/;$/, '')};${more}`; else root.attrs.push(['style', more]); }
  walk(roots, (n) => { if (n.attrs) n.attrs = n.attrs.map(([k, v]) => { const c = cut(n.tag, k, v, names); if (Array.isArray(c)) usesId = true; return [k, typeof c === 'string' ? c.replace(/(?<![\w./-])pictures\//g, '/pictures/') : c]; }); });
  root.end = !root.kids.at(-1)?.text?.trim() && root.kids.at(-1)?.text != null; let cuts = /\bbr\b/.test(css); walk([root], (n) => { if (n.tag === 'br' && n.attrs.length) cuts = true; }); // a line break that can be hidden leaves its space
  root.kids = tidy(root.kids, root, strict, cuts); root.extra = [];
  return { part, css, root, code, usesId, glued: strict || glued, html: part.html, tag: root.tag, cls: wrapped ? '' : cls(root), js, name: pascal(part.id) };
}

const about = (p) => [`${p.title}. For ${p.use}.`, `Not for ${p.not}.`, `Keys: ${p.keys}.`];
const block = (p, open = '/**', mid = ' *', close = ' */') => [open, ...about(p).map((l) => `${mid} ${l.replace(/\*\//g, '* /')}`), close].join('\n');
const start = ({ code }, { ts, exported, idName = 'id' } = {}) => {
  const args = [code.root + (ts ? ': HTMLElement' : ''), ...(code.id ? [code.id + (ts ? ': string' : '')] : [])];
  return `${exported ? 'export ' : ''}function start(${args.join(', ')})${ts ? ': () => void' : ''} {\n${indent(code.body, 1)}\n}`;
};
const shared = (ts) => { const js = readFileSync(new URL(`${SHARED}.js`, HERE), 'utf8'); return ts ? { name: `${SHARED}.ts`, text: `/* eslint-disable */\n// @ts-nocheck: plain JavaScript on purpose, the same file for every form.\n${js.replace('/** @param {HTMLElement} root */\n', '').replace('export function scope(root)', 'export function scope(root: HTMLElement)')}` } : { name: `${SHARED}.js`, text: js }; };
const LOOSE = '/* eslint-disable */\n// @ts-nocheck: the behaviour is plain JavaScript; the component beside it is typed.\n';

// Svelte warns about markup that a script fills in or steers later. Said once above the part, only where it would be asked.
const words = (n) => n.kids.some((k) => k.text?.trim() || (k.kids && words(k)) || (k.tag === 'img' && k.attrs.some(([a, v]) => a === 'alt' && v !== true && v)));
const ACT = /^(?:a|button|input|select|textarea|summary|details|video|audio|label)$/, LIVE = /^(?:button|slider|link|menuitem\w*|option|radio|checkbox|switch|tab|textbox|combobox|searchbox|spinbutton|scrollbar|treeitem|gridcell|separator|application|listbox|menu|menubar|tablist|toolbar|tree|grid|radiogroup)$/;
function hushed(root) {
  const l = new Set();
  walk([root], (n) => {
    if (!n.tag) return; const at = Object.fromEntries(n.attrs), named = at['aria-label'] || at['aria-labelledby'] || at.title;
    if (/^h[1-6]$|^a$/.test(n.tag) && !words(n) && !named) l.add('a11y_missing_content'); if (/^(?:a|button)$/.test(n.tag) && !words(n) && !named) l.add('a11y_consider_explicit_label'); if (n.tag === 'a' && !at.href) l.add('a11y_missing_attribute'); if (n.tag === 'a' && (at.href === '#' || at.href === true)) l.add('a11y_invalid_attribute');
    if (at.tabindex != null && +at.tabindex >= 0 && !ACT.test(n.tag) && !LIVE.test(at.role || '')) l.add('a11y_no_noninteractive_tabindex');
    if (/^(?:slider|scrollbar|combobox|checkbox|switch|radio|option|heading|separator)$/.test(at.role || '') && !ACT.test(n.tag) || at.role === 'slider' || at.role === 'combobox') l.add('a11y_role_has_required_aria_props');
    if (at.role && !ACT.test(n.tag) && LIVE.test(at.role)) l.add('a11y_no_noninteractive_element_to_interactive_role'); if (at.role && ACT.test(n.tag) && !LIVE.test(at.role)) l.add('a11y_no_interactive_element_to_noninteractive_role');
    if (n.tag === 'img' && /\b(?:image|photo|picture)\b/i.test(at.alt || '')) l.add('a11y_img_redundant_alt'); if (n.tag === 'figcaption') l.add('a11y_figcaption_parent');
  });
  return [...l];
}

const WRITE = {
  react(r, { js }) {
    const { part, code, usesId, name, tag, cls, root } = r, ts = !js, owned = !!code && /<input\b/.test(r.html), hooks = [...(code ? ['useEffect'] : []), ...(usesId ? ['useId'] : []), ...(owned ? ['useMemo'] : []), ...(code ? ['useRef'] : [])];
    root.extra = ['{...rest}', ...(code ? ['ref={root}'] : []), `className={${cls ? `\`${cls}\${className ? \` \${className}\` : ''}\`` : 'className'}}`, 'STYLE'];
    // React writes type, name and value of every input again whenever a parent draws. Where a script steers them, what is inside is drawn once.
    const inside = owned ? root.kids : null; if (owned) root.kids = [{ text: '\u0001' }];
    let m = jsx([root], { react: { ts }, n: 2, root }).replace('\u0001', '{inside}'); const styled = !!root.style, inner = owned ? jsx(inside, { react: { ts }, n: 3, root: null }) : '';
    m = m.replace(/( |\n +)STYLE/, (_, gap) => styled ? `${gap}style={{ ${root.style.slice(2, -2)}, ...style }${ts && root.style.includes("'--") ? ' as CSSProperties' : ''}}` : '');
    const types = ts ? ['type ComponentPropsWithoutRef', ...(/as CSSProperties/.test(m + inner) ? ['type CSSProperties'] : [])] : [], got = [...hooks, ...types];
    const el = ts ? `<HTMLElementTagNameMap['${tag}']>` : '';
    const waits = !!code && /\bawait\b|\.then\(/.test(r.js); // StrictMode: a promise of its first round cannot be called back, so that round is left out
    const text = [...(code ? ["'use client';", ''] : []), ...(got.length ? [`import { ${got.join(', ')} } from 'react';`] : []), ...(code ? [`import { start } from './${part.id}.script${js ? '.js' : ''}';`] : []), ...(waits ? [`import { soon } from './${SHARED}${js ? '.js' : ''}';`] : []), `import './${part.id}.css';`, '', block(part),
      `export default function ${name}({ className, ${styled ? 'style, ' : ''}...rest }${ts ? `: ComponentPropsWithoutRef<'${tag}'>` : ''}) {`,
      ...(usesId ? [`  const id = \`${part.id}-\${useId().replace(/\\W/g, '')}\`; // its own for every copy, the same on the server`] : []),
      ...(code ? [`  const root = useRef${el}(null);`, `  useEffect(() => ${waits ? 'soon(() => ' : ''}start(root.current${ts ? '!' : ''}${code.id ? ', id' : ''})${waits ? ')' : ''}, [${code.id ? 'id' : ''}]);`, ''] : usesId ? [''] : []),
      ...(owned ? ['  // Drawn once; after that the script has it. Name what it depends on if you put props in here.', '  const inside = useMemo(() => (', '    <>', inner, '    </>', `  ), [${inner.includes('${id}') ? 'id' : ''}]);`, ''] : []),
      '  return (', m, '  );', '}', ''].join('\n');
    return [{ name: `${name}.${js ? 'jsx' : 'tsx'}`, text }, { name: `${part.id}.css`, text: `${r.css}\n` }, ...(code ? [{ name: `${part.id}.script.${js ? 'js' : 'ts'}`, text: `${js ? '' : LOOSE}import { scope } from './${SHARED}${js ? '.js' : ''}';\n\n/** What ${part.id} does, for the one element it is given. Gives back the function that stops it. */\n${start(r, { ts, exported: true })}\n` }, shared(ts)] : [])];
  },
  solid(r, { js }) {
    const { part, code, usesId, name, tag, cls, root } = r, ts = !js, got = [...(usesId ? ['createUniqueId'] : []), ...(code ? ['onCleanup'] : [])];
    root.extra = ['{...props}', ...(code ? ['ref={begin}'] : []), `class={${cls ? `\`${cls}\${props.class ? \` \${props.class}\` : ''}\`` : 'props.class'}}`, 'STYLE'];
    let m = jsx([root], { react: null, n: 2, root }); m = m.replace(/( |\n +)STYLE/, (_, gap) => root.style ? `${gap}style={{ ${root.style}, ...props.style }}` : '');
    const text = [...(got.length ? [`import { ${got.join(', ')} } from 'solid-js';`] : []), ...(code ? [`import { start } from './${part.id}.script${js ? '.js' : ''}';`] : []), `import './${part.id}.css';`, '', block(part),
      `export default function ${name}(props${ts ? ': { class?: string; style?: Record<string, string>; [attribute: string]: unknown }' : ''}) {`,
      ...(usesId ? [`  const id = \`${part.id}-\${createUniqueId()}\`; // its own for every copy, the same on the server`] : []),
      ...(code ? ['  // It starts once the element is in the page. Written so that it is right in Solid 1 and in 2.', `  let stop${ts ? ': (() => void) | undefined' : ''}, left = false;`,
        `  const begin = (el${ts ? ': HTMLElement' : ''}) => queueMicrotask(() => { if (!left) stop = start(el${code.id ? ', id' : ''}); });`, '  onCleanup(() => { left = true; stop?.(); });', ''] : usesId ? [''] : []),
      '  return (', m, '  );', '}', ''].join('\n');
    return [{ name: `${name}.${js ? 'jsx' : 'tsx'}`, text }, { name: `${part.id}.css`, text: `${r.css}\n` }, ...(code ? [{ name: `${part.id}.script.${js ? 'js' : 'ts'}`, text: `${js ? '' : LOOSE}import { scope } from './${SHARED}${js ? '.js' : ''}';\n\n/** What ${part.id} does, for the one element it is given. Gives back the function that stops it. */\n${start(r, { ts, exported: true })}\n` }, shared(ts)] : [])];
  },
  vue(r) {
    const { part, code, usesId, root } = r, reads = /default(?:Value|Checked)|\.reset\(|\[value=|\[checked\]/.test(r.js + r.css);
    root.extra = code ? ['ref="root"'] : [];
    // Vue sets value and checked as properties; where the part asks for the attribute it has to be there too.
    const m = html([root], { n: 1, root, hold: (k, v) => `:${k}="\`${tplText(v)}\`"`, hide: (t) => t.replace(/\{\{/g, '&#123;&#123;'),  attr: (el, k, v) => reads && el.tag === 'input' && (k === 'value' || k === 'checked') && typeof v !== 'object' ? k === 'checked' ? ':checked.attr="\'\'"' : `:value.attr="'${attrText(v === true ? '' : v).replace(/'/g, "\\'")}'"` : null });
    const got = [...(code ? ['onBeforeUnmount', 'onMounted', 'ref'] : []), ...(usesId ? ['useId'] : [])];
    const setup = [...(got.length ? [`import { ${got.join(', ')} } from 'vue';`] : []), ...(code ? [`import { scope } from './${SHARED}.js';`] : []), '',
      ...(usesId ? [`const id = \`${part.id}-\${useId()}\`; // its own for every copy, the same on the server`] : []),
      ...(code ? ['const root = ref(null);', 'let stop;', `onMounted(() => { stop = start(root.value${code.id ? ', id' : ''}); });`, 'onBeforeUnmount(() => stop?.());', '', '// What it does, for the one element it is given. Gives back the function that stops it.', start(r)] : [])];
    const text = [`<!-- ${about(part).join('\n     ').replace(/--/g, '- -')} -->`, ...(got.length ? ['<script setup>', ...setup, '</script>', ''] : []), '<template>', m, '</template>', '', '<style>', r.css, '</style>', ''].join('\n');
    return [{ name: `${r.name}.vue`, text }, ...(code ? [shared()] : [])];
  },
  svelte(r) {
    const { part, code, usesId, root, cls } = r, hush = hushed(root), dollar = { $: 'one', $$: 'all' }; // names that begin with $ belong to Svelte
    if (code) { const p = readJs(code.body), has = new Set(p.map((x) => x.v)), to = {}; for (const x of has) if (/^\$[$\w]*$/.test(x)) { const n = dollar[x] || x.slice(1); to[x] = ['', 'Of', 'In', '_'].map((e) => n + e).find((c) => !has.has(c)); } let last = ''; code.body = p.map((x) => { const v = x.t === 'word' && to[x.v] && last !== '.' && last !== '?.' ? to[x.v] : x.v; if (x.t !== 'sp' && x.t !== 'com') last = x.v; return v; }).join(''); }
    root.skip = ['class']; root.extra = ['{...rest}', ...(code ? ['bind:this={root}'] : []), cls ? `class={['${cls}', className]}` : 'class={className}'];
    // Svelte takes away a space at either end of an element: "Save<span> the chair</span>" would be read out as one word.
    walk([root], (n) => { if (!n.kids?.length || RAW.has(n.tag)) return; const a = n.kids[0], b = n.kids.at(-1); if (a.text?.[0] === ' ') a.text = `\u0003${a.text.slice(1)}`; if (b.text?.at(-1) === ' ') b.text = `${b.text.slice(0, -1)}\u0003`; });
    const m = html([root], { n: 0, root, glued: r.glued, hold: (k, v) => `${k}="${v.map((x) => typeof x === 'string' ? attrText(x) : `{id}${x.id}`).join('')}"`, attr: (el, k, v) => typeof v === 'string' && /["{}]/.test(v) ? `${k}={${lit(v)}}` : null, hide: (t) => t.replace(/[{}]/g, (c) => c === '{' ? '&#123;' : '&#125;') }).replaceAll('\u0003', "{' '}");
    const setup = [...(code ? ["import { onMount } from 'svelte';", `import { scope } from './${SHARED}.js';`, ''] : []), 'const { class: className, ...rest } = $props();', ...(usesId ? ['const uid = $props.id();', `const id = \`${part.id}-\${uid}\`; // its own for every copy, the same on the server`] : []),
      ...(code ? ['let root;', `onMount(() => start(root${code.id ? ', id' : ''}));`, '', '// What it does, for the one element it is given. Gives back the function that stops it.', start(r)] : [])];
    const text = [`<!-- ${about(part).join('\n     ').replace(/--/g, '- -')} -->`, '<script>', indent(setup.join('\n'), 1), '</script>', '', ...(hush.length ? [`<!-- svelte-ignore ${hush.join(', ')} -->`] : []), m, '', '<style>', ':global {', r.css, '}', '</style>', ''].join('\n');
    return [{ name: `${r.name}.svelte`, text }, ...(code ? [shared()] : [])];
  },
  astro(r) {
    const { part, code, usesId, root, cls } = r; root.skip = ['class']; root.extra = ['{...rest}', `class:list={[${cls ? `'${cls}', ` : ''}className]}`, `data-part="${part.id}"`, ...(code?.id ? ['data-copy={id}'] : [])];
    const m = html([root], { n: 0, root, glued: r.glued, hold: (k, v) => `${k}={\`${tplText(v)}\`}`, hide: (t) => t.replace(/[{}]/g, (c) => c === '{' ? '&#123;' : '&#125;') });
    const text = ['---', ...about(part).map((l) => `// ${l}`), `const { class: className, ${usesId ? `copy = Math.random().toString(36).slice(2, 7), ` : ''}...rest } = Astro.props;`, ...(usesId ? [`const id = \`${part.id}-\${copy}\`; // its own for every copy; give copy="…" for one that stays the same`] : []), '---', m, '',
      '<style is:global>', r.css, '</style>', ...(code ? ['', '<script>', '  // @ts-nocheck', `  import { scope } from './${SHARED}.js';`, '', '  // What it does, for the one element it is given. Gives back the function that stops it.', indent(start(r), 1), '',
        '  // Once for a page, however many copies. With view transitions the page changes without loading again.', '  const on = new Map();', `  const begin = () => { for (const el of document.querySelectorAll('[data-part="${part.id}"]')) if (!on.has(el)) on.set(el, start(el${code.id ? ', el.dataset.copy' : ''})); };`,
        "  begin(); document.addEventListener('astro:page-load', begin);", "  document.addEventListener('astro:before-swap', () => { for (const stop of on.values()) stop(); on.clear(); });", '</script>'] : []), ''].join('\n');
    return [{ name: `${r.name}.astro`, text }, ...(code ? [shared()] : [])];
  },
  element(r) {
    const { part, code, usesId, root } = r, tag = `part-${part.id}`, m = html([root], { n: 1, root, glued: r.glued, hold: (k, v) => `${k}="${v.map((x) => typeof x === 'string' ? attrText(x) : `\u0001${x.id}`).join('')}"` }).replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${').replaceAll('\u0001', '${id}');
    const text = [...(code ? [`import { scope } from './${SHARED}.js';`, ''] : []), block(part), `// <script type="module" src="${tag}.js"></script> once, then <${tag}></${tag}> wherever it is wanted.`, '', `const css = \`\n${r.css.replace(/[\\`]/g, '\\$&').replace(/\$\{/g, '\\${')}\n\`;`, '', `const markup = (${usesId ? 'id' : ''}) => \`\n${m}\n\`;`, '',
      ...(code ? ['// What it does, for the one element it is given. Gives back the function that stops it.', start(r), ''] : []), 'let copies = 0;', `class ${r.name} extends HTMLElement {`, ...(code ? ['  #stop;'] : []), '  connectedCallback() {',
      ...(code ? ['    if (this.#stop) return; // only moved'] : []),
      `    if (!this.firstElementChild) { this.id ||= \`${part.id}-\${++copies}\`; this.style.display = 'contents'; this.innerHTML = markup(${usesId ? 'this.id' : ''}).trim(); }`,
      `    if (!document.querySelector('style[data-part="${part.id}"]')) { const s = document.createElement('style'); s.dataset.part = '${part.id}'; s.textContent = css; document.head.append(s); }`,
      ...(code ? [`    this.#stop = start(this.firstElementChild${code.id ? ', this.id' : ''});`] : []), '  }',
      ...(code ? ['  disconnectedCallback() { queueMicrotask(() => { if (!this.isConnected) { this.#stop?.(); this.#stop = undefined; } }); }'] : []), '}', `customElements.get('${tag}') || customElements.define('${tag}', ${r.name});`, ''].join('\n');
    return [{ name: `${tag}.js`, text }, ...(code ? [shared()] : [])];
  },
};
const PUBLIC = { react: 'public/pictures/', vue: 'public/pictures/', svelte: 'static/pictures/', solid: 'public/pictures/', astro: 'public/pictures/', element: 'the folder your site serves as /pictures/' };
const NEEDS = { react: 'React 18 or 19', vue: 'Vue 3.5', svelte: 'Svelte 5.20', solid: 'Solid 1.9 or 2', astro: 'Astro 4', element: 'any page' };

/** One part as files for one framework: { files: [{ name, text }], notes: [line, …] }. */
export function port(id, as, { js = false } = {}) {
  if (!WRITE[as]) throw new Error(`--as takes ${FORMS.join(', ')}; not "${as}".${/angular|lit|qwik|ember|alpine|htmx|rails|laravel|django|php|next|nuxt|remix|preact/i.test(as) ? ` For ${as} take ${({ next: 'react', remix: 'react', preact: 'react', nuxt: 'vue' })[as.toLowerCase()] || 'element: a custom element works in all of them'}.` : ''}`);
  const r = read(id), files = WRITE[as](r, { js }), pics = picturesOf(r.part);
  const notes = [`${r.name}: for ${NEEDS[as]}. It wears your tokens: \`antislop direct … --css 1 > tokens.css\`, imported once for the whole project.`];
  if (r.code) notes.push(`${SHARED} is the same file for every part: keep one.`);
  if (as === 'react' && r.code) notes.push('Next, app folder: use it from any server component. In the pages folder a .css file has to be imported in _app.');
  if (pics.length) notes.push(`The pictures are free to use (credits.json beside them). Copy into ${PUBLIC[as]}, or put your own there:`, ...pics.map((p) => `  ${p.path}`));
  return { files, notes };
}

// ── for the command line ─────────────────────────────────────────────────────────────────────────────────────────────────────

function together(made) {
  const files = new Map(made.flatMap((m) => m.files.map((f) => [f.name, f.text]))), names = [], rest = new Set(), pictures = new Set();
  for (const m of made) m.notes.forEach((n, i) => { if (!i) names.push(/^\w+/.exec(n)[0]); if (n.startsWith('  ')) pictures.add(n); else rest.add(i ? n : n.replace(/^\w+/, '')); });
  const [first, ...more] = rest, last = more.filter((n) => /Copy into/.test(n));
  return { files, notes: [names.join(', ') + first, ...more.filter((n) => !last.includes(n)), ...last, ...pictures].join('\n') };
}

/** Several ports as one text to read: every file under its name, what they share once. */
export function portText(made) {
  const { files, notes } = together(made);
  return `${[...files].map(([name, text]) => `===== ${name}\n${text.trimEnd()}`).join('\n\n')}\n\n${notes}`;
}

/** Writes them into a folder. A file that is there and says something else was edited by somebody: it stays as it is. */
export function savePorts(made, dir) {
  const { files, notes } = together(made), out = resolve(dir), wrote = [], left = [];
  mkdirSync(out, { recursive: true });
  for (const [name, text] of files) {
    const to = join(out, name);
    if (existsSync(to) && readFileSync(to, 'utf8') !== text) { left.push(to); continue; }
    writeFileSync(to, text); wrote.push(to);
  }
  return [...wrote.map((f) => `Wrote ${f}`), ...left.map((f) => `Left ${f} as it is: it was changed since. Delete it to have it written again.`), '', notes].join('\n');
}
