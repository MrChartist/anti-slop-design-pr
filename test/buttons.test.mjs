import test from 'node:test';
import assert from 'node:assert/strict';
import { MAKES, MAKE_VARS, make, makeCss, makeText, makesList, buttonsDoc, HOUSE_MAKE } from '../skills/anti-slop-design-pro/scripts/lib/makes.mjs';
import { sheet } from '../skills/anti-slop-design-pro/scripts/lib/sheet.mjs';
import { HOUSES } from '../skills/anti-slop-design-pro/scripts/lib/houses.mjs';
import { components } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { direct, tokensFile } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { lintFiles } from '../skills/anti-slop-design-pro/scripts/lib/project.mjs';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const brief = { subject: 'A cellar where people come to hear live jazz on weekdays', mode: 'persuade', material: ['photo', 'words'] };

test('every make sets only known properties, and worn on one part it puts back what it leaves out', () => {
  for (const m of MAKES) {
    for (const k of Object.keys(m.set)) assert.ok(MAKE_VARS.includes(k), `${m.id}: ${k}`);
    const css = makeCss(m, '[data-make=x]'); for (const v of MAKE_VARS) assert.ok(css.includes(`--${v}:`), `${m.id} ${v}`);
    assert.match(makeText(m), /goes wrong/);
  }
  assert.throws(() => make('nope'), /There are: flat/); assert.match(makesList(), /lacquer/); assert.match(buttonsDoc(), /22%/);
  for (const h of Object.keys(HOUSE_MAKE)) assert.ok(HOUSES.some((x) => x.id === h), h);
});

test('every property a make can set is used by a part, and every one a part asks for exists', () => {
  const asked = new Set(components().flatMap((c) => [...c.html.matchAll(/var\(--((?:btn|key|bare)-[a-z-]+)/g)].map((x) => x[1]).filter((v) => !v.startsWith(`${c.id}-`))));
  for (const v of MAKE_VARS) assert.ok(asked.has(v), `${v} is used by nothing`);
  for (const v of asked) assert.ok(MAKE_VARS.includes(v), `${v} does not exist`);
});

test('the make is dealt, can be pinned, belongs to a house, and reaches the tokens', () => {
  const seen = new Set(Array.from({ length: 12 }, (_, i) => direct({ ...brief, round: i, count: 3 }).directions.map((d) => d.make.id)).flat()); assert.ok(seen.size >= 4, [...seen].join());
  for (const id of seen) assert.ok(make(id).deal, id);
  const d = direct({ ...brief, count: 1, pins: { make: 'metal' } }).directions[0]; assert.equal(d.make.id, 'metal'); assert.match(tokensFile(d), /--btn-sheen/);
  assert.ok(!/--btn-/.test(tokensFile(direct({ ...brief, count: 1, pins: { make: 'flat' } }).directions[0])));
  assert.equal(direct({ ...brief, count: 1, house: 'macos' }).directions[0].make.id, 'key'); assert.equal(direct({ ...brief, count: 1, house: 'ibm' }).directions[0].make.id, 'flat');
  assert.equal(direct({ ...brief, count: 1, house: 'ibm', pins: { make: 'block' } }).directions[0].make.id, 'block'); assert.throws(() => direct({ ...brief, pins: { make: 'jelly' } }), /Unknown make/);
});

test('the sheet has every level in every state, and no make trips the kit’s own checks', () => {
  const s = sheet(); assert.equal((s.match(/class="c-btn /g) || []).length, 24); assert.equal((s.match(/aria-disabled="true"/g) || []).length, 4); assert.ok(!s.includes('The situation'));
  const dir = mkdtempSync(join(tmpdir(), 'makes-'));
  for (const m of MAKES) { const f = join(dir, `${m.id}.html`); writeFileSync(f, `<!doctype html><html lang="en"><title>x</title><style>${tokensFile(direct({ ...brief, count: 1, pins: { make: m.id, hue: 200, accent: 30 } }).directions[0])}</style><body>${s}</body></html>`); const hits = lintFiles([f], {}).results[0].findings.filter((x) => /glow|gradient|brutal|shadow/.test(x.id || x.rule)); assert.deepEqual(hits, [], m.id); }
});
