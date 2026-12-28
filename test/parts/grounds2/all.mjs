/* Ten backgrounds and eight waiting or empty places: one check with mouse and keys, one with a finger and without motion. */
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const till = (p, f, a) => p.waitForFunction(f, a, { timeout: 15000 }).then(() => true, () => false);
const says = (p, sel, re) => till(p, ([q, r]) => new RegExp(r).test(document.querySelector(q)?.textContent ?? ''), [sel, re]);
const attr = (p, sel, name, re) => till(p, ([q, n, r]) => new RegExp(r).test(document.querySelector(q)?.getAttribute(n) ?? ''), [sel, name, re]);
const keys = async (p, sel, ...all) => { await p.focus(sel); for (const k of all) await p.keyboard.press(k); };
const at = (p, sel) => p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; }, sel);
const drag = async (p, sel, dx, dy) => { await p.locator(sel).scrollIntoViewIfNeeded(); const a = await at(p, sel); await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x + dx / 2, a.y + dy / 2, { steps: 4 }); await p.mouse.move(a.x + dx, a.y + dy, { steps: 4 }); await p.mouse.up(); };
const done = (p, c, detail) => p.evaluate(([q, d]) => document.querySelector(q).dispatchEvent(new CustomEvent('done', { detail: d })), [c, detail]);
/* A canvas that holds a picture: more than one colour in it. Read from a photograph of the page, so it works for WebGL too */
const drawn = async (p, sel) => (await p.locator(sel).first().screenshot()).length > 6000;
const stops = async (p, c) => { await p.click(`${c} .stop`); const a = await p.getAttribute(`${c} .stop`, 'aria-label'); await p.click(`${c} .stop`); return a === 'Let it move again' && await p.getAttribute(`${c} .stop`, 'aria-label') === 'Stop the movement'; };

