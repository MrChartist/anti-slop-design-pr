const H = async (p) => (await p.textContent('.c-plan h3')).replace(/\s+/g, ' ');
export default {
  async mouse(p, ok) {
    ok('start', /£26.40 a month The ten/.test(await H(p))); const r = await p.locator('.line').boundingBox(), x = (n) => r.x + r.width * (n - .5) / 14;
    for (const n of [1, 4, 5, 9, 13, 14]) { await p.mouse.click(x(n), r.y + 40); ok(`press on ${n}`, await p.inputValue('.line input') === String(n)); }
    await p.mouse.move(x(14), r.y + 40); await p.mouse.down(); await p.mouse.move(x(3), r.y + 60, { steps: 9 }); ok('drag', await p.inputValue('.line input') === '3' && /£16.50.*Pay each time/.test(await H(p))); await p.mouse.up();
    const m = await p.locator('.at').boundingBox(); ok('marker on 3', Math.abs(m.x + m.width / 2 - x(3)) < 1.5);
    await p.click('text=Under 18'); await p.mouse.click(x(7), r.y + 40); ok('young: monthly from 7', /£18 a month The monthly/.test(await H(p))); ok('scale redrawn', await p.locator('.way').count() === 3 && await p.locator('.line i').count() === 14);
    await p.mouse.click(x(4), r.y + 40); ok('tie said', /costs the same/.test(await p.textContent('.yours p')));
    await p.evaluate(() => addEventListener('choose', (e) => { window.C = e.detail; })); await p.click('.yours button'); ok('chooses', (await p.evaluate(() => window.C.plan)) === 'Pay each time');
  },
  async keys(p, ok) { await p.focus('.line input'); await p.keyboard.press('Home'); ok('home', /£5.50/.test(await H(p)) && /once/.test(await H(p))); await p.keyboard.press('End'); ok('end', /£38.*14 or more/.test(await H(p))); await p.keyboard.press('ArrowLeft'); ok('said', /13 times a month. Monthly, £38/.test(await p.getAttribute('.line input', 'aria-valuetext'))); await p.focus('[name=c-plan-who]'); await p.keyboard.press('ArrowRight'); ok('age by arrow', /£18/.test(await H(p))); },
  async 'phone touch'(p, ok) { const r = await p.locator('.line').boundingBox(); await p.touchscreen.tap(r.x + r.width * 9.5 / 14, r.y + 40); ok('tap', await p.inputValue('.line input') === '10'); },
};
