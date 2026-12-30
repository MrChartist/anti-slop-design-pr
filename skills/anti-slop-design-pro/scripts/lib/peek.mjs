// A quick look that costs little: every view asked for, on one picture no larger than a screen.
// A model pays for a picture by its size. Ten full screens at double sharpness cost as much as the page itself; one sheet costs a fifteenth of that.
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SIZE = { desktop: [1440, 900], laptop: [1280, 720], tablet: [820, 1180], phone: [390, 844], '4k': [2560, 1440] }, WIDE = 1560;

/** "phone", "desktop@900", "1024x768", "phone > Book this > Saturday", "desktop:320,1480,420,160" (a place, twice as sharp) */
export function readView(text) {
  const [head, ...presses] = String(text).split(/\s*>\s*/), m = /^([a-z0-9]+?)(?:@(\d+))?(?::(-?\d+),(\d+),(\d+),(\d+))?$/i.exec(head.trim()), free = /^(\d{3,4})x(\d{3,4})$/.exec(m?.[1] || ''), size = free ? [Number(free[1]), Number(free[2])] : SIZE[m?.[1]];
  if (!size) throw new Error(`“${text}” is not a view. ${Object.keys(SIZE).join(', ')} or 1024x768; then @900 for further down, “> Book this” to press something, :left,top,width,height for one place close up.`);
  return { text: String(text), name: m[1], size, y: Number(m[2] || 0), at: m[3] === undefined ? null : m.slice(3).map(Number), presses: presses.filter(Boolean) };
}

/** Puts pictures side by side on one sheet. Each tile: { data (Buffer, jpeg), width (in points on the sheet), label } */
export async function sheet(browser, tiles, out) {
  const c = await browser.newContext({ viewport: { width: WIDE, height: 400 }, deviceScaleFactor: 1 }), p = await c.newPage();
  try {
    await p.setContent(`<style>body{margin:0;padding:8px;background:#777;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;width:${WIDE}px;box-sizing:border-box}figure{margin:0}img{display:block;height:auto}figcaption{font:600 12px/18px system-ui;color:#fff;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}</style>${tiles.map((t) => `<figure style="width:${t.width}px"><figcaption>${String(t.label).replace(/[&<]/g, (x) => ({ '&': '&amp;', '<': '&lt;' })[x])}</figcaption><img width="${t.width}" src="data:image/jpeg;base64,${t.data.toString('base64')}"></figure>`).join('')}`);
    await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => 0)))); mkdirSync(dirname(out), { recursive: true });
    const wide = Math.ceil(await p.evaluate(() => Math.max(...[...document.querySelectorAll('figure')].map((f) => f.getBoundingClientRect().right)) + 8)), high = Math.ceil(await p.evaluate(() => document.body.getBoundingClientRect().height));
    await p.screenshot({ path: out, type: 'jpeg', quality: 80, fullPage: true, clip: { x: 0, y: 0, width: Math.min(WIDE, wide), height: high } }); return [Math.min(WIDE, wide), high];
  } finally { await c.close(); }
}

async function press(p, name) {
  const exact = (r) => p.getByRole(r, { name, exact: true }), loose = (r) => p.getByRole(r, { name }), tries = [...['button', 'link', 'tab', 'radio', 'checkbox', 'option', 'menuitem', 'switch'].flatMap((r) => [exact(r), loose(r)]), p.getByLabel(name), p.getByText(name, { exact: true }), ...(/^[.#[]/.test(name) ? [p.locator(name)] : [])];
  // What stands on the screen now comes before the same word further down.
  const all = []; for (const t of tries) for (let i = 0, n = Math.min(await t.count(), 6); i < n; i++) if (await t.nth(i).isVisible()) all.push(t.nth(i));
  const { width, height } = p.viewportSize(), here = []; for (const e of all) { const b = await e.boundingBox(); here.push(!!b && b.y + b.height > 0 && b.y < height && b.x < width && b.x + b.width > 0); }
  for (const e of [...all.filter((_, i) => here[i]), ...all.filter((_, i) => !here[i])]) { try { await e.click({ timeout: 2500 }); return true; } catch { try { await e.dispatchEvent('click'); return true; } catch { /* the next one */ } } }
  return false;
}

export async function peek(target, views = [], { cwd = process.cwd(), out = '.antislop/peek.jpg', browser: given, wait = 700 } = {}) {
  const { findPlaywright } = await import('./look.mjs'), url = /^(?:https?|file):/.test(target) ? target : existsSync(resolve(cwd, target)) ? pathToFileURL(resolve(cwd, target)).href : null; if (!url) throw new Error(`Nothing to open at ${target}`);
  const asked = (views.length ? views : ['desktop', 'phone']).map(readView), browser = given || await (await findPlaywright()).chromium.launch(), tiles = [], said = [];
  // One desktop screen alone is shown at its own size; several share the width two to a row. Phones stand four to a row.
  const large = asked.filter((v) => !v.at && v.size[0] >= 1000).length;
  try {
    for (const v of asked) {
      const [w, h] = v.size, touch = w < 700, c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: v.at ? 2 : 1, bypassCSP: true, ...(touch && { hasTouch: true, isMobile: true }) }), p = await c.newPage(); p.on('pageerror', (e) => said.push(`${v.text}: error “${String(e.message).split('\n')[0].slice(0, 140)}”`));
      p.setDefaultTimeout(25000);
      try {
        await p.goto(url, { waitUntil: 'load' }); await p.evaluate(() => document.fonts?.ready.then(() => 0)); await p.waitForTimeout(wait); if (v.y) { await p.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), v.y); await p.waitForTimeout(wait / 2); }
        for (const n of v.presses) { if (!await press(p, n)) { said.push(`${v.text}: nothing called “${n}” can be pressed`); break; } await p.waitForTimeout(wait); }
        const wide = await p.evaluate(() => document.documentElement.scrollWidth) - w; if (wide > 1) said.push(`${v.text}: ${wide}px wider than the screen`);
        if (v.at) { const [x, y, a, b] = v.at; tiles.push({ data: await p.screenshot({ type: 'jpeg', quality: 86, fullPage: true, clip: { x: Math.max(0, x), y, width: a, height: b } }), width: Math.min(WIDE - 16, a * 2), label: v.text }); }
        else tiles.push({ data: await p.screenshot({ type: 'jpeg', quality: 84 }), width: w >= 1000 ? (large === 1 ? (asked.length > 1 ? 1120 : 1440) : 767) : touch ? (asked.length > 4 ? 300 : 378) : 500, label: v.text });
      } catch (e) { said.push(`${v.text}: no picture, ${String(e.message).split('\n')[0].slice(0, 120)}`); } finally { await c.close(); }
    }
    if (!tiles.length) throw new Error(said.join('\n')); const file = resolve(cwd, out), [w, h] = await sheet(browser, tiles, file); return { file, width: w, height: h, tokens: Math.round(w * h / 750), said: [...new Set(said)] };
  } finally { if (!given) await browser.close(); }
}
export const peekText = (r, cwd = process.cwd()) => [`${relative(cwd, r.file) || r.file}   ${r.width}×${r.height}, about ${r.tokens.toLocaleString('en')} tokens to look at`, ...r.said.map((s) => `  ${s}`)].join('\n');
