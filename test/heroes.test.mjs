import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { HEROES, hero, heroesFor, heroText, makeText } from '../skills/anti-slop-design-pro/scripts/lib/heroes.mjs';
import { components, picturesOf, withPictures } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { SOURCES, findPictures, picturesText, takePicture } from '../skills/anti-slop-design-pro/scripts/lib/pictures.mjs';
import { USES, useOf } from '../skills/anti-slop-design-pro/scripts/lib/uses.mjs';
import { directText } from '../skills/anti-slop-design-pro/scripts/lib/text.mjs';
import { direct } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';

test('every idea names real uses, real collections and a part that exists', () => {
  for (const h of HEROES) {
    for (const u of h.uses) assert.ok(USES.some((x) => x.id === u), `${h.id}: ${u}`);
    for (const f of h.find) if (f.includes(': ')) assert.ok(SOURCES[f.split(': ')[0]], f);
    if (h.part) assert.ok(components().some((c) => c.id === h.part), h.part);
    assert.match(heroText(h), /goes wrong/);
  }
  assert.equal(hero('hero-peak').id, 'behind'); assert.throws(() => hero('nope'), /There are: behind/); assert.ok(heroesFor('event').length > 3); assert.match(makeText(), /^9\./m);
});

test('every shipped picture is used, credited, free, and travels with its part', () => {
  const dir = new URL('../skills/anti-slop-design-pro/assets/pictures/', import.meta.url), files = readdirSync(dir).filter((f) => f.endsWith('.webp')), credits = JSON.parse(readFileSync(new URL('credits.json', dir))), text = readFileSync(new URL('CREDITS.md', dir), 'utf8');
  const used = new Set(components().flatMap((c) => picturesOf(c).map((p) => { assert.ok(existsSync(p.path), p.path); return p.name; })));
  for (const f of files) { assert.ok(used.has(f), `${f} is not used`); assert.ok(text.includes(f), `${f} has no credit`); }
  for (const c of credits) { assert.match(c.licence, /CC0|Public domain/i, c.file); assert.match(c.page, /^https:/); }
  const one = components().find((c) => c.id === 'hero-planet'); assert.ok(!/["(]pictures\//.test(withPictures(one.html)));
});

test('pictures: free ones only, waits when asked to, and says so when it cannot', async () => {
  const real = globalThis.fetch, seen = []; const say = (status, body, h = {}) => new Response(JSON.stringify(body), { status, headers: h });
  try {
    let n = 0; globalThis.fetch = async (u) => { seen.push(String(u)); return n++ ? say(200, { results: [{ id: 'a', title: 'A lamp', creator: 'someone', license: 'cc0', foreign_landing_url: 'https://x.test/a', url: 'https://x.test/a.jpg', thumbnail: 'https://x.test/t.jpg', width: 3000, height: 2000, source: 'x' }] }) : say(429, {}, { 'retry-after': '0.01' }); };
    const r = await findPictures('lamp'); assert.equal(r.found[0].id, 'photos:a'); assert.equal(seen.length, 2); assert.match(seen[0], /license=cc0,pdm&/); assert.match(picturesText({ ...r, dir: 'd' }, 'lamp'), /take photos:a/);
    globalThis.fetch = async (u) => say(/openverse/.test(u) ? 500 : 503, {}); const bad = await findPictures('lamp'); assert.equal(bad.found.length, 0); assert.equal(bad.failed.length, 2);
  } finally { globalThis.fetch = real; }
  await assert.rejects(findPictures('x', { from: 'shutterstock' }), /No source called/); await assert.rejects(takePicture('photos:never'), /Search first/);
});

test('direct offers first screens that suit the page, and none for a tool', () => {
  assert.equal(useOf('Landing page for a community choir: come and hear it, then book a first evening').id, 'local'); assert.equal(useOf('Landing page for an invoicing app for a gym').id, 'landing');
  assert.match(directText(direct({ subject: 'A bakery on a corner that sells out by noon', material: ['photo', 'words'] })), /First screens that suit it: .*antislop hero/); assert.doesNotMatch(directText(direct({ subject: 'An admin dashboard for ferry staff', mode: 'operate', material: ['data'] })), /First screens that suit/);
});
