const T = (p) => p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent);
const n = (p) => p.locator('.c-rows li').count(), H = (p) => p.textContent('.c-rows .head label span');
export default {
  async mouse(p, ok) {
    const c = p.locator('.c-rows li input'), y = await p.$eval('.c-rows ul', (e) => e.getBoundingClientRect().top + scrollY);
    await c.nth(1).click(); await c.nth(3).click({ modifiers: ['Shift'] }); ok('range', await H(p) === '3 chosen'); await p.waitForTimeout(200);
    ok('nothing jumped', y === await p.$eval('.c-rows ul', (e) => e.getBoundingClientRect().top + scrollY));
    await p.click('[data-do="Handed back"]'); ok('three gone', await n(p) === 2); ok('focus next', /fan/.test(await T(p))); ok('says so', /Handed back: 3 things/.test(await p.textContent('.undo')));
    await p.waitForTimeout(350);
    await p.click('.undo button'); ok('undo restores', await n(p) === 5 && /Violin/.test(await p.textContent('.c-rows li:nth-child(2)')));
    const hb = await p.locator('.head input').boundingBox(), hit = () => p.mouse.click(hb.x + 10, hb.y + 10); await hit(); ok('all', await H(p) === '5 chosen'); await hit(); ok('none', await H(p) === '5 things to hand back');
    await p.locator('li [data-one]').first().dblclick(); ok(`double click takes ${5 - await n(p)}`, await n(p) === 4);
    await p.click('.demo [data-fill="1"]'); await p.click('li [data-one]'); ok('empty', await p.isVisible('.bare') && !(await p.isVisible('.head label'))); ok('focus undo', await T(p) === 'Undo'); await p.waitForTimeout(100);
    await p.click('.bare button'); ok('first one', await n(p) === 1 && /Hand back/.test(await T(p)));
  },
  async keys(p, ok) {
    await p.locator('li input').first().focus(); await p.keyboard.press('Space'); ok('space ticks', await H(p) === '1 chosen'); await p.keyboard.press('Escape'); ok('escape clears', await H(p) === '5 things to hand back'); ok('focus kept', /Headphones/.test(await T(p)));
    await p.keyboard.press('Space'); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Shift+Tab'); ok(`bar reachable ${await T(p)}`, await T(p) === 'Hand back'); await p.keyboard.press('Escape'); ok('focus returns to heading tick', /Choose all/.test(await T(p)));
  },
  async 'phone touch'(p, ok) { await p.locator('li input').nth(2).tap(); await p.locator('li input').nth(3).tap(); await p.waitForTimeout(200); const l = await p.locator('.head').boundingBox(); ok(`bar one line ${l.height}`, l.height < 64); await p.evaluate(() => scrollTo(0, 400)); ok('bar stays', (await p.locator('.head').boundingBox()).y < 2); },
  async 'calm'(p, ok) { await p.locator('li [data-one]').first().click(); ok('no movement', await p.evaluate(() => document.getAnimations().length) === 0); },
};
