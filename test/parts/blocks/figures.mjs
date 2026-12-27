const R = (p) => p.textContent('[data-read]'), lit = (p) => p.$$eval('.seats circle', (c) => c.filter((x) => x.style.opacity === '').length);
export default {
  async mouse(p, ok) {
    const n = await p.$$eval('.seats circle', (c) => ['m', 'g', 's', ''].map((k) => c.filter((x) => x.getAttribute('class') === k).length)); ok(`counts ${n}`, String(n) === '171,94,47,28');
    const w = await p.$$eval('.who button', (b) => b.map((x) => x.getBoundingClientRect().width)); ok('widths are true', Math.abs(w[0] / w[2] - 171 / 47) < .05);
    await p.hover('[data-k=s]'); ok('hover lights', await lit(p) === 47); await p.mouse.move(5, 5); ok('and leaves', await lit(p) === 340);
    await p.click('[data-k=g]'); await p.mouse.move(5, 5); ok('kept', await lit(p) === 94); await p.click('[data-k=g]'); await p.mouse.move(5, 5); ok('let go', await lit(p) === 340);
    const b = await p.locator('.plot input').boundingBox(); await p.mouse.move(b.x + b.width * 7 / 21, b.y + 50); ok(`reads ${await R(p)}`, await R(p) === '14 days before: 97 sold, 2 ahead'); await p.mouse.move(5, 5); ok('back to today', /^Tonight: 312/.test(await R(p)));
    const dot = await p.locator('.day i').first().boundingBox(), e = await p.locator('.ends span').first().boundingBox(); ok('label level with its line', Math.abs(dot.y + dot.height / 2 - e.y - e.height / 2) < 1.5);
  },
  async keys(p, ok) { await p.keyboard.press('Tab'); ok('focus lights', await lit(p) === 171); await p.keyboard.press('Space'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); ok('kept lit', await lit(p) === 171); await p.keyboard.press('Home'); ok(`first day ${await R(p)}`, await R(p) === '21 days before: 18 sold, 12 behind'); await p.keyboard.press('Escape'); ok('escape', /^Tonight/.test(await R(p))); },
  async 'phone touch'(p, ok) { await p.locator('.plot').scrollIntoViewIfNeeded(); const b = await p.locator('.plot input').boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + 40); ok(`tap reads ${await R(p)}`, !/^Tonight/.test(await R(p))); await p.locator('[data-k=s]').tap(); ok('tap lights', await lit(p) === 47); },
};
