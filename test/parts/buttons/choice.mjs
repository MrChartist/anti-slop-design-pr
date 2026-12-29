const kids = (p) => p.$$eval('.many div input', (x) => x.map((e) => +e.checked).join('')), all = (p) => p.$eval('[data-all]', (e) => e.indeterminate ? 'mixed' : String(e.checked));
export default {
  async choice(p, ok) {
    ok('starts mixed', await all(p) === 'mixed'); await p.focus('[data-all]'); const seq = []; for (let i = 0; i < 4; i++) { await p.keyboard.press('Space'); seq.push(await kids(p) + await all(p)); } ok('all, none, my mixture, all: ' + seq, String(seq) === '1111true,0000false,1100mixed,1111true');
    await p.click('.many div label >> nth=3'); ok('unticking one makes it mixed', await all(p) === 'mixed' && await p.textContent('.many output') === '3 of 4');
    await p.focus('.one [type=radio]:checked'); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(250); ok('arrow picks next, detail shows', await p.isVisible('text=14 Mill Lane') && !(await p.isVisible('text=waits up to a week'))); const h = await p.$eval('.one', (e) => e.offsetHeight); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(250); ok('skips the full one, nothing jumps', await p.isVisible('text=waits up to a week') && h === await p.$eval('.one', (e) => e.offsetHeight));
    const s = p.getByRole('switch', { name: 'Take walk-ins' }); await s.focus(); await p.keyboard.press('Space'); ok('sign turns at once', await p.isVisible('text=Booked bikes only') && !(await s.isChecked()));
    await s.dblclick(); ok('twice ends where it began', !(await s.isChecked()));
    const a = p.getByRole('switch', { name: 'Night alarm' }); await a.click(); await p.waitForTimeout(300); ok('waits half way', (await a.evaluate((e) => getComputedStyle(e, '::before').translate)).startsWith('14px') && await a.getAttribute('aria-busy') === 'true'); await a.click({ force: true }); await p.waitForTimeout(800); ok('failure is told, stays off', !(await a.isChecked()) && /still off/.test(await p.textContent('[data-ask] .then'))); await a.click(); await p.waitForTimeout(1000); ok('second try on', await a.isChecked() && await p.isVisible('text=Night alarm is on'));
    // push the knob
    const r = await s.boundingBox(), y = r.y + 20; const drag = async (from, to, k) => { await p.mouse.move(r.x + from, y); await p.mouse.down(); await p.mouse.move(r.x + to, y, { steps: 5 }); if (k) ok(k, await s.evaluate((e) => getComputedStyle(e, '::before').translate === '11px')); await p.mouse.up(); await p.waitForTimeout(60); return s.isChecked(); };
    ok('pushed over: on', await drag(18, 50) === true); ok('nudged and let go: stays', await drag(50, 45) === true); ok('pushed back: off', await drag(50, 14) === false); ok('small push follows, springs back', await drag(18, 29, 'knob is under the finger') === false);
  },
};
