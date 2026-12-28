const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const tall = (p, s) => p.$$eval(`${s} :is(a,button,label)`, (l) => l.filter((e) => e.checkVisibility({ visibilityProperty: true }) && !(e.tagName === 'LABEL' && e.htmlFor) && !e.closest('.c-head-dash h2')).filter((e) => e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim() || e.ariaLabel).join());
const text = (p, s) => p.$eval(s, (e) => e.textContent.trim()), at = (p, s) => p.$eval(s, (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; });
const scroll = (p, id, y) => p.$eval(`.c-${id} .run`, (e, t) => { e.scrollTop = t; }, y), css = (p, s, k) => p.$eval(s, (e, n) => getComputedStyle(e).getPropertyValue(n), k);
const focused = (p, s) => p.$eval(s, (e) => e === document.activeElement);
export default ({ PH }) => {
  const small = { ...PH, viewport: { width: 372, height: 800 }, reducedMotion: 'reduce' }, fits = async (p, ok, id) => { ok('fits', await wide(p)); const t = await tall(p, `.c-${id}`); ok(`tall enough: ${t}`, !t); };
  const drag = async (p, x, y, dx, dy, n = 8) => { await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= n; i++) { await p.mouse.move(x + dx * i / n, y + dy * i / n); await p.waitForTimeout(16); } };
  return [
    ['head-article', {}, async ({ p, ok, w }) => {
      const words = await p.$eval('.c-head-article .words', (e) => e.textContent.trim().split(/\s+/).length), m = Math.ceil(words / 230); ok('minutes are true', (await text(p, '.c-head-article .left')) === `${m} minutes to read` && m > 1);
      const same = () => p.evaluate(() => { const s = document.querySelector('.c-head-article'), h = s.querySelector('h2'), f = parseFloat(getComputedStyle(h).fontSize), e = parseFloat(s.querySelector('.run').style.getPropertyValue('--e')), pic = s.querySelector('.pic').getBoundingClientRect(); return Math.abs((h.getBoundingClientRect().bottom - .62 * f - e) - (pic.bottom - e)); });
      ok('the line in the letters lies on the edge', await same() < 1.5); await scroll(p, 'head-article', 120); await w(100); ok('and stays there', await same() < 1.5); await scroll(p, 'head-article', 9999); await w(100); ok('end', await text(p, '.c-head-article .left') === 'That is all of it');
    }],
    ['head-article: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-article'); await p.tap('.c-head-article [aria-pressed]'); ok('saved', await text(p, '.c-head-article [aria-pressed]') === 'Saved'); }],

    ['head-shrink', {}, async ({ p, ok, w }) => {
      const h = async () => (await at(p, '.c-head-shrink .pane')).h, H = await h(); await scroll(p, 'head-shrink', 160); await w(100); const a = await h(); ok(`half way ${a}`, a < H - 120 && a > 120); await scroll(p, 'head-shrink', 9999); await w(100); ok('a bar', Math.abs(await h() - 68) < 1);
      const c = await at(p, '.c-head-shrink .coin'), t = await at(p, '.c-head-shrink h2'), b = await at(p, '.c-head-shrink .play'); ok('round picture', Math.abs(c.w - 48) < 1 && Math.abs(c.h - 48) < 1); ok('title between', t.x > c.r && t.r < b.x); await scroll(p, 'head-shrink', 0); await w(100); ok('and back', Math.abs(await h() - H) < 1);
      await p.click('.c-head-shrink li:nth-child(2) button'); await w(1300); ok('plays', /^0:0[12] of 3:07$/.test(await p.$eval('.c-head-shrink [aria-current]', (e) => e.lastElementChild.textContent)) && await p.getAttribute('.c-head-shrink .play', 'aria-label') === 'Pause');
    }],
    ['head-shrink: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-shrink'); const a = await at(p, '.c-head-shrink .sub'), b = await at(p, '.c-head-shrink .play'), t = await at(p, '.c-head-shrink h2'); ok('nothing overlaps', a.r <= b.x && t.b <= b.y + 6 && t.r <= 356); await p.tap('.c-head-shrink .play'); ok('plays', await p.$$eval('.c-head-shrink [aria-current]', (l) => l.length) === 1); }],

    ['head-profile', {}, async ({ p, ok, w }) => {
      await p.click('.c-head-profile .follow'); ok('one more', /319/.test(await text(p, '.c-head-profile .fans'))); await p.focus('.c-head-profile .write'); await p.keyboard.press('Enter'); await w(500); ok('letter open', await focused(p, '.c-head-profile textarea')); await p.keyboard.press('Escape'); await w(900); ok('shut, focus back', await focused(p, '.c-head-profile .write') && !await p.isVisible('.c-head-profile form'));
      await p.click('.c-head-profile .write'); await w(500); await p.fill('.c-head-profile textarea', 'A bowl'); await p.click('.c-head-profile [type=submit]'); await w(300); ok('sent', /Sent/.test(await text(p, '.c-head-profile .said')));
    }],
    ['head-profile: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-profile'); await p.tap('.c-head-profile .write'); await fits(p, ok, 'head-profile'); await p.tap('.c-head-profile .shut'); ok('shut', !await p.isVisible('.c-head-profile form')); }],

    ['head-product', {}, async ({ p, ok, w }) => {
      await p.click('.c-head-product label:nth-of-type(4)'); await w(800); ok('price and name follow', /€96.*Honey/s.test(await text(p, '.c-head-product .price'))); ok('one wash, one vase left', await p.$$eval('.c-head-product :is(.wash,.thing img)', (l) => l.length) === 2);
      await p.keyboard.press('ArrowUp'); await w(700); ok('arrows', /Fern/.test(await text(p, '.c-head-product .price')) && /142deg/.test(await css(p, '.c-head-product .thing img', 'filter'))); await p.click('.c-head-product .main'); await p.click('.c-head-product .main'); ok('bag', await text(p, '.c-head-product .bag') === 'Bag, 2');
    }],
    ['head-product: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-product'); await p.tap('.c-head-product label:nth-of-type(2)'); ok('colour', await p.$eval('.c-head-product', (e) => e.style.getPropertyValue('--h')) === '222'); }],

    ['head-greeting', { clock: '2026-03-14T09:05:00' }, async ({ p, ok }) => {
      ok('morning', /^Good morning/.test(await text(p, '.c-head-greeting h2'))); ok('next', /^Dentist/.test(await text(p, '.c-head-greeting .next b')) && await text(p, '.c-head-greeting .next span') === '9:15, in 10 minutes'); ok('count', await text(p, '.c-head-greeting .day') === 'Five things left today');
      await p.click('.c-head-greeting .done'); ok('done', /^Lunch/.test(await text(p, '.c-head-greeting .next b'))); await p.focus('.c-head-greeting input'); await p.keyboard.press('End'); ok('night', /^Good night/.test(await text(p, '.c-head-greeting h2')) && await p.$eval('.c-head-greeting .orb', (e) => e.classList.contains('moon'))); await p.click('.c-head-greeting .now'); ok('back', await text(p, '.c-head-greeting output') === '9:05');
    }],
    ['head-greeting: finger, calm', { ...small, clock: '2026-03-14T18:40:00' }, async ({ p, ok }) => { await fits(p, ok, 'head-greeting'); ok('evening', /^Good evening/.test(await text(p, '.c-head-greeting h2'))); const r = await at(p, '.c-head-greeting input'); await p.touchscreen.tap(r.x + r.w / 2, r.y + r.h / 2); ok('noon', /^1[12]:/.test(await text(p, '.c-head-greeting output'))); }],

    ['head-search', {}, async ({ p, ok, w }) => {
      const n = () => p.$$eval('.c-head-search li', (l) => l.map((e) => e.querySelector('b').textContent).join()), i = '.c-head-search input'; await p.fill(i, 'ice'); ok(`by country ${await n()}`, await n() === 'Seljalandsfoss,Kirkjufell'); await p.focus(i); await p.keyboard.press('ArrowDown'); ok('picture follows', await p.waitForFunction(() => document.querySelectorAll('.c-head-search .view img').length === 1).then(() => true, () => false)); await p.keyboard.press('Enter'); ok('chosen', await text(p, '.c-head-search h2') === 'To Kirkjufell' && await p.isVisible('.c-head-search .go'));
      await p.keyboard.press('Escape'); ok('asks again', await text(p, '.c-head-search h2') === 'Where to?' && !await p.isVisible('.c-head-search .go')); await p.fill(i, 'zz'); ok('says so', /No such place/.test(await text(p, '.c-head-search .say')) && !await p.isVisible('.c-head-search ul'));
    }],
    ['head-search: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-search'); await p.tap('.c-head-search li:nth-child(2)'); ok('chosen', await text(p, '.c-head-search h2') === 'To Wadi Rum'); await p.tap('.c-head-search .go'); ok('kept', await text(p, '.c-head-search .go') === 'On your list'); await fits(p, ok, 'head-search'); }],

    ['head-list', {}, async ({ p, ok, w }) => {
      const N = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'], good = async () => (await text(p, '.c-head-list h2')).startsWith(N[await p.$$eval('.c-head-list li', (l) => l.length)]), km = () => p.$$eval('.c-head-list li span:first-of-type', (l) => l.map((e) => parseFloat(e.textContent))); ok('count is true', await good());
      await p.click('.c-head-list label:nth-of-type(2)'); await w(500); ok('still true', await good() && /by the water/.test(await text(p, '.c-head-list h2'))); let k = await km(); ok('shortest first', k.every((x, i) => !i || x >= k[i - 1])); await p.click('.c-head-list .by'); k = await km(); ok('longest first', k.every((x, i) => !i || x <= k[i - 1]));
      await p.focus('.c-head-list label:nth-of-type(2) input'); await p.keyboard.press('ArrowRight'); ok('arrows', /under trees/.test(await text(p, '.c-head-list h2')) && await good());
    }],
    ['head-list: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-list'); await p.tap('.c-head-list label:nth-of-type(4)'); ok('height', /up high/.test(await text(p, '.c-head-list h2'))); await fits(p, ok, 'head-list'); }],

    ['head-split', {}, async ({ p, ok, w }) => {
      const v = async () => +await p.getAttribute('.c-head-split .seam', 'aria-valuenow'), r = await at(p, '.c-head-split .grip'); await drag(p, r.x + 28, r.y + 28, 150, 0); const s = await at(p, '.c-head-split .grip'), far = s.x + s.w / 2 - r.x - r.w / 2; ok(`1 to 1 ${far}`, Math.abs(far - 150) < 2); await w(150); await p.mouse.up(); await w(200); const a = await v(); ok('stays when held still', Math.abs(a - 65) <= 2);
      await p.keyboard.press('ArrowLeft'); ok('arrows', await v() === a - 5 || await v() === a - 4); const t = await at(p, '.c-head-split .top'); await p.mouse.click(t.r - 60, t.y + 120); await w(700); ok('press gives room', await v() === 18);
    }],
    ['head-split: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-split'); const t = await at(p, '.c-head-split .top'); await p.touchscreen.tap(t.x + 40, t.y + 200); ok('drawing', await p.getAttribute('.c-head-split .seam', 'aria-valuenow') === '82'); }],

    ['head-ticket', {}, async ({ p, ok, w }) => {
      const left = () => text(p, '.c-head-ticket .left'); ok('eleven', await left() === '11 seats left'); await p.click('.c-head-ticket button'); await w(600); ok('off', /yours/.test(await left()) && (await p.$eval('.c-head-ticket .stub', (e) => e.style.rotate)) === '3deg'); await p.click('.c-head-ticket button'); await w(600); ok('back on', await left() === '11 seats left' && /^0(deg)?$/.test(await p.$eval('.c-head-ticket .stub', (e) => e.style.rotate)));
      const r = await at(p, '.c-head-ticket .stub'); await drag(p, r.x + 150, r.y + 160, 30, 0); await p.mouse.up(); await w(600); ok('a small pull holds', await left() === '11 seats left'); await drag(p, r.x + 150, r.y + 160, 100, 20); await p.mouse.up(); await w(600); ok('a real pull tears', /yours/.test(await left()));
    }],
    ['head-ticket: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-ticket'); const a = await at(p, '.c-head-ticket .main'), b = await at(p, '.c-head-ticket .stub'); ok('stub is below', b.y >= a.b - 2); await p.tap('.c-head-ticket button'); ok('off', /yours/.test(await text(p, '.c-head-ticket .left'))); await fits(p, ok, 'head-ticket'); }],

    ['head-recipe', {}, async ({ p, ok, w }) => {
      const all = () => p.$$eval('.c-head-recipe dd', (l) => l.map((e) => e.textContent).join()), [less, more] = ['first', 'last'].map((k) => `.c-head-recipe .for button:${k}-child`); ok(`for two ${await all()}`, await all() === '400 g,3 spoons,2 cloves,4 sprigs,½ spoon,4 slices'); await p.click(more); ok(`for three ${await all()}`, await all() === '600 g,4½ spoons,3 cloves,6 sprigs,¾ spoon,6 slices'); for (let i = 0; i < 5; i++) await p.click(more); ok('eight at most', await text(p, '.c-head-recipe output') === 'Eight people' && /^1.6 kg/.test(await all()) && await p.getAttribute(more, 'aria-disabled') === 'true');
      await p.focus(less); for (let i = 0; i < 8; i++) await p.keyboard.press('Enter'); ok(`for one ${await all()}`, await all() === '200 g,1½ spoons,1 clove,2 sprigs,¼ spoon,2 slices'); await scroll(p, 'head-recipe', 200); await w(500); ok('turns', (await css(p, '.c-head-recipe .disc', 'rotate')) === '44deg');
    }],
    ['head-recipe: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-recipe'); await p.tap('.c-head-recipe .for button:last-child'); ok('three', await text(p, '.c-head-recipe output') === 'Three people'); }],

    ['head-place', { clock: '2026-06-21T13:00:00Z' }, async ({ p, ok, w }) => {
      ok(`light in June ${await text(p, '.c-head-place .light')}`, /^Light for1[01] h/.test(await text(p, '.c-head-place .light'))); await p.click('.c-head-place button:nth-of-type(3)'); await w(900); const s = await at(p, '.c-head-place'), r = await at(p, '.c-head-place .pic[src*="image"]:nth-of-type(1)').catch(() => null); ok('name', /^Behind the birches/.test(await text(p, '.c-head-place .spot')));
      const big = await p.$$eval('.c-head-place .pic', (l) => l.filter((e) => e.offsetWidth > 900).map((e) => e.alt)); ok(`one is big ${big} ${s.w} ${r?.w}`, big.length === 1 && /northern lights over snow/.test(big[0])); const b = await at(p, '.c-head-place button:nth-of-type(1)'); ok('the old one is in its frame', await p.$$eval('.c-head-place .pic', (l, x) => l.some((e) => /reflection/.test(e.alt) && Math.abs(e.getBoundingClientRect().x - x) < 2), b.x)); await p.focus('.c-head-place button:nth-of-type(2)'); await p.keyboard.press('Enter'); ok('key', /^Seljalandsfoss/.test(await text(p, '.c-head-place .spot')));
    }],
    ['head-place: finger, calm', { ...small, clock: '2026-12-21T20:00:00Z' }, async ({ p, ok }) => { await fits(p, ok, 'head-place'); ok(`dark ${await text(p, '.c-head-place .light')}`, /^Dark until11:2/.test(await text(p, '.c-head-place .light'))); await p.tap('.c-head-place button:nth-of-type(4)'); ok('lagoon', /^The ice lagoon/.test(await text(p, '.c-head-place .spot'))); }],

    ['head-dash', {}, async ({ p, ok, w }) => {
      const num = (s) => parseInt(s.replace(/\D/g, ''), 10), bars = () => p.$$eval('.c-head-dash li b', (l) => l.map((e) => parseInt(e.textContent.replace(/\D/g, ''), 10)).reduce((a, b) => a + b, 0)), of = async (k) => num(await text(p, `.c-head-dash [data-of=${k}]`)); ok('sold is the sum', await bars() === await of('sold') && await of('sold') === 1187); await p.click('.c-head-dash [data-of=left]'); ok('left is the sum', await bars() === await of('left')); ok('pressed', await p.getAttribute('.c-head-dash [data-of=left]', 'aria-pressed') === 'true');
      await p.focus('.c-head-dash label:nth-of-type(2) input'); await p.keyboard.press('ArrowRight'); await w(300); ok('month', /^2% short of last month/.test(await text(p, '.c-head-dash h2')) && await p.$$eval('.c-head-dash li', (l) => l.length) === 4 && await bars() === await of('left'));
    }],
    ['head-dash: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-dash'); await p.tap('.c-head-dash label:nth-of-type(1)'); await p.tap('.c-head-dash [data-of=money]'); ok('today in money', /^€/.test(await text(p, '.c-head-dash li b')) && /rush was at 8/.test(await text(p, '.c-head-dash h2'))); await fits(p, ok, 'head-dash'); }],

    ['head-film', {}, async ({ p, ok, w }) => {
      const a = await at(p, '.c-head-film'); await p.click('.c-head-film .play'); await w(700); const f = await at(p, '.c-head-film .frame'); ok('full size', Math.abs(f.w - a.w) < 1 && Math.abs(f.h - a.h) < 1); ok('focus on the deck', await focused(p, '.c-head-film .hold')); await p.keyboard.press('ArrowRight'); await w(200); ok('steps', +await p.$eval('.c-head-film video', (v) => v.currentTime) > 1.5 || await p.$eval('.c-head-film video', (v) => v.readyState === 0)); await p.keyboard.press('Escape'); await w(700); ok('closed', (await at(p, '.c-head-film .frame')).w < a.w - 20 && await focused(p, '.c-head-film .play'));
    }],
    ['head-film: finger, calm', small, async ({ p, ok, w }) => { await fits(p, ok, 'head-film'); await p.tap('.c-head-film .play'); await w(200); await fits(p, ok, 'head-film'); await p.tap('.c-head-film .shut'); ok('closed', await p.isVisible('.c-head-film .play')); }],

    ['head-index', {}, async ({ p, ok, w }) => {
      const h = (i) => at(p, `.c-head-index nav a:nth-child(${i})`).then((r) => r.h); await p.hover('.c-head-index nav a:nth-child(2)'); await w(900); ok(`grows ${await h(2)}`, await h(2) > 90 && await h(4) < 50 && await h(6) >= 43.5); await p.focus('.c-head-index nav a:nth-child(6)'); await w(900); ok('by key', await h(6) > 90); await p.keyboard.press('Enter'); await w(1200); const s = await at(p, '.c-head-index'), k = await at(p, '.c-head-index section:nth-of-type(6)'); ok('there', k.y < s.b - 200); await p.click('.c-head-index .up'); await w(1200); ok('and up', await p.$eval('.c-head-index .run', (e) => e.scrollTop < 5));
    }],
    ['head-index: finger, calm', small, async ({ p, ok, w }) => { await fits(p, ok, 'head-index'); await p.tap('.c-head-index nav a:nth-child(3)'); await w(200); const s = await at(p, '.c-head-index'), k = await at(p, '.c-head-index section:nth-of-type(3)'); ok('one press goes', Math.abs(k.y - s.y) < 3); }],

    ['head-stack', {}, async ({ p, ok, w }) => {
      const t = () => text(p, '.c-head-stack h2'), first = await t(); await p.click('.c-head-stack .do button:last-of-type'); await w(700); ok('next', await t() !== first && await text(p, '.c-head-stack .do span') === '2 of 4'); await p.focus('.c-head-stack .pile'); await p.keyboard.press('ArrowLeft'); await w(700); ok('back by key', await t() === first);
      const r = await at(p, '.c-head-stack .pile'); await drag(p, r.x + 250, r.y + 200, 40, 0); await w(150); await p.mouse.up(); await w(600); ok('a short pull goes back', await t() === first); await drag(p, r.x + 250, r.y + 200, -240, 10); await p.mouse.up(); await w(700); ok('a throw turns it', await text(p, '.c-head-stack .do span') === '2 of 4'); ok('top one is the only one to read', await p.$$eval('.c-head-stack .print:not([inert])', (l) => l.length) === 1);
    }],
    ['head-stack: finger, calm', small, async ({ p, ok }) => { await fits(p, ok, 'head-stack'); await p.tap('.c-head-stack .pile'); ok('press turns', await text(p, '.c-head-stack .do span') === '2 of 4'); }],
  ];
};
