// The type of website decides the manner, and two types do not come out as sisters.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MANNERS, TRADE_MANNERS, manner, mannerOf, mannerText } from '../skills/anti-slop-design-pro/scripts/lib/manner.mjs';
import { trades } from '../skills/anti-slop-design-pro/scripts/lib/world.mjs';
import { direct } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { GROUNDS } from '../skills/anti-slop-design-pro/scripts/lib/grounds.mjs';
import { MAKES } from '../skills/anti-slop-design-pro/scripts/lib/makes.mjs';
import { SCHEMES } from '../skills/anti-slop-design-pro/scripts/lib/scheme.mjs';
import { SHAPES } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { VOICES } from '../skills/anti-slop-design-pro/scripts/lib/voices.mjs';
import { askQuestions, tidy } from '../skills/anti-slop-design-pro/scripts/lib/ask.mjs';

test('every trade in the list has a manner, and every manner is whole', () => {
  const all = trades().map((t) => t.id); assert.deepEqual(all.filter((t) => !TRADE_MANNERS.has(t)), []); assert.deepEqual([...TRADE_MANNERS.keys()].filter((t) => !all.includes(t)), []);
  const known = { grounds: GROUNDS, makes: MAKES, schemes: SCHEMES, shapes: SHAPES }, classes = new Set(VOICES.map((v) => v.class));
  for (const m of MANNERS) { for (const k of ['name', 'for', 'is', 'first', 'pictures', 'type', 'move', 'leave', 'study']) assert.ok(m[k], `${m.id} ${k}`); for (const [k, l] of Object.entries(known)) for (const id of m.want[k] || []) assert.ok(l.some((x) => x.id === id), `${m.id} ${k} ${id}`); for (const c of m.want.classes || []) assert.ok(classes.has(c), c); assert.ok([...TRADE_MANNERS.values()].includes(m.id)); }
});

test('the type of website is understood from a sentence', () => {
  for (const [say, id] of [["the website of India's road transport service", 'service'], ['amazon.in, the shop that sells everything', 'shop'], ['the national weather service', 'service'], ['a law firm in Pune', 'classic'], ['a dashboard for crypto traders', 'tool'], ['a bakery that takes orders', 'warm'], ['a bicycle repair workshop where people book a slot', 'warm'], ['landing page for an AI notes app', 'launch'], ['an electric car launch', 'launch'], ['a game for kids', 'play'], ['portfolio of a film director', 'stage'], ['a news magazine about cities', 'read'], ['a jewellery house', 'classic'], ['accountant for small companies', 'trust'], ['a futuristic bank', 'launch'], ['income tax filing portal', 'service'], ["real estate builder's website", 'trust'], ['admin panel for a restaurant', 'tool'], ['smart watch launch page', 'launch'], ['indie game studio', 'stage'], ['stand-up comedian', 'stage'], ['puzzle game app', 'play'], ['organic vegetable shop online', 'shop'], ['boutique hotel in Udaipur', 'warm']]) assert.equal(mannerOf(say).id, id, say);
  assert.equal(mannerOf('a futuristic bank').other, 'service'); assert.equal(mannerOf('a law firm in Pune', { said: 'launch' }).id, 'launch'); assert.throws(() => manner('nope'), /There are: service/); assert.match(mannerText(mannerOf('a jewellery house')), /because the trade is jewellery/);
});

test('the deal stays inside the manner, and what the person loves or chooses beats it', () => {
  for (let round = 0; round < 6; round++) {
    const law = direct({ subject: 'a law firm in Pune, for families who need a will', round }); assert.equal(law.manner.id, 'classic');
    for (const d of law.directions) { assert.ok(['square', 'eased'].includes(d.shape.id)); assert.ok(['flat', 'metal'].includes(d.make.id)); assert.ok(['serif-text', 'humanist'].includes(d.voice.class), d.voice.class); }
    for (const d of direct({ subject: 'a landing page for a new phone, a launch', round }).directions) assert.ok(['glass', 'moulded', 'lit'].includes(d.make.id));
  }
  assert.equal(direct({ subject: 'a law firm in Pune, for families who need a will', manner: 'launch' }).manner.why, 'they chose it');
  const { brief } = tidy({ manner: 'futuristic' }); assert.equal(brief.manner, 'launch'); assert.equal(tidy({ manner: 'old and traditional' }).brief.manner, 'classic'); assert.match(tidy({ manner: 'zzz' }).notes.join(), /There are: service/);
  assert.match(askQuestions(null, 'website of a jewellery house'), /would choose: classic, because the trade is jewellery/);
});
