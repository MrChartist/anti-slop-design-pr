import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { components, readPart } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { contract, twin } from '../skills/anti-slop-design-pro/scripts/lib/fit.mjs';
import { flowText, readFlow } from '../skills/anti-slop-design-pro/scripts/lib/flow.mjs';
import { coverage, giveText, partFaults, partsText, planFaults, readPlan, startPlan } from '../skills/anti-slop-design-pro/scripts/lib/plan.mjs';
import { readResearch } from '../skills/anti-slop-design-pro/scripts/lib/research.mjs';

const folder = () => mkdtempSync(join(tmpdir(), 'flow-')), put = (d, f, t) => { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), t); }, now = (d) => readFlow(d).find((s) => !s.done);
const FOUND = {
  users: '## Users\n- islanders (told)\n## Uses\n- see if there is a boat (told)\n## Must do\n- reserve a seat (told)\n## Questions, in order\n- Is there a boat today? (https://a.example/x)\n- When is the last one back? (https://a.example/y)\n- What does it cost? (told)\n- Can we take the dog? (https://b.example)\n## In their words\n' + [1, 2, 3, 4, 5].map((n) => `- “stood on the quay ${n}” (https://forum.example/${n})`).join('\n'),
  sites: '## Looked at\n' + ['one', 'two', 'three'].map((n) => `- https://${n}.example same size, one boat`).join('\n') + '\n- https://four.example bigger\n- https://five.example bigger\n## What good ones do\n- the times first (seen: https://one.example)',
  flows: '## The way through\n- https://one.example: day, boat, phone\n- https://two.example: day, boat\n- https://three.example: a telephone number',
  facts: '## Facts\n- 9 pounds (told)', pictures: '## Pictures\n- none',
};

test('the flow stops at the first thing that is missing, and goes on when it is there', () => {
  const d = folder(); assert.equal(now(d).id, 'ask'); assert.match(flowText(readFlow(d), d), /NOW\s+1 Ask/);
  put(d, '.antislop/brief.json', JSON.stringify({ what: 'a ferry', who: 'islanders', kind: 'local', love: ['glass'], motion: 'small', theme: 'light', have: ['words'], pages: ['home'] }));
  assert.equal(now(d).id, 'collect'); put(d, '.antislop/research/users.md', FOUND.users); const c = now(d).faults.join('\n'); assert.match(c, /Not back yet: sites, flows/); assert.match(c, /0 sites looked at/); assert.doesNotMatch(c, /words of real people/);
  for (const [k, t] of Object.entries(FOUND)) put(d, `.antislop/research/${k}.md`, t);
  assert.equal(now(d).id, 'decide'); put(d, '.antislop/research.md', '## So we will\n- show the last boat before the price, because people fear being stranded (home/first)\n- a dog has its own line\n- no login, because three of three ask for none (home/nowhere)\n'); assert.match(now(d).faults.join('\n'), /Decision 2 does not say because/);
  put(d, '.antislop/research.md', '## So we will\n- show the last boat before the price, because people fear being stranded (home/first)\n- give the dog its own line, because every forum asks (home/dog)\n- no login, because three of three ask for none (home/nowhere)\n'); put(d, '.antislop/plain.txt', 'There is a boat today at 8:15'); assert.equal(now(d).id, 'idea');
});

test('what people ask is followed to the section that answers it', () => {
  const d = folder(); for (const [k, t] of Object.entries(FOUND)) put(d, `.antislop/research/${k}.md`, t); const r = readResearch(d);
  startPlan('a ferry', ['home'], null, d, r); const p = readPlan(d); assert.equal(p.must, 'reserve a seat'); assert.deepEqual(p.parts.map((s) => s.answers).filter(Boolean), ['Q1, Q2, Q3', 'Q4']);
  assert.deepEqual(coverage(p, r).map((c) => [c.id, c.where.length]), [['Q1', 1], ['Q2', 1], ['Q3', 1], ['Q4', 1], ['M1', 0]]); assert.match(planFaults(p, r).join('\n'), /Nothing answers M1, “reserve a seat”/);
});

test('every section looks through the library first', () => {
  const d = folder(); put(d, '.antislop/outline.md', '# Outline: a ferry\n\n## home/first  The first screen\nsays: x\npart: new, because it is the idea\n\n## home/day  Pick a day and an hour\nsays: book a day\npart:\n\n## home/who  Who comes\nsays: how many\npart: own\n\n## home/sum  The sum\nsays: total\npart: ctl-stepper-soft, changed: three of them\n');
  const p = readPlan(d); assert.deepEqual(partFaults(p).map((f) => f.split(/[ :]/)[0]), ['home/day', 'home/who']); assert.match(partsText(p), /changed: ctl-stepper-soft, three of them/); assert.match(partsText(p), /slot-picker/); assert.match(giveText(p, 'home/sum', { cwd: d }), /change this: three of them/); assert.match(giveText(p, 'parts'), /home\/day/);
});

test('a part joins the library only when it is whole, wears the tokens and is not there already', () => {
  const have = components().find((c) => c.id === 'ctl-stepper-soft'); assert.deepEqual(contract(have), []);
  const copy = { ...have, id: 'ctl-copy', html: have.html.replaceAll('ctl-stepper-soft', 'ctl-copy') }; assert.equal(twin(copy).id, 'ctl-stepper-soft'); assert.ok(twin(copy).share > 0.9);
  const bad = readPart('<!--\nid: card-x\ntitle: A card\nuse: something\nnot: other\nmotion: it slides\n-->\n<style>.card{color:#ff0000;font-family:Arial;transition:left .2s}</style>\n<div class="card" id="new-one"><img src="https://cdn.example/a.jpg" alt=""></div>\n'), f = contract(bad).join('\n');
  for (const re of [/miss “keys:”/, /do not hang on \.c-card-x/, /not from the tokens: #ff0000/, /less motion/, /loads from elsewhere/]) assert.match(f, re);
});

test('nothing we ship breaks its own contract', () => { const all = components(); assert.deepEqual(all.flatMap((c) => contract({ ...c }, []).map((f) => `${c.id}: ${f}`)), []); });
