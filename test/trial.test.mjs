import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';
import { trial } from '../skills/anti-slop-design-pro/scripts/lib/trial.mjs';

const word = new URL('./fixtures/word.html', import.meta.url).href, WORD = [/workings show: “Open for NaN/, /dials \+442079460999/, /points at a field that is not there/, /takes only 18 letters/, /refuses what is pasted/, /pressing Enter in a field/, /another order than the eye/, /marks this as the page they are on/, /of it while they read/, /it never appears/, /asks for less movement/, /only “IMG_2041/, /says sold out/, /nothing has opened/, /still closed/, /is cut off: \d+px/, /asked for “Tour”/, /the total stays at 12\.5/, /button still cannot be pressed/, /already over is taken/, /hidden under the bar/, /with the pointer on it/];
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
