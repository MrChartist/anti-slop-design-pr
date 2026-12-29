// The README's pictures that come from the finished site: node tools/build-readme.mjs [kinds|looks|how|report <folder>]
// Not part of the build: run it after build-guide when the site looks different, then open the pictures before committing them.
// Their corners are clear, so they stand on GitHub's light page and on its dark one.
import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import sharp from 'sharp';
const { chromium } = await import('playwright').catch(async () => (await import('node:module')).createRequire('/')('playwright'));
const root = new URL('../', import.meta.url), out = fileURLToPath(new URL('docs/img/', root)), want = process.argv[2], b = await chromium.launch();
const kinds = JSON.parse(readFileSync(new URL('docs/guide/items.js', root), 'utf8').match(/"kinds":(\[.*?\}\])/s)[1]), home = new URL('index.html', root).href, all = kinds.reduce((n, k) => n + k.n, 0);
const site = async (o) => { const p = await b.newPage(o); await p.goto(home); await p.addStyleTag({ content: '.bar,.top{display:none!important}*{animation:none!important;transition:none!important}' }); await p.waitForTimeout(900); return p; };
const write = async (name, buf, quality = 84) => { const i = await sharp(buf).webp({ quality, alphaQuality: 90, effort: 6 }).toFile(`${out}${name}`); console.log(name, `${i.width} x ${i.height}`, `${Math.round(i.size / 1024)} KB`); };
// Rounded pieces laid side by side on nothing.
const sheet = async (cells, across, gap, r) => { const { width: w, height: h } = await sharp(cells[0]).metadata(), mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}"/></svg>`), rows = Math.ceil(cells.length / across); const cut = await Promise.all(cells.map((c) => sharp(c).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer())); return sharp({ create: { width: across * w + (across - 1) * gap, height: rows * h + (rows - 1) * gap, channels: 4, background: '#0000' } }).composite(cut.map((input, i) => ({ input, left: (i % across) * (w + gap), top: Math.floor(i / across) * (h + gap) }))).png().toBuffer(); };

// Every kind, each by one of its parts.
if (!want || want === 'kinds') {
  const p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 }); await p.goto(new URL('parts/first.html', root).href);
  const shows = await (await site({})).$$eval('#strip a', (l) => l.map((a) => [a.dataset.kind, a.querySelector('img').src]));
  await p.evaluate(([shows, kinds, all, SHORT]) => { const at = new Map(kinds.map((k) => [k.id, k])); document.body.innerHTML = `<style>html,body{background:none!important}#sheet{width:1200px;display:grid;grid-template-columns:repeat(6,1fr);gap:12px;font:600 14.5px/1.15 var(--font-body)}#sheet>*{border-radius:18px;overflow:hidden;color:#fff;background:#14283f;display:grid;grid-template-rows:minmax(0,1fr) 38px}#sheet>:nth-child(2){grid-area:span 2/span 2;grid-template-rows:auto minmax(0,1fr);border-radius:26px;font-size:22px}#sheet img{width:100%;height:100%;object-fit:cover;display:block;aspect-ratio:3/2}#sheet>:nth-child(2) img{height:auto}#sheet b{padding:0 12px;font-weight:600;letter-spacing:-.01em;display:flex;justify-content:space-between;align-items:center;gap:6px;white-space:nowrap}#sheet>:nth-child(2) b{padding:0 20px}#sheet i{font-style:normal;opacity:.72;font-variant-numeric:tabular-nums}#sheet .all{grid-column:span 2;background:radial-gradient(120% 160% at 10% 0,#2f7fe6,#0b3f94 60%,#082a66);padding:20px 24px;display:flex;flex-direction:column;justify-content:space-between;font-size:21px}#sheet .all strong{font:var(--display-weight) 88px/.8 var(--font-display);letter-spacing:-.04em}</style><div id="sheet"><div class="all"><strong>${all}</strong>parts in ${kinds.length} kinds</div>${shows.map(([k, src]) => `<div><img src="${src}"><b>${SHORT[k] ?? at.get(k).name}<i>${at.get(k).n}</i></b></div>`).join('')}</div>`; }, [shows, kinds, all, { navbar: 'Navbars, web', phonebar: 'Navbars, phone', moving: 'Moving through', controls: 'Switches', dropdowns: 'Dropdowns', messages: 'Messages', people: 'People, proof', media: 'Pictures, film', accounts: 'Accounts', asks: 'Calls to action', chat: 'Chat' }]);
  await p.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth)); await p.waitForTimeout(300); await write('kinds.webp', await p.locator('#sheet').screenshot({ omitBackground: true }), 82);
}
// Eighteen looks, each worn by the same room of the site.
if (!want || want === 'looks') {
  const p = await site({ viewport: { width: 1100, height: 760 } }); await p.addStyleTag({ content: '.worn{min-height:0!important;height:640px!important;--in:40px;border-radius:0!important;margin-inline:calc(-1*var(--side))!important;box-shadow:none!important}' }); const names = await p.$$eval('#d-look option', (o) => o.map((x) => x.value)), cells = [];
  await p.locator('.worn').scrollIntoViewIfNeeded(); for (const n of names) { await p.evaluate((v) => { const s = document.querySelector('#d-look'); s.value = v; s.onchange({ target: s }); }, n); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(450); cells.push(await sharp(await p.locator('.worn').screenshot()).resize(788).toBuffer()); }
  await write('looks.webp', await sheet(cells, 3, 20, 34));
}
// The way of one page, step by step.
if (!want || want === 'how') {
  const p = await site({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 1.5 }); await p.addStyleTag({ content: '.gallery{flex-direction:column;overflow:visible!important}.gallery article{width:820px!important;height:512px!important;min-height:0!important;border-radius:0!important;box-shadow:none!important}.gallery .names{background:#e9edf1!important}.gallery .names i,.gallery .names li:not(:first-child){background:#fff!important}' }); const cells = [];
  await p.$$eval('.gallery article p', (l) => l.forEach((x) => { x.textContent = x.textContent.replace(' Press a number.', '').replace('you can pull its shore', 'its shore can be pulled'); })); for (const a of await p.$$('.gallery article')) { await a.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); cells.push(await sharp(await a.screenshot()).extract({ left: 2, top: 2, width: 1226, height: 764 }).toBuffer()); } await write('how.webp', await sheet(cells, 2, 24, 48));
}
// A real report of the checkup: its head and the first four faults that have a picture.  checkup eval/checks/shop/faulty --out <folder>
if (want === 'report') {
  const p = await b.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 2 }); await p.goto(new URL(`${process.argv[3]}/index.html`, `file://${process.cwd()}/`).href);
  const h = await p.evaluate(() => { const rows = [...document.querySelectorAll('li,article')].filter((r) => r.querySelector('input[type=checkbox]') && !r.querySelector('li,article')); rows.filter((r) => !r.querySelector('img')).forEach((r) => r.remove()); const keep = [...document.querySelectorAll('li,article')].filter((r) => r.querySelector('input[type=checkbox]') && r.querySelector('img')); keep.slice(4).forEach((r) => r.remove()); return keep[3].getBoundingClientRect().bottom + scrollY + 48; });
  await p.waitForTimeout(500); await write('checkup.webp', await sheet([await p.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: 1180, height: h } })], 1, 0, 60), 88);
}
await b.close();
