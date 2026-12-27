const N = (p) => p.textContent('.c-story .bar span'), F = (p) => p.evaluate(() => [...document.querySelectorAll('.c-story figure button')].indexOf(document.activeElement));
const home = (p) => p.$$eval('.c-story figure button', (b) => b.every((x) => x.querySelector('svg'))), R = (p, q) => p.$eval(q, (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); });
export default {
  async mouse(p, ok) {
    const a = await p.$$eval('.c-story figure button', (b) => b.map((x) => Math.round(x.getBoundingClientRect().height))); ok(`rows level ${a}`, Math.abs(a[0] - a[1]) < 2 && Math.abs(a[2] - a[3]) < 2 && Math.abs(a[3] - a[4]) < 2);
    const h0 = await R(p, '.c-story figure:nth-child(2) button svg'); const s1 = await p.evaluate(() => { document.querySelectorAll('.c-story figure button')[1].click(); const r = document.querySelector('.c-story li:nth-child(2) svg').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }); ok(`starts where it was ${h0} ${s1}`, Math.abs(s1[0] - h0[0]) < 150 && s1[2] < 900);
    await p.waitForTimeout(40); await p.waitForTimeout(400); ok('one of each picture', await p.locator('.c-story li svg').count() === 5 && await p.locator('.c-story figure svg').count() === 0);
    const r = await R(p, '.c-story li:nth-child(2) svg'); ok(`keeps shape, fits ${r}`, Math.abs(r[2] / r[3] - 400 / 600) < .01 && r[1] >= 0 && r[3] <= 700);
    await p.click('[data-by="1"]'); await p.click('[data-by="1"]'); await p.waitForTimeout(900); ok(`next twice fast: ${await N(p)}`, await N(p) === '4 of 5'); ok('fourth in view', Math.abs((await R(p, '.c-story li:nth-child(4)'))[0]) < 2);
    await p.click('.c-story .x'); await p.waitForTimeout(350); ok('closed, all home', await home(p) && !(await p.$eval('.c-story dialog', (d) => d.open))); ok('focus on the last seen', await F(p) === 3); const h = await R(p, '.c-story figure:nth-child(2) button svg'), b = await R(p, '.c-story figure:nth-child(2) button'); ok('fits its place', String(h) === String(b));
    await p.locator('.c-story figure button').nth(0).click(); await p.waitForTimeout(60); await p.keyboard.press('Escape'); await p.waitForTimeout(400); ok('escape half way', await home(p)); await p.locator('.c-story figure button').nth(0).click(); await p.waitForTimeout(400); await p.mouse.click(6, 6); await p.waitForTimeout(400); ok('press beside it closes', await home(p));
  },
  async keys(p, ok) {
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); ok('focus inside', await p.evaluate(() => document.activeElement.textContent === 'Close')); await p.keyboard.press('ArrowLeft'); ok('no wrap', await N(p) === '1 of 5' && (await p.getAttribute('[data-by="-1"]', 'aria-disabled')) === 'true');
    await p.keyboard.press('End'); await p.waitForTimeout(700); ok('end', await N(p) === '5 of 5'); ok('caption', /punches/.test(await p.textContent('.bar p'))); await p.keyboard.press('Home'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900); ok(`home, right ${await N(p)}`, await N(p) === '2 of 5'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await p.waitForTimeout(400); ok('back', await F(p) === 1 && await home(p));
  },
  async calm(p, ok) { await p.locator('.c-story figure button').nth(2).click(); ok('no travel', await p.evaluate(() => document.querySelector('.c-story li:nth-child(3) svg').getAnimations().every((a) => a.playState === 'finished'))); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(40); ok('no slide', Math.abs((await R(p, '.c-story li:nth-child(4)'))[0]) < 2); await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('back', await home(p)); },
  async 'phone touch'(p, ok) {
    await p.locator('.c-story figure button').nth(0).tap(); await p.waitForTimeout(450);
    const c = await p.context().newCDPSession(p), t = (type, x) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 300 }] });
    await t('touchStart', 330); for (let x = 320; x >= 120; x -= 20) { await t('touchMove', x); await p.waitForTimeout(12); } const l = (await R(p, '.c-story li:nth-child(1)'))[0]; ok(`follows the finger ${l}`, l < -120); await t('touchEnd'); await p.waitForFunction(() => /^2 of/.test(document.querySelector('.c-story .bar span').textContent), null, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(500); ok(`swiped: ${await N(p)}`, await N(p) === '2 of 5');
    await p.setViewportSize({ width: 780, height: 390 }); await p.waitForTimeout(300); ok(`turned: ${await N(p)}`, await N(p) === '2 of 5' && Math.abs((await R(p, '.c-story li:nth-child(2)'))[0]) < 2);
    await p.locator('.c-story .x').tap(); await p.waitForTimeout(400); ok('home', await home(p) && await F(p) === 1);
  },
};
