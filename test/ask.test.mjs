import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { LOOKS, parseAnswers, tidy, saveBrief, readBrief, missing, askQuestions, wantsOf } from '../skills/anti-slop-design-pro/scripts/lib/ask.mjs';
import { direct, MODES } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { hueDist, lch } from '../skills/anti-slop-design-pro/scripts/lib/color.mjs';

const CLI = new URL('../skills/anti-slop-design-pro/scripts/cli.mjs', import.meta.url).pathname, site = new URL('./fixtures/site', import.meta.url).pathname, all = ['data', 'photo', 'words', 'product'];

test('answers are read in their own words, and what is not understood is said', () => {
  const { brief, notes } = tidy(parseAnswers('what: Halden Cycles, repairs; type: a bicycle shop\nwho: people with a broken bike\nlove: frosted, gentle, steampunk; never: purple; have: photos, price list; movement: not much'));
  assert.deepEqual(brief.love, ['glass', 'soft']); assert.deepEqual(brief.loveSaid, ['steampunk']); assert.ok(notes.some((n) => /steampunk/.test(n))); assert.deepEqual(brief.have, ['photos', 'data']); assert.ok(brief.kind); assert.deepEqual(brief.hate, ['purple']);
  assert.throws(() => parseAnswers('I want it nice'), /cannot read/); assert.throws(() => saveBrief({ nonsense: 1 }, tmpdir()), /Nothing to keep/);
});
test('asked once: kept answers are not asked again', () => {
  const dir = mkdtempSync(join(tmpdir(), 'antislop-ask-')); assert.match(askQuestions(null), /Which looks do you love/); saveBrief(parseAnswers('what: A shop; kind: product; who: people buying lamps'), dir);
  assert.deepEqual(missing(readBrief(dir)).map((q) => q.key), ['love']); const q = askQuestions(readBrief(dir)); assert.doesNotMatch(q, /\d\. What kind of website/); assert.match(q, /\d\. Which looks/); saveBrief({ love: 'glass' }, dir); assert.equal(missing(readBrief(dir)).length, 0); assert.equal(readBrief(dir).kind, 'product', 'a later answer keeps the earlier ones');
});
test('every deal stays inside what they love, and out of what they hate', () => {
  for (const l of LOOKS) for (const mode of Object.keys(MODES)) for (const theme of ['light', 'dark']) for (const round of [0, 1]) {
    const w = wantsOf({ love: [l.id], theme, hate: ['purple', 'green'], motion: 'small' }), r = direct({ subject: 'A bicycle repair workshop for people nearby', mode, material: all, round, wants: w });
    for (const d of r.directions) { if (w.makes.length) assert.ok(w.makes.includes(d.make.id), `${l.id} got ${d.make.id}`); assert.equal(['dark', 'black'].includes(d.ground.surface), theme === 'dark', `${l.id} ${mode} ${d.ground.id}`); for (const h of w.not) assert.ok(hueDist(d.ground.hue, h) >= 20, `${d.ground.hue} is near ${h}`); }
    if (r.directions.length > 1) assert.ok(new Set(r.directions.map((d) => d.voice.id)).size > 1, 'still different from each other');
  }
  const own = direct({ subject: 'A bicycle repair workshop for people nearby', material: all, wants: wantsOf({ colours: ['#0b5d3b'] }, (h) => lch(h).h) }); for (const d of own.directions) assert.ok(Math.min(hueDist(d.ground.hue, lch('#0b5d3b').h), hueDist(d.ground.accentHue, lch('#0b5d3b').h)) < 2, 'their colour is in every direction');
  assert.deepEqual(direct({ subject: 'A bicycle repair workshop for people nearby' }), direct({ subject: 'A bicycle repair workshop for people nearby', wants: null }), 'nothing said, nothing changed');
});
test('command line: ask, answer, deal; and the page of looks', () => {
  const dir = mkdtempSync(join(tmpdir(), 'antislop-ask-')), run = (...a) => spawnSync(process.execPath, [CLI, ...a], { cwd: dir, encoding: 'utf8' });
  assert.match(run('direct', 'A workshop that repairs bicycles in a day').stdout, /antislop ask/); assert.equal(run('ask', 'save', 'what: Halden Cycles repairs bicycles; kind: local; who: people with a broken bike; love: soft').status, 0); const r = run('direct'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /they love soft touch/); assert.match(r.stdout, /local business/);
  assert.equal(run('ask', '--out', 'ask.html').status, 0); const h = readFileSync(join(dir, 'ask.html'), 'utf8'); for (const l of LOOKS) assert.ok(h.includes(`value="${l.id}"`), l.id); assert.doesNotMatch(h, /\/\*[A-Z]+\*\//); assert.ok(h.includes('Halden Cycles'));
});

let browser = true; try { await (await import('../skills/anti-slop-design-pro/scripts/lib/look.mjs')).findPlaywright(); } catch { browser = false; }
test('the checkup finds every planted fault and blames nothing that works', { skip: !browser && 'no browser here' }, async () => {
  const { checkup, checkupText } = await import('../skills/anti-slop-design-pro/scripts/lib/checkup.mjs'), out = mkdtempSync(join(tmpdir(), 'antislop-checkup-'));
  const r = await checkup(site, { out, brief: tidy({ what: 'Halden Cycles', kind: 'local', theme: 'both', hate: 'purple', pages: 'home, prices, contact' }).brief }), t = checkupText(r);
  for (const [what, re] of Object.entries({ 'a dead button': /“Order a part”: nothing happens/, 'a covered button': /“Reserve a bicycle”: it cannot be pressed/, 'a silent form': /“Ask”: sent empty/, 'a link to nowhere': /“More”: the link goes nowhere/, 'a missing section': /#nowhere/, 'a missing page': /“Contact”: it leads to a page that is not there/, 'a missing picture': /“The workshop”: the picture does not load/, 'a page they asked for': /called “contact”/, 'a hated colour': /never want to see is on prices/, 'one title twice': /2 pages have the same title/, 'two navigations': /navigation is not the same/, 'a layer Escape ignores': /“Read the terms”: Escape does not close/, 'a table without headings': /the table has no headings/ })) assert.match(t, re, what);
  for (const fine of ['Show today’s hours', 'Book a repair', 'Send me news', 'Winter', 'Your question', 'How many bicycles', 'Needs a lock', '555 0142']) assert.ok(!r.pages.flatMap((p) => p.wrong).some((w) => w.level < 3 && w.part === fine), `${fine} works`);
  assert.equal(r.pages.length, 2); assert.ok(existsSync(join(out, 'index.html'))); assert.ok(existsSync(join(out, 'pictures/p1-phone.jpg'))); assert.ok(r.parts.find((p) => p.kind === 'dialog').ok >= 2);
});

test('a form that is sent must be heard where the person is looking', { skip: !browser && 'no browser here' }, async () => {
  const { checkup } = await import('../skills/anti-slop-design-pro/scripts/lib/checkup.mjs'), r = await checkup(new URL('./fixtures/forms.html', import.meta.url).pathname, { out: mkdtempSync(join(tmpdir(), 'antislop-forms-')) });
  const said = (part) => r.pages[0].wrong.filter((w) => w.kind === 'form' && w.part === part).map((w) => w.what).join(); assert.match(said('Send it quietly'), /says nothing/); assert.match(said('Send it far'), /off the screen/); assert.equal(said('Send it well'), '');
  assert.ok(r.pages[0].wrong.some((w) => /on the phone it says only “€95”; on a computer it says “New tyre €95”/.test(w.what)), 'a price that lost its name on the phone');
});
