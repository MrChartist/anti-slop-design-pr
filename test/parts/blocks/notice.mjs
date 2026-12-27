const L = (p) => p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent), n = (p) => p.locator('.c-note .msg:visible').count();
export default {
  async keys(p, ok) {
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); ok('banner closed', await n(p) === 3); ok(`focus on: ${await L(p)}`, await L(p) === 'See the 08:02');
    await p.keyboard.press('Tab'); await p.keyboard.press('Space'); await p.waitForTimeout(450); ok(`next: ${await L(p)}`, await L(p) === 'Close: bicycles');
    await p.keyboard.press('Tab'); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await p.waitForTimeout(1000); ok(`paid, focus kept: ${await L(p)}`, /^Paid/.test(await L(p))); ok('same box', await p.locator('.msg.done').count() === 1 && await p.locator('.msg.wrong').count() === 0); await p.waitForTimeout(250);
    await p.click('.again button'); ok('all back', await n(p) === 4 && await p.locator('.msg.wrong').count() === 1);
  },
  async mouse(p, ok) { const b = p.locator('.shut'); await b.nth(0).click(); await p.waitForTimeout(40); await b.nth(1).click(); await p.waitForTimeout(500); ok('two at once', await n(p) === 2); await p.click('.again button'); await b.nth(2).dblclick(); await p.waitForTimeout(400); ok('double', await n(p) === 3); ok('refused has no close', await p.locator('.wrong .shut').count() === 0); },
  async calm(p, ok) { await p.locator('.shut').nth(0).click(); await p.waitForTimeout(30); ok('gone at once, no movement', await n(p) === 3 && await p.evaluate(() => document.getAnimations().length) === 0); },
  async 'phone touch'(p, ok) { ok('targets', await p.$$eval('.c-note button', (b) => b.every((x) => { const r = x.getBoundingClientRect(); return r.height >= 44 && r.width >= 44; }))); await p.locator('.shut').nth(1).tap(); await p.waitForTimeout(400); ok('tap', await n(p) === 3); },
};
