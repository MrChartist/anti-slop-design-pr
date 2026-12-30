// Mends by itself only what has one right answer. What needs a decision (a colour, a layout, a sentence) is left and named.
import { readFileSync, writeFileSync } from 'node:fs';
import { lintSource } from './lint.mjs';
import { RULE } from './rules.mjs';

const isCss = (f) => /\.(css|scss|less)$/i.test(f), isPage = (f) => /\.html?$/i.test(f);
const MOVE = 'color, background-color, border-color, box-shadow, opacity, transform, translate, scale'.split(', ');
/** Adds a rule at the end of the stylesheet, or of the last <style> of a page. Nothing to add it to: leaves the file alone. */
const append = (src, file, rule) => { if (isCss(file)) return `${src.trimEnd()}\n\n${rule}\n`; const i = src.toLowerCase().lastIndexOf('</style>'); return i < 0 ? src : `${src.slice(0, i).trimEnd()}\n${rule}\n${src.slice(i)}`; };

/** rule id: [what is done, (source, file, finding ids there) => source]. Each may only ever make its own change. */
export const FIXES = {
'focus-removed': ['the keyboard gets its ring back', (s, f) => {
    // A ring taken away on :focus is taken away for the mouse only; one taken away from every link gets a rule of its own.
    let t = s.replace(/([^{}]*:focus(?![\w-])[^{}]*)(\{[^{}]*\boutline\s*:\s*(?:none|0)\b[^{}]*\})/gi, (m, sel, body) => sel.replace(/:focus(?![\w-])/g, ':focus:not(:focus-visible)') + body);
    if (/(?:^|[},;\s])(?:\*|a|button|input|select|textarea)\s*(?:,[^{}]*)?\{[^{}]*\boutline\s*:\s*(?:none|0)\b/i.test(t) && !/:focus-visible\s*[,{]/.test(t)) t = append(t, f, ':focus-visible { outline: 3px solid currentColor !important; outline-offset: 3px; }');
    return t;
  }],
  'no-reduced-motion': ['movement stops for people who asked for that', (s, f) => append(s, f, '@media (prefers-reduced-motion: reduce) {\n  *, ::before, ::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }\n}')],
  'zoom-locked': ['zooming allowed again', (s) => s.replace(/(<meta\b[^>]*\bcontent\s*=\s*["'])([^"']*)(["'])/gi, (m, a, b, c) => (/user-scalable|maximum-scale/i.test(b) ? a + b.split(',').map((x) => x.trim()).filter((x) => x && !/^(?:user-scalable|maximum-scale)/i.test(x)).join(', ') + c : m))],
  'page-basics': ['the viewport line, without which a phone shows a tiny page', (s, f) => (isPage(f) && !/name\s*=\s*["']viewport/i.test(s) ? s.replace(/(<head[^>]*>)/i, '$1\n<meta name="viewport" content="width=device-width, initial-scale=1">') : s)],
  'transition-all': ['only what is meant to move moves', (s) => s.replace(/(\btransition\s*:\s*)all\b([^;}{,]*)(?=[;}])/gi, (m, a, how) => (how.trim() ? a + MOVE.map((p) => p + how.trimEnd()).join(', ') : `${a}none`)).replace(/(\btransition-property\s*:\s*)all\b/gi, `$1${MOVE.join(', ')}`).replace(/(["'\s`])transition-all(?=["'\s`])/g, '$1transition')],
  'glued-arrow': ['the arrow behind the words is gone', (s) => s.replace(/(<(a|button)\b[^>]*>)([^<>{}]*?\S)\s?[→➔➜↗›»]\s*(<\/\2>)/g, '$1$3$4')],
  'ai-sparkle': ['the sparkle is gone', (s) => s.replace(/\s?\u2728\s?(?=\S)/g, (m, i) => (i && /[\w,.]/.test(s[i - 1] || '') && /^\s/.test(m) ? ' ' : '')).replace(/\s?\u2728/g, '')]
};

/** Mends one source. A change that does not lower the count of its own finding, or brings a new kind of finding, is taken back. */
export function fixSource(src, file, { skip = new Set(), ...opts } = {}) {
  const count = (s) => { const n = {}; for (const f of lintSource(s, file, opts)) if (!f.waived) n[f.id] = (n[f.id] || 0) + 1; return n; };
  let now = src, had = count(src); const done = [];
  for (const [id, [says, mend]] of Object.entries(FIXES)) {
    if (!had[id] || skip.has(id)) continue; const next = mend(now, file); if (next === now) continue;
    const has = count(next); if ((has[id] || 0) >= had[id] || Object.keys(has).some((k) => k !== id && has[k] > (had[k] || 0))) continue;
    done.push({ id, says, n: had[id] - (has[id] || 0) }); now = next; had = has;
  }
  return { src: now, done, left: had };
}

/** Line by line what would change: enough to say yes or no to. */
export function changed(a, b) {
  const A = a.split('\n'), B = b.split('\n'); let i = 0, j = 0; const out = [];
  while (i < A.length || j < B.length) {
    if (A[i] === B[j]) { i++; j++; continue; }
    let p = 1; for (; p < 60; p++) { if (B[j + p] !== undefined && A[i] === B[j + p]) break; if (A[i + p] !== undefined && A[i + p] === B[j]) break; if (A[i + p] !== undefined && A[i + p] === B[j + p]) break; }
    const added = A[i] === B[j + p] && i < A.length, gone = !added && A[i + p] === B[j] && j < B.length, n = Math.min(p, Math.max(A.length - i, B.length - j));
    if (!added) for (let k = 0; k < n && i + k < A.length; k++) out.push(`  ${String(i + k + 1).padStart(5)} - ${cut(A[i + k])}`);
    if (!gone) for (let k = 0; k < n && j + k < B.length; k++) out.push(`        + ${cut(B[j + k])}`);
    if (!added) i += n; if (!gone) j += n;
  }
  return out;
}
const cut = (s) => { const t = s.trim(); return t.length > 150 ? `${t.slice(0, 147)}…` : t; };

export function fixFiles(files, { write, config = {} } = {}) {
  const src = files.map((f) => [f, readFileSync(f, 'utf8')]), every = src.map(([, s]) => s).join('\n');
  // Answered once for the whole site is answered.
  const skip = new Set([/prefers-reduced-motion|motion-(?:reduce|safe):|useReducedMotion/.test(every) && 'no-reduced-motion', /:focus-visible\s*[,{]|focus-visible:(?:ring|outline)/.test(every) && files.length > 1 && 'focus-removed'].filter(Boolean));
  const out = [], left = {};
  for (const [file, s] of src) { const r = fixSource(s, file, { config, skip }); for (const [k, n] of Object.entries(r.left)) if (!skip.has(k)) left[k] = (left[k] || 0) + n; if (r.done.length) { out.push({ file, done: r.done, lines: changed(s, r.src) }); if (write) writeFileSync(file, r.src); if (r.done.some((d) => d.id === 'no-reduced-motion')) skip.add('no-reduced-motion'); } }
  return { files: out, left, wrote: !!write };
}
export function fixText(r) {
  const rest = Object.entries(r.left).sort((a, b) => RULE[a[0]].weight - RULE[b[0]].weight);
  const need = rest.length ? `\n\nLeft for you, because each needs a decision:\n${rest.slice(0, 14).map(([id, n]) => `  ${id}${n > 1 ? ` (${n})` : ''}: ${RULE[id].fix}`).join('\n')}` : '';
  if (!r.files.length) return `Nothing here that can be mended without a decision.${need}`;
  return `${r.files.map((f) => `${f.file}\n${f.done.map((d) => `  ${d.says}${d.n > 1 ? ` (${d.n} places)` : ''}`).join('\n')}\n${f.lines.slice(0, 40).join('\n')}${f.lines.length > 40 ? `\n        … ${f.lines.length - 40} lines more` : ''}`).join('\n\n')}\n\n${r.wrote ? 'Written. Look at the pages again.' : 'Nothing was written. To write it: the same command with --write'}${need}`;
}
