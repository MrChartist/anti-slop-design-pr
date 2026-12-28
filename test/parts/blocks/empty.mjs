const T = (p) => p.evaluate(() => document.activeElement.textContent);
export default {
  async keys(p, ok) {
    await p.keyboard.press('Tab'); await p.keyboard.type('cordless drill'); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok(`hung: ${await T(p)}`, await T(p) === 'Cordless drill, lent by you'); ok('its name is on the card', await p.locator('.first .pic.hung .tag').innerText() === 'Cordless drill');
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); ok(`found: ${await T(p)}`, await T(p) === 'Two drills within 2 km' && await p.locator('.lost li').count() === 2);
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); ok(`asked: ${await T(p)}`, /^Asked just now/.test(await T(p)));
  },
  async mouse(p, ok) { await p.click('.first button'); ok('nothing typed, nothing hung', await p.locator('.first form').count() === 1); await p.click('[data-any]'); ok('any day', /from Tuesday/.test(await T(p))); await p.dblclick('[data-ask]'); ok('double ask', await p.locator('[data-ask]').count() === 0); },
  async calm(p, ok) { await p.fill('.first input', 'saw'); await p.click('.first button'); ok('no movement', await p.evaluate(() => document.getAnimations().length) === 0); },
  async 'phone touch'(p, ok) { ok('targets', await p.$$eval('.c-empty button', (b) => b.every((x) => x.getBoundingClientRect().height >= 44))); },
};
