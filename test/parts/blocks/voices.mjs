export default {
  async mouse(p, ok) { await p.click('.c-voice a'); ok('opens', /lowest/.test(await p.evaluate(() => location.hash))); await p.locator('.c-voice input[value=row]').click(); await p.waitForTimeout(600); const t = await p.$$eval('.c-voice blockquote', (x) => x.map((e) => Math.round(e.getBoundingClientRect().top))); ok(`quotes start level ${t}`, new Set(t).size === 1); ok('each says it is a sample', await p.$$eval('.c-voice figcaption', (x) => x.every((e) => /Sample/.test(e.textContent)))); },
  async keys(p, ok) { await p.locator('.c-voice [data-by="1"]').focus(); await p.keyboard.press('Tab'); ok('link', await p.evaluate(() => document.activeElement.matches('.c-voice a'))); },
};
