const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim().replace(/\s+/g, ' '));
// Everything to press is at least 44 high; a radio counts by its label.
const low = (p, s) => p.$$eval(`${s} :is(a,button,label:has(input))`, (l) => l.filter((e) => e.checkVisibility({ visibilityProperty: true })).filter((e) => Math.max(e.offsetHeight, e.getBoundingClientRect().height) < 43.5).map((e) => e.textContent.trim() || e.ariaLabel).join());
// Wait for what should come, not for a time.
const till = async (p, f, a) => { try { await p.waitForFunction(f, a, { timeout: 6000 }); return true; } catch { return false; } };
const says = (p, s, t) => till(p, ([s, t]) => new RegExp(t).test((document.querySelector(s)?.textContent || '').replace(/\s+/g, ' ')), [s, t]);
const phone = (PH, id, more) => [`${id}: finger, calm`, { ...PH, viewport: { width: 340, height: 800 }, reducedMotion: 'reduce' }, async (o) => { const { p, ok } = o, s = `.c-${id}`; ok('fits', await wide(p)); const l = await low(p, s); ok(`tall enough: ${l}`, !l); await more({ ...o, s }); ok('still fits', await wide(p)); }];
const mouse = (id, what, how, more) => [`${id}: ${what}`, how, (o) => more({ ...o, s: `.c-${id}` })];
const press = (p, s) => p.$eval(s, (e) => e.getAttribute('aria-pressed') === 'true');
const NOON = '2027-01-06T12:30:00';
export default ({ PH }) => [
  mouse('sec-faq-drawers', 'one drawer at a time', {}, async ({ p, ok, k, s }) => { await p.click(`${s} .d >> nth=2`); ok('on the counter', await says(p, `${s} .say p`, 'From inside, always')); ok('one is out', await p.$$eval(`${s} .d[aria-expanded=true]`, (l) => l.length) === 1); await p.focus(`${s} .d >> nth=2`); await k('ArrowRight'); ok('the arrows pull the next', await says(p, `${s} .say p`, 'An hour, if you wait') && await p.$eval(`${s} .d:nth-child(4)`, (e) => e === document.activeElement && e.getAttribute('aria-expanded') === 'true')); }),
  phone(PH, 'sec-faq-drawers', async ({ p, ok, s }) => { await p.tap(`${s} .d >> nth=4`); ok('answered', await says(p, `${s} .say p`, 'Paper, silk and lace')); }),

  mouse('sec-price-shelf', 'a year is eleven months', {}, async ({ p, ok, k, s }) => { ok('begins at 500 g', await text(p, `${s} .go`) === 'Bring me 500 g a month, €12.50'); await p.focus(`${s} .per input >> nth=0`); await k('ArrowRight'); ok(`a year ${await text(p, `${s} .go`)}`, await says(p, `${s} .go`, 'A year of honey, €137.50')); await p.click(`${s} .size >> nth=2`); ok('the large one', await says(p, `${s} .go`, '€242')); }),
  phone(PH, 'sec-price-shelf', async ({ p, ok, s }) => { await p.tap(`${s} .size >> nth=0`); ok('the small one', await says(p, `${s} .go`, '250 g a month, €7')); }),

  mouse('sec-time-tree', 'along the rings', {}, async ({ p, ok, k, s }) => { ok('begins in 1987', await says(p, `${s} .y`, '1987')); await p.focus(`${s} .pin`); await k('ArrowLeft'); ok('one back', await says(p, `${s} .y`, '1976')); await k('Home'); ok('the first', await says(p, `${s} .y`, '1894')); ok('in words too', /Ring 2 of/.test(await text(p, `${s} .say small`))); }),
  phone(PH, 'sec-time-tree', async ({ p, ok, k, s }) => { await p.focus(`${s} .pin`); await k('End'); ok('the last', await till(p, (s) => { const e = document.querySelector(`${s} .pin`); return e.ariaValueNow === e.ariaValueMax; }, s)); }),


  mouse('sec-gallery-wall', 'walk', {}, async ({ p, ok, k, s }) => { await p.click(`${s} .fw`); ok('the first picture has its caption', await till(p, (s) => document.querySelector(`${s} .cap b`).textContent, s)); const a = await text(p, `${s} .cap b`); await p.focus(`${s} .run`); await k('ArrowRight'); ok('the next', await till(p, ([s, a]) => { const t = document.querySelector(`${s} .cap b`).textContent.trim(); return t && t !== a; }, [s, a])); }),
  phone(PH, 'sec-gallery-wall', async ({ p, ok, s }) => { await p.tap(`${s} .fw`); ok('a caption', await till(p, (s) => document.querySelector(`${s} .cap b`).textContent, s)); }),

  mouse('sec-gallery-table', 'turn over and lay out', {}, async ({ p, ok, k, s }) => { await p.focus(`${s} .p >> nth=0`); await k('Enter'); ok('the back is read', await says(p, `${s} [role=status]`, '^Back: ')); await p.click(`${s} .o`); ok('and the front', await says(p, `${s} [role=status]`, '^Front: ')); await p.click(`${s} [data-o=light]`); ok('dark to light', await says(p, `${s} [role=status]`, 'darkest first') && await press(p, `${s} [data-o=light]`)); }),
  phone(PH, 'sec-gallery-table', async ({ p, ok, s }) => { await p.tap(`${s} [data-o=hue]`); ok('red to blue', await says(p, `${s} [role=status]`, 'red to blue')); }),

  mouse('sec-menu-board', 'by the clock', { clock: NOON }, async ({ p, ok, k, s }) => { ok('lunch at half past twelve', await says(p, `${s} h2`, 'Lunch')); const a = await text(p, `${s} .sum b`); await p.click(`${s} .d >> nth=1`); ok(`the sum goes up from ${a}`, await till(p, ([s, a]) => document.querySelector(`${s} .sum b`).textContent.trim() !== a, [s, a]) && await press(p, `${s} .d >> nth=1`)); await p.focus(`${s} fieldset input >> nth=0`); await k('ArrowRight'); ok('supper', await says(p, `${s} h2`, 'Supper')); }),
  phone(PH, 'sec-menu-board', async ({ p, ok, s }) => { await p.tap(`${s} fieldset label >> nth=1`); ok('supper', await says(p, `${s} h2`, 'Supper')); await p.tap(`${s} .d >> nth=4`); ok('said', await says(p, `${s} [role=status]`, '2 plates for you€19\\.50')); }),

  mouse('sec-programme', 'a way through', {}, async ({ p, ok, k, s }) => { ok('fits at first', await says(p, `${s} [role=status]`, '5 things.*all fits')); const e = `${s} .e[aria-pressed=false]`; await p.focus(`${e} >> nth=0`); await k('Enter'); ok('six', await says(p, `${s} [role=status]`, '6 things')); await p.click(`${s} .go`); ok('taken', await says(p, `${s} [role=status]`, 'It is yours')); }),
  phone(PH, 'sec-programme', async ({ p, ok, s }) => { await p.tap(`${s} .e[aria-pressed=true] >> nth=0`); ok('four', await says(p, `${s} [role=status]`, '4 things')); }),


  mouse('sec-map-sea', 'by the timetable', { clock: NOON }, async ({ p, ok, k, s }) => { ok('next boat', await says(p, `${s} h2`, 'Next boat from Saltby: 14:00')); ok('it is half past twelve', await says(p, `${s} label[for]`, 'It is 12:30')); await p.focus(`${s} [type=range]`); await k('Home'); ok('another hour', await says(p, `${s} label[for]`, '^At ')); await p.click(`${s} .now`); ok('and back', await says(p, `${s} label[for]`, 'It is 12:30')); }),
  phone(PH, 'sec-map-sea', async ({ p, ok, s }) => { await p.tap(`${s} label:has([type=radio]) >> nth=1`); ok('from the holm', await says(p, `${s} h2`, 'Lesser Holm')); }),


  mouse('sec-compare-scroll', 'keeps step', {}, async ({ p, ok, k, s }) => { await p.focus(`${s} .col >> nth=0`); await k('End'); ok('both at the end', await says(p, `${s} .hd >> nth=0`.replace(' >> nth=0', ''), '3 h 00') && await till(p, (s) => { const c = document.querySelectorAll(`${s} .col`)[1]; return c.scrollTop > c.scrollHeight - c.clientHeight - 3; }, s)); ok('a day and more', await says(p, `${s} .hd + .hd`, '26 h 05')); await p.focus(`${s} .col >> nth=1`); await k('Home'); ok('and back, led by the other', await says(p, `${s} .hd`, ' ?0 min') && await till(p, (s) => document.querySelector(`${s} .col`).scrollTop < 3, s)); }),
  phone(PH, 'sec-compare-scroll', async ({ p, ok, s }) => { await p.tap(`${s} .col >> nth=1`); await p.$$eval(`${s} .col`, (l) => { l[1].scrollTop = 300; }); ok('the other follows', await till(p, (s) => document.querySelector(`${s} .col`).scrollTop > 80, s)); }),


  mouse('sec-glossary', 'word, letter, thing', {}, async ({ p, ok, k, s }) => { const on = (w) => till(p, ([s, w]) => document.querySelector(`${s} dt [aria-expanded=true]`).textContent === w, [s, w]); ok('begins at the sight', await on('Sight')); await p.focus(`${s} dt button >> nth=7`); await k('ArrowDown'); ok('down to the skull', await on('Skull')); await p.click(`${s} .az button[aria-label^=R]`); ok('a letter', await on('Rivet')); await p.click(`${s} .az button[aria-label^=R]`); ok('and its next word', await on('Roping')); const b = await p.locator(`${s} .fig`).boundingBox(); await p.mouse.click(b.x + b.width * .62, b.y + b.height * .08); ok('the thing says its name', await on('Comb')); }),
  phone(PH, 'sec-glossary', async ({ p, ok, s }) => { await p.tap(`${s} dt button >> nth=0`); ok('one is open', await p.$$eval(`${s} dd.on`, (l) => l.length) === 1 && await text(p, `${s} .big`) === 'B'); }),

];
