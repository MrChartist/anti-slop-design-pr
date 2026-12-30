// What a stranger can read before scrolling, and which of the promised facts are missing from it.
// Pages made with this kit lost blind comparisons on clarity more than on anything else, always for the same reason: the
// maker knew what the page was for, so nobody noticed that the first screen never said it.

const STOP = new Set('about after also and any are but can does for from get has have her him his how into its just more most much need not off one only our out over she some than that the their them then there they this those too use very was way were what when where which who will with would you your'.split(' '));
const fold = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'");
const NUM = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15', twenty: '20', thirty: '30' };
const figures = (s) => (fold(s).replace(/(\d)[,\u00a0\u202f ](?=\d{2,3}\b)/g, '$1').match(/\d+(?:[.:]\d+)?/g) || []).concat((fold(s).match(/[a-z]+/g) || []).map((w) => NUM[w]).filter(Boolean));
const wordsOf = (s) => [...new Set((fold(s).match(/[\p{L}]{3,}/gu) || []).filter((w) => !STOP.has(w) && !NUM[w]))];
const stem = (w) => (w.length > 5 ? w.slice(0, Math.max(4, w.length - 3)) : w.replace(/s$/, ''));

/** True when a line of the plain version can be found in some text: every figure, and most of the words. */
export function says(text, fact) {
  const have = new Set(figures(text)), need = figures(fact); if (need.some((n) => !have.has(n))) return false;
  const body = wordsOf(text).map(stem), want = wordsOf(fact).map(stem); if (!want.length) return need.length > 0;
  const hit = want.filter((w) => body.some((b) => b.startsWith(w) || w.startsWith(b))).length;
  return hit / want.length >= (need.length ? 0.4 : 0.6);
}

export const factsIn = (plain) => plain.split(/\r?\n/).map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)]|#+)\s*/, '').trim()).filter((l) => l && figures(l).length + wordsOf(l).length);

const clean = (t) => t.replace(/\s+/g, ' ').trim();
/** The first screen by loudness: size, a little for weight, a little for being high up. */
export function firstRead(m) {
  // A headline broken into lines is one sentence to the reader.
  const joined = []; for (const t of [...m.texts].sort((a, b) => a.y - b.y || a.x - b.x)) { const u = joined.findLast((k) => k.size === t.size && k.weight === t.weight && t.size >= 24 && Math.abs(k.x - t.x) < 6 && t.y - k.last > t.size * 0.6 && t.y - k.last < t.size * 1.5); if (u) { u.t = `${u.t} ${t.t}`; u.h += t.h; u.last = t.y; } else joined.push({ ...t, last: t.y }); }
  const seen = new Set(), list = joined.filter((t) => t.y >= 0 && t.y + Math.min(t.h, t.size) <= m.H && t.x < m.W && t.x + t.w > 0 && clean(t.t).length > 1 && !t.code)
    .map((t) => ({ t: clean(t.t), size: Math.round(t.size), y: Math.round(t.y), loud: t.size * (t.weight >= 600 ? 1.15 : 1) * (1 - 0.15 * (t.y / m.H)) })).sort((a, b) => b.loud - a.loud).filter((t) => !seen.has(t.t) && seen.add(t.t));
  return { all: m.texts.filter((t) => t.y >= 0 && t.y < m.H).map((t) => t.t).join(' \n '), loud: list.slice(0, 5).map(({ t, size }) => ({ t, size })), acts: (m.actions || []).filter((a) => a.fill && a.y >= 0 && a.y + a.h <= m.H && a.t).map((a) => clean(a.t)).filter((t, i, all) => all.indexOf(t) === i).slice(0, 3) };
}

export function stranger(desk, phone, plain) {
  const d = firstRead(desk), p = firstRead(phone), out = { desktop: { loud: d.loud, acts: d.acts }, phone: { loud: p.loud, acts: p.acts } };
  if (!plain) return out;
  const later = (m, fact) => { const hit = m.texts.filter((t) => t.y >= m.H).sort((a, b) => a.y - b.y).find((t) => says(t.t, fact)); if (hit) return `${(hit.y / m.H).toFixed(1).replace('.0', '')} screens down`; return says(m.texts.map((t) => t.t).join(' '), fact) ? 'in pieces further down' : 'nowhere on the page'; };
  out.facts = factsIn(plain).map((fact) => ({ fact, desktop: says(d.all, fact) ? 'yes' : later(desk, fact), phone: says(p.all, fact) ? 'yes' : later(phone, fact) }));
  return out;
}

export function strangerText(s) {
  const view = (name, v) => `  ${name}: ${v.loud.map((x) => `${x.size} “${x.t.length > 90 ? `${x.t.slice(0, 88)}…` : x.t}”`).join('  >  ') || 'no text at all'}${v.acts.length ? `\n  ${' '.repeat(name.length)}  to press: ${v.acts.map((a) => `“${a}”`).join(', ')}` : ''}`;
  const miss = s.facts?.filter((f) => f.desktop !== 'yes' || f.phone !== 'yes') || [];
  return `A stranger’s first screen, loudest first. Read only this: what is it, for whom, what do I do?\n${view('desktop', s.desktop)}\n${view('phone', s.phone)}${s.facts ? miss.length ? `\n  From your plain version, not on the first screen:\n${miss.map((f) => `    - ${f.fact}: ${f.desktop === 'yes' ? 'on desktop yes' : `desktop, ${f.desktop}`}; ${f.phone === 'yes' ? 'on phone yes' : `phone, ${f.phone}`}`).join('\n')}` : `\n  All ${s.facts.length} lines of your plain version are on the first screen, on both.` : ''}`;
}
