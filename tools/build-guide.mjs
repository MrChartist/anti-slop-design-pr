// Builds docs/guide.html: the guide to colour, type, parts and motion, wearing whichever look the reader picks.
// The engine itself runs in the page, so what it shows is what `direct` deals.
import { build } from 'esbuild';
import { MAKE, DEFAULT_HERO } from '../skills/anti-slop-design-pro/scripts/lib/heroes.mjs';
import { MAKES, BUTTON_RULES, LEAVE, makeCss } from '../skills/anti-slop-design-pro/scripts/lib/makes.mjs';
import { sheet } from '../skills/anti-slop-design-pro/scripts/lib/sheet.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { components, withPictures } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

const GROUPS = [
  ['first', 'First screens', 'A real thing, close up, and a few words that know where to stand. Fourteen ideas are in the kit; these eleven work. The pictures are photographs, museum objects and one planet, all free to use.', ['hero-peak', 'hero-cast', 'hero-ring', 'hero-field', 'hero-drift', 'hero-painting', 'hero-objects', 'hero-planet', 'hero-strips', 'hero-gallop', 'hero-ask']],
  ['finish', 'The finish', 'What everything is made of. Glass where there is something worth seeing behind it, soft touch where hands go all day, light where something is alive. One light for the whole page.', ['glass-set', 'soft-set', 'lit-set']],
  ['buttons', 'Buttons', 'A button is a promise about what happens next. One main action in a view, named by its result; the rest step back.', ['buttons', 'go-button', 'split-button', 'thumb-switch', 'tool-row', 'dial', 'status-chip', 'work-mark', 'plus-actions', 'hold-to-confirm', 'toast-undo']],
  ['navbar', 'Navbar', 'It answers two questions, where am I and where can I go, and then gets out of the way. Few links, in words people would say.', ['nav-site', 'nav-grows', 'nav-pill', 'nav-morph', 'nav-big-menu', 'nav-index', 'nav-search', 'nav-side', 'nav-thumb', 'nav-one', 'nav-sheet', 'nav-levels', 'nav-path', 'nav-contents', 'tabs', 'menu', 'command-palette']],
  ['dropdowns', 'Dropdowns', 'A dropdown hides things, so it has to earn that: open at once, where the hand is, on the line that matters, and give the place back when it shuts. Five lines or fewer? Show them instead.', ['drop-levels', 'drop-picture', 'drop-who', 'drop-panel', 'drop-press']],
  ['forms', 'Forms', 'Every field costs people. Ask for less, keep what they typed, and say what is wrong where it is wrong.', ['field', 'choice', 'pick-one', 'slot-picker', 'live-answer', 'drop-file', 'steps-form', 'dialog-sheet']],
  ['filters', 'Filters', 'A filter is a question, so ask it in words people use, say how many are behind each answer before they press, and never leave them with nothing and no way back.', ['find-chips', 'find-sentence', 'find-panel', 'find-sort']],
  ['blocks', 'Blocks', 'The shape of a block comes from what is in it. A price list is a list, a comparison is a table, a place is a map.', ['cards', 'rows', 'plans', 'figures', 'photo-story', 'marked-up', 'day-strip', 'sort-table', 'disclosure', 'notice', 'empty']],
  ['waiting', 'Waiting', 'Nobody minds waiting as much as not knowing. Show the thing that is coming, not grey boxes; say how long in round numbers; and when it goes wrong say so, keep what they did, and offer the next step.', ['wait-picture', 'wait-far', 'wait-order', 'wait-offline', 'loading']],
  ['asks', 'Cards that ask', 'One card, one ask. The best ones let people do the thing right there: sit down, make it, tear it off, write back. Say how much it takes and when they will hear from you.', ['ask-table', 'ask-ticket', 'ask-number', 'ask-minutes', 'ask-phone', 'ask-letter']],
  ['features', 'Cards that show', 'Three boxes with an icon, a word and two lines say nothing. Show the one thing: let people do it, look into it, count it, or follow it through a day.', ['feature-close', 'feature-works', 'feature-day', 'feature-count', 'feature-list', 'compare-wipe']],
  ['people', 'People', 'Nobody needs a grid of round heads with job titles. Say what each one is good for, when they are there, and how to reach them. Real photographs of real work, or none.', ['team-picture', 'team-ask', 'team-one', 'team-today', 'voices']],
  ['footers', 'Footers', 'People who reach the end did not find it, or want more. Give them the way to a person, the full list, a question that is really read, or a name to remember. Not forty links in grey.', ['footer', 'foot-place', 'foot-question', 'foot-all', 'foot-word']],
  ['backgrounds', 'Backgrounds', 'A soft cloud of two colours is behind every page nobody thought about. A ground should come from what the page is about, be drawn from your own colours, and leave the words alone. One to a page.', ['ground-contour', 'ground-paper', 'ground-sky', 'ground-cloth', 'ground-dots', 'ground-graph', 'ground-letters']],
  ['clocks', 'Clocks', 'Every phone shows the time already. A clock earns its place when it says something a phone does not: how much light is left, who is awake, how long until the doors open.', ['clock-daylight', 'clock-world', 'clock-timer', 'clock-until', 'clock-faces', 'clock-flap', 'clock-digits', 'clock-words', 'clock-hours', 'clock-stopwatch', 'clock-segments', 'clock-sundial']],
  ['live', 'Things that move for a reason', 'Whole behaviours, ready to take.', ['stage', 'shared-element', 'reorder-list', 'type-acts', 'answer-stream', 'review-change']],
];
const all = components(), used = new Set(GROUPS.flatMap((g) => g[3])), rest = all.filter((c) => !used.has(c.id)); if (rest.length) GROUPS.at(-1)[3].push(...rest.map((c) => c.id));
const here = new URL('./guide/', import.meta.url), read = (f) => readFileSync(new URL(f, here), 'utf8');
// Big pictures stay beside the page. The two that the page draws over have to travel inside it: a browser will not let a page opened from disk read them.
const beside = (html) => html.replace(/pictures\/(?:head-\d|jelly)\.webp/g, (m) => withPictures(m)).replace(/(["'(])pictures\/(?=[\w-]+\.webp)/g, '$1../skills/anti-slop-design-pro/assets/pictures/');
// The page has its own h1, so theirs step down.
const inside = (c) => (c.id.startsWith('hero-') ? beside(c.html).replace(/<(\/?)h1/g, '<$1h4').replace(/\bh1\b/g, 'h4').replace(/100svh/g, 'calc(100svh - 3.2rem)') : beside(c.html));
const makes = `<h3>Make one nobody has</h3><p class="g-lead">${DEFAULT_HERO}</p><ol class="g-make">${MAKE.map(([a, b]) => `<li><h4>${a}</h4><p>${b.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/<(the thing)>/g, '&lt;$1&gt;')}</p></li>`).join('')}</ol>`;
// Each material where it belongs, doing a real job, in the colours being worn.
const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, btn = (level, word, name = '') => `<button class="c-btn ${level}" type="button"${name ? ` aria-label="${name}"` : ''}><span class="face">${word}</span></button>`;
const seg = (id, words, on = 0) => `<span class="g-seg" role="radiogroup" aria-label="${id}">${words.map((w, i) => `<label><input type="radio" name="seg-${id}"${i === on ? ' checked' : ''}><span>${w}</span></label>`).join('')}</span>`;
const SCENE = {
  flat: `${btn('main', 'Keep my seat')}${btn('second', 'See the hall')}`,
  key: `${seg('When', ['Dates', 'Months', 'Flexible'])}<span class="g-row">${btn('second icon', ic('M12 15V4M8 7.500 12 3.500l4 4M5 12v8h14v-8'), 'Share')}${btn('second', 'Save draft')}${btn('main', 'Publish')}</span>`,
  block: `<span class="g-till">${['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((n) => btn('second', n)).join('')}</span>${btn('main', 'Take ₹350')}`,
  lacquer: `${seg('Plan', ['Free', 'Monthly', 'Yearly'], 1)}<span class="g-row">${btn('main', 'Start on Monday')}${btn('second', 'Compare them')}</span>`,
  lit: `${btn('main', 'Go on air')}`,
  moulded: `<span class="g-row">${btn('second icon', ic('M18 6v12L9 12zM6.500 6v12'), 'Back')}${btn('main icon', ic('M8 5.500v13L19 12z'), 'Play')}${btn('second icon', ic('M6 6v12l9-6zM17.500 6v12'), 'Next')}</span>`,
  metal: `<span class="g-row">${btn('main icon', ic('M12 4v8M7 6.500a8 8 0 1 0 10 0'), 'Power')}${btn('second', 'Low cut')}${btn('second', 'Phase')}</span>`,
  glass: `<span class="g-row">${btn('main', 'Walk this field')}${btn('second', 'Where is it?')}${btn('second icon', ic('M12 20S4.500 15.500 4.500 9.800A4 4 0 0 1 12 7.800a4 4 0 0 1 7.500 2C19.500 15.500 12 20 12 20z'), 'Keep it')}</span>`,
};
// The button styles are already in the page with the part itself, so only the table's own come along.
const table = sheet(), sheetHtml = `<style>${table.slice(table.indexOf('.c-states{'))}`;
const lower = (x) => x.replace(/^./, (c) => c.toLowerCase());
const material = `<h3>What is it made of?</h3><p class="g-lead">Press them. Each is a few lines of CSS worked out from the colours you are wearing, so none of them brings its own; the corners here are the ones it suits. Pick one and every button in this guide follows.</p><ul class="g-makes">${['flat', 'key', 'block', 'lacquer', 'glass', 'lit', 'moulded', 'metal'].map((id) => MAKES.find((m) => m.id === id)).map((m) => `<li class="${m.id}"><div class="g-bench"><div data-make="${m.id}">${SCENE[m.id]}</div></div><div><h4>${m.name}</h4><p>${m.says}</p><p><b>For</b> ${lower(m.use)}</p><p><b>Goes wrong:</b> ${lower(m.fails)}</p><button type="button" class="g-take" data-wear-make="${m.id}">Use it everywhere</button></div></li>`).join('')}</ul>
<h3>Every state, side by side</h3><p class="g-lead">In the look and the make you are wearing. The words stay readable in all of them, and you can tell them apart in a black and white print.</p><div class="g-live g-sheet">${sheetHtml}</div>
<h3>What holds for all of them</h3><ul class="g-holds">${BUTTON_RULES.map(([a, b, l]) => `<li><h4>${a}</h4><p>${b}${l ? ` <a href="${l}" target="_blank" rel="noopener" aria-label="Source: ${a}">Source</a>` : ''}</p></li>`).join('')}</ul><p class="g-lead">${LEAVE}</p>`;
const marks = `<div class="g-marks" role="group" aria-label="Mark the place with">${[['block', 'A block'], ['pill', 'Behind the icon'], ['tag', 'Behind the word'], ['arch', 'An arch'], ['line', 'A line'], ['word', 'Only its word']].map(([v, t], i) => `<button type="button" data-mark-to="${v}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
const chapter = ([id, name, say, ids]) => { const have = ids.map((i) => all.find((c) => c.id === i)).filter(Boolean); return `<section class="g-chapter" id="${id}"><header><h2>${name}</h2><p>${say}</p></header>${id === 'buttons' ? material : ''}
${have.map((c) => `<article class="g-part${/^hero-|-set$/.test(c.id) ? ' g-whole' : ''}" id="part-${c.id}"><div class="g-note"><h3>${c.title}</h3><p>For ${c.use}.</p><p><b>Not for</b> ${c.not}.</p><p><b>Moves:</b> ${c.motion}.</p><button type="button" class="g-take" data-take="antislop component ${c.id}">Copy the command</button></div><div class="g-live">
${c.id === 'nav-thumb' ? marks : ''}${inside(c)}</div></article>`).join('\n')}</section>`; }, parts = GROUPS.slice(1).map(chapter).join('\n'), first = chapter(GROUPS[0]).replace(/<\/section>$/, () => makes + '</section>');
const js = (await build({ entryPoints: [new URL('app.mjs', here).pathname], bundle: true, write: false, format: 'iife', minify: true, target: 'es2022', plugins: [{ name: 'no-disk', setup(b) { b.onResolve({ filter: /^node:/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'export const existsSync = () => false, readFileSync = () => "";' })); } }] })).outputFiles[0].text;
const page = read('page.html').replace('/*STYLE*/', () => read('style.css') + MAKES.map((m) => makeCss(m, `[data-make=${m.id}]`)).join('\n')).replace('<!--FIRST-->', () => first).replace('<!--PARTS-->', () => parts).replace('/*SCRIPT*/', () => js.replace(/<\/script/g, '<\\/script'));
const to = new URL('../docs/guide.html', import.meta.url);
if (process.argv.includes('--check')) { let was = ''; try { was = readFileSync(to, 'utf8'); } catch { /* none yet */ } if (was !== page) { console.error('docs/guide.html is out of date: npm run build'); process.exitCode = 1; } } else { writeFileSync(to, page); console.log(`wrote docs/guide.html, ${all.length} parts, ${Math.round(page.length / 1024)} KB`); }
