// Builds the site, wearing whichever look the reader picks: index.html, learn.html, a page for every kind of part in parts/, and docs/guide/ with the one
// style sheet and script they share and what is fetched only when wanted: the live parts of each kind, and the trades. The pictures there are taken by build-thumbs.mjs.
// The engine itself runs in the page, so what it shows is what `direct` deals.
//   --artifact <folder>   the same guide for a claude.ai page: few files, WebP inside them, pictures/ beside it
import { build } from 'esbuild';
import { MAKE, DEFAULT_HERO } from '../skills/anti-slop-design-pro/scripts/lib/heroes.mjs';
import { MAKES, BUTTON_RULES, LEAVE, makeCss } from '../skills/anti-slop-design-pro/scripts/lib/makes.mjs';
import { sheet } from '../skills/anti-slop-design-pro/scripts/lib/sheet.mjs';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { ROOM, shelves } from './shelves.mjs';
import { sitePages, headOf } from './site.mjs';
import { ICON, bar, foot, windows } from './guide/shell.mjs';
import { OWN, deal } from './guide/looks.mjs';
import { fileURLToPath } from 'node:url';
import { tokensCss } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { components, withPictures } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

// Chapters follow the list. A part is shown once, in the first group that names it.
const all = components(), byId = new Map(all.map((c) => [c.id, c])), wall = JSON.parse(readFileSync(new URL('../docs/guide/wall.json', import.meta.url), 'utf8')), tone = new Map(wall.ids.map((id, i) => [id, wall.tone[i]]));
const GROUPS = shelves();
const FAMILIES = [['Where they arrive', ['first', 'headers', 'navbar', 'phonebar', 'moving', 'footers']], ['What they touch', ['buttons', 'controls', 'dropdowns', 'filters', 'forms', 'messages', 'waiting']], ['What you say', ['features', 'cards', 'asks', 'people', 'blocks', 'media', 'social']], ['What it feels like', ['finish', 'backgrounds', 'live', 'small', 'clocks']], ['What they work with', ['dashboards', 'data', 'chat', 'shop', 'accounts', 'pages']]].map(([n, l]) => [n, l.map((id) => GROUPS.find((g) => g.id === id))]);
{ const in_ = FAMILIES.flatMap((f) => f[1].map((g) => g?.id)), lost = GROUPS.filter((g) => !in_.includes(g.id)); if (lost.length || in_.includes(undefined)) throw new Error(`The guide's families and the list differ: ${lost.map((g) => g.id)}`); }
const here = new URL('./guide/', import.meta.url), read = (f) => readFileSync(new URL(f, here), 'utf8'), esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// Big pictures stay beside the page. The few that a part reads pixel by pixel travel with it: a browser will not let a page opened from disk read them.
const beside = (html, carry) => html.replace(/pictures\/((?:head-\d|jelly)\.webp)/g, (m, f) => { carry[`carried:${f}`] = withPictures(m); return `carried:${f}`; }).replace(/(["'(])pictures\/(?=[\w-]+\.(?:webp|mp4))/g, '$1skills/anti-slop-design-pro/assets/pictures/');
// The steps to a first screen are shown on one, being made: nine states of the same room.
const SHOTS = 'skills/anti-slop-design-pro/assets/pictures/', shot = (f, w, h, more = '') => `<img src="${SHOTS}${f}.webp" width="${w}" height="${h}" loading="lazy" alt=""${more}>`;
const layers = `<div class="b-sheet">${shot('peak', 1920, 1281, ' class="b-all"')}</div><div class="b-sheet"><b class="b-word">Kirkjufell</b></div><div class="b-sheet">${shot('peak-front', 1920, 641, ' class="b-front"')}</div>`;
const turnBy = (key, what) => `<div class="turn"><button type="button" class="ico" data-${key}="-1" aria-label="The ${what} before">${ICON.back}</button><button type="button" class="ico" data-${key}="1" aria-label="The next ${what}">${ICON.on}</button></div>`;
const makes = `<div class="room l-build" id="build" data-step="9" role="img" aria-label="One first screen, at the step below">
<div class="b-world" aria-hidden="true"><div class="b-3d">${layers}</div></div>
<div class="b-phone" aria-hidden="true"><div class="b-3d">${layers}</div></div>
<p class="b-true" aria-hidden="true"><span>Six days on foot, and <em>one mountain</em> that stands on its own reflection.</span></p>
<div class="b-find" aria-hidden="true">${['place-17', 'place-23', 'peak', 'place-12', 'place-24'].map((p) => `<img data-src="${SHOTS}${p}.webp" width="1920" height="1290" alt="">`).join('')}</div>
<div class="b-three" aria-hidden="true">${['hero-peak', 'hero-quiet-type', 'hero-ask'].map((p) => `<span data-thumb="${p}"></span>`).join('')}</div>
<div class="b-line" aria-hidden="true"><span>Six days on foot, sleeping in farmhouses.</span><i>See the walks</i></div>
<div class="b-none" aria-hidden="true"><i>Now in version 2.0</i><b>Everything your team needs, in one place</b><span>The platform that helps modern teams do more with less.</span><p><u>Get started</u><u>Learn more</u></p><small><s>Logo</s><s>Logo</s><s>Logo</s><s>Logo</s><s>Logo</s></small></div>
</div>
<label class="b-near" id="b-near" hidden><span>Come nearer</span><input type="range" min="0" max="100" value="0"></label>
<div class="l-say l-steps"><ol id="steps">${MAKE.map(([a, b], i) => `<li${i === 8 ? '' : ' hidden'}><h3>${i + 1}. ${a}</h3><p>${b.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/<(the thing)>/g, '&lt;$1&gt;')}</p></li>`).join('')}<li hidden><h3>When nobody chose</h3><p>${DEFAULT_HERO}</p></li></ol><div class="l-do"><button type="button" class="go second" id="nobody" aria-pressed="false">When nobody chose</button><button type="button" class="go" id="from-none">Build it from nothing</button><span id="step-n">9 of 9</span>${turnBy('step', 'step')}</div></div>`;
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
const MATS = ['flat', 'key', 'block', 'lacquer', 'glass', 'lit', 'moulded', 'metal'].map((id) => MAKES.find((m) => m.id === id));
const material = `<div class="room l-bench" id="bench">${MATS.map((m) => `<div class="l-make ${m.id}" data-for="${m.id}"${m.id === 'glass' ? '' : ' hidden'}>${m.id === 'glass' ? shot('poppies', 1920, 1157) : ''}<div data-make="${m.id}">${SCENE[m.id]}</div></div>`).join('')}</div>
<div class="l-mats" id="mats" role="group" aria-label="Materials">${MATS.map((m) => `<button type="button" data-mat="${m.id}" aria-pressed="${m.id === 'glass'}"><i data-make="${m.id}"><i></i></i><span>${m.name}</span></button>`).join('')}</div>
<div class="l-say"><div><h3 id="make-name"></h3><p id="make-text" aria-live="polite"></p></div><div class="l-do"><div class="by" id="make-face" role="group" aria-label="About this material"><button type="button" aria-pressed="true" data-says="says">What it is</button><button type="button" aria-pressed="false" data-says="use">For</button><button type="button" aria-pressed="false" data-says="fails">Goes wrong</button></div><button type="button" class="go" id="make-wear">Use it everywhere</button></div></div>
<div class="l-more"><button type="button" class="go second" aria-expanded="false" aria-controls="states">Every state, side by side</button><button type="button" class="go second" aria-expanded="false" aria-controls="how-buttons">What holds for all of them</button></div>
<div class="room l-states" id="states" hidden><p>In the look and the make you are wearing. The words stay readable in all of them, and you can tell them apart in a black and white print.</p>${sheetHtml}</div>
<ul class="l-plates" id="how-buttons" hidden>${BUTTON_RULES.map(([a, b, l]) => `<li><h3>${a}</h3><p>${b}</p>${l ? `<a href="${l}" target="_blank" rel="noopener" aria-label="Source: ${a}">Source</a>` : ''}</li>`).join('')}<li><h3>The ones to leave</h3><p>${LEAVE.replace(/^The ones to leave: a/, 'A')}</p></li></ul>`;
// One part of each kind runs on the first page and at the top of its own page: the one that shows best, whole, at any width.
const shows = (g) => g.show;
const strip = FAMILIES.flatMap((f) => f[1]).map((g) => `<li><a href="parts/${g.id}.html" data-kind="${g.id}" data-shows="${shows(g)}"><img src="docs/guide/p/${shows(g)}.avif" width="640" height="427" loading="lazy" decoding="async" alt=""><span>${g.nav}</span></a></li>`).join('');
const kindOf = (id) => GROUPS.find((g) => g.ids.includes(id)).id, room = ROOM.map((ids, r) => `<ul class="ring" data-ring="${r}">${ids.map((id, i) => `<li style="--i:${i}"><a href="parts/${kindOf(id)}.html#part-${id}" data-part="${id}" draggable="false"><img ${i < 3 || i > ids.length - 3 ? 'src' : 'data-src'}="docs/guide/room/${id}.avif" width="960" height="640" decoding="async" draggable="false" alt=""><span>${byId.get(id).title}</span></a></li>`).join('')}</ul>`).join('');
const items = GROUPS.flatMap((g, k) => g.ids.map((id) => { const c = byId.get(id); return { id, t: c.title, u: c.use, n: c.not, m: c.motion, f: g.id, k: g.nav, g: k, c: tone.get(id) || [128, 128, 128] }; }));
const buttonCss = (byId.get('buttons').html.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
const PHONES = [['tides', 'Tides', 'The day is a sea level. Drag along it and the water follows.'], ['cabinet', 'Cabinet', 'A museum in the pocket: turn a thing, light it, hear it.'], ['nightline', 'Night Line', 'The next bus is as large as it is urgent.'], ['loaf', 'Loaf', 'Cooking with floury hands; the elbow is enough.'], ['lamp', 'Lamp', 'A home is a floor plan with real light in it.'], ['green', 'Green', 'Plants ask for one thing a day.'], ['aloud', 'Aloud', 'A radio used without looking: the screen is the dial.'], ['hut', 'Hut', 'A bed for the night, chosen by the walk to it.'], ['pace', 'Pace', 'A run told by the next thing you will feel.'], ['post', 'Post', 'Letters that take a day to arrive, on purpose.'], ['margin', 'Margin', 'Your notes stand beside the line they belong to.'], ['even', 'Even', 'Money between friends, told in sentences.']];
// Each chapter, and what its tile shows: the subject itself, alive.
const CHAPTERS = [
  ['uses', 'Uses', 'Who comes, and what the first screen owes them', `${shot('food-5', 1920, 1440)}<em class="n-turn"><q class="on">Are you open now?</q><q>What does it cost?</q><q>How do I book?</q></em>`],
  ['study', 'Who to study', 'The sites every trade is held against', `<span class="n-roll"><i>${['Airbnb', 'TradingView', 'Zerodha', 'Fresha', 'OpenTable', 'Stripe', 'Airbnb', 'TradingView', 'Zerodha'].join('</i><i>')}</i></span>`],
  ['colour', 'Colour', 'How many, and what each is for', '<span class="n-disc"></span>'],
  ['fonts', 'Fonts', 'How the page speaks', '<span class="n-face">Rg</span>'],
  ['materials', 'Buttons', 'Eight things one can be made of', '<span data-make="lit"><span class="c-btn main"><span class="face">Go on air</span></span></span>'],
  ['invent', 'First screens', 'Steps to one nobody has', `<span class="n-peak">${shot('peak', 1920, 1281)}<strong>Here</strong>${shot('peak-front', 1920, 641)}</span>`],
  ['motion', 'Motion', 'Moves that answer', `<span class="n-horse">${shot('gallop', 6240, 347)}</span>`],
  ['ux', 'UX', 'Judged for the rest of the year', '<span class="n-undo"><span>Violin deleted</span><u>Put it back</u></span>'],
  ['company', 'Company styles', 'Take the grammar, leave the logo', '<span class="n-house">Save</span>'],
];

const out = {}, js = (await build({ entryPoints: [new URL('site.mjs', here).pathname], bundle: true, write: false, format: 'iife', minify: true, target: 'es2022', define: { 'import.meta.url': '""' }, plugins: [{ name: 'no-disk', setup(b) { b.onResolve({ filter: /^node:/ }, (a) => ({ path: a.path, namespace: 'none' })); b.onLoad({ filter: /.*/, namespace: 'none' }, () => ({ contents: 'export const existsSync = () => false, readFileSync = () => "", dirname = () => "", join = dirname, fileURLToPath = dirname;' })); } }] })).outputFiles[0].text;
const css = read('frame.css') + read('style.css') + read('rooms.css') + read('foot.css') + MAKES.map((m) => makeCss(m, `[data-make=${m.id}]`)).join('\n'), first = deal(OWN[0][1]);
// Every page stands in the look of the first visit before any script has run; whoever chose another one gets it back before the first picture.
const doc = ({ up = '', head, body, more = '' }) => `<!doctype html>
<html lang="en" data-root="${up}" data-guide="${up}docs/guide/">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${esc(first.voice.css)}">
<style id="wear">${tokensCss(first)}</style><script>try{const w=localStorage.getItem('wear');if(w)document.getElementById('wear').textContent=w}catch{}</script>
<link rel="stylesheet" href="${up}docs/guide/site.css">${more}
<script defer src="${up}docs/guide/items.js"></script><script defer src="${up}docs/guide/site.js"></script>
</head>
<body>
${body}
</body>
</html>
`;
const PICS = 'skills/anti-slop-design-pro/assets/pictures/', COUNT = String(items.length), byName = (id) => GROUPS.find((g) => g.id === id), FIRST = 'first';
const homeBody = read('home.html').replaceAll('<!--COUNT-->', COUNT).replaceAll('<!--PICS-->', PICS).replace('<!--FIND-->', ICON.find).replaceAll('<!--BACK-->', ICON.back).replaceAll('<!--ON-->', ICON.on).replace('<!--DOWN-->', ICON.down).replace('<!--OUT-->', ICON.out).replace('<!--ROOM-->', () => room).replace('<!--FIRST-->', FIRST).replace('<!--SHOWN-->', byName(FIRST).name).replace('<!--STRIP-->', () => strip)
  .replace('<!--PHONES-->', () => PHONES.map(([f, n, t]) => `<li><img src="docs/img/iphone/${f}.webp" width="520" height="1130" loading="lazy" alt="${n} on an iPhone"><b>${n}</b><span>${t}</span></li>`).join(''));
const learnBody = read('learn.html').replace('<!--CHAPTERS-->', () => CHAPTERS.map(([id, n, t, tile]) => `<li class="n-${id}"><a href="#${id}"><span class="n-pic" aria-hidden="true">${tile}</span><b>${n}</b><span class="hush">${t}</span></a></li>`).join('')).replace('<!--MATERIAL-->', () => buttonCss + material).replace('<!--MAKES-->', () => makes).replaceAll('<!--PICS-->', PICS).replaceAll('<!--BACK-->', ICON.back).replaceAll('<!--ON-->', ICON.on).replace('<!--DOWN-->', ICON.down).replace('<!--OUT-->', ICON.out);
const HOME = { path: '', title: `On Purpose: ${COUNT} free UI parts and a design kit for AI agents`, say: `${COUNT} working interface parts to copy, and a kit that helps Claude, Cursor and other AI agents design websites that do not look AI-made. Free, MIT.`, up: '', kind: 'home' };
const SEARCH = `<meta name="claude:search" content="A working guide to interface design and a component gallery. The first screen is a room with two turning rows of parts; press one and it runs. Below it stands a wall of ${COUNT} small pictures, one for each part, sorted by colour; the one pointed at comes forward and a search field brings the ones you name to the front. Press one and it runs live, at phone or desktop width. Further down: one part of each of ${GROUPS.length} kinds running in the page, eighteen looks the whole site can wear, a blind comparison with other design kits, how one page was made and twelve iPhone apps.">
<!-- antislop-allow: count-up — the motion chapter shows the lazy version on purpose, beside the better one -->
<!-- antislop-allow: hover-lift — shown as the lazy example in the motion chapter -->`;
out['index.html'] = doc({ head: `${headOf(HOME)}\n${SEARCH}`, body: `${bar({ here: 'home', skip: '#parts' })}\n${homeBody}\n${foot({ families: FAMILIES })}\n${windows()}` });
out['learn.html'] = doc({ head: headOf({ path: 'learn.html', up: '', title: 'UI and UX guide: colour, fonts, motion, buttons | On Purpose', say: 'Nine short chapters on interface design you can try in the page: uses, who to study, colour, fonts, buttons, first screens, motion, UX and company styles. Free.' }), body: `${bar({ here: 'learn' })}\n${learnBody}\n${foot({ families: FAMILIES })}\n${windows()}` });
out['docs/guide/site.css'] = css; out['docs/guide/site.js'] = js;
out['docs/guide/items.js'] = `window.guideItems=${JSON.stringify({ across: wall.across, size: wall.size, order: wall.ids, kinds: GROUPS.map((g) => ({ id: g.id, name: g.name, say: g.say, n: g.ids.length })), items })};\n`;
out['docs/guide/world.js'] = `window.guideWorld(${readFileSync(new URL('../skills/anti-slop-design-pro/assets/world.json', import.meta.url), 'utf8').trim()});\n`;
const partsFile = (key, ids) => { const carry = {}, own = Object.fromEntries(ids.map((id) => [id, beside(byId.get(id).html, carry)])); return `window.guideParts(${JSON.stringify(key)},${JSON.stringify(own)},${JSON.stringify(carry)});\n`; };
for (const g of GROUPS) { out[`docs/guide/parts-${g.id}.js`] = partsFile(g.id, g.ids); out[`docs/guide/show/${g.id}.js`] = partsFile(`show-${shows(g)}`, [shows(g)]); }

const root = new URL('../', import.meta.url), art = process.argv.indexOf('--artifact');
if (art > 0) {
  // For claude.ai: one page, because links between files do not work there. The chapters stand below, a kind opens in the finder. One file of pictures for each kind, and no AVIF.
  const { default: sharp } = await import('sharp'), { pathToFileURL } = await import('node:url'), to = pathToFileURL(`${process.argv[art + 1]}/`), disk = (f) => fileURLToPath(new URL(f, root)); for (const d of ['guide/show/', 'guide/lead/', 'guide/room/', 'guide/foot/']) mkdirSync(new URL(d, to), { recursive: true });
  const one = out['index.html'].replace('<html lang="en"', '<html lang="en" data-packed').replace('</main>', () => `${learnBody.replace('<main id="main" class="learn">', '<div class="learn">').replace('</main>', '</div>')}</main>`).replace(/<link rel="manifest"[^>]*>\n?/, '').replace(/docs\/guide\/p\/([\w-]+)\.avif/g, 'guide/lead/$1.webp').replace(/docs\/guide\/room\/([\w-]+)\.avif/g, 'guide/room/$1.webp').replace(/docs\/guide\/foot\/([\w-]+)\.avif/g, 'guide/foot/$1.webp').replace(/href="parts\/[\w-]+\.html(#part-[\w-]+)"/g, 'href="$1"').replaceAll('href="learn.html"', 'href="#learn"');
  const near = (t) => t.replaceAll('docs/guide/', 'guide/').replaceAll('docs/img/', 'img/').replace(/href="parts\/([\w-]+)\.html"/g, 'href="#kind-$1"').replaceAll(PICS, 'pictures/');
  for (const g of GROUPS) out[`docs/guide/pics-${g.id}.js`] = `window.guidePics(${JSON.stringify(Object.fromEntries(await Promise.all(g.ids.map(async (id) => [id, (await sharp(disk(`docs/guide/p/${id}.avif`)).resize(560).webp({ quality: 62 }).toBuffer()).toString('base64')]))))});\n`;
  for (const g of GROUPS) await sharp(disk(`docs/guide/p/${shows(g)}.avif`)).webp({ quality: 74 }).toFile(fileURLToPath(new URL(`guide/lead/${shows(g)}.webp`, to)));
  for (const id of ROOM.flat()) await sharp(disk(`docs/guide/room/${id}.avif`)).resize(800).webp({ quality: 76 }).toFile(fileURLToPath(new URL(`guide/room/${id}.webp`, to)));
  for (const f of readdirSync(disk('docs/guide/foot/'))) await sharp(disk(`docs/guide/foot/${f}`)).webp({ quality: 84 }).toFile(fileURLToPath(new URL(`guide/foot/${f.replace('.avif', '.webp')}`, to)));
  await sharp(disk('docs/guide/wall.avif')).webp({ quality: 62 }).toFile(fileURLToPath(new URL('guide/wall.webp', to))); delete out['learn.html']; out['index.html'] = one;
  for (const [f, t] of Object.entries(out)) writeFileSync(new URL(f.replace(/^docs\//, ''), to), near(t)); console.log(`wrote ${Object.keys(out).length + 1 + GROUPS.length} files`);
} else {
  Object.assign(out, sitePages({ shelves: GROUPS, families: FAMILIES, part: (id) => byId.get(id), doc, shows, chapters: CHAPTERS }));
  const gone = (dir, own) => existsSync(new URL(dir, root)) ? readdirSync(new URL(dir, root)).filter((f) => own.test(f) && !out[dir + f]).map((f) => dir + f) : []; for (const d of ['parts/', 'docs/guide/show/']) mkdirSync(new URL(d, root), { recursive: true });
  const old = [...gone('docs/guide/', /^parts-.*\.js$/), ...gone('docs/guide/show/', /\.js$/), ...gone('parts/', /\.html$/)];
  if (process.argv.includes('--check')) { for (const f of old) { console.error(`${f} belongs to nothing any more: npm run build`); process.exitCode = 1; } for (const [f, t] of Object.entries(out)) { let was = ''; try { was = readFileSync(new URL(f, root), 'utf8'); } catch { /* none yet */ } if (was !== t) { console.error(`${f} is out of date: npm run build`); process.exitCode = 1; } } } else {
    for (const f of old) rmSync(new URL(f, root)); for (const [f, t] of Object.entries(out)) writeFileSync(new URL(f, root), t);
    const none = items.filter((i) => !existsSync(new URL(`docs/guide/p/${i.id}.avif`, root))); console.log(`wrote index.html (${Math.round(out['index.html'].length / 1024)} KB), learn.html, ${GROUPS.length} pages of parts, ${items.length} parts, and ${Object.keys(out).length - GROUPS.length - 2} other files${none.length ? `; no picture yet of ${none.length}: node tools/build-thumbs.mjs` : ''}`);
  }
}
