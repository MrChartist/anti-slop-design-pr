import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { components } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { FORMS, port, portText, savePorts, styleList } from '../skills/anti-slop-design-pro/scripts/lib/ports.mjs';
import { pairs, readHtml, readJs, walk } from '../skills/anti-slop-design-pro/scripts/lib/ports-read.mjs';

const all = components(), made = Object.fromEntries(FORMS.map((as) => [as, []])); for (const c of all) for (const as of FORMS) made[as].push([c.id, port(c.id, as)]);
const main = ([, p]) => p.files[0].text, find = (as, id) => made[as].find(([x]) => x === id)[1];
let esbuild; try { esbuild = await import('esbuild'); } catch { /* only the checks that need it are left out */ }

test('every part comes out in every form, one file for the component and one for what they share', () => {
  for (const as of FORMS) for (const [id, p] of made[as]) {
    assert.ok(p.files.length && p.files.every((f) => f.name && f.text.length > 40), `${id} as ${as}`); assert.equal(new Set(p.files.map((f) => f.name)).size, p.files.length);
    assert.ok(p.files.every((f) => !/[\u0001\u0002]|\bundefined\b(?=["'}>])/.test(f.text) || /undefined/.test(all.find((c) => c.id === id).html)), `${id} as ${as} has a hole in it`);
  }
});

test('a listener never outlives its component', () => {
  for (const [id, p] of made.element) {
    const js = p.files[0].text.split('// What it does')[1]?.split('\nlet copies')[0]; if (!js) continue; const t = readJs(js), pair = pairs(t);
    t.forEach((x, i) => { const open = t[i + 1]?.v === '?.' ? i + 2 : i + 1; if (x.v !== 'addEventListener' || t[open]?.v !== '(') return; const call = js.slice(x.at, t[pair.get(open)].at); assert.match(call, /'abort'|\{[^{}]*\bsignal\b[^{}]*\}$/, `${id}: ${call.slice(0, 80)} … ${call.slice(-60)}`); });
    for (const n of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'ResizeObserver', 'IntersectionObserver', 'MutationObserver', 'AudioContext', 'Worker']) if (t.some((x, i) => x.v === n && x.t === 'word' && !/[.:]/.test(t[i - 1]?.v || '') && t[i + 1]?.v !== ':')) assert.match(js, new RegExp(`const \\{[^}]*\\b${n}\\b[^}]*\\} = scope\\(`), `${id} takes ${n} from the page`);
    assert.doesNotMatch(js.replace(/document\.querySelectorAll\('audio,video'\)/g, ''), /\bdocument\.(?:querySelector|getElementById)/, `${id} looks for itself in the whole page`);
  }
});

test('ids belong to the copy, in the markup, the style and the script', () => {
  for (const c of all) {
    const ids = new Set(); walk(readHtml(c.html), (n) => { for (const [k, v] of n.attrs || []) if (k === 'id') ids.add(v); }); if (!ids.size) continue;
    const text = find('react', c.id).files.filter((f) => !f.name.startsWith('antislop')).map((f) => f.text).join('\n');
    for (const id of ids) assert.doesNotMatch(text, new RegExp(`(?:\\bid=["']|url\\(["']?#|querySelector\\(['"]#|htmlFor="|aria-(?:controls|labelledby|describedby)=")${id}["')]`), `${c.id}: ${id} is written out`);
  }
});

test('JSX is written the way React reads it', () => {
  for (const x of made.react) {
    const t = main(x).split('\n  return (')[1].replace(/"[^"\n]*"/g, '""') + (main(x).split('useMemo(() => (')[1]?.split('\n  ), [')[0] ?? '').replace(/"[^"\n]*"/g, '""'); for (const bad of [/ class=/, / for=/, / tabindex=/, / style="/, / stroke-width=/, / clip-path=/, /<input[^>]* checked[ />]/, /<!--/, /<[a-z][^>]* inert[ />]/]) assert.doesNotMatch(t, bad, x[0]);
    assert.equal(main(x).startsWith("'use client'"), x[1].files.some((f) => f.name.includes('.script.')), `${x[0]}: 'use client' only where there is a script`);
  }
  assert.deepEqual(styleList("--a:url('data:x;y');color:red ; -webkit-mask : none"), [['--a', "url('data:x;y')"], ['color', 'red'], ['-webkit-mask', 'none']]);
});

test('pictures are asked for from the root and their files are named', () => {
  for (const c of all) if (/pictures\//.test(c.html)) for (const as of FORMS) { const p = find(as, c.id); assert.ok(p.notes.some((n) => /Copy into/.test(n)), c.id); for (const f of p.files) assert.doesNotMatch(f.text, /(?<![\w./-])pictures\/[\w-]+\.(?:webp|mp4)/, `${c.id} as ${as}`); }
});

test('the plain forms of React and Solid carry no types', () => {
  for (const as of ['react', 'solid']) { const p = port('tabs', as, { js: true }); assert.deepEqual(p.files.map((f) => f.name.split('.').pop()), ['jsx', 'css', 'js', 'js']); assert.doesNotMatch(p.files.map((f) => f.text).join('\n'), /ts-nocheck|: HTMLElement|useRef</); }
  assert.throws(() => port('tabs', 'angular'), /--as takes react, vue/); assert.throws(() => port('no-such-part', 'react'), /No part called/);
});

test('markup is read as a browser reads it', () => {
  const shape = (h) => { const o = []; walk(readHtml(h), (n, up) => o.push(n.tag ? `${up?.tag || ''}>${n.tag}` : n.text)); return o.join(' '); };
  assert.equal(shape('<ul><li>a<li>b</ul>'), '>ul ul>li a ul>li b'); assert.equal(shape('<table><tr><td>1<td>2</table>'), '>table table>tbody tbody>tr tr>td 1 tr>td 2'); assert.equal(shape('<p>a<div>b</div>'), '>p a >div b'); assert.equal(shape('<svg><path d="M0"/><g/></svg>&amp;'), '>svg svg>path svg>g &');
});

test('a script is read to the last sign', () => {
  const back = (s) => readJs(s).map((x) => x.v).join(''); for (const s of ['a / b / c; x = /[/"]/g.test(`${`a${1}`}/`)', 'n++ / 2', 'of / 1e3', "'it\\'s' + \"b\"", '`${{ a: `}` }.a}`']) assert.equal(back(s), s);
  assert.deepEqual(readJs('x = a ? /b/ : c / d').filter((x) => x.t === 're').map((x) => x.v), ['/b/']); for (const c of all) for (const [, js] of c.html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) { assert.equal(back(js), js, c.id); pairs(readJs(js)); }
});

test('the files compile', { skip: !esbuild && 'esbuild is not here' }, async () => {
  const try_ = async (list, loader) => { for (const [id, text] of list) await esbuild.transform(text, { loader, jsx: 'preserve' }).catch((e) => assert.fail(`${id}: ${e.message}`)); };
  await try_(made.react.flatMap(([id, p]) => p.files.filter((f) => f.name.endsWith('.tsx')).map((f) => [id, f.text])), 'tsx'); await try_(made.solid.map((x) => [x[0], main(x)]), 'tsx'); await try_(made.element.map((x) => [x[0], main(x)]), 'js');
  await try_(made.react.flatMap(([id, p]) => p.files.filter((f) => f.name.endsWith('.ts')).map((f) => [id, f.text])), 'ts');
  await try_(made.vue.concat(made.svelte).map((x) => [x[0], (/<script[^>]*>([\s\S]*?)\n<\/script>/.exec(main(x)) || ['', ''])[1]]), 'js');
});

// Each of these was wrong once and could only be seen in a browser.
test('what a script looks for is what the markup is called', () => {
  const text = (as, id) => find(as, id).files.filter((f) => !f.name.startsWith('antislop')).map((f) => f.text).join('\n');
  assert.match(text('react', 'nav-buy'), /\[name=nav-buy-\$\{k\}\]/, 'a form keeps its field names'); assert.match(text('react', 'nav-buy'), /name="nav-buy-way"/);
  assert.match(text('react', 'shop-pick'), /name\.startsWith\(`\$\{id\}-c`\)/); assert.match(text('vue', 'find-live'), /'aria-activedescendant', `\$\{(?:id|copy)\}-o/); assert.match(text('vue', 'command-palette'), /`\$\{id\}-list`/);
  assert.doesNotMatch(text('react', 'shared-element'), /querySelector\('\.c-shelf'\)/, 'the element itself is not inside itself');
});

test('a radio group stays whole when React writes its names again, and a name cut out of an id is cut at the right place', () => {
  for (const as of ['react', 'vue']) for (const [id, p] of made[as]) assert.doesNotMatch(p.files.filter((f) => !f.name.startsWith('antislop')).map((f) => f.text).join('\n'), /\bfor \(const (\w+) of [^)]*\) \1\.name\s*\+?=|\b[a-z]\.name \+=/, `${id} as ${as} renames its radios`);
  for (const c of all) for (const [tag] of c.html.matchAll(/<input[^>]*type="?radio"?[^>]*>/g)) assert.match(tag, /\bname=/, `${c.id}: a radio without a name`);
  assert.match(find('react', 'icon-set').files.map((f) => f.text).join('\n'), /x\.id\.slice\(copy\.length \+ 1\)/);
});

test('spaces that can be seen or heard stay', () => {
  assert.match(main(['', find('react', 'btn-progress-text')]), /Keep <br/); assert.match(main(['', find('svelte', 'cards')]), /Save<span>\{' '\}The/);
  for (const as of ['svelte', 'solid']) assert.match(main(['', find(as, 'day-strip')]), /data-hours=\{'\{"0":/, `${as} does not read &quot; in an attribute`);
});

test('a part that waits for something starts once under StrictMode', () => {
  assert.match(main(['', find('react', 'hero-product-soft')]), /useEffect\(\(\) => soon\(\(\) => start\(/); assert.doesNotMatch(main(['', find('react', 'tabs')]), /soon/);
});

test('files are written once, and one that somebody edited is left alone', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ports-')); try {
    const both = ['tabs', 'acc-in'].map((id) => port(id, 'vue')); assert.match(savePorts(both, dir), /Wrote .*Tabs\.vue/); assert.deepEqual(readdirSync(dir).sort(), ['AccIn.vue', 'Tabs.vue', 'antislop-scope.js']);
    writeFileSync(join(dir, 'Tabs.vue'), 'mine'); assert.match(savePorts(both, dir), /Left .*Tabs\.vue as it is/); assert.equal(readFileSync(join(dir, 'Tabs.vue'), 'utf8'), 'mine');
    assert.equal(portText(both).match(/===== antislop-scope\.js/g).length, 1);
  } finally { rmSync(dir, { recursive: true }); }
});

test('from the command line: files where they are wanted, and a hint for a framework that is not in the list', () => {
  const cli = fileURLToPath(new URL('../skills/anti-slop-design-pro/scripts/cli.mjs', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'ports-')), run = (...a) => spawnSync(process.execPath, [cli, 'component', ...a], { encoding: 'utf8' }); try {
    assert.equal(run('tabs', '--as', 'react', '--js', '--out', dir).status, 0); assert.deepEqual(readdirSync(dir).sort(), ['Tabs.jsx', 'antislop-scope.js', 'tabs.css', 'tabs.script.js']);
    const no = run('tabs', '--as', 'Angular'); assert.notEqual(no.status, 0); assert.match(no.stdout + no.stderr, /For Angular take element/);
  } finally { rmSync(dir, { recursive: true }); }
});

test('words that can be edited keep no space of the layout around them', () => {
  for (const as of ['element', 'astro', 'vue', 'svelte']) assert.match(port('type-set', as).files.map((f) => f.text).join('\n'), /contenteditable="plaintext-only"[^>]*>Bread at seven, gone by nine</, as);
});
