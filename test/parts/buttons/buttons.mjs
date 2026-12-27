const w = (p, s) => p.$eval(s, (e) => e.getBoundingClientRect().width), act = (p) => p.evaluate(() => document.activeElement.textContent.trim());
export default {
  async buttons(p, ok) {
    await p.click('.pay', { force: true }); ok('blocked press leads to the missing price', await p.evaluate(() => document.activeElement.dataset.price === '90'));
    const w0 = await w(p, '.pay'); await p.keyboard.press('Enter'); ok('unblocked, focus on it', await p.evaluate(() => document.activeElement.matches('.pay') && document.activeElement.ariaDisabled === 'false'));
    const w1 = await w(p, '.pay'); await p.keyboard.press('Enter'); await p.waitForTimeout(100); ok('busy', await p.getAttribute('.pay', 'aria-busy') === 'true'); const w2 = await w(p, '.pay');
    const down = await p.$eval('.pay .face', (e) => getComputedStyle(e).translate); ok(`stays pressed while busy: ${down}`, parseFloat(down.split(' ')[1]) > 0); await p.keyboard.press('Enter'); await p.keyboard.press('Enter');
    await p.waitForTimeout(2100); ok('done, width same ' + [w0, w1, w2, await w(p, '.pay')], await p.textContent('.pay .on') === 'Paid' && new Set([w0, w1, w2, await w(p, '.pay')]).size === 1); ok('up again', !(await p.$eval('.pay .face', (e) => parseFloat(getComputedStyle(e).translate.split(' ')[1]))));
    await p.click('.pay', { force: true }); await p.waitForTimeout(100); ok('cannot be paid twice', await p.getAttribute('.pay', 'aria-busy') === 'false');
    await p.dblclick('.text'); await p.waitForTimeout(1300); ok('text sent once', await p.textContent('.text .on') === 'Sent' && /told at/.test(await p.textContent('.told'))); await p.waitForTimeout(2300); ok('back', await p.textContent('.text .on') === 'Text Asha');
    // edge press: 1px inside the edge still clicks although the face has shrunk
    const r = await p.locator('.text').boundingBox(); await p.mouse.move(r.x + 1, r.y + 20); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(60); ok('press on the very edge counts', await p.getAttribute('.text', 'aria-busy') === 'true');
    await p.click('[data-copy]'); await p.waitForTimeout(150); ok('copied', await p.getAttribute('[data-copy]', 'aria-label') === 'Copied' && await p.evaluate(() => navigator.clipboard.readText()) === '2217');
    await p.click('.destroy'); ok('undo focused', await act(p) === 'Put it back'); await p.keyboard.press('Space'); ok('back, focus on delete', await act(p) === 'Delete ticket');
    const t = await p.$eval('.pay .face', (e) => getComputedStyle(e).transitionDuration); ok('release uses spring ' + t, t.startsWith('0.38'));
  },
  async 'buttons@phone'(p, ok) { const r = await p.locator('.pay .face').boundingBox(), l = await p.locator('.c-job').boundingBox(); ok(`full width ${r.width} of ${l.width}`, l.width - r.width <= 40); const h = await p.locator('[data-price]').evaluate((e) => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + 20, r.top - 5) === e && document.elementFromPoint(r.left + 20, r.bottom + 5) === e; }); ok('small one has 44px target', h); await p.tap('[data-price]'); await p.tap('.pay'); await p.waitForTimeout(80); ok('tap works', await p.getAttribute('.pay', 'aria-busy') === 'true'); },
  async 'buttons@calm'(p, ok) { ok('no travel time', (await p.$eval('.pay .face', (e) => getComputedStyle(e).transitionProperty + getComputedStyle(e).transitionDuration)).includes('none')); },
};
