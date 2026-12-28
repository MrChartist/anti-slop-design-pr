/* The thirteen first screens of this folder: one check with mouse and keys, one with a finger and without motion. */
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const till = (p, f, a) => p.waitForFunction(f, a, { timeout: 12000 }).then(() => true, () => false);
const says = (p, sel, re) => till(p, ([q, r]) => new RegExp(r).test(document.querySelector(q)?.textContent ?? ''), [sel, re]);
const attr = (p, sel, name, re) => till(p, ([q, n, r]) => new RegExp(r).test(document.querySelector(q)?.getAttribute(n) ?? ''), [sel, name, re]);
const at = (p, sel) => p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; }, sel);
const drag = async (p, sel, dx, dy, hold) => { await p.locator(sel).scrollIntoViewIfNeeded(); const a = await at(p, sel); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x + dx / 2, a.y + dy / 2, { steps: 4 }); await p.mouse.move(a.x + dx, a.y + dy, { steps: 4 }); if (hold) await hold(); await p.mouse.up(); };
const keys = async (p, sel, ...all) => { await p.focus(sel); for (const k of all) await p.keyboard.press(k); };

export default ({ PH }) => {
  const calm = { ...PH, reducedMotion: 'reduce' };
  return [
    ['hero-weather', {}, async ({ p, ok }) => {
      const c = '.c-hero-weather'; ok('it rains to begin with', await says(p, `${c} [role=status]`, 'Rain')); await p.click(`${c} button`);
      ok('the button clears the window', await says(p, `${c} [role=status]`, 'glen') && await p.getAttribute(`${c} button`, 'aria-pressed') === 'true'); await p.click(`${c} button`); ok('and lets it rain again', await says(p, `${c} [role=status]`, 'Rain'));
    }],
    ['hero-weather: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-weather'; await p.tap(`${c} button`); ok('a tap clears it', await says(p, `${c} [role=status]`, 'glen')); ok('nothing sticks out', await wide(p)); }],

    ['hero-spine', {}, async ({ p, ok }) => {
      const c = '.c-hero-spine'; ok('ten records', await p.locator(`${c} input`).count() === 10); await keys(p, `${c} :checked`, 'ArrowRight'); ok('an arrow takes the next one out', await says(p, `${c} [role=status]`, 'Brick Lane'));
      await p.locator(`${c} .edge`).first().click(); ok('a press takes out that one', await says(p, `${c} [role=status]`, 'Low tide'));
    }],
    ['hero-spine: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-spine'; await p.locator(`${c} .edge`).nth(1).tap(); ok('a tap takes out that one', await says(p, `${c} [role=status]`, 'Kelp')); ok('nothing sticks out', await wide(p)); }],

    ['hero-scale', {}, async ({ p, ok }) => {
      const c = '.c-hero-scale'; await keys(p, `${c} .rule`, 'ArrowUp'); ok('an arrow goes one picture out', await says(p, `${c} h2`, 'field')); await p.keyboard.press('End'); ok('End goes to the planet', await says(p, `${c} h2`, 'planet') && await attr(p, `${c} .rule`, 'aria-valuetext', '400 km'));
      await p.keyboard.press('Home'); ok('Home comes back to the flower', await says(p, `${c} h2`, 'flower') && await attr(p, `${c} .rule`, 'aria-valuenow', '^0')); await drag(p, `${c} .stage`, -330, 0); ok('a pull zooms out', await says(p, `${c} h2`, 'field|coast'));
    }],
    ['hero-scale: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-scale'; await p.locator(`${c} .stage`).tap({ position: { x: 90, y: 200 } }); ok('a tap goes one out, at once', await says(p, `${c} h2`, 'field')); ok('nothing sticks out', await wide(p)); }],

    ['hero-shadowplay', {}, async ({ p, ok }) => {
      const c = '.c-hero-shadowplay', sun = () => p.evaluate((q) => +document.querySelector(q).style.getPropertyValue('--sun'), c); await keys(p, `${c} input`, 'Home'); ok('the morning is told', await says(p, `${c} label span`, '07:00')); ok('its light comes from one side', await till(p, (q) => +document.querySelector(q).style.getPropertyValue('--sun') < -.9, c));
      await p.keyboard.press('End'); ok('the evening from the other', await till(p, (q) => +document.querySelector(q).style.getPropertyValue('--sun') > .9, c) && await sun() > .9);
    }],
    ['hero-shadowplay: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-shadowplay', a = await p.textContent(`${c} label span`); await p.locator(`${c} input`).tap({ position: { x: 12, y: 10 } }); ok('a tap on the line sets the hour', await till(p, ([q, t]) => document.querySelector(q).textContent !== t, [`${c} label span`, a])); ok('nothing sticks out', await wide(p)); }],

    ['hero-paper', {}, async ({ p, ok }) => {
      const c = '.c-hero-paper', q = p.locator(`${c} .sq`); ok('one stands open by itself', await attr(p, `${c} .sq:nth-child(2)`, 'aria-expanded', 'true')); await q.nth(3).focus(); await p.keyboard.press('Enter');
      ok('Enter opens another and tells it', await says(p, `${c} [role=status]`, 'bakery') && await p.locator(`${c} [aria-expanded=true]`).count() === 1); await q.nth(3).click(); ok('a second press folds it', await p.locator(`${c} [aria-expanded=true]`).count() === 0);
    }],
    ['hero-paper: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-paper'; await attr(p, `${c} .sq:nth-child(2)`, 'aria-expanded', 'true'); await p.locator(`${c} .sq`).first().tap(); ok('a tap unfolds', await says(p, `${c} [role=status]`, 'brick lane')); ok('nothing sticks out', await wide(p)); }],

    ['hero-type-room', {}, async ({ p, ok }) => {
      const c = '.c-hero-type-room .room'; await keys(p, c, 'End'); ok('End walks to the far side', await attr(p, c, 'aria-valuenow', '^6[12]$')); await p.keyboard.press('Home'); ok('Home to the other', await attr(p, c, 'aria-valuenow', '^-6[12]$'));
      await drag(p, c, 300, 0); ok('a pull turns the room', await till(p, (q) => +document.querySelector(q).getAttribute('aria-valuenow') > -45, c));
    }],
    ['hero-type-room: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-type-room .room'; await keys(p, c, 'ArrowRight'); ok('it turns at once', await attr(p, c, 'aria-valuenow', '^-14$')); ok('nothing sticks out', await wide(p)); }],

    ['hero-map-dive', {}, async ({ p, ok }) => {
      const c = '.c-hero-map-dive'; await p.locator(`${c} .pin`).nth(1).focus(); await p.keyboard.press('Enter'); ok('Enter dives in', await says(p, `${c} h2`, 'jetty') && await p.isVisible(`${c} .acts button`)); ok('the way back has the focus', await p.evaluate((q) => document.activeElement === document.querySelector(q), `${c} .acts button`));
      await p.keyboard.press('Escape'); ok('Escape comes back to the pin', await says(p, `${c} h2`, 'Three ways') && await till(p, (q) => document.activeElement === document.querySelectorAll(q)[1], `${c} .pin`));
    }],
    ['hero-map-dive: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-map-dive'; await p.locator(`${c} .pin`).first().tap(); ok('a tap dives in', await says(p, `${c} h2`, 'cove')); await p.tap(`${c} .acts button`); ok('and back', await says(p, `${c} h2`, 'Three ways')); ok('nothing sticks out', await wide(p)); }],

    ['hero-night-day', {}, async ({ p, ok }) => {
      const c = '.c-hero-night-day'; await drag(p, `${c} .sun`, 0, 330); ok('pulled down, the night comes', await attr(p, `${c} h2`, 'aria-label', 'Moon') && await attr(p, `${c} .sun`, 'aria-valuenow', '^100$')); await keys(p, `${c} .sun`, 'Home'); ok('Home brings the day', await attr(p, `${c} h2`, 'aria-label', 'Noon') && await says(p, `${c} .foot a`, 'day'));
    }],
    ['hero-night-day: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-night-day'; await p.tap(`${c} .sun`); ok('a tap sets the sun', await attr(p, `${c} h2`, 'aria-label', 'Moon')); await p.locator(`${c} .land`).tap({ position: { x: 60, y: 60 } }); ok('a tap on the land brings it back', await attr(p, `${c} h2`, 'aria-label', 'Noon')); ok('nothing sticks out', await wide(p)); }],

    ['hero-loom', {}, async ({ p, ok }) => { const c = '.c-hero-loom'; ok('dunes to begin with', await says(p, `${c} .say p`, 'dunes')); await keys(p, `${c} :checked`, 'ArrowRight'); ok('an arrow weaves another in', await says(p, `${c} .say p`, 'surf') && await attr(p, `${c} canvas`, 'aria-label', 'surf')); }],
    ['hero-loom: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-loom'; await p.locator(`${c} fieldset label`).nth(2).tap(); ok('a tap weaves another in', await says(p, `${c} .say p`, 'cloud')); ok('nothing sticks out', await wide(p)); }],

    ['hero-kitchen', {}, async ({ p, ok }) => {
      const c = '.c-hero-kitchen', t = (q, lo, hi) => till(p, ([e, a, b]) => { const v = +document.querySelector(e).style.getPropertyValue('--t'); return v >= a && v <= b; }, [q, lo, hi]); await drag(p, `${c} .grip`, 170, 0, async () => ok('pulled, it comes apart', await t(c, .6, 1.1))); ok('let go, it comes together', await t(c, 0, .02));
      await keys(p, `${c} button`, 'Enter'); ok('the button leaves it apart', await t(c, .97, 1.1) && await says(p, `${c} [role=status]`, '527 g'));
    }],
    ['hero-kitchen: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-kitchen'; await p.tap(`${c} .grip`); ok('a tap takes it apart', await says(p, `${c} [role=status]`, '527 g') && await p.getAttribute(`${c} button`, 'aria-pressed') === 'true'); ok('nothing sticks out', await wide(p)); }],

    ['hero-stairs', {}, async ({ p, ok }) => {
      const c = '.c-hero-stairs', x = () => at(p, `${c} .shoe.a`).then((r) => r.x), a = await x(); await keys(p, `${c} :checked`, 'ArrowRight', 'ArrowRight'); ok('the price adds up', await says(p, `${c} .foot a`, '€18')); ok('the shoes climb after it', await till(p, ([q, n]) => document.querySelector(q).getBoundingClientRect().x > n + 150, [`${c} .shoe.a`, a]));
      await p.locator(`${c} input`).first().click({ position: { x: 40, y: 60 } }); ok('down at the door it is free', await says(p, `${c} .foot a`, 'free'));
    }],
    ['hero-stairs: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-stairs'; await p.locator(`${c} input`).nth(4).tap({ position: { x: 30, y: 60 } }); ok('a tap goes to the top', await says(p, `${c} .foot a`, '€30')); ok('nothing sticks out', await wide(p)); }],

    ['hero-lens-word', {}, async ({ p, ok }) => {
      const c = '.c-hero-lens-word .glass'; await till(p, (q) => document.querySelector(q).style.transform, c); const a = await at(p, c); await keys(p, c, 'ArrowLeft', 'ArrowLeft'); ok('arrows push it', await till(p, ([q, n]) => { const r = document.querySelector(q).getBoundingClientRect(); return r.x + r.width / 2 < n - 100; }, [c, a.x]));
      const b = await at(p, c); await drag(p, c, 200, 40); ok('a hand moves it', await till(p, ([q, n]) => { const r = document.querySelector(q).getBoundingClientRect(); return r.x + r.width / 2 > n + 120; }, [c, b.x]));
    }],
    ['hero-lens-word: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-lens-word'; await till(p, (q) => document.querySelector(q).style.transform, `${c} .glass`); const a = await at(p, `${c} .glass`); await p.locator(c).tap({ position: { x: 110, y: 170 } }); ok('it goes where the finger was', await till(p, ([q, n]) => { const r = document.querySelector(q).getBoundingClientRect(); return Math.abs(r.x + r.width / 2 - n) > 40; }, [`${c} .glass`, a.x])); ok('nothing sticks out', await wide(p)); }],

    ['hero-ticker-depth', {}, async ({ p, ok }) => {
      const c = '.c-hero-ticker-depth', where = (q) => p.evaluate((e) => document.querySelector(e).style.transform, q), runs = (q, a) => till(p, ([e, t]) => document.querySelector(e).style.transform !== t, [q, a]), still = async () => { for (let i = 0, was; i < 40; i++) { const t = await where(`${c} .mid`); if (t === was) return true; was = t; await p.waitForTimeout(150); } return false; };
      await till(p, (q) => document.querySelector(q).style.transform, `${c} .mid`); ok('the rows run', await runs(`${c} .mid`, await where(`${c} .mid`))); await keys(p, `${c} .foot button`, 'Enter'); ok('the button holds them', await still()); const a = await where(`${c} .near`); await keys(p, `${c} .band`, 'ArrowRight'); ok('an arrow still pushes', await runs(`${c} .near`, a));
    }],
    ['hero-ticker-depth: finger, calm', calm, async ({ p, ok }) => { const c = '.c-hero-ticker-depth', where = () => p.evaluate((q) => document.querySelector(q).style.transform, `${c} .mid`); await till(p, (q) => document.querySelector(q).style.transform, `${c} .mid`); const a = await where(); await p.waitForTimeout(300); ok('the rows stand still', await where() === a); await keys(p, `${c} .band`, 'ArrowLeft'); ok('a push moves them', await where() !== a); ok('nothing sticks out', await wide(p)); }],
  ];
};
