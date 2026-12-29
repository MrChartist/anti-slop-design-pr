const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim().replace(/\s+/g, ' '));
// Everything to press is at least 44 high; a radio counts by its label.
const low = (p, s) => p.$$eval(`${s} :is(a,button,label:has(input))`, (l) => l.filter((e) => e.checkVisibility({ visibilityProperty: true })).filter((e) => Math.max(e.offsetHeight, e.getBoundingClientRect().height) < 43.5).map((e) => e.textContent.trim() || e.ariaLabel).join());
// Wait for what should come, not for a time.
const till = async (p, f, a) => { try { await p.waitForFunction(f, a, { timeout: 6000 }); return true; } catch { return false; } };
const says = (p, s, t) => till(p, ([s, t]) => new RegExp(t).test((document.querySelector(s)?.textContent || '').replace(/\s+/g, ' ')), [s, t]);
const slide = (p, s, v) => p.$eval(s, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
// Every part: its numbers as a table, and back to where you were.
const table = async ({ p, ok, k, s }, has) => { await p.focus(`${s} .in .as`); await k('Enter'); ok('a table', await says(p, `${s} .tb`, has)); await k('Escape'); ok('and back', await till(p, (s) => document.querySelector(`${s} .tb`).hidden && document.activeElement === document.querySelector(`${s} .in .as`), s)); };
const phone = (PH, id, more) => [`${id}: finger, calm`, { ...PH, viewport: { width: 340, height: 800 }, reducedMotion: 'reduce' }, async (o) => { const { p, ok } = o, s = `.c-${id}`; ok('fits', await wide(p)); const l = await low(p, s); ok(`tall enough: ${l}`, !l); await more({ ...o, s }); ok('still fits', await wide(p)); }];
const mouse = (id, what, how, more) => [`${id}: ${what}`, how, (o) => more({ ...o, s: `.c-${id}` })];
const YULE = { clock: '2027-12-21T12:00:00' };
export default ({ PH }) => [
  mouse('dat-tide', 'afloat, then aground', {}, async (o) => { const { p, ok, s } = o; ok('afloat', await says(p, `${s} h2`, 'Afloat until 15:34')); await slide(p, `${s} .in input`, 1050); ok('aground', await says(p, `${s} h2`, 'On the mud until 19:35')); await table(o, '11:20, high ?5\\.1 ?afloat'); }),
  phone(PH, 'dat-tide', async ({ p, ok, k, s }) => { await p.focus(`${s} .in input`); await k('Home'); ok('midnight', await says(p, `${s} h2`, 'Afloat until')); }),

  mouse('dat-bread-day', 'two Saturdays', {}, async (o) => { const { p, ok, s } = o; ok('this one', await says(p, `${s} h2`, 'Best at eight: 70')); await p.click(`${s} label >> nth=1`); ok('the last one', await says(p, `${s} h2`, '60 loaves')); await table(o, '320'); }),
  phone(PH, 'dat-bread-day', async ({ p, ok, k, s }) => { const a = await text(p, `${s} .in`); await p.focus(`${s} [type=range]`); await k('ArrowRight'); ok('another hour', await till(p, ([s, a]) => document.querySelector(`${s} .in`).textContent.trim().replace(/\s+/g, ' ') !== a, [s, a])); }),

  mouse('dat-thread-spools', 'pull another thread', {}, async (o) => { const { p, ok, k, s } = o; ok('the coat', await says(p, `${s} h2`, 'coat took 1,008') && await says(p, `${s} .say b`, '42%')); await p.focus(`${s} input >> nth=0`); await k('ArrowRight'); ok('the curtain', await says(p, `${s} h2`, 'curtain took 552') && await says(p, `${s} .say b`, '23%')); await table(o, '1,008'); }),
  phone(PH, 'dat-thread-spools', async ({ p, ok, s }) => { await p.tap(`${s} label >> nth=2`); ok('the dress', await says(p, `${s} h2`, 'dress took 384')); }),

  mouse('dat-rain-gauges', 'month by month', {}, async (o) => { const { p, ok, k, s } = o; ok('April', await says(p, `${s} h2`, 'April')); await p.focus(`${s} [type=range]`); await k('End'); ok('December', await says(p, `${s} .in`, 'December: 48 mm')); await table(o, 'The year ?672 ?603'); }),
  phone(PH, 'dat-rain-gauges', async ({ p, ok, k, s }) => { await p.focus(`${s} [type=range]`); await k('Home'); ok('January', await says(p, `${s} .in`, 'January: 71 mm')); }),

  mouse('dat-ridge-lines', 'by age', {}, async (o) => { const { p, ok, k, s } = o; ok('fifteen', await says(p, `${s} h2`, 'At 15')); await p.focus(`${s} input:checked`); await k('ArrowRight'); ok('twenty-five', await says(p, `${s} h2`, 'At 25')); await table(o, '80 years'); }),
  phone(PH, 'dat-ridge-lines', async ({ p, ok, s }) => { await p.tap(`${s} label >> nth=5`); ok('sixty-five', await says(p, `${s} h2`, 'At 65 we sleep 6.h.48')); }),

  mouse('dat-flow-pipes', 'follow the water back', {}, async (o) => { const { p, ok, k, s } = o; ok('the shower', await says(p, `${s} h2`, 'shower takes a third')); await p.focus(`${s} [data-n=Garden]`); await k('Enter'); ok('the garden', await says(p, `${s} .say p`, '12 of 142 litres: 8 cold and 4 rain')); await table(o, '142'); }),
  phone(PH, 'dat-flow-pipes', async ({ p, ok, s }) => { await p.tap(`${s} [data-n=Toilet]`); ok('the toilet', await says(p, `${s} .say p`, '36 of 142')); }),


  mouse('dat-ring-calendar', 'the shortest day', YULE, async (o) => { const { p, ok, k, s } = o; ok('today', await says(p, `${s} .say p`, '21 December')); await p.click(`${s} label >> nth=0`); ok('no light in the north', await says(p, `${s} h2`, 'No daylight')); await p.focus(`${s} [role=slider]`); await k('PageUp'); ok('a month on', await says(p, `${s} .say`, '20 January')); await k('Home'); ok('and home', await says(p, `${s} .say p`, '21 December')); await table(o, 'June|Jun'); }),
  phone(PH, 'dat-ring-calendar', async ({ p, ok, s }) => { await p.tap(`${s} label >> nth=2`); ok('Rome', await says(p, `${s} .say p`, '^Rome')); }),

  mouse('dat-shot-map', 'by half', {}, async (o) => { const { p, ok, k, s } = o; ok('the whole game', await says(p, `${s} .say p`, '21 of 42')); await p.focus(`${s} .hf input:checked`); await k('ArrowRight'); ok('the first half', await says(p, `${s} .say p`, 'first half it was 11 of 20')); await table(o, 'Left corner'); }),
  phone(PH, 'dat-shot-map', async ({ p, ok, s }) => { await p.tap(`${s} .hf label >> nth=2`); ok('the second half', await says(p, `${s} .say p`, '10 of 22')); }),

  mouse('dat-guess-line', 'draw, then look', {}, async (o) => { const { p, ok, s } = o, r = await p.locator(`${s} .pl`).boundingBox(); await p.mouse.move(r.x + 8, r.y + 50); await p.mouse.down(); await p.mouse.move(r.x + r.width / 2, r.y + 120, { steps: 6 }); await p.mouse.move(r.x + r.width, r.y + 180, { steps: 6 }); await p.mouse.up(); await p.click(`${s} .go`); ok('how far off', await says(p, `${s} h2`, 'You were \\d+° off')); await table(o, '88'); }),
  phone(PH, 'dat-guess-line', async ({ p, ok, k, s }) => { for (let i = 0; i < 6; i++) { await p.focus(`${s} .sl input >> nth=${i}`); await k('ArrowDown'); } await p.tap(`${s} .go`); ok('by keys too', await says(p, `${s} h2`, 'You were')); }),

  mouse('dash-cockpit-boat', 'turn away from the rock', {}, async (o) => { const { p, ok, k, s } = o; ok('shoal ahead', await says(p, `${s} h2`, 'Under 3 m')); await p.click(`${s} .go`); ok('clear', await says(p, `${s} h2`, 'Clear for ten minutes')); await p.focus(`${s} [data-d="1"]`); await k('Enter'); ok('a degree', await says(p, `${s} .t p`, '055')); await table(o, 'm'); }),
  phone(PH, 'dash-cockpit-boat', async ({ p, ok, s }) => { for (let i = 0; i < 4; i++) await p.tap(`${s} [data-d="-10"]`); ok('clear', await says(p, `${s} h2`, 'Clear for ten minutes')); }),

  mouse('dash-greenhouse', 'water and air', {}, async (o) => { const { p, ok, k, s } = o; ok('tomatoes', await says(p, `${s} h2`, 'Water the tomatoes')); await p.click(`${s} .go`); ok('watered', await says(p, `${s} h2`, 'Nothing to do')); await p.focus(`${s} .vt`); await k('Enter'); ok('the vent', await says(p, `${s} .vt`, 'open')); await table(o, 'Tomatoes ?52'); }),
  phone(PH, 'dash-greenhouse', async ({ p, ok, s }) => { await p.tap(`${s} .bd >> nth=0`); ok('by the bed', await says(p, `${s} h2`, 'Nothing to do')); }),

  mouse('dash-kitchen-pass', 'tables go out', {}, async (o) => { const { p, ok, s } = o; ok('one is late', await says(p, `${s} h2`, 'Table 7 is')); await p.click(`${s} ol button >> nth=0`); ok('nothing late', await says(p, `${s} h2`, 'Nothing is late, table 3 next')); ok('counted out', await says(p, `${s} .cnt`, '19 ?out tonight')); await table(o, 'Table 12'); }),
  phone(PH, 'dash-kitchen-pass', async ({ p, ok, s }) => { for (let i = 6; i; i--) { await p.tap(`${s} ol button >> nth=0`); await till(p, ([s, n]) => document.querySelectorAll(`${s} ol button`).length < n, [s, i]); } ok('all out', await says(p, `${s} h2`, 'Every table has eaten')); }),



  mouse('dash-night-ward', 'one lamp out', {}, async (o) => { const { p, ok, k, s } = o; ok('six first', await says(p, `${s} h2`, 'Room 6 first')); await p.click(`${s} .go`); ok('then three', await says(p, `${s} h2`, 'Room 3 first, then 8')); ok('noted for the morning', await says(p, `${s} .ho`, '6: thin blanket')); await p.focus(`${s} .rm >> nth=0`); await k('Enter'); ok('asleep', await says(p, `${s} .cd`, 'Room 1 ?Asleep')); await table(o, 'Room 8 ?1:50'); }),
  phone(PH, 'dash-night-ward', async ({ p, ok, s }) => { for (let i = 0; i < 3; i++) await p.tap(`${s} .go`); ok('all dark', await says(p, `${s} h2`, 'All eight asleep')); }),


];
