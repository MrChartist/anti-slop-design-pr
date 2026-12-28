import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { closeDetail, detailFaults, details, detailsText, markDetail, readDetails } from '../skills/anti-slop-design-pro/scripts/lib/details.mjs';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';

const has = await findPlaywright().then(() => true, () => false);
const page = (bad) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><style>*{box-sizing:border-box}body{margin:0;font:16px/1.5 Arial}section{padding:40px}h2,p{margin:0 0 12px}.row{display:flex}.row div{width:60px;height:40px;background:#cde;margin-right:20px}.round{width:48px;height:48px;border:0;border-radius:50%;background:#123;padding:0;display:grid;place-items:center}
${bad ? '.off{margin-left:3px}.row div:nth-child(3){margin-right:26px}.round svg{translate:3px 0}.near{font-size:16.5px}' : ''}</style>
<section><h2>Prices</h2><p>One line of words</p><p class="off">Another line of words</p><p class="near">A third line of words</p><p>${bad ? "It's" : 'It’s'} here</p><div class="row"><div></div><div></div><div></div><div></div><div></div></div><button class="round" aria-label="Go"><svg width="20" height="20"><circle cx="10" cy="10" r="8" fill="#fff"/></svg></button></section></html>`;

test('three rounds: small faults are numbered on the picture, looked for again, and called mended', { skip: !has && 'needs Playwright' }, async () => {
  const d = mkdtempSync(join(tmpdir(), 'details-')); writeFileSync(join(d, 'a.html'), page(true)); assert.match(detailFaults(d)[0], /Nobody has gone through it/);
  const one = await details('a.html', { cwd: d }), kinds = new Set(one.open.filter((m) => m.view === 'desktop').map((m) => m.kind)); for (const k of ['edge', 'gap', 'middle', 'size', 'quote']) assert.ok(kinds.has(k), `${k} was not seen: ${[...kinds]}`);
  assert.ok(readFileSync(one.shots[0]).length > 5000); assert.match(detailsText(one), /Round 1 of 3: Edges and gaps/);
  const n = markDetail('the plate looks flat', 'desktop:40,300,48,48', d); assert.equal((await details('a.html', { cwd: d })).again, true); assert.equal(readDetails(d).rounds.length, 1);
  writeFileSync(join(d, 'a.html'), page(false)); const two = await details('a.html', { cwd: d }); assert.equal(two.round, 2); assert.ok(two.mended.length >= 5); assert.deepEqual(two.open.map((m) => m.n), [n]);
  assert.throws(() => closeDetail([n], 'left', '', d), /because/); assert.equal(closeDetail([n], 'mended', '', d), 0); writeFileSync(join(d, 'a.html'), page(false).replace('Prices', 'Fares')); await details('a.html', { cwd: d }); assert.deepEqual(detailFaults(d), []);
});
