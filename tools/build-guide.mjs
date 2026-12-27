// Builds docs/guide.html: the guide to colour, type, parts and motion, wearing whichever look the reader picks.
// The engine itself runs in the page, so what it shows is what `direct` deals.
import { build } from 'esbuild';
import { MAKE, DEFAULT_HERO } from '../skills/anti-slop-design-pro/scripts/lib/heroes.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { components, withPictures } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

const GROUPS = [
  ['first', 'First screens', 'A real thing, close up, and a few words that know where to stand. Fourteen ideas are in the kit; these eleven work. The pictures are photographs, museum objects and one planet, all free to use.', ['hero-peak', 'hero-cast', 'hero-ring', 'hero-field', 'hero-drift', 'hero-painting', 'hero-objects', 'hero-planet', 'hero-strips', 'hero-gallop', 'hero-ask']],
  ['buttons', 'Buttons', 'A button is a promise about what happens next. One main action in a view, named by its result; the rest step back.', ['buttons', 'split-button', 'hold-to-confirm', 'toast-undo']],
  ['navbar', 'Navbar', 'It answers two questions, where am I and where can I go, and then gets out of the way. Few links, in words people would say.', ['nav-site', 'nav-big-menu', 'nav-side', 'nav-thumb', 'nav-path', 'nav-contents', 'tabs', 'menu', 'command-palette', 'footer']],
  ['forms', 'Forms', 'Every field costs people. Ask for less, keep what they typed, and say what is wrong where it is wrong.', ['field', 'choice', 'pick-one', 'slot-picker', 'live-answer', 'drop-file', 'steps-form', 'dialog-sheet']],
  ['blocks', 'Blocks', 'The shape of a block comes from what is in it. A price list is a list, a comparison is a table, a place is a map.', ['cards', 'rows', 'plans', 'figures', 'voices', 'photo-story', 'compare-wipe', 'marked-up', 'day-strip', 'sort-table', 'disclosure', 'notice', 'empty', 'loading']],
  ['live', 'Things that move for a reason', 'Whole behaviours, ready to take.', ['stage', 'shared-element', 'reorder-list', 'type-acts', 'answer-stream', 'review-change']],
];
const all = components(), used = new Set(GROUPS.flatMap((g) => g[3])), rest = all.filter((c) => !used.has(c.id)); if (rest.length) GROUPS.at(-1)[3].push(...rest.map((c) => c.id));
const here = new URL('./guide/', import.meta.url), read = (f) => readFileSync(new URL(f, here), 'utf8');
// Big pictures stay beside the page. The two that the page draws over have to travel inside it: a browser will not let a page opened from disk read them.
const beside = (html) => html.replace(/pictures\/(?:head-\d|jelly)\.webp/g, (m) => withPictures(m)).replace(/(["'(])pictures\/(?=[\w-]+\.webp)/g, '$1../skills/anti-slop-design-pro/assets/pictures/');
// The page has its own h1, so theirs step down.
const inside = (c) => (c.id.startsWith('hero-') ? beside(c.html).replace(/<(\/?)h1/g, '<$1h4').replace(/\bh1\b/g, 'h4').replace(/100svh/g, 'calc(100svh - 3.2rem)') : c.html);
const makes = `<h3>Make one nobody has</h3><p class="g-lead">${DEFAULT_HERO}</p><ol class="g-make">${MAKE.map(([a, b]) => `<li><h4>${a}</h4><p>${b.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/<(the thing)>/g, '&lt;$1&gt;')}</p></li>`).join('')}</ol>`;
const chapter = ([id, name, say, ids]) => { const have = ids.map((i) => all.find((c) => c.id === i)).filter(Boolean); return `<section class="g-chapter" id="${id}"><header><h2>${name}</h2><p>${say}</p></header>
${have.map((c) => `<article class="g-part${c.id.startsWith('hero-') ? ' g-whole' : ''}" id="part-${c.id}"><div class="g-note"><h3>${c.title}</h3><p>For ${c.use}.</p><p><b>Not for</b> ${c.not}.</p><p><b>Moves:</b> ${c.motion}.</p><button type="button" class="g-take" data-take="antislop component ${c.id}">Copy the command</button></div><div class="g-live">
${inside(c)}</div></article>`).join('\n')}</section>`; }, parts = GROUPS.slice(1).map(chapter).join('\n'), first = chapter(GROUPS[0]).replace(/<\/section>$/, () => makes + '</section>');
const js = (await build({ entryPoints: [new URL('app.mjs', here).pathname], bundle: true, write: false, format: 'iife', minify: true, target: 'es2022', plugins: [{ name: 'no-disk', setup(b) { b.onResolve({ filter: /^node:/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'export const existsSync = () => false, readFileSync = () => "";' })); } }] })).outputFiles[0].text;
const page = read('page.html').replace('/*STYLE*/', () => read('style.css')).replace('<!--FIRST-->', () => first).replace('<!--PARTS-->', () => parts).replace('/*SCRIPT*/', () => js.replace(/<\/script/g, '<\\/script'));
const to = new URL('../docs/guide.html', import.meta.url);
if (process.argv.includes('--check')) { let was = ''; try { was = readFileSync(to, 'utf8'); } catch { /* none yet */ } if (was !== page) { console.error('docs/guide.html is out of date: npm run build'); process.exitCode = 1; } } else { writeFileSync(to, page); console.log(`wrote docs/guide.html, ${all.length} parts, ${Math.round(page.length / 1024)} KB`); }
