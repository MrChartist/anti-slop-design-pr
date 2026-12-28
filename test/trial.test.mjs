import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';
import { trial } from '../skills/anti-slop-design-pro/scripts/lib/trial.mjs';
import { enter, gate } from '../skills/anti-slop-design-pro/scripts/lib/deep.mjs';

const word = new URL('./fixtures/word.html', import.meta.url).href, WORD = [/workings show: “Open for NaN/, /dials \+442079460999/, /points at a field that is not there/, /takes only 18 letters/, /refuses what is pasted/, /pressing Enter in a field/, /another order than the eye/, /marks this as the page they are on/, /of it while they read/, /it never appears/, /asks for less movement/, /only “IMG_2041/, /says sold out/, /nothing has opened/, /still closed/, /is cut off: \d+px/, /asked for “Tour”/, /the total stays at 12\.5/, /button still cannot be pressed/, /already over is taken/, /hidden under the bar/, /with the pointer on it/];
const sense = new URL('./fixtures/sense.html', import.meta.url).href, errand = new URL('./fixtures/errand.html', import.meta.url).href;
const SENSE = [/that day is a Friday/, /written in German, and it is English/, /beside “12 March” and leads to 19\/3/, /can still be chosen/, /says “One grown-up more” here too/, /covers “Tickets”/, /leaves the page hidden from screen readers/, /“Short” still looks chosen/, /its words stay/, /exactly 5 nothing comes off: it starts at 6/, /“Post £2\.00” is on the bill and not in the total/, /sent with none chosen/];
const ERRAND = [/nothing on the page is called that/, /one figure after the point/, /stands under Saturday; it is a Friday/, /the bar of “60”/, /stands on two pages/, /pressed “Keep it”, and it happens all the same/, /0 for the same word in capitals/, /the number beside it does not say so/, /that sum stands nowhere/, /it goes on although nothing was chosen/, /the counter says 8/, /the password stays hidden/, /says it may be left out/, /the words stay as small/], LATE = [/there are 12, and all pages together show 11/, /does not bring back what was there/, /it goes to 3\/2027/, /“Filling” was chosen, and the last step says “Cleaning”/];
const pw = await findPlaywright().catch(() => null), file = new URL('./fixtures/used.html', import.meta.url).href;
async function use(url, phone = false) {
  const b = await pw.chromium.launch(), c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' }), p = await c.newPage(), said = []; p.setDefaultTimeout(5000);
  try { const load = async () => { await p.goto(url); await p.waitForTimeout(120); }; await load(); const end = Date.now() + 100000, r = await trial({ p, load, phone, press: true, left: () => end - Date.now(), say: async (level, x, what) => { said.push(`${x?.name || ''}: ${what}`); } }); return { said, missed: r.missed }; } finally { await b.close(); }
}
const FAULTS = [/Email them: after pressing “More”/, /7 days|30 days.*chart stays|chart stays as it was/, /leaves an empty space/, /does not clear everything: “Status/, /sorted by it/, /it copies “HX-20418”/, /takes away “Imran Qureshi” and leaves “Jonah Beck”/, /before “Collection date” is taken/, /does the same thing twice/, /still shows the old words/, /“evening” was chosen and saved/, /Tab walks out of the open window/];

