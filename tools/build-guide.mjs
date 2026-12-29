// Builds the guide, wearing whichever look the reader picks: index.html, the first page of the site, and docs/guide/ with what is fetched only when wanted:
// one file of live parts for each chapter, and the trades. The pictures there are taken by build-thumbs.mjs.
// The engine itself runs in the page, so what it shows is what `direct` deals.
//   --artifact <folder>   the same guide for a claude.ai page: few files, WebP inside them, pictures/ beside it
import { build } from 'esbuild';
import { MAKE, DEFAULT_HERO } from '../skills/anti-slop-design-pro/scripts/lib/heroes.mjs';
import { MAKES, BUTTON_RULES, LEAVE, makeCss } from '../skills/anti-slop-design-pro/scripts/lib/makes.mjs';
import { sheet } from '../skills/anti-slop-design-pro/scripts/lib/sheet.mjs';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { shelves } from './shelves.mjs';
import { sitePages, headOf } from './site.mjs';
import { mark } from './brand.mjs';
import { components, withPictures } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

// Chapters follow the list. A part is shown once, in the first group that names it.
const all = components(), byId = new Map(all.map((c) => [c.id, c])), wall = JSON.parse(readFileSync(new URL('../docs/guide/wall.json', import.meta.url), 'utf8')), tone = new Map(wall.ids.map((id, i) => [id, wall.tone[i]]));
const GROUPS = shelves();
const FAMILIES = [['Where they arrive', ['first', 'headers', 'navbar', 'phonebar', 'moving', 'footers']], ['What they touch', ['buttons', 'controls', 'dropdowns', 'filters', 'forms', 'messages', 'waiting']], ['What you say', ['features', 'cards', 'asks', 'people', 'blocks', 'media', 'social']], ['What it feels like', ['finish', 'backgrounds', 'live', 'small', 'clocks']], ['What they work with', ['dashboards', 'data', 'chat', 'shop', 'accounts', 'pages']]].map(([n, l]) => [n, l.map((id) => GROUPS.find((g) => g.id === id))]);
{ const in_ = FAMILIES.flatMap((f) => f[1].map((g) => g?.id)), lost = GROUPS.filter((g) => !in_.includes(g.id)); if (lost.length || in_.includes(undefined)) throw new Error(`The guide's families and the list differ: ${lost.map((g) => g.id)}`); }
const here = new URL('./guide/', import.meta.url), read = (f) => readFileSync(new URL(f, here), 'utf8'), esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// Big pictures stay beside the page. The few that a part reads pixel by pixel travel with it: a browser will not let a page opened from disk read them.
const beside = (html, carry) => html.replace(/pictures\/((?:head-\d|jelly)\.webp)/g, (m, f) => { carry[`carried:${f}`] = withPictures(m); return `carried:${f}`; }).replace(/(["'(])pictures\/(?=[\w-]+\.(?:webp|mp4))/g, '$1../skills/anti-slop-design-pro/assets/pictures/');
const makes = `<p class="g-lead">${DEFAULT_HERO}</p><ol class="g-make">${MAKE.map(([a, b]) => `<li><h4>${a}</h4><p>${b.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/<(the thing)>/g, '&lt;$1&gt;')}</p></li>`).join('')}</ol>`;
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
const material = `<ul class="g-makes">${['flat', 'key', 'block', 'lacquer', 'glass', 'lit', 'moulded', 'metal'].map((id) => MAKES.find((m) => m.id === id)).map((m) => `<li class="${m.id}"><div class="g-bench"><div data-make="${m.id}">${SCENE[m.id]}</div></div><div><h4>${m.name}</h4><p>${m.says}</p><p><b>For</b> ${lower(m.use)}</p><p><b>Goes wrong:</b> ${lower(m.fails)}</p><button type="button" class="g-take" data-wear-make="${m.id}">Use it everywhere</button></div></li>`).join('')}</ul>
<h3>Every state, side by side</h3><p class="g-lead">In the look and the make you are wearing. The words stay readable in all of them, and you can tell them apart in a black and white print.</p><div class="g-live g-sheet">${sheetHtml}</div>
<h3>What holds for all of them</h3><ul class="g-holds">${BUTTON_RULES.map(([a, b, l]) => `<li><h4>${a}</h4><p>${b}${l ? ` <a href="${l}" target="_blank" rel="noopener" aria-label="Source: ${a}">Source</a>` : ''}</p></li>`).join('')}</ul><p class="g-lead">${LEAVE}</p>`;
// The library as shelves: a large picture first, the others in two rows beside it.
const shelf = (g) => `<section class="shelf" id="${g.id}" aria-labelledby="h-${g.id}"><header><h4 id="h-${g.id}">${g.name}</h4><p>${g.say}</p><div class="turn"><button type="button" class="all" aria-expanded="false" data-n="${g.ids.length}">All ${g.ids.length}</button><button type="button" class="ico" data-roll="-1" aria-label="Back along ${esc(g.name)}">${ic('M14.500 5.500 8 12l6.500 6.500')}</button><button type="button" class="ico" data-roll="1" aria-label="On along ${esc(g.name)}">${ic('M9.500 5.500 16 12l-6.500 6.500')}</button></div></header>
<ul class="rail">${g.ids.map((id, i) => `<li><a href="../parts/${g.id}.html#${id}" data-part="${id}"><img src="guide/${i ? 'p' : 'lead'}/${id}.avif" width="640" height="427" loading="lazy" decoding="async" alt=""><span>${esc(byId.get(id).title)}</span></a></li>`).join('')}</ul></section>`;
const parts = FAMILIES.map(([n, l]) => `<div class="family"><h3>${n}</h3>\n${l.map(shelf).join('\n')}</div>`).join('\n');
const index = `<nav class="where" aria-label="Kinds of part"><ul>${FAMILIES.map(([n, l]) => `<li><b>${n}</b><ul>${l.map((g) => `<li><a href="#${g.id}">${g.nav}<i>${g.ids.length}</i></a></li>`).join('')}</ul></li>`).join('')}</ul></nav>`;
const items = GROUPS.flatMap((g, k) => g.ids.map((id) => { const c = byId.get(id); return { id, t: c.title, u: c.use, n: c.not, m: c.motion, f: g.id, k: g.nav, g: k, c: tone.get(id) || [128, 128, 128] }; }));
const seen = (id) => `<img src="guide/p/${id}.avif" width="640" height="427" loading="lazy" decoding="async" alt="">`;
const buttonCss = (byId.get('buttons').html.match(/<style>[\s\S]*?<\/style>/) || [''])[0];

const js = (await build({ entryPoints: [new URL('app.mjs', here).pathname], bundle: true, write: false, format: 'iife', minify: true, target: 'es2022', define: { 'import.meta.url': '""' }, plugins: [{ name: 'no-disk', setup(b) { b.onResolve({ filter: /^node:/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'export const existsSync = () => false, readFileSync = () => "", dirname = () => "", join = dirname, fileURLToPath = dirname;' })); } }] })).outputFiles[0].text;
const page = read('page.html').replace('/*STYLE*/', () => read('frame.css') + read('style.css') + MAKES.map((m) => makeCss(m, `[data-make=${m.id}]`)).join('\n'))
  .replace('<!--PARTS-->', () => parts).replace('<!--INDEX-->', () => index).replace('<!--MATERIAL-->', () => buttonCss + material).replace('<!--MAKES-->', () => makes).replace('<!--HEAD-->', () => headOf({ path: '', title: `On Purpose: ${items.length} free UI parts and a design kit for AI agents`, say: `${items.length} working interface parts to copy, and a kit that helps Claude, Cursor and other AI agents design websites that do not look AI-made. Free, MIT.`, up: '../', kind: 'home' })).replace('<!--KINDS-->', () => GROUPS.map((g) => `<li><a href="../parts/${g.id}.html">${g.name}</a></li>`).join('')).replace('<!--MAKER-->', () => readFileSync(new URL('../docs/img/brand/mrchartist.svg', import.meta.url), 'utf8').match(/<g.*<\/g>/s)[0]).replaceAll('<!--MARK-->', () => `<svg viewBox="0 0 100 100" class="logo" aria-hidden="true">${mark({ small: true, chosen: 'var(--accent)' })}</svg>`).replaceAll('<!--COUNT-->', String(items.length)).replace(/<!--PART ([\w-]+)-->/g, (m, id) => seen(id))
  .replace('<!--ITEMS-->', () => `<script type="application/json" id="items">${JSON.stringify({ across: wall.across, size: wall.size, order: wall.ids, items }).replaceAll('</', '<\\/')}</script>`).replace('/*SCRIPT*/', () => js.replace(/<\/script/g, '<\\/script'));
// Written as if it stood in docs/, where its files are; the first page of the site stands one step up.
const up = (t) => t.replaceAll('../skills/', 'skills/').replaceAll('../docs/', 'docs/').replaceAll('../site.webmanifest', 'site.webmanifest').replace(/(["'(`])(guide|img)\//g, '$1docs/$2/').replace(/(["'(`])\.\.\/(parts\/|index\.html)/g, '$1$2');
const files = { 'guide.html': page, 'guide/world.js': `window.guideWorld(${readFileSync(new URL('../skills/anti-slop-design-pro/assets/world.json', import.meta.url), 'utf8').trim()});\n` };
for (const g of GROUPS) { const carry = {}, own = Object.fromEntries(g.ids.map((id) => [id, beside(byId.get(id).html, carry)])); files[`guide/parts-${g.id}.js`] = `window.guideParts(${JSON.stringify(g.id)},${JSON.stringify(own)},${JSON.stringify(carry)});\n`; }

const root = new URL('../', import.meta.url), docs = new URL('docs/', root), art = process.argv.indexOf('--artifact');
if (art > 0) {
  // One file of pictures for each chapter, because a page there may not have a thousand files, and no AVIF.
  const { default: sharp } = await import('sharp'), { fileURLToPath, pathToFileURL } = await import('node:url'), out = pathToFileURL(`${process.argv[art + 1]}/`), pic = (id) => fileURLToPath(new URL(`guide/p/${id}.avif`, docs)); mkdirSync(new URL('guide/', out), { recursive: true });
  for (const g of GROUPS) files[`guide/pics-${g.id}.js`] = `window.guidePics(${JSON.stringify(Object.fromEntries(await Promise.all(g.ids.map(async (id) => [id, (await sharp(pic(id)).resize(560).webp({ quality: 62 }).toBuffer()).toString('base64')]))))});\n`;
  await sharp(fileURLToPath(new URL('guide/wall.avif', docs))).webp({ quality: 62 }).toFile(fileURLToPath(new URL('guide/wall.webp', out)));
  const near = (t) => t.replace(/href="\.\.\/parts\/([\w-]+)\.html"/g, 'href="#$1"').replace(/<link rel="manifest"[^>]*>\n?/, '').replaceAll('../docs/img/', 'img/').replace(/href="\.\.\/parts\/[\w-]+\.html#([\w-]+)"/g, 'href="#part-$1"').replaceAll('../skills/anti-slop-design-pro/assets/pictures/', 'pictures/').replace(/src="guide\/(?:p|lead)\//g, 'data-p="').replaceAll('.avif\" width', '\" width').replaceAll('guide/wall.avif', 'guide/wall.webp').replace('<html lang=\"en\"', '<html lang=\"en\" data-packed');
  for (const [f, t] of Object.entries(files)) writeFileSync(new URL(f === 'guide.html' ? 'index.html' : f, out), near(t)); console.log(`wrote ${Object.keys(files).length + 1} files`);
} else {
  const want = Object.fromEntries(Object.entries(files).map(([f, t]) => f === 'guide.html' ? ['index.html', up(t)] : [`docs/${f}`, t.replaceAll('../skills/', 'skills/')])); Object.assign(want, sitePages({ shelves: GROUPS, families: FAMILIES, part: (id) => byId.get(id) }));
  const gone = (dir, own) => readdirSync(new URL(dir, root)).filter((f) => own.test(f) && !want[dir + f]).map((f) => dir + f); mkdirSync(new URL('parts/', root), { recursive: true });
  const old = [...gone('docs/guide/', /^parts-.*\.js$/), ...gone('parts/', /\.html$/)];
  if (process.argv.includes('--check')) { for (const f of old) { console.error(`${f} belongs to nothing any more: npm run build`); process.exitCode = 1; } for (const [f, t] of Object.entries(want)) { let was = ''; try { was = readFileSync(new URL(f, root), 'utf8'); } catch { /* none yet */ } if (was !== t) { console.error(`${f} is out of date: npm run build`); process.exitCode = 1; } } } else {
    for (const f of old) rmSync(new URL(f, root)); for (const [f, t] of Object.entries(want)) writeFileSync(new URL(f, root), t);
    const none = items.filter((i) => !existsSync(new URL(`guide/p/${i.id}.avif`, docs))); console.log(`wrote index.html, ${items.length} parts, ${Math.round(want['index.html'].length / 1024)} KB, and ${Object.keys(want).length - 1} other files${none.length ? `; no picture yet of ${none.length}: node tools/build-thumbs.mjs` : ''}`);
  }
}
