import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeDetail, detailFaults, details, detailsText, markDetail, readDetails } from '../skills/anti-slop-design-pro/scripts/lib/details.mjs';
import { peek, readView } from '../skills/anti-slop-design-pro/scripts/lib/peek.mjs';
import { giveText } from '../skills/anti-slop-design-pro/scripts/lib/plan.mjs';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';

const has = await findPlaywright().then(() => true, () => false);
const page = (bad) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{margin:0;font:16px/1.5 Arial}section{padding:40px}h2,p{margin:0 0 12px}.row{display:flex}.row div{width:60px;height:40px;background:#cde;margin-right:20px}.round{width:48px;height:48px;border:0;border-radius:50%;background:#123;padding:0;display:grid;place-items:center}
${bad ? '.off{margin-left:3px}.row div:nth-child(3){margin-right:26px}.round svg{translate:3px 0}.near{font-size:16.5px}' : ''}</style>
<section><h2>Prices</h2><p>One line of words</p><p class="off">Another line of words</p><p class="near">A third line of words</p><p>${bad ? "It's" : 'It’s'} here</p><div class="row"><div></div><div></div><div></div><div></div><div></div></div><button class="round" aria-label="Go"><svg width="20" height="20"><circle cx="10" cy="10" r="8" fill="#fff"/></svg></button></section></html>`;

test('three rounds: small faults are numbered on the picture, looked for again, and called mended', { skip: !has && 'needs Playwright' }, async () => {
  const d = mkdtempSync(join(tmpdir(), 'details-')); writeFileSync(join(d, 'a.html'), page(true)); assert.match(detailFaults(d)[0], /Nobody has gone through it/);
  const one = await details('a.html', { cwd: d }), kinds = new Set(one.open.filter((m) => m.view === 'desktop').map((m) => m.kind)); for (const k of ['edge', 'gap', 'middle', 'size', 'quote']) assert.ok(kinds.has(k), `${k} was not seen: ${[...kinds]}`);
  assert.ok(readFileSync(one.shots[0].file).length > 5000); assert.match(detailsText(one), /Round 1 of 3: Edges and gaps/); assert.match(one.shots[0].file, /close\.jpg$/); assert.ok(one.shots.some((s) => /phone-1\.jpg$/.test(s.file)));
  const n = markDetail('the plate looks flat', 'desktop:40,300,48,48', d); assert.equal((await details('a.html', { cwd: d })).again, true); assert.equal(readDetails(d).rounds.length, 1);
  writeFileSync(join(d, 'a.html'), page(false)); const two = await details('a.html', { cwd: d }); assert.equal(two.round, 2); assert.ok(two.mended.length >= 5); assert.deepEqual(two.open.map((m) => m.n), [n]);
  assert.throws(() => closeDetail([n], 'left', '', d), /because/); assert.equal(closeDetail([n], 'mended', '', d), 0); writeFileSync(join(d, 'a.html'), page(false).replace('Prices', 'Fares')); await details('a.html', { cwd: d }); assert.deepEqual(detailFaults(d), []);
});

test('what is marked goes to a fresh worker, with its place', { skip: !has && 'needs Playwright' }, async () => {
  const d = mkdtempSync(join(tmpdir(), 'mend-')), p = { subject: 'A ferry', parts: [{ name: 'home/first', file: 'home/first.html' }] }; assert.throws(() => giveText(p, 'mend', { cwd: d }), /Nothing is marked/);
  const n = markDetail('the plate looks flat', 'desktop:40,300,48,48', d), t = giveText(p, 'mend', { cwd: d }); assert.match(t, new RegExp(`${n}\\s+desktop 40,300,48,48\\s+the plate looks flat`)); assert.match(t, /home\/first\.html/); assert.match(giveText(p, 'details', { cwd: d }), /You change nothing/);
});

test('peek: every view on one small picture, pressed what was asked, and it says what went wrong', { skip: !has && 'needs Playwright' }, async () => {
  assert.deepEqual(readView('phone@900 > Book this > Saturday'), { text: 'phone@900 > Book this > Saturday', name: 'phone', size: [390, 844], y: 900, at: null, presses: ['Book this', 'Saturday'] }); assert.deepEqual(readView('desktop:3,4,50,60').at, [3, 4, 50, 60]); assert.throws(() => readView('watch'), /not a view/);
  const d = mkdtempSync(join(tmpdir(), 'peek-')); writeFileSync(join(d, 'a.html'), `<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><button onclick="document.title='first'">Book</button><div style="height:3000px"></div><button onclick="throw Error('wrong one')">Book</button><i style="position:absolute;left:0;width:500px;height:9px"></i>`);
  const r = await peek('a.html', ['desktop', 'phone > Book', 'phone > Nothing', 'desktop:0,0,200,100'], { cwd: d, out: 'p.jpg', wait: 60 }); assert.ok(readFileSync(r.file).length > 3000); assert.ok(r.width <= 1560 && r.tokens < 6000, String(r.tokens));
  assert.ok(!r.said.some((s) => /wrong one/.test(s)), 'it pressed the button that was not on the screen'); assert.ok(r.said.some((s) => /nothing called “Nothing”/.test(s))); assert.ok(r.said.some((s) => /11\dpx wider/.test(s)));
});
