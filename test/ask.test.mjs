import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { LOOKS, parseAnswers, tidy, saveBrief, readBrief, missing, askQuestions, wantsOf } from '../skills/anti-slop-design-pro/scripts/lib/ask.mjs';
import { direct, MODES } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { hueDist, lch } from '../skills/anti-slop-design-pro/scripts/lib/color.mjs';

const CLI = fileURLToPath(new URL('../skills/anti-slop-design-pro/scripts/cli.mjs', import.meta.url)), site = fileURLToPath(new URL('./fixtures/site', import.meta.url)), all = ['data', 'photo', 'words', 'product'];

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
  const { checkup } = await import('../skills/anti-slop-design-pro/scripts/lib/checkup.mjs'), r = await checkup(fileURLToPath(new URL('./fixtures/forms.html', import.meta.url)), { out: mkdtempSync(join(tmpdir(), 'antislop-forms-')) });
  const said = (part) => r.pages[0].wrong.filter((w) => w.kind === 'form' && w.part === part).map((w) => w.what).join(); assert.match(said('Send it quietly'), /says nothing/); assert.match(said('Send it far'), /off the screen/); assert.equal(said('Send it well'), '');
  assert.ok(r.pages[0].wrong.some((w) => /on the phone it says only “€95”; on a computer it says “New tyre €95”/.test(w.what)), 'a price that lost its name on the phone');
});

test('a page may not say that something was sent when nothing left it', { skip: !browser && 'no browser here' }, async () => {
  const { checkup } = await import('../skills/anti-slop-design-pro/scripts/lib/checkup.mjs'), lies = async (f) => (await checkup(fileURLToPath(new URL(`./fixtures/${f}`, import.meta.url)), { out: mkdtempSync(join(tmpdir(), 'antislop-sent-')) })).pages[0].wrong.filter((w) => /nothing left the page/.test(w.what));
  const [l, h] = await Promise.all([lies('sent.html'), lies('sent-honest.html')]); assert.deepEqual([...new Set(l.map((w) => w.part))].sort(), ['Ask for a cut', 'Ask for a wash']); assert.match(l.find((w) => /wash/.test(w.part)).what, /We have your request/); assert.deepEqual(h, []);
});

test('photo: finds what matters, where words can stand and how dark it has to be there', async () => {
  const { readPhoto, veilCss } = await import('../skills/anti-slop-design-pro/scripts/lib/photo.mjs');
  // A pale sky with a dark chequered thing at the lower right.
  const grid = Array.from({ length: 60 }, (_, y) => Array.from({ length: 90 }, (_, x) => (x > 60 && y > 30 ? ((x + y) % 2 ? [0.1, 0.1, 0.1] : [0.7, 0.4, 0.2]) : [0.8, 0.86, 0.92])));
  const p = readPhoto(grid, 3000, 2000), of = (id) => p.frames.find((f) => f.id === id);
  assert.ok(p.focus[0] > 0.7 && p.focus[1] > 0.6, 'it finds the busy thing'); assert.ok(of('phone').pos[0] > 80, 'the phone moves over to it');
  assert.equal(of('wide').words.side, 'left'); assert.equal(of('wide').words.white, false, 'black words on a pale sky'); assert.equal(veilCss(of('wide').words), '', 'and nothing under them');
  assert.ok(of('phone').words.side === 'top'); assert.equal(of('wide').soft, false); assert.equal(readPhoto(grid, 800, 533).frames.find((f) => f.id === 'wide').soft, true);
  assert.deepEqual(readPhoto(grid, 3000, 2000, [0.1, 0.5]).frames.find((f) => f.id === 'phone').pos[0], 0, 'the person’s word counts more than the guess');
});
test('links at the top that a phone loses are named, and a menu button answers for them', { skip: !browser && 'no browser here' }, async () => {
  const { checkup, checkupText } = await import('../skills/anti-slop-design-pro/scripts/lib/checkup.mjs'), run = async (f) => checkupText(await checkup(fileURLToPath(new URL(`./fixtures/${f}.html`, import.meta.url)), { out: mkdtempSync(join(tmpdir(), 'antislop-top-')) }));
  assert.match(await run('topnav'), /How long it takes[^\n]*gone from the top, and no button opens them/); assert.doesNotMatch(await run('topnav-button'), /gone from the top/);
});

test('a send button beside its form, two labels for one choice and a small or a large dog are no faults', { skip: !browser && 'no browser here' }, async () => {
  const { checkup } = await import('../skills/anti-slop-design-pro/scripts/lib/checkup.mjs'), r = await checkup(fileURLToPath(new URL('./fixtures/beside.html', import.meta.url)), { out: mkdtempSync(join(tmpdir(), 'antislop-beside-')) });
  assert.deepEqual(r.pages[0].wrong.filter((w) => w.level < 3).map((w) => `${w.part}: ${w.what}`), []);
});

test('colours a browser writes the new way are read, and a page that mixes them does not stop the checkup', { skip: !browser && 'no browser here' }, async () => {
  const { parse } = await import('../skills/anti-slop-design-pro/scripts/lib/color.mjs'), eight = (c) => parse(c).rgb.map((v) => Math.round(v * 255));
  for (const [c, want] of [['color(srgb 0.1 0.2 0.9 / 0.5)', [26, 51, 230]], ['color(srgb-linear 0.1 0.2 0.9)', [89, 124, 243]], ['color(display-p3 0.4 0.6 0.5)', [85, 155, 126]], ['lab(50% 20 30)', [161, 105, 69]], ['lch(50% 30 200)', [29, 132, 135]]]) assert.deepEqual(eight(c), want, c);
  assert.equal(parse('color(srgb 0.1 0.2)'), null); assert.equal(parse('color(xyz 0.1 0.2 0.3)'), null);
  const { checkup } = await import('../skills/anti-slop-design-pro/scripts/lib/checkup.mjs'), out = mkdtempSync(join(tmpdir(), 'antislop-mix-')), page = join(out, 'index.html');
  writeFileSync(page, '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Mill</title><style>main{background:color-mix(in srgb, #7a1fd1 90%, white);color:#fff;padding:60px;min-height:600px}</style><main><h1>Flour from the mill</h1><p>Open on Saturday.</p></main></html>');
  const r = await checkup(page, { out, brief: tidy({ what: 'Mill', hate: 'purple' }).brief }); assert.deepEqual(r.asked, [['none of the colours they dislike (purple)', false]]);
});
