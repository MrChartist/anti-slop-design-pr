const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
// Everything that can be pressed is at least 44 high, whatever it is drawn as.
const tall = (p, s) => p.$$eval(`${s} :is(a,button)`, (l) => l.filter((e) => e.checkVisibility({ visibilityProperty: true })).filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim() || e.ariaLabel).join());
const at = (p, s) => p.$eval(s, (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, r.width, r.height]; });
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const now = (p, s) => p.$eval(`${s} [aria-current]`, (e) => e.textContent.trim());
const small = (PH) => ({ ...PH, viewport: { width: 372, height: 800 }, reducedMotion: 'reduce' });
export default ({ PH }) => [
  ['nav-split: joins and parts', {}, async ({ p, ok, w }) => {
    const gap = async () => { const [a, b] = await p.$$eval('.c-nav-split .isle', (l) => l.map((e) => e.getBoundingClientRect())); return b.left - a.right; }, go = (y) => p.$eval('.c-nav-split .run', (e, t) => { e.style.scrollSnapType = 'none'; e.scrollTop = t; }, y);
    ok('apart at the top', await gap() > 200); await go(260); await w(1200); ok(`joined ${await gap()}`, Math.abs(await gap()) < 1); await go(0); await w(1200); ok('apart again', await gap() > 200);
    await p.click('.c-nav-split .to a:nth-of-type(3)'); await w(1500); ok('there', await now(p, '.c-nav-split .to') === 'Tickets' && await p.$eval('.c-nav-split .run', (e) => Math.abs(e.scrollTop - 1216) < 3));
  }],
  ['nav-split: finger, calm', small(PH), async ({ p, ok, w }) => { ok('fits', await wide(p)); ok(`tall ${await tall(p, '.c-nav-split')}`, !await tall(p, '.c-nav-split')); const [a, b] = await p.$$eval('.c-nav-split .isle', (l) => l.map((e) => e.getBoundingClientRect())); ok(`both fit ${a.right} ${b.left} ${b.right}`, b.left >= a.right - 1 && b.right <= 360); await p.tap('.c-nav-split .to a:nth-of-type(2)'); await w(200); ok('there', await now(p, '.c-nav-split .to') === 'Crossing'); }],

  ['nav-bottom: grows and shuts', {}, async ({ p, ok, w }) => {
    const h = async () => (await at(p, '.c-nav-bottom .bar'))[5]; ok('low', await h() === 72); await p.click('.c-nav-bottom .menu'); await w(700); ok('grown', await h() > 300 && await p.getAttribute('.c-nav-bottom .menu', 'aria-expanded') === 'true'); await p.click('.c-nav-bottom .tile:nth-of-type(2)'); await w(900);
    ok('page changed', await text(p, '.c-nav-bottom h2') === 'Soup is at seven' && await p.$$eval('.c-nav-bottom .view img', (l) => l.length) === 1); ok('shut', await h() < 75);
    await p.focus('.c-nav-bottom .menu'); await p.keyboard.press('Enter'); await w(200); await p.keyboard.press('Escape'); ok('escape gives focus back', await p.$eval('.c-nav-bottom .menu', (e) => e === document.activeElement && e.ariaExpanded === 'false'));
  }],
  ['nav-bottom: finger, calm', small(PH), async ({ p, ok }) => { await p.tap('.c-nav-bottom .menu'); ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-bottom')); const b = await at(p, '.c-nav-bottom .bar'), s = await at(p, '.c-nav-bottom'); ok('inside the page', b[1] > s[1] && b[0] >= s[0]); await p.tap('.c-nav-bottom .list button:nth-child(3)'); ok('chosen', /Dogs/.test(await text(p, '.c-nav-bottom h2'))); }],

  ['nav-corners: grows from its corner', {}, async ({ p, ok, w }) => {
    const big = (n) => at(p, `.c-nav-corners button:nth-of-type(${n}) span`).then((r) => r[5]); await w(300); ok('first is large', await big(1) > 80 && await big(4) < 30); await p.click('.c-nav-corners .br'); await w(1100); ok('last is large', await big(4) > 80 && await big(1) < 30); ok('one picture', await p.$$eval('.c-nav-corners .view img', (l) => l.length === 1 && /Milky/.test(l[0].alt)));
    await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); await w(300); ok('keys', await now(p, '.c-nav-corners') === 'Weather');
  }],
  ['nav-corners: finger, calm', small(PH), async ({ p, ok }) => { ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-corners')); const a = await at(p, '.c-nav-corners .tl span'), b = await at(p, '.c-nav-corners .tr span'); ok(`words apart ${a[2]} ${b[0]}`, a[2] < b[0]); await p.tap('.c-nav-corners .bl'); await p.waitForTimeout(200); ok('chosen', await now(p, '.c-nav-corners') === 'Roads'); }],

  ['nav-edge: slides and drags', {}, async ({ p, ok, w }) => {
    const seen = () => p.$$eval('.c-nav-edge .floor', (l) => l.findIndex((e) => e.style.visibility && Math.abs(e.getBoundingClientRect().top - e.parentElement.getBoundingClientRect().top) < 1)); await p.click('.c-nav-edge a:nth-of-type(3)'); await w(1300); ok('third floor', await seen() === 2 && await now(p, '.c-nav-edge') === 'Table');
    const c = await at(p, '.c-nav-edge .car'); await p.mouse.move(c[0] + 30, c[1] + 40); await p.mouse.down(); await p.mouse.move(c[0] + 30, c[1] - 100, { steps: 6 }); await p.mouse.move(c[0] + 30, c[1] + 40 - c[5] * 2, { steps: 6 }); await w(200); await p.mouse.up(); await w(1300); ok(`dragged to ${await seen()}`, await seen() === 0);
    await p.focus('.c-nav-edge a'); await p.keyboard.press('ArrowDown'); await w(1200); ok('key', await seen() === 1);
  }],
  ['nav-edge: finger, calm', small(PH), async ({ p, ok }) => { ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-edge')); const n = await at(p, '.c-nav-edge nav'); ok('lies along the bottom', n[4] > n[5] * 3); await p.tap('.c-nav-edge a:nth-of-type(4)'); ok('chosen', await now(p, '.c-nav-edge') === 'Cellar'); }],

  ['nav-folder: tabs and sum', {}, async ({ p, ok, w }) => {
    await p.click('#nav-folder-t2'); await w(600); ok('one sheet', await p.$$eval('.c-nav-folder .sheet:not([hidden])', (l) => l.length === 1 && l[0].id === 'nav-folder-2')); ok('sum', await text(p, '.c-nav-folder .left') === '€3,770 still to pay'); await p.click('.c-nav-folder label:has([data-sum="1150"])'); ok('sum follows', await text(p, '.c-nav-folder .left') === '€2,620 still to pay');
    ok('page has the colour of its tab', await p.evaluate(() => { const c = (e) => getComputedStyle(e).backgroundColor; return c(document.querySelector('#nav-folder-t2')) === c(document.querySelector('#nav-folder-2')); }));
    await p.focus('#nav-folder-t2'); await p.keyboard.press('End'); ok('keys', await p.$eval('#nav-folder-t4', (e) => e === document.activeElement && e.ariaSelected === 'true'));
  }],
  ['nav-folder: finger, calm', small(PH), async ({ p, ok }) => { ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-folder')); await p.tap('#nav-folder-t3'); ok('chosen', await p.isVisible('#nav-folder-3') && !await p.isVisible('#nav-folder-1')); }],

  ['nav-island: swells, counts, opens', {}, async ({ p, ok, w }) => {
    const W = async () => (await at(p, '.c-nav-island .isle'))[4]; await w(300); const rest = await W(); await p.click('[data-start=files]'); await w(500); ok('swells', await W() > rest + 60); await w(2600); const n = await text(p, '.c-nav-island .knob .n'); ok(`percent ${n}`, /^\d+%$/.test(n)); await p.click('.c-nav-island .knob'); await w(100);
    const j = await p.$eval('.c-nav-island .job[data-j=files]', (e) => [parseInt(e.querySelector('strong').textContent), parseInt(e.querySelector('small').textContent)]); ok(`true percent ${j}`, j[0] === Math.round(j[1] / 48 * 100)); await p.keyboard.press('Escape'); ok('escape', await p.$eval('.c-nav-island .knob', (e) => e === document.activeElement && e.ariaExpanded === 'false'));
    await p.click('.c-nav-island .to button:nth-of-type(2)'); ok('page changes', /market/.test(await text(p, '.c-nav-island h2')));
  }],
  ['nav-island: finger, calm', small(PH), async ({ p, ok, w }) => { ok('fits', await wide(p)); await p.tap('[data-start=loaf]'); await w(2700); await p.tap('.c-nav-island .knob'); ok('tall', !await tall(p, '.c-nav-island')); const r = await at(p, '.c-nav-island .isle'); ok('inside', r[0] >= 0 && r[2] <= 372); const s = (t) => t.split(':').reduce((a, b) => a * 60 + +b, 0), a = s(await text(p, '.job[data-j=loaf] strong')); await p.tap('[data-act=loaf]'); const b = s(await text(p, '.job[data-j=loaf] strong')); ok(`a minute more ${a} ${b}`, b - a >= 58 && b - a <= 60); }],

  ['nav-peek: peeks and drops', {}, async ({ p, ok, w }) => {
    const l = await at(p, '.c-nav-peek a:nth-of-type(2)'); await p.mouse.move(l[0] + 20, l[1] + 20); await p.mouse.move(l[0] + 30, l[1] + 30); await w(700); const o = await at(p, '.c-nav-peek .out'); ok('under its word', await p.isVisible('.c-nav-peek .out') && Math.abs((o[0] + o[2]) / 2 - (l[0] + l[2]) / 2) < 40 && o[3] > l[3] + 60); await p.mouse.down(); await p.mouse.up(); await w(900); ok('dropped', await p.$$eval('.c-nav-peek .pile img', (e) => /red rock/.test(e.at(-1).alt)) && await now(p, '.c-nav-peek') === 'Utah');
    await p.mouse.move(400, 780); await w(500); ok('gone', !await p.isVisible('.c-nav-peek .out')); await p.keyboard.press('Tab'); await w(400); ok('focus peeks', await p.isVisible('.c-nav-peek .out')); await p.keyboard.press('Enter'); await w(200); ok('enter', await now(p, '.c-nav-peek') === 'Iceland');
  }],
  ['nav-peek: finger, calm', small(PH), async ({ p, ok }) => { ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-peek')); await p.tap('.c-nav-peek a:nth-of-type(4)'); ok('chosen', await now(p, '.c-nav-peek') === 'Lisbon' && /bridge/.test(await text(p, '.c-nav-peek h2'))); }],

  ['nav-name: shrinks into the bar', {}, async ({ p, ok, w }) => {
    const n = () => at(p, '.c-nav-name .name'), b = await at(p, '.c-nav-name nav'), a = await n(); ok(`full width ${a[4]} of ${b[4]}`, a[4] > b[4] * .97 && a[4] <= b[4]); await p.$eval('.c-nav-name .run', (e) => { e.scrollTop = 600; }); await w(200); const c = await n(); ok('in the bar', c[1] >= b[1] && c[3] <= b[3] + 6 && c[4] < 160); await p.$eval('.c-nav-name .run', (e) => { e.scrollTop = 0; }); await w(200); ok('and back', Math.abs((await n())[4] - a[4]) < 1);
    await p.click('.c-nav-name .to a:nth-child(2)'); await w(1600); ok('there', await now(p, '.c-nav-name') === 'Sowing');
  }],
  ['nav-name: finger, calm', small(PH), async ({ p, ok, w }) => { ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-name .to')); await p.tap('.c-nav-name .to a:nth-child(3)'); await w(200); ok('there', await now(p, '.c-nav-name') === 'Visit'); const n = await at(p, '.c-nav-name .name'), l = await at(p, '.c-nav-name .to a'); ok(`apart ${n[2]} ${l[0]}`, n[2] < l[0]); }],

  ['nav-chapters: ink follows', {}, async ({ p, ok, w }) => {
    const ink = () => p.$$eval('.c-nav-chapters nav a', (l) => l.map((e) => +e.style.getPropertyValue('--p'))), go = (y) => p.$eval('.c-nav-chapters .run', (e, t) => { e.scrollTop = t < 0 ? e.scrollHeight : t; }, y); let i = await ink(); ok('begun', i[0] > 0 && i[0] < 1 && !i[3]); await go(900); for (let k = 0; k < 30 && (i = await ink())[0] < 1; k++) await w(60); ok(`in order ${i}`, i[0] === 1 && i.every((v, k) => !k || v <= i[k - 1])); await go(-1); for (let k = 0; k < 30 && (await ink())[3] < 1; k++) await w(60); ok('all read', (await ink()).every((v) => v === 1));
    await p.click('.c-nav-chapters nav a:nth-child(2)'); await w(1500); const r = await at(p, '#nav-chapters-2'), s = await at(p, '.c-nav-chapters'); ok('there', r[1] > s[1] && r[1] < s[1] + 260);
  }],
  ['nav-chapters: finger, calm', small(PH), async ({ p, ok, w }) => { ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-chapters')); const l = await at(p, '.c-nav-chapters nav a:last-child'); ok('words fit', l[2] <= 358); await p.tap('.c-nav-chapters nav a:nth-child(4)'); await w(200); ok('there', /^Chair/.test(await now(p, '.c-nav-chapters'))); }],

  ['nav-crumbs: find and choose', {}, async ({ p, ok, w }) => {
    const step = (n) => text(p, `.c-nav-crumbs .step:nth-child(${n + 1}) button`); await p.click('.c-nav-crumbs .step:nth-child(3) button'); await w(300); const b = await at(p, '.c-nav-crumbs .step:nth-child(3) button'), l = await at(p, '.c-nav-crumbs .pan'); ok('right under itself', Math.abs(l[0] - b[0]) < 2 && l[1] > b[3]); await p.keyboard.type('night'); ok('filtered', await p.$$eval('.c-nav-crumbs [role=option]', (e) => e.length) === 1); await p.keyboard.press('Enter'); await w(100); ok('chosen', await step(2) === 'Night Shift' && await step(3) === 'Cut 2' && /8:15/.test(await text(p, '.c-nav-crumbs .long')));
    await p.click('.c-nav-crumbs .step:nth-child(2) button'); await p.keyboard.type('zzz'); ok('says so', await p.isVisible('.c-nav-crumbs .none')); await p.keyboard.press('Escape'); ok('focus back', await p.$eval('.c-nav-crumbs .step:nth-child(2) button', (e) => e === document.activeElement && e.ariaExpanded === 'false')); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter'); await w(700); ok('all follow', await step(1) === 'My own' && await step(2) === 'Long Road' && await step(3) === 'Cut 7'); ok('one picture', await p.$$eval('.c-nav-crumbs .view img', (e) => e.length) === 1);
  }],
  ['nav-crumbs: finger, calm', small(PH), async ({ p, ok }) => { ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-crumbs')); await p.tap('.c-nav-crumbs .step:nth-child(4) button'); ok('ticked', await p.$eval('.c-nav-crumbs [aria-selected=true]', (e) => /Cut 4/.test(e.textContent) && !!e.querySelector('svg'))); await p.tap('.c-nav-crumbs [role=option]:nth-child(3)'); ok('chosen', /14:05/.test(await text(p, '.c-nav-crumbs .text p'))); }],

  ['nav-tools: draws, notes, zooms', {}, async ({ p, ok, w }) => {
    const n = (s) => p.$$eval(`.c-nav-tools ${s}`, (l) => l.length), d = await at(p, '.c-nav-tools .desk'), x = d[0] + 700, y = d[1] + 300, had = await n('.ink path'); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 80, y + 60, { steps: 8 }); await p.mouse.up(); ok('a line', await n('.ink path') === had + 1); const r = await p.$$eval('.c-nav-tools .ink path', (l) => { const b = l.at(-1).getBoundingClientRect(); return [b.left, b.top, b.width]; }); ok(`under the hand ${r}`, Math.abs(r[0] - x) < 6 && Math.abs(r[1] - y) < 6 && Math.abs(r[2] - 80) < 12);
    await p.click('[data-tool=note]'); await p.mouse.click(x - 100, y + 40); await p.keyboard.type('Hang it here'); ok('a note', await n('.note') === 2 && /Hang it here/.test(await p.$$eval('.c-nav-tools .note', (l) => l.at(-1).textContent))); await p.keyboard.press('Escape'); await p.keyboard.press('s'); await p.click('[data-kind=box]'); await p.mouse.move(x, y - 100); await p.mouse.down(); await p.mouse.move(x + 90, y - 30, { steps: 4 }); await p.mouse.up(); ok('a shape', await n('.ink rect') === 1);
    await p.click('[data-tool=zoom]'); await p.click('[data-zoom="1.500"]'); await w(500); ok('zoomed', await text(p, '.c-nav-tools .pc') === '150%'); await p.click('.pc'); await w(500); ok('and back', await text(p, '.c-nav-tools .pc') === '100%'); await p.click('.c-nav-tools .back'); ok('undone', await n('.ink rect') === 0); await p.click('[data-tool=colour]'); await p.click('[data-col=c2]'); ok('colour goes to the pen', await p.getAttribute('[data-tool=pen]', 'aria-pressed') === 'true');
  }],
  ['nav-tools: finger, calm', small(PH), async ({ p, ok }) => { ok('fits', await wide(p)); ok('tall', !await tall(p, '.c-nav-tools')); const t = await at(p, '.c-nav-tools .tray'); ok('tray fits', t[0] >= 0 && t[2] <= 372); await p.tap('[data-tool=note]'); const d = await at(p, '.c-nav-tools .desk'); await p.touchscreen.tap(d[0] + 120, d[1] + 420); ok('a note by finger', await p.$$eval('.c-nav-tools .note', (l) => l.length === 2 && l[1] === document.activeElement)); }],

  ['nav-bag: adds up', {}, async ({ p, ok, w }) => {
    ok('one in it', await text(p, '.c-nav-bag .cost') === '€190'); await p.click('.c-nav-bag .add'); await w(1500); ok('two', await text(p, '.c-nav-bag .many b') === '2' && await text(p, '.c-nav-bag output') === '€275'); ok('open', (await at(p, '.c-nav-bag .bar'))[5] > 250 && await p.$$eval('.c-nav-bag .fly', (l) => !l.length)); await p.click('.c-nav-bag li[data-i="0"] [data-by="1"]'); ok('total', await text(p, '.c-nav-bag output') === '€360' && await text(p, '.c-nav-bag .many b') === '3'); await p.click('.c-nav-bag li[data-i="1"] [data-by="-1"]'); ok('taken out', await text(p, '.c-nav-bag output') === '€170' && await p.$$eval('.c-nav-bag li', (l) => l.length) === 1);
    await p.keyboard.press('Escape'); await w(700); ok('shut', (await at(p, '.c-nav-bag .bar'))[5] === 76 && await p.$eval('.c-nav-bag .bag', (e) => e === document.activeElement)); await p.click('.c-nav-bag .to button:nth-of-type(4)'); ok('page changes', /€420/.test(await text(p, '.c-nav-bag .add')));
  }],
  ['nav-bag: finger, calm', small(PH), async ({ p, ok }) => { ok('fits', await wide(p)); await p.tap('.c-nav-bag .to button:nth-of-type(3)'); await p.tap('.c-nav-bag .add'); ok('sum', await text(p, '.c-nav-bag output') === '€500'); ok('tall', !await tall(p, '.c-nav-bag')); const b = await at(p, '.c-nav-bag .bar'), s = await at(p, '.c-nav-bag'); ok('grows up, inside', b[1] > s[1] && b[3] < s[3]); }],
];