export default ({ PH }) => {
  const calm = { ...PH, reducedMotion: 'reduce' }, still = (p, c) => p.evaluate((q) => getComputedStyle(document.querySelector(q)).display === 'none', `${c} .stop`);
  return [
    ['ground-tidepool', {}, async ({ p, ok }) => { const c = '.c-ground-tidepool'; ok('the pool is drawn', await drawn(p, `${c} canvas`)); ok('it can be stopped and started', await stops(p, c)); await p.click(`${c} .go`); ok('a place is kept', await says(p, `${c} .go`, 'kept')); }],
    ['ground-tidepool: finger, calm', calm, async ({ p, ok }) => { const c = '.c-ground-tidepool'; ok('nothing to stop when nothing moves', await still(p, c)); await p.tap(`${c} .touch`); ok('the touch is told', await says(p, `${c} [role=status]`, 'ring')); ok('nothing sticks out', await wide(p)); }],

    ['ground-venetian', {}, async ({ p, ok }) => { const c = '.c-ground-venetian', v = () => p.getAttribute(`${c} .rod`, 'aria-valuenow'), a = await v(); await keys(p, `${c} .rod`, 'ArrowUp', 'ArrowUp', 'ArrowUp'); const b = await v(); await keys(p, `${c} .rod`, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown'); ok('the rod turns the slats', a !== b || b !== await v()); await p.click(`${c} .back2`); ok('and gives them back to the hour', await says(p, `${c} [role=status]`, 'hour')); }],
    ['ground-venetian: finger, calm', calm, async ({ p, ok }) => { const c = '.c-ground-venetian'; await keys(p, `${c} input`, 'Home'); const t = await p.textContent(`${c} output`); await keys(p, `${c} input`, 'ArrowRight', 'ArrowRight'); ok('the hour moves', await p.textContent(`${c} output`) !== t); await p.tap(`${c} .go`); ok('a stool is saved', await says(p, `${c} .go`, 'saved')); ok('nothing sticks out', await wide(p)); }],

    ['ground-wheat', {}, async ({ p, ok }) => { const c = '.c-ground-wheat'; ok('the field is drawn', await drawn(p, `${c} canvas`)); ok('the wind can be stopped', await stops(p, c)); await p.click(`${c} .go`); ok('the sack is on the list', await says(p, `${c} .go`, 'list')); }],
    ['ground-wheat: finger, calm', calm, async ({ p, ok }) => { const c = '.c-ground-wheat'; ok('no wind, no button for it', await still(p, c)); await p.tap(`${c} .go`); await p.tap(`${c} .go`); ok('on and off the list', await says(p, `${c} [role=status]`, 'off')); ok('nothing sticks out', await wide(p)); }],

    ['ground-marble-ink', {}, async ({ p, ok }) => { const c = '.c-ground-marble-ink'; ok('the ink is there', await drawn(p, `${c} canvas`)); await p.click(`${c} .pull`); ok('the comb goes down', await says(p, `${c} [role=status]`, 'down. 1 pull ')); await p.click(`${c} .new`); ok('and there is new ink', await says(p, `${c} [role=status]`, 'New ink')); }],
    ['ground-marble-ink: finger, calm', calm, async ({ p, ok }) => { const c = '.c-ground-marble-ink'; await p.tap(`${c} .pull`); ok('combed at once', await says(p, `${c} [role=status]`, '1 pull')); await p.tap(`${c} .pull`); ok('and across', await says(p, `${c} [role=status]`, 'across. 2 pulls')); ok('nothing sticks out', await wide(p)); }],



    ['ground-terrazzo', {}, async ({ p, ok }) => { const c = '.c-ground-terrazzo'; await keys(p, `${c} .floor`, 'ArrowRight', 'ArrowRight', 'ArrowRight'); ok('walking is counted', await says(p, `${c} b`, '[1-9]')); const n = await p.inputValue(`${c} input`); await p.click(`${c} .so`); ok('another floor', await till(p, ([q, o]) => document.querySelector(q).value !== o, [`${c} input`, n])); }],
    ['ground-terrazzo: finger, calm', calm, async ({ p, ok }) => { const c = '.c-ground-terrazzo'; await p.fill(`${c} input`, '88'); await p.press(`${c} input`, 'Enter'); await p.tap(`${c} .go`); ok('a piece of the floor that was asked for', await says(p, `${c} .go`, '88')); ok('nothing sticks out', await wide(p)); }],

    ['ground-chalk-cliffs', {}, async ({ p, ok }) => { const c = '.c-ground-chalk-cliffs'; await keys(p, `${c} input`, 'End'); ok('late is dark', await says(p, `${c} .say p`, 'dark')); await p.click(`${c} .now`); ok('and back to now', await says(p, `${c} [role=status]`, 'now')); await p.click(`${c} .go`); ok('the path is laid', await attr(p, `${c} .go`, 'aria-pressed', 'true')); }],
    ['ground-chalk-cliffs: finger, calm', calm, async ({ p, ok }) => { const c = '.c-ground-chalk-cliffs'; await p.tap(`${c} .go`); ok('the path', await says(p, `${c} [role=status]`, 'red path')); await keys(p, `${c} input`, 'Home'); ok('the hour is read out', await attr(p, `${c} input`, 'aria-valuetext', '^00:00')); ok('nothing sticks out', await wide(p)); }],

    ['ground-drapery', {}, async ({ p, ok }) => { const c = '.c-ground-drapery', v = async () => +await p.getAttribute(`${c} .cord`, 'aria-valuenow'), a = await v(); await drag(p, `${c} .cord`, 0, a > 50 ? -90 : 90); const b = await v(); ok('the cord moves the curtain', a !== b); await keys(p, `${c} .cord`, 'End'); const e = await v(); await keys(p, `${c} .cord`, 'Home'); ok('keys take it all the way', Math.abs(e - await v()) >= 90); }],
    ['ground-drapery: finger, calm', calm, async ({ p, ok }) => { const c = '.c-ground-drapery'; ok('no draught', await still(p, c)); await p.tap(`${c} .go`); ok('two seats', await says(p, `${c} .go`, 'yours')); ok('nothing sticks out', await wide(p)); }],

    ['ground-tiles-turn', {}, async ({ p, ok }) => { const c = '.c-ground-tiles-turn'; await p.locator(`${c} label`).nth(1).click(); ok('laid in waves', await says(p, `${c} [role=status]`, 'waves')); await keys(p, `${c} .wall`, 'ArrowRight'); ok('a tile turns under the arrow', await says(p, `${c} [role=status]`, 'turned')); }],
    ['ground-tiles-turn: finger, calm', calm, async ({ p, ok }) => { const c = '.c-ground-tiles-turn'; await p.locator(`${c} label`).nth(2).tap(); ok('leaves', await says(p, `${c} [role=status]`, 'leaves')); await p.tap(`${c} .go`); ok('put aside', await says(p, `${c} .go`, 'aside')); ok('nothing sticks out', await wide(p)); }],

    ['wait-dough', {}, async ({ p, ok }) => { const c = '.c-wait-dough'; ok('it rises by itself', await says(p, `${c} .say p`, 'Still')); await p.click(`${c} .go`); ok('and rests', await says(p, `${c} h2`, 'Resting')); await done(p, c, { done: 170, of: 340 }); ok('it stands at what is done', await attr(p, `${c} [role=progressbar]`, 'aria-valuenow', '^50$')); await done(p, c, { done: 340 }); ok('all in', await says(p, `${c} h2`, 'risen')); }],
    ['wait-dough: finger, calm', calm, async ({ p, ok }) => { const c = '.c-wait-dough', top = () => p.evaluate((q) => document.querySelector(q).getBBox().y, `${c} path.body`), a = await top(); await done(p, c, { done: 340 }); ok('the dough is really higher', await till(p, ([q, y]) => document.querySelector(q).getBBox().y < y - 20, [`${c} path.body`, a])); await p.tap(`${c} .so`); ok('empty again', await says(p, `${c} .say p`, '^0 of')); ok('it says when nothing moves', await says(p, `${c} .say p`, 'Nothing has moved')); ok('nothing sticks out', await wide(p)); }],

    ['wait-print-tray', {}, async ({ p, ok }) => { const c = '.c-wait-print-tray'; await done(p, c, { done: 1.9e6, of: 3.8e6 }); ok('half', await attr(p, `${c} [role=progressbar]`, 'aria-valuenow', '^50$')); await done(p, c, { done: 3.8e6 }); ok('complete', await says(p, `${c} h2`, 'all there')); await p.click(`${c} .go`); ok('white light', await till(p, (q) => getComputedStyle(document.querySelector(q)).opacity === '0', `${c} .safe`)); }],
    ['wait-print-tray: finger, calm', calm, async ({ p, ok }) => { const c = '.c-wait-print-tray'; await p.tap(`${c} .go`); ok('taken out early', await says(p, `${c} h2`, 'early')); await p.tap(`${c} .go`); ok('and back', await says(p, `${c} h2`, 'coming')); ok('nothing sticks out', await wide(p)); }],

    ['wait-knit', {}, async ({ p, ok }) => { const c = '.c-wait-knit', n = await p.locator(`${c} li`).count(); ok('a row is added', await till(p, ([q, k]) => document.querySelectorAll(q).length > k, [`${c} li`, n])); ok('one stitch fell', await p.locator(`${c} li.bad`).count() === 1); await p.click(`${c} li button`); ok('and is picked up', await p.locator(`${c} li.bad`).count() === 0); await p.click(`${c} .go`); ok('it can be put down', await says(p, `${c} h2`, 'Put down')); }],
    ['wait-knit: finger, calm', calm, async ({ p, ok }) => { const c = '.c-wait-knit'; await p.tap(`${c} .so`); ok('from the first row', await says(p, `${c} h2`, 'Row 1 ')); ok('a row comes', await says(p, `${c} li`, 'Prices')); ok('nothing sticks out', await wide(p)); }],

    ['wait-sand-timer', {}, async ({ p, ok }) => { const c = '.c-wait-sand-timer'; ok('the time is counted from the grains', await says(p, `${c} .top p`, 'grains are left')); await p.click(`${c} .go`); ok('turned over it asks again', await says(p, `${c} [role=status]`, 'Turned over|There is room')); ok('and there is an answer', await says(p, `${c} h2`, 'There is room')); await p.click(`${c} .go`); ok('taken', await says(p, `${c} h2`, 'on board')); }],
    ['wait-sand-timer: finger, calm', calm, async ({ p, ok }) => { const c = '.c-wait-sand-timer'; await p.waitForTimeout(400); await p.tap(`${c} .glass`); ok('a tap turns the glass', await says(p, `${c} [role=status]`, 'Turned over|There is room')); ok('nothing sticks out', await wide(p)); }],

    ['empty-nest', {}, async ({ p, ok }) => { const c = '.c-empty-nest'; await p.fill(`${c} input`, 'a blackbird'); await p.press(`${c} input`, 'Enter'); ok('the blank egg is the first', await says(p, `${c} h2`, 'One bird') && await p.locator(`${c} .egg`).count() === 1); ok('with its own colour', await says(p, `${c} .note`, 'rust')); await p.locator(`${c} .tips .gl`).nth(1).click(); ok('the second lies beside it', await p.locator(`${c} .egg`).count() === 2); await p.click(`${c} .back`); ok('and can be taken back', await says(p, `${c} h2`, 'One bird')); }],
    ['empty-nest: finger, calm', calm, async ({ p, ok }) => { const c = '.c-empty-nest'; await p.tap(`${c} .go`); ok('an empty field is told', await says(p, `${c} [role=status]`, 'name of a bird')); await p.fill(`${c} input`, 'Hoopoe'); await p.tap(`${c} .go`); ok('an unknown egg stays blank, and it says so', await says(p, `${c} .note`, 'do not know')); ok('nothing sticks out', await wide(p)); }],



  ];
};
