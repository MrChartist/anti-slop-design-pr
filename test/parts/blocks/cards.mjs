const A = (p) => p.evaluate(() => document.activeElement.textContent.trim());
export default {
  async mouse(p, ok) {
    await p.locator('.c-card li').first().click({ position: { x: 90, y: 200 } }); ok('whole card opens', (await p.evaluate(() => location.hash)) === '#/props/green-armchair');
    await p.evaluate(() => { location.hash = ''; }); await p.getByRole('button', { name: 'Save Teapot' }).click(); ok('save does not open', (await p.evaluate(() => location.hash)) === ''); ok('saved', await p.locator('button[aria-pressed=true]').count() === 2);
    await p.getByRole('button', { name: 'Save Teapot' }).dblclick(); ok('double is back where it was', await p.locator('button[aria-pressed=true]').count() === 2);
    const h = await p.$$eval('.c-card h3', (x) => x.map((e) => Math.round(e.getBoundingClientRect().top))); ok(`the tall and the low end on one line ${h}`, h[0] === h[1] && h[1] === h[3] && h[3] === h[4] && h[2] < h[3]);
    const s = await p.$$eval('.c-card li button', (x) => x.map((e) => Math.round(e.getBoundingClientRect().bottom))); ok(`so do their buttons ${s}`, s[0] === s[1] && s[1] === s[3] && s[3] === s[4]);
    const w = await p.$$eval('.c-card li img', (x) => x.map((e) => e.getBoundingClientRect().width)); ok('one scale', Math.abs(w[0] / w[1] - 6.9 / 2) < .02);
    const r = await p.locator('.c-card li').first().boundingBox(); await p.mouse.move(r.x + 50, r.y + 160); await p.mouse.down(); await p.waitForTimeout(160); ok('the thing goes down', (await p.$eval('.c-card li img', (e) => getComputedStyle(e).translate)) === '0px 5px'); await p.mouse.move(5, 5); await p.mouse.up();
  },
  async keys(p, ok) {
    await p.keyboard.press('Tab'); ok('link', await A(p) === 'The green armchair'); ok('ring round the card', (await p.$eval('.c-card a', (e) => getComputedStyle(e, '::after').outlineStyle)) === 'solid');
    await p.keyboard.press('Tab'); ok('button', await A(p) === 'Save The green armchair'); await p.keyboard.press('Space'); ok('space saves', (await p.locator('button').first().getAttribute('aria-pressed')) === 'true');
    await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Enter'); ok('enter opens', (await p.evaluate(() => location.hash)) === '#/props/green-armchair');
  },
  async 'phone touch'(p, ok) { const b = await p.locator('.c-card button').first().boundingBox(); ok('target', b.height >= 44); await p.locator('.c-card button').first().tap(); ok('tap saves', (await p.locator('button').first().getAttribute('aria-pressed')) === 'true'); },
  async calm(p, ok) { ok('no transition', (await p.$eval('.c-card li img', (e) => getComputedStyle(e).transitionDuration)) === '0s'); },
};
