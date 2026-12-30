// Draws dealt directions as real first screens: real faces, real solved colours, real composition CSS.
import { compositionById } from './compositions.mjs';
import { colourTokens, states } from './scheme.mjs';
import { faceOf, family } from './direct.mjs';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function content(c = {}, subject) {
  return {
    name: esc(c.name || 'Name'),
    claim: (c.claim?.length ? c.claim : ['The claim', 'goes here,', 'three lines']).map(esc),
    lede: esc(c.lede || subject),
    action: esc(c.action || 'The one action'),
    picture: esc(c.picture || 'the subject, really photographed'),
    facts: (c.facts?.length ? c.facts : [['First fact', '1'], ['Second fact', '2'], ['Third fact', '3'], ['Fourth fact', '4']]).map(([a, b]) => [esc(a), esc(b)]),
  };
}

/** Where a composition puts its second, third and later colours. n is how many there are; f gives fill and ink, t gives readable text. */
const each = (n, sel, body, from = 1) => Array.from({ length: n }, (_, i) => `${sel(`:nth-child(${n}n+${i + 1})`)}{${body(((i + from - 1) % n) + 1)}}`).join('');
const f = (i) => `background:var(--color-${i});color:var(--color-${i}-ink)`, t = (i) => `color:var(--color-${i}-text)`;
const SPREAD = {
  'price-board': (n) => (n > 2 ? `${each(n, (k) => `.k li${k}`, f)}.k li{padding:.5cqw 1.4cqw;border-radius:0}` : each(n, (k) => `.k li${k}`, t)),
  'now-line': (n) => each(n, (k) => `.k .t div${k} i`, f), 'open-hours': (n) => each(n, (k) => `.k .g div${k} s.o`, f), 'contact-sheet': (n) => each(n, (k) => `.k .pic:not(.big)${k}`, f),
  'plan-view': (n) => `.k path:nth-of-type(1){stroke:var(--color-1)}.k path:nth-of-type(2){stroke:var(--color-2)}${n > 2 ? '.k .n:last-child b{color:var(--color-3-text)}' : ''}`,
  'cut-field': (n) => `.k .r{${f(1)}}.k .pic{${f(2)}}${n > 2 ? `.k .pic{box-shadow:-2.4cqw 2.4cqw 0 var(--color-3)}` : ''}`, 'two-states': () => `.k .pic{${f(1)}}.k .pic+.pic{${f(2)}}`,
  index: (n) => `${each(n, (k) => `.k ol li${k}`, t)}.k .pic{${f(2)}}`, stair: (n) => each(n, (k) => `.k h1 span${k}`, t), 'edge-word': () => '.k{background:linear-gradient(var(--ground) 66%,var(--color-2) 66%)}',
  'ask-first': (n) => `.k .a{${f(1)}}.k .a .act{${f(2)}}${n > 2 ? `.k .q u+u{${t(3)}}` : ''}`, 'number-in-line': () => `.k b{${t(1)}}.k h1{${t(2)}}`, 'low-corner': () => `.k .pic{${f(1)}}.k .patch{${f(2)}}.k .patch .act{background:var(--color-2-ink);color:var(--color-2)}`,
  bench: (n) => `.k .app>:nth-child(2){${f(1)}}${n > 2 ? `.k .app>:nth-child(1){${f(3)}}` : ''}`, triage: () => `.k .u{${f(1)}}.k .u .act{background:var(--color-1-ink);color:var(--color-1)}`,
  'one-table': (n) => `${each(n, (k) => `.k td:first-child`.replace('.k', `.k tr${k}`), (i) => `box-shadow:inset 1cqw 0 0 var(--color-${i})`)}.k tr:first-child td{${f(1)}}`, inspector: (n) => `.k .l>:nth-child(2){${f(1)}}${each(n, (k) => `.k .g span${k} b`, t)}`,
};

