// The home page: the price list adds up, the date is the longest job's, and the page says truly whether it is open.
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tx = (p, s) => p.$eval(s, (e) => e.textContent.trim());
export default ({ PH }) => [
  ['page-home', { clock: '2026-05-04T10:00:00' }, async ({ p, ok, w }) => {
    ok('one title', await p.locator('.c-page-home h1').count() === 1); ok('the leg is chosen', await tx(p, '.sum b') === '€45' && /Wednesday 6 May/.test(await tx(p, '.sum span')));
    await p.focus('[name=broken] >> nth=0'); await p.keyboard.press('Space'); await p.keyboard.press('Tab'); await p.keyboard.press('Space'); await w(800);
    ok('it adds up', await tx(p, '.sum b') === '€265'); ok('the longest job sets the day', /Tuesday 12 May/.test(await tx(p, '.sum span'))); ok('and the chair shows where', await p.locator('.sit i.on').count() === 3);
    for (const i of [0, 1, 3]) await p.locator('[name=broken]').nth(i).uncheck(); await w(800); ok('nothing chosen, nothing to pay', await tx(p, '.sum b') === '€0'); ok('shut on Mondays', await tx(p, '.open') === 'We open again on Tuesday at nine'); ok('fits', await wide(p)); }],
  ['page-home: open', { clock: '2026-05-06T10:00:00' }, async ({ p, ok }) => { ok('open now', await tx(p, '.open') === 'We are open until five'); await p.click('.bar a >> nth=1'); ok('the bar goes there', /page-home-price/.test(p.url())); }],
  ['page-home: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok }) => { await p.locator('.two label').nth(2).tap(); ok('by finger, at once', await tx(p, '.sum b') === '€185'); ok('fits', await wide(p)); ok('nothing moves', await p.evaluate(() => document.getAnimations().length === 0)); }],
];
