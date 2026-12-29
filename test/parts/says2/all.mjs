const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim().replace(/\s+/g, ' '));
// Everything to press is at least 44 high; a radio counts by its label, a domino by its faces.
const low = (p, s) => p.$$eval(`${s} :is(button,.k,label:has([type=radio]))`, (l) => l.filter((e) => e.checkVisibility({ visibilityProperty: true })).filter((e) => Math.max(...[e, ...e.children].map((x) => x.getBoundingClientRect().height)) < 43.5).map((e) => e.textContent.trim() || e.ariaLabel).join());
// Wait for what should come, not for a time.
const till = async (p, f, a, timeout = 8000) => { try { await p.waitForFunction(f, a, { timeout }); return true; } catch { return false; } };
const says = (p, s, t, ms) => till(p, ([s, t]) => new RegExp(t).test((document.querySelector(s)?.textContent || '').replace(/\s+/g, ' ')), [s, t], ms);
const phone = (PH, id, more) => [`${id}: finger, calm`, { ...PH, viewport: { width: 340, height: 800 }, reducedMotion: 'reduce' }, async (o) => { const { p, ok } = o, s = `.c-${id}`; ok('fits', await wide(p)); const l = await low(p, s); ok(`tall enough: ${l}`, !l); await more({ ...o, s }); ok('still fits', await wide(p)); }];
const mouse = (id, what, how, more) => [`${id}: ${what}`, how, (o) => more({ ...o, s: `.c-${id}` })];
const live = (s) => `${s} [role=status]`, NOON = '2027-01-06T12:30:00Z';
export default ({ PH }) => [
  mouse('say-paper-plane', 'send, call back, let go', {}, async ({ p, ok, k, s }) => { const was = await p.inputValue(`${s} textarea`); await p.focus(`${s} .k`); await k('Enter'); ok('it flies', await says(p, `${s} h2`, 'In the air')); ok('counts down', await says(p, `${s} .p`, '[5-8] seconds left')); await k('Escape'); ok('called back', await says(p, live(s), 'Nothing was sent')); ok('the words are safe', await p.inputValue(`${s} textarea`) === was && await till(p, (s) => !document.querySelector(`${s} .sheet.off`), s)); await p.click(`${s} .k`); ok('gone in the end', await says(p, `${s} h2`, 'with Ingrid', 20000)); }),
  phone(PH, 'say-paper-plane', async ({ p, ok, s }) => { await p.fill(`${s} textarea`, ' '); await p.tap(`${s} .k`); ok('no blank letters', await says(p, live(s), 'blank')); await p.fill(`${s} textarea`, 'hello'); await p.tap(`${s} .k`); ok('a second a step', await says(p, `${s} .p`, '[4-8] seconds left')); await p.tap(`${s} .k`); ok('back', await says(p, `${s} h2`, 'Back in your hand')); }),


  mouse('say-kettle', 'works, stops, is ready', {}, async ({ p, ok, k, s }) => { ok('honest', await says(p, `${s} h2`, 'About')); const n = (await text(p, `${s} .say p`)).split(' ')[0]; ok(`goes on from ${n}`, await till(p, ([s, n]) => document.querySelector(`${s} .say p`).textContent.split(' ')[0] !== n, [s, n])); await p.focus(`${s} .w`); await k('Enter'); ok('it will whistle', await p.getAttribute(`${s} .w`, 'aria-pressed') === 'true'); await p.clock.setFixedTime(new Date(Date.now() + 9e4)); ok('ready', await says(p, live(s), 'Ready. 1,240')); ok('says how long', await says(p, `${s} .say p`, 'The last 830 took 1 min')); }),
  phone(PH, 'say-kettle', async ({ p, ok, s }) => { await p.tap(`${s} .stop`); ok('adds up', await p.$eval(`${s} .say p`, (e) => (e.textContent.match(/[\d,]{3,}/g) || []).reduce((a, b) => a + +b.replace(',', ''), 0)) === 1240); ok('said', await says(p, live(s), 'Nothing is lost')); }),

  mouse('say-domino', 'on from step three', {}, async ({ p, ok, k, s }) => { ok('stopped', await says(p, `${s} h2`, 'step 3 of 5')); const l = await p.$$eval(`${s} .d`, (l) => l.map((e) => e.ariaLabel.split(': ')[1]).join()); ok(`two done: ${l}`, /^done,done,no answer/.test(l)); await p.focus(`${s} .k`); await k('Enter'); ok('all down', await says(p, `${s} h2`, 'All five', 15000)); await k('Enter'); ok('and again', await says(p, `${s} h2`, 'step 3 of 5', 15000)); }),
  phone(PH, 'say-domino', async ({ p, ok, s }) => { await p.tap(`${s} .k`); ok('at once', await says(p, live(s), 'All five are down')); }),

  mouse('say-lighthouse', 'hours in your own time', { clock: NOON, timezoneId: 'Asia/Kolkata' }, async ({ p, ok, k, s }) => { ok(`an hour that is yours: ${await text(p, `${s} h2`)}`, await says(p, `${s} h2`, '06:30 to 09:00')); ok('says where', await says(p, `${s} .p`, 'in (Kolkata|Calcutta)')); await p.focus(`${s} [role=slider]`); await k('Home'); ok('works at first', await says(p, `${s} .now`, 'Everything works')); for (let i = 0; i < 38; i++) await k('ArrowRight'); const v = await p.getAttribute(`${s} [role=slider]`, 'aria-valuetext'); ok(`dark: ${v}`, /Pay later/.test(v)); await k('End'); ok('and after', await says(p, `${s} .now`, 'works again')); }),
  phone(PH, 'say-lighthouse', async ({ p, ok, s }) => { ok('stands before the dark', await says(p, `${s} .now`, 'before the lamp')); const [d] = await Promise.all([p.waitForEvent('download'), p.tap(`${s} .cal`)]); ok('a calendar file', d.suggestedFilename() === 'planned-work.ics'); await p.tap(`${s} .ok`); ok('noted', await says(p, live(s), 'Noted')); }),





  mouse('ppl-hands', 'words come along', {}, async ({ p, ok, k, s }) => { const at = () => p.$eval(`${s} .tag`, (e) => e.getBoundingClientRect().x); const a = await at(); await p.hover(`${s} .h >> nth=2`); ok('Mrs. Duke', await says(p, `${s} .tag`, 'Doris Duke')); ok('they moved', await till(p, ([s, a]) => Math.abs(document.querySelector(`${s} .tag`).getBoundingClientRect().x - a) > 60, [s, a])); await p.focus(`${s} .h >> nth=0`); await k('Tab'); ok('by key', await says(p, `${s} .tag`, 'Kwint')); }),
  phone(PH, 'ppl-hands', async ({ p, ok, s }) => { await p.tap(`${s} .h >> nth=4`); ok('no name made up', await says(p, `${s} .tag`, 'not on record')); ok('inside', await p.$eval(`${s} .tag`, (e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })); }),




  mouse('ppl-proof-scale', 'weighs', {}, async ({ p, ok, k, s }) => { const ink = () => p.$$eval(`${s} h2 span`, (l) => l.filter((e) => e.classList.contains('on')).length / l.length); ok('three of five', await says(p, live(s), 'Not yet.*takes 5, and 3 are shown')); const part = await ink(); ok('partly inked', part > 0 && part < 1); await p.focus(`${s} .lay button >> nth=1`); await k('Enter'); ok('holds', await says(p, live(s), 'It holds')); ok('all inked', await ink() === 1); await k('Enter'); ok('taken away again', await says(p, live(s), 'Not yet') && await ink() < 1); await p.focus(`${s} fieldset input >> nth=0`); await k('ArrowUp'); ok('no source, no hold', await says(p, live(s), 'Nobody has shown this') && await ink() === 0); }),
  phone(PH, 'ppl-proof-scale', async ({ p, ok, s }) => { await p.tap(`${s} fieldset label >> nth=2`); await p.tap(`${s} .lay button`); ok('too big', await says(p, live(s), 'Six people are not the world')); }),


  mouse('ppl-portrait-sitting', 'come closer', {}, async ({ p, ok, k, s }) => { ok('far off', await says(p, `${s} output`, '2.6 metres')); await p.click(`${s} .pt >> nth=0`); ok('the eyes', await says(p, live(s), 'cathedrals') && await says(p, `${s} output`, 'centimetres')); await k('Escape'); ok('and back', await says(p, `${s} output`, '2.6 metres') && await says(p, live(s), 'twenty-four')); await p.focus(`${s} [type=range]`); await k('End'); ok('by the slider', await says(p, `${s} output`, 'centimetres')); }),
  phone(PH, 'ppl-portrait-sitting', async ({ p, ok, s }) => { await p.tap(`${s} .pt >> nth=1`); ok('the beard', await says(p, live(s), 'No single red')); }),
];