test('using a page shows what looking at it does not: twelve faults, each found', { skip: !pw && 'no browser here' }, async () => {
  const { said, missed } = await use(file); assert.equal(missed, 0); assert.deepEqual(FAULTS.filter((f) => !said.some((s) => f.test(s))).map(String), [], said.join('\n'));
});
test('the same page done well is left alone, on a computer and on a phone', { skip: !pw && 'no browser here' }, async () => {
  for (const r of await Promise.all([use(`${file}?right`), use(`${file}?right`, true)])) assert.deepEqual([r.said, r.missed], [[], 0]);
});
test('a page that does not keep its word: twenty-two faults, each found', { skip: !pw && 'no browser here' }, async () => {
  const { said, missed } = await use(word); assert.equal(missed, 0); assert.deepEqual(WORD.filter((f) => !said.some((x) => f.test(x))).map(String), [], said.join('\n'));
});
test('the same page keeping its word is left alone', { skip: !pw && 'no browser here' }, async () => {
  for (const r of await Promise.all([use(`${word}?right`), use(`${word}?right`, true)])) assert.deepEqual([r.said, r.missed], [[], 0]);
});
test('a page whose words, sums and dates do not make sense: each is found, and on a phone what only a phone shows', { skip: !pw && 'no browser here' }, async () => {
  const [a, b] = await Promise.all([use(sense), use(sense, true)]); assert.deepEqual([a.missed, b.missed], [0, 0]); assert.deepEqual(SENSE.filter((f) => !a.said.some((x) => f.test(x))).map(String), [], a.said.join('\n'));
  for (const f of [/a postcode has letters/, /something lies on these words/]) assert.ok(b.said.some((x) => f.test(x)), String(f));
});
test('longer errands that go wrong: paging, taking back, steps, months, sliders, settings', { skip: !pw && 'no browser here' }, async () => {
  const [a, b] = await Promise.all([use(errand), use(`${errand}?late`)]); assert.deepEqual([a.missed, b.missed], [0, 0]); assert.deepEqual(ERRAND.filter((f) => !a.said.some((x) => f.test(x))).map(String), [], a.said.join('\n')); assert.deepEqual(LATE.filter((f) => !b.said.some((x) => f.test(x))).map(String), [], b.said.join('\n'));
});
test('the same two pages done well are left alone', { skip: !pw && 'no browser here' }, async () => {
  for (const r of await Promise.all([use(`${sense}?right`), use(`${sense}?right`, true), use(`${errand}?right`)])) assert.deepEqual([r.said, r.missed], [[], 0]);
});
test('a panel that stays may not run over the words of the next part; cards laid on each other may', { skip: !pw && 'no browser here' }, async () => {
  const stick = new URL('./fixtures/stick.html', import.meta.url).href, [a, b, c] = await Promise.all([use(stick), use(`${stick}?right`), use(`${stick}?right`, true)]);
  assert.ok(a.said.some((x) => /it runs over the words of the next part/.test(x)), a.said.join('\n')); assert.deepEqual([b.said, c.said], [[], []]);
});
const all = new URL('./fixtures/deep.html', import.meta.url).href, door = new URL('./fixtures/door.html', import.meta.url).href;
const DEEP = [/1480 comes before 190/, /empties the search field, and the list still shows only 1 of 6/, /whatever they enter here, no figure/, /still hears the old state/, /promises 300 characters and stops taking letters after 120/, /nothing shows when a keyboard is on it/, /after choosing another day it still says \d\d:\d\d/, /refuses “01632 960 227”/, /does not break and runs over/, /everything they had typed is gone/];
test('a booking walked to its last step, a list sorted and cleared, a sum tried: ten faults, each found', { skip: !pw && 'no browser here' }, async () => {
  const { said, missed } = await use(all); assert.equal(missed, 0); assert.deepEqual(DEEP.filter((f) => !said.some((x) => f.test(x))).map(String), [], said.join('\n'));
});
test('the same booking done well is left alone, on a computer and on a phone', { skip: !pw && 'no browser here' }, async () => {
  for (const r of await Promise.all([use(`${all}?right`), use(`${all}?right`, true)])) assert.deepEqual([r.said, r.missed], [[], 0]);
});
test('it comes in through a sign-in with the account it is given or the one the page prints, and nowhere else', { skip: !pw && 'no browser here' }, async () => {
  const b = await pw.chromium.launch(), p = await b.newPage(); try {
    await p.goto(door); const { told } = await p.evaluate(gate); assert.deepEqual(told, ['rider@example.org', 'hay-loft-7']); assert.equal(await enter(p, told), true); assert.ok(await p.locator('text=Bramble').isVisible()); assert.equal(await p.evaluate(gate), null);
    await p.goto(`${door}?silent`); assert.ok(!(await p.evaluate(gate)).told); assert.equal(await enter(p, ['rider@example.org', 'wrong']), false);
  } finally { await b.close(); }
});
