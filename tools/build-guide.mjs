// Builds docs/guide.html: the guide to colour, type, parts and motion, wearing whichever look the reader picks.
// The engine itself runs in the page, so what it shows is what `direct` deals.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { components } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

const GROUPS = [
  ['buttons', 'Buttons', 'A button is a promise about what happens next. One main action in a view, named by its result; the rest step back.', ['buttons', 'split-button', 'hold-to-confirm', 'toast-undo']],
  ['navbar', 'Navbar', 'It answers two questions, where am I and where can I go, and then gets out of the way. Few links, in words people would say.', ['nav-site', 'nav-big-menu', 'nav-side', 'nav-thumb', 'nav-path', 'nav-contents', 'tabs', 'menu', 'command-palette', 'footer']],
  ['forms', 'Forms', 'Every field costs people. Ask for less, keep what they typed, and say what is wrong where it is wrong.', ['field', 'choice', 'pick-one', 'slot-picker', 'live-answer', 'drop-file', 'steps-form', 'dialog-sheet']],
  ['blocks', 'Blocks', 'The shape of a block comes from what is in it. A price list is a list, a comparison is a table, a place is a map.', ['cards', 'rows', 'plans', 'figures', 'voices', 'photo-story', 'compare-wipe', 'marked-up', 'day-strip', 'sort-table', 'disclosure', 'notice', 'empty', 'loading']],
  ['live', 'Things that move for a reason', 'Whole behaviours, ready to take.', ['stage', 'shared-element', 'reorder-list', 'type-acts', 'answer-stream', 'review-change']],
];
const all = components(), used = new Set(GROUPS.flatMap((g) => g[3])), rest = all.filter((c) => !used.has(c.id)); if (rest.length) GROUPS.at(-1)[3].push(...rest.map((c) => c.id));
const here = new URL('./guide/', import.meta.url), read = (f) => readFileSync(new URL(f, here), 'utf8');
const parts = GROUPS.map(([id, name, say, ids]) => { const have = ids.map((i) => all.find((c) => c.id === i)).filter(Boolean); return `<section class="g-chapter" id="${id}"><header><h2>${name}</h2><p>${say}</p></header>
${have.map((c) => `<article class="g-part" id="part-${c.id}"><div class="g-note"><h3>${c.title}</h3><p>For ${c.use}.</p><p><b>Not for</b> ${c.not}.</p><p><b>Moves:</b> ${c.motion}.</p><button type="button" class="g-take" data-take="antislop component ${c.id}">Copy the command</button></div><div class="g-live">
${c.html}</div></article>`).join('\n')}</section>`; }).join('\n');
const js = (await build({ entryPoints: [new URL('app.mjs', here).pathname], bundle: true, write: false, format: 'iife', minify: true, target: 'es2022', plugins: [{ name: 'no-disk', setup(b) { b.onResolve({ filter: /^node:/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'export const existsSync = () => false, readFileSync = () => "";' })); } }] })).outputFiles[0].text;
const page = read('page.html').replace('/*STYLE*/', () => read('style.css')).replace('<!--PARTS-->', () => parts).replace('/*SCRIPT*/', () => js.replace(/<\/script/g, '<\\/script'));
const to = new URL('../docs/guide.html', import.meta.url);
if (process.argv.includes('--check')) { let was = ''; try { was = readFileSync(to, 'utf8'); } catch { /* none yet */ } if (was !== page) { console.error('docs/guide.html is out of date: npm run build'); process.exitCode = 1; } } else { writeFileSync(to, page); console.log(`wrote docs/guide.html, ${all.length} parts, ${Math.round(page.length / 1024)} KB`); }