export function screenHtml(d, c) {
  const comp = compositionById(d.composition.id);
  const v = faceOf(d.voice);
  const id = `s${d.n}`;
  const vars = Object.entries({ ...d.ground.tokens, ...colourTokens(d.colours.set, states(d.ground.tokens)) }).map(([k, x]) => `--${k}:${x}`).join(';');
  const n = d.colours.set.length, scoped = (comp.css + (n > 1 ? SPREAD[comp.id]?.(n) || '' : '')).replace(/\.k(?=[\s.{>])/g, `#${id} .k`);
  const css = `#${id}{${vars};--r1:${d.shape.r1};--r2:${d.shape.r2};--fit:${v.set.scale ?? 1};container-type:inline-size;background:var(--ground);color:var(--ink);font-family:${family(v.body)}}
#${id} .d{font-family:${family(v.display)};font-weight:${v.set.weight};font-stretch:${v.set.stretch ?? '100%'};letter-spacing:${v.set.tracking};line-height:${v.set.leading}}
${scoped}`;
  return { css, html: `<div class="view" tabindex="0" role="group" aria-label="Drawn first screen"><div class="screen" id="${id}"><div class="k">${comp.render(c)}</div></div></div>` };
}

export function boardHtml(result, given = {}) {
  const c = content(given, result.subject);
  const parts = result.directions.map((d) => ({ d, ...screenHtml(d, c) }));
  const links = [...new Set(result.directions.map((d) => d.voice.css).filter(Boolean))].map((u) => `<link rel="stylesheet" href="${esc(u)}">`).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Directions: ${esc(result.subject.slice(0, 60))}</title>
${links}
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#d4d4d4;color:#1c1c1c;font:16px/1.5 "Public Sans",Verdana,sans-serif}
main{max-width:1500px;margin:auto;padding:32px 24px 80px}
section{margin-top:56px}
.screen{width:100%;aspect-ratio:16/10;overflow:hidden}
.k{position:relative;width:100%;height:100%}
.view{overflow-x:auto}
@media (max-width:999px){.screen{width:1000px}}
.screen h1{font-size:inherit;font-weight:inherit}
.act{display:inline-block;align-self:end;justify-self:start;background:var(--accent);color:var(--accent-ink);padding:.85cqw 1.7cqw;border-radius:var(--r1);font-size:1.5cqw;font-weight:600;white-space:nowrap}
.on-field .act{align-self:start;background:var(--field-ink);color:var(--field)}
.pic{background:var(--surface);color:var(--muted);display:grid;place-items:end start;overflow:hidden}
.pic span{font-size:1.2cqw;padding:1cqw 1.2cqw}
.notes{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px 32px;padding-top:16px}
.notes h2{font-size:22px;line-height:1.2;grid-column:1/-1}
.notes p{max-width:44ch}
.sw{display:flex;height:28px;grid-column:1/-1}.sw i{flex:1}
${parts.map((p) => p.css).join('\n')}
</style>
</head>
<body>
<main>
<p>${esc(result.subject)}</p>
<p>What this subject always gets, kept out of the hand: ${esc(result.rut.join('; '))}.</p>
${parts.map(({ d, html }) => `<section>${html}
<div class="notes"><h2>${d.n}. ${esc(d.composition.name)}, ${esc(d.ground.name.toLowerCase())} in ${esc(d.ground.hueName)}, set in ${esc(d.voice.display)}</h2>
<div class="sw">${[...Object.values(d.ground.tokens), ...d.colours.set.map((x) => x.fill)].map((x) => `<i style="background:${x}"></i>`).join('')}</div>
<p>${esc(d.composition.says)} Fails when ${esc(d.composition.failsWhen)}</p>
<p>Voice: ${esc(d.voice.says)}. ${esc(d.ground.says)}</p>
<p>Colours: ${esc(d.colours.says)}</p>
<p>Remembered for: ${esc(d.move.says)}</p>
<p>Motion: ${esc(d.motion.says)} Phone: ${esc(d.composition.phone)}</p></div></section>`).join('\n')}
</main>
<script>
// Fit display type to its frame: step --fit down until nothing spills.
document.fonts.ready.then(() => {
  for (const s of document.querySelectorAll('.screen')) {
    const k = s.firstElementChild;
    let fit = parseFloat(getComputedStyle(s).getPropertyValue('--fit'));
    const spills = () => {
      const b = k.getBoundingClientRect();
      return [...k.querySelectorAll('h1,h1 span,ul,ol,li,p,.act,b,table')].some((e) => {
        const r = e.getBoundingClientRect();
        return r.right > b.right + 1 || r.bottom > b.bottom + 1 || r.top < b.top - 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline';
      });
    };
    // The edge word is the one exception: it grows until it meets both edges.
    const word = k.querySelector('.w');
    if (word) {
      const range = document.createRange();
      range.selectNodeContents(word);
      fit *= (k.clientWidth * 0.97) / range.getBoundingClientRect().width;
      s.style.setProperty('--fit', fit);
      continue;
    }
    for (let i = 0; i < 40 && spills(); i++) { fit *= 0.96; s.style.setProperty('--fit', fit); }
  }
  document.documentElement.dataset.fitted = '1';
});
</script>
</body>
</html>
`;
}
