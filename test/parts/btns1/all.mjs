const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const mid = async (l) => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
/* A finger that goes down, moves and comes up, or slides off */
const finger = async (p, from, to, steps = 8, hold = 0) => { const c = await p.context().newCDPSession(p), t = (x, y) => [{ x, y, id: 1 }]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: t(...from) }); for (let i = 1; i <= steps; i++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: t(from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps) }); await p.waitForTimeout(16); } await p.waitForTimeout(hold); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
/* A button that goes from one state to the other and back: by mouse, by key, twice fast, with the key held down, by finger. rest: the class is there before anything is pressed */
const both = (PH, id, sel, on, off, cls, ms = 900, rest = false) => {
  const root = `.c-${id}`, is = (p) => p.locator(root).evaluate((e, [c, r]) => e.classList.contains(c) !== r, [cls, rest]), said = async (p) => (await p.locator(`${root} [role=status]`).allInnerTexts()).join(' ');
  return [
    [id, {}, async ({ p, ok, w }) => {
      const b = p.locator(`${root} ${sel}`); ok('fits', await wide(p)); ok('starts as it rests', !await is(p)); await b.click(); await w(ms); ok('a press puts it on', await is(p)); ok(`says so: ${await said(p)}`, on.test(await said(p)));
      await b.focus(); await p.keyboard.press('Space'); await w(ms); ok('a key puts it off', !await is(p)); ok(`says that too: ${await said(p)}`, off.test(await said(p)));
      if (id !== 'btn-chain') { await b.dblclick(); await w(ms); ok('twice fast is back where it was', !await is(p)); } /* a cord swings away from the second press */ await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.down('Enter'); await p.keyboard.up('Enter'); await w(200); ok('a key held down counts once', await is(p));
    }],
    [`${id}: finger, calm`, { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { const b = p.locator(`${root} ${sel}`), at = await mid(b); ok('fits a phone', await wide(p)); await finger(p, at, [at[0], 4], 6); await w(200); ok('a finger that leaves changes nothing', !await is(p)); await b.tap(); await w(300); ok('a tap puts it on', await is(p)); ok('still fits', await wide(p)); }],
  ];
};

export default ({ PH }) => [
  ['btn-jelly', {}, async ({ p, ok, w }) => {
    const b = p.locator('.c-btn-jelly .go'), t = () => p.locator('.c-btn-jelly .t').innerText(), d = () => p.locator('.c-btn-jelly .rim path').getAttribute('d'), [x, y] = await mid(b), was = await d(); ok('fits', await wide(p)); ok('asks for the next season', await t() === 'Make it January');
    await p.mouse.move(x - 120, y); await p.mouse.down(); await w(400); const held = await d(); ok('it gives under the finger', held !== was); await p.mouse.up(); await w(1800); ok('one season on', await t() === 'Make it July' && /January/.test(await p.locator('.c-btn-jelly p').innerText())); await p.mouse.move(2, 2); await w(1800); const n = (s) => s.match(/-?[\d.]+/g).map(Number), a = n(await d()), c = n(was); ok('it comes back to its shape', a.every((v, i) => Math.abs(v - c[i]) < 1.5));
    await b.focus(); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await w(900); ok('two presses, two seasons', await t() === 'Make it January'); ok('no picture is left over', await p.locator('.c-btn-jelly .next').isHidden());
  }],
  ['btn-jelly: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { await p.locator('.c-btn-jelly .go').tap(); await w(300); ok('works by touch', /January/.test(await p.locator('.c-btn-jelly p').innerText())); ok('fits a phone', await wide(p)); }],

  ['btn-brass', {}, async ({ p, ok, w }) => {
    const s = p.locator('.c-btn-brass'), b = s.locator('.bell'), lit = () => s.evaluate((e) => e.style.getPropertyValue('--lit')); ok('fits', await wide(p)); const [x, y] = await mid(b); await p.mouse.move(x, y); await p.mouse.down(); await w(120); ok('it goes down and the light is on', await lit() === '1' && await s.locator('.bell.down').count() === 1); await p.mouse.up(); await w(1500); ok('it comes up', await s.locator('.bell.down').count() === 0); ok('somebody comes', await s.evaluate((e) => e.classList.contains('near')));
    await b.focus(); await p.keyboard.down('Space'); await w(80); ok('by key as well', await s.locator('.bell.down').count() === 1); await p.keyboard.up('Space'); await w(80); ok('and up', await s.locator('.bell.down').count() === 0); await s.locator('.mute').click(); ok('the sound can be off', await s.locator('.mute').getAttribute('aria-pressed') === 'true');
  }],
  ['btn-brass: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { const b = p.locator('.c-btn-brass .bell'); ok('fits a phone', await wide(p)); await b.tap(); await w(1400); ok('rings', /Somebody/.test(await p.locator('.c-btn-brass p').innerText())); ok('is not stuck', await p.locator('.c-btn-brass .down').count() === 0); }],

  ['btn-paper', {}, async ({ p, ok, w }) => {
    const s = p.locator('.c-btn-paper'), torn = () => s.evaluate((e) => e.classList.contains('torn')); ok('fits', await wide(p)); ok('the night is a Friday', /^Friday \d+ \w+ at 21:30/.test(await s.locator('p').innerText())); await s.locator('.tab').click(); await w(800); ok('torn off once', await torn() && /31 is yours/.test(await s.locator('p').innerText()));
    ok('the hand goes to the way back', await s.locator('.back').evaluate((e) => e === document.activeElement)); await p.keyboard.press('Enter'); await w(700); ok('and it is back', !await torn() && await s.locator('.back').isHidden()); await p.keyboard.press('Space'); await w(200); ok('again by key', await torn());
  }],
  ['btn-paper: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { const s = p.locator('.c-btn-paper'); await s.locator('.tab').tap(); await w(200); ok('works by touch', await s.locator('.back').isVisible()); ok('fits a phone', await wide(p)); await s.locator('.back').tap(); await w(200); ok('and back', await s.locator('.back').isHidden()); }],

  ['btn-wax', {}, async ({ p, ok, w }) => {
    const s = p.locator('.c-btn-wax'), say = () => s.locator('p').innerText(); ok('fits', await wide(p)); await s.locator('.wax').dblclick(); await w(200); ok('sealed first', await say() === 'Sealed.'); await w(1500); ok(`gone, with a day that has a post: ${await say()}`, /^On its way\. She has it on (?!Sunday)\w+day\.$/.test(await say())); ok('the hand is on the next letter', await s.locator('.again').evaluate((e) => e === document.activeElement)); await p.keyboard.press('Enter'); await w(700); ok('a new letter', /warm/.test(await say())); await p.keyboard.press('Space'); await w(1300); ok('sent by key', /On its way/.test(await say()));
  }],
  ['btn-wax: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { ok('fits a phone', await wide(p)); await p.locator('.c-btn-wax .wax').tap(); await w(800); ok('works by touch', /On its way/.test(await p.locator('.c-btn-wax p').innerText())); await p.locator('.c-btn-wax .again').tap(); await w(200); ok('and again', /warm/.test(await p.locator('.c-btn-wax p').innerText())); }],

  ...both(PH, 'btn-stitch', '.strap', /Shut/, /Open again/, 'shut'),
  ...both(PH, 'btn-ice', '.pane', /freezes over/, /Wipe/, 'clear'),
  ...both(PH, 'btn-switchboard', '.key', /microphone is open/, /^Off air after \d second/, 'live'),
  ...both(PH, 'btn-magnetic-snap', '.pair', /Joined/, /Apart/, 'one'),
  ...both(PH, 'btn-neon', '.sign', /^Shut/, /^Open/, 'lit', 900, true),
  ...both(PH, 'btn-ceramic', '.go', /Twenty-three/, /cold/, 'warm', 2300),
  ...both(PH, 'btn-chain', '.pull', /^Dark/, /^There/, 'on', 900, true).slice(0, 1),

  ['btn-ice: under the hand', {}, async ({ p, ok, w }) => { const s = p.locator('.c-btn-ice'), r = () => s.locator('.frost').evaluate((e) => +e.style.getPropertyValue('--r0') || 0), [x, y] = await mid(s); await p.mouse.move(x, y); await p.mouse.move(x + 20, y); await w(900); ok('clears round the pointer', await r() > .8); await p.mouse.move(2, 2); await w(1500); ok('and closes again', await r() < .2); }],
  ['btn-switchboard: the clock', {}, async ({ p, ok, w }) => { await w(1100); const [t, n, h] = await p.evaluate(() => { const c = document.querySelector('.c-btn-switchboard'), d = new Date(); return [c.querySelector('.time b').textContent, c.querySelectorAll('.lit').length - 1, [d.getHours(), d.getMinutes(), d.getSeconds()]]; }); ok('the hour is right', t === `${String(h[0]).padStart(2, '0')}:${String(h[1]).padStart(2, '0')}`); ok('and the seconds', Math.abs(n - h[2]) <= 1); }],
  ['btn-chain: by hand', { ...PH }, async ({ p, ok, w }) => { const s = p.locator('.c-btn-chain'), b = s.locator('.pull'), on = () => s.evaluate((e) => !e.classList.contains('on')) /* it starts lit: a pull changes that */, at = await mid(b); ok('fits a phone', await wide(p)); await finger(p, at, [at[0] + 40, at[1] - 10], 6, 150); await w(300); ok('to the side is no pull', !await on()); await w(4500); const from = await mid(b); await finger(p, from, [from[0], from[1] + 110], 10, 300); ok('a pull clicks once', await on()); await w(300); ok('and stays so', await on()); }],


  ['btn-shutter', {}, async ({ p, ok, w }) => {
    const s = p.locator('.c-btn-shutter'), b = s.locator('.shoot'), n = () => s.locator('.prints a').count(), half = () => s.evaluate((e) => e.classList.contains('half')), [x, y] = await mid(b); ok('fits', await wide(p)); await p.mouse.move(x, y); await p.mouse.down(); await w(300); ok('half down it is sharp', await half() && await n() === 0); await p.mouse.move(x - 300, y); await w(100); await p.mouse.up(); ok('slid off, nothing is taken', !await half() && await n() === 0);
    await b.click({ delay: 250 }); await w(100); ok('let go, one print', await n() === 1); await b.focus(); await p.keyboard.press('Space', { delay: 250 }); await w(100); ok('and by key', await n() === 2); ok('a print can be kept', await s.locator('.prints a').first().getAttribute('download') === 'tomatoes-1.webp'); for (let i = 0; i < 6; i++) await b.click(); await w(900); ok('five lie there at most', await n() === 5); ok('it goes soft again', !await half());
  }],
  ['btn-shutter: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { await p.locator('.c-btn-shutter .shoot').tap(); await w(600); ok('works by touch', await p.locator('.c-btn-shutter .prints a').count() === 1); ok('fits a phone', await wide(p)); }],

  ['btn-liquid', {}, async ({ p, ok, w }) => {
    const s = p.locator('.c-btn-liquid'), b = s.locator('.fill'), now = () => s.evaluate((e) => { const r = e.querySelector('.room').clientHeight; return [+e.querySelector('.t b').textContent, 1 - parseFloat(e.style.getPropertyValue('--gap')) / r]; }), word = () => s.locator('.t>span').innerText(); ok('fits', await wide(p)); await b.click(); await w(1500); await b.click(); await w(1200); const [l, h] = await now(); ok(`stopped, and as high as it says: ${l}, ${h.toFixed(3)}`, l > .1 && l < 1.9 && Math.abs(l / 2 - h) < .03 && await word() === 'Go on filling');
    await w(300); ok('no more comes', (await now())[0] === l); await b.focus(); await p.keyboard.press('Enter'); await p.waitForFunction(() => /^Full/.test(document.querySelector('.c-btn-liquid p').textContent), null, { timeout: 20000 }); ok('full is two litres', (await now())[0] === 2); await p.keyboard.press('Space'); await p.waitForFunction(() => /empty/.test(document.querySelector('.c-btn-liquid p').textContent), null, { timeout: 9000 }); ok('and empty again', (await now())[0] === 0 && await word() === 'Fill the bottle');
  }],
  ['btn-liquid: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { ok('fits a phone', await wide(p)); await p.locator('.c-btn-liquid .fill').tap(); await w(900); ok('fills', +await p.locator('.c-btn-liquid .t b').innerText() > 0); }],

  ['btn-cushion', {}, async ({ p, ok, w }) => { const s = p.locator('.c-btn-cushion'), h = () => s.locator('h2').innerText(); ok('fits', await wide(p)); await s.locator('.puff').click(); await w(300); ok('in, six to go', await h() === 'In' && /Six/.test(await s.locator('p').innerText())); await w(4100); ok('then out', await h() === 'Out'); await p.keyboard.press('Space'); await w(200); ok('a press ends it', /Drift a minute/.test(await h())); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await w(300); ok('twice is nothing', /Drift a minute/.test(await h())); }],
  ['btn-cushion: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { ok('fits a phone', await wide(p)); await p.locator('.c-btn-cushion .puff').tap(); await w(300); ok('the words lead without movement', await p.locator('.c-btn-cushion h2').innerText() === 'In'); }],

  ['btn-stamp', {}, async ({ p, ok, w }) => {
    const s = p.locator('.c-btn-stamp'), b = s.locator('.stamp'), marks = () => s.locator('.marks svg').count(), today = await p.evaluate(() => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })); ok('fits', await wide(p)); await b.dblclick(); await w(900); ok('two presses while it is down, one mark', await marks() === 1); ok('with the date of today', (await s.locator('.marks').textContent()).replace(/\s/g, '').endsWith(`Paid${today}`.replace(/\s/g, '')));
    await s.locator('input').first().focus(); await p.keyboard.press('ArrowRight'); ok('the block changes its word', await s.locator('.block').innerText() === 'Seen'); await b.focus(); await p.keyboard.press('Space'); await w(900); ok('and prints it', await marks() === 2 && /Seen/.test(await s.locator('.marks svg').last().textContent())); await s.locator('.new').click(); ok('a fresh copy is clean', await marks() === 0);
  }],
  ['btn-stamp: finger, calm', { ...PH, reducedMotion: 'reduce' }, async ({ p, ok, w }) => { await p.locator('.c-btn-stamp .stamp').tap(); await w(200); ok('works by touch', await p.locator('.c-btn-stamp .marks svg').count() === 1); ok('fits a phone', await wide(p)); }],

];
