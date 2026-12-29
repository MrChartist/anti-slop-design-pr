import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync, mkdtempSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { lintSource } from '../skills/anti-slop-design-pro/scripts/lib/lint.mjs';
import { verdict } from '../skills/anti-slop-design-pro/scripts/lib/verdict.mjs';
import { RULES, RULE } from '../skills/anti-slop-design-pro/scripts/lib/rules.mjs';
import { direct, MODES, MATERIALS, tokensCss } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { GROUNDS, palette } from '../skills/anti-slop-design-pro/scripts/lib/grounds.mjs';
import { contrast } from '../skills/anti-slop-design-pro/scripts/lib/color.mjs';
import { VOICES, WORN_FACES, REFLEX_FACES } from '../skills/anti-slop-design-pro/scripts/lib/voices.mjs';

const fx = (n) => new URL(`./fixtures/${n}.html`, import.meta.url);
const lint = (n) => lintSource(readFileSync(fx(n), 'utf8'), `${n}.html`);
const ids = (f) => f.map((x) => x.id);
const page = (css, body = '<h1>Hi</h1>') => `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width"><title>t</title><style>${css}</style></head><body>${body}</body></html>`;
const has = (src, id, name = 'a.html') => ids(lintSource(src, name)).includes(id);
const CLI = fileURLToPath(new URL('../skills/anti-slop-design-pro/scripts/cli.mjs', import.meta.url));

test('the generated default is caught as default, not as costume', () => {
  const v = verdict(lint('default')); assert.equal(v.pass, false); assert.ok(v.drift.default >= 14, `default ${v.drift.default}`); assert.ok(v.drift.costume <= 3, `costume ${v.drift.costume}`);
});
test('the costume is caught as costume, not as default', () => {
  const v = verdict(lint('costume')); assert.equal(v.pass, false); assert.ok(v.drift.costume >= 12, `costume ${v.drift.costume}`); assert.ok(v.drift.default <= 2, `default ${v.drift.default}`);
});
test('a designed page is left alone', () => assert.deepEqual(ids(lint('clean')), []));
test('floor problems in source are found', () => { const got = ids(lint('broken')); for (const id of ['page-basics', 'zoom-locked', 'no-reduced-motion', 'layout-animation', 'unlabelled-field', 'fake-control', 'missing-alt', 'focus-removed', 'residue']) assert.ok(got.includes(id), id); });

test('near misses do not fire', () => {
  const no = [
    ['ai-gradient', page('.a{background:linear-gradient(#0a7,#fc0)}')], ['ai-gradient', page('.a{background:#6b2fa0}')],
    ['side-stripe', page('blockquote{border-left:4px solid #c33}')], ['glow-shadow', page('.a{box-shadow:0 8px 24px rgba(0,0,0,.2)}')], ['glow-shadow', page('a:focus{box-shadow:0 0 0 3px #06c}')],
    ['kit-brutalism', page('.a{box-shadow:inset 4px 4px 0 #000}')], ['kit-brutalism', page('.a{box-shadow:0 1px 1px color-mix(in srgb,color-mix(in oklab,#0bc 22%,#000) 30%,transparent)}')], ['cream-serif-clay', page('body{background:#f5f0e6}h1{font-family:"Public Sans",sans-serif}')],
    ['reflex-face', page('body{font-family:Inter}h1{font-family:Rokkitt,serif}')], ['ambient-loop', page('.spinner{animation:spin 1s linear infinite}')],
    ['focus-removed', page(':focus:not(:focus-visible){outline:none}')], ['focus-removed', page('a:focus-visible{outline:none;box-shadow:0 0 0 3px #06c}')],
    ['transition-all', page('.a{transition:opacity .2s, transform .2s}')], ['layout-animation', page('.a{transition:border-top-color .2s}')],
    ['hype-copy', page('', '<p>The harness fits every climber. Elevate the saddle by 4 mm.</p>')], ['proof-figure', page('', '<p>Seats 12 people. Opens at 9.</p>')],
    ['accent-word', page('', '<h1>We fix bikes on Karve Road</h1>')], ['eyebrow', page('', '<p>We have been closed since Monday because of the rain, sorry.</p><h2>Open again</h2>')],
    ['two-beat-heading', page('', '<h2>Punctures cost ₹120 and take ten minutes</h2>')], ['glued-arrow', page('', '<a href="#">Next →</a>')], ['false-numbering', page('', '<p>10</p><p>25</p>')],
    ['dot-meta', page('', '<p>By Asha · 4 March</p>')], ['unlabelled-field', page('', '<label>Name <input></label><label for="e">Email</label><input id="e">')], ['residue', page('', '<p>Lorem Ipsum is a printing term.</p>')],
    ['invented-trivia', page('', '<p>Add 250 ml, vol. 5 ml more</p>')], ['card-trio', page('', '<ul><li>One</li><li>Two</li><li>Three</li></ul>')],
  ];
  for (const [id, src] of no) assert.equal(has(src, id), false, `${id} fired on: ${src.slice(110, 230)}`);
});

test('utility classes and JSX are read', () => {
  const src = `export default function P(){return <main><div className="rounded-full bg-indigo-50 text-sm">New</div><h1 className="bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text">Ship</h1>
    <div className="grid grid-cols-3">{items.map((i) => <div className="rounded-xl hover:-translate-y-1 transition-all"><div className="w-12 h-12 rounded-lg bg-indigo-100"><Icon /></div><h3>{i.t}</h3><p>{i.d}</p></div>)}</div><div onClick={() => go()}>x</div></main>}`;
  const got = ids(lintSource(src, 'page.tsx')); for (const id of ['ai-gradient', 'gradient-text', 'hero-pill', 'card-trio', 'icon-tile', 'transition-all', 'hover-lift', 'fake-control']) assert.ok(got.includes(id), `${id} missing from ${got}`);
});
test('broken input does not throw', () => { for (const s of ['', '<', '<div', '</div></div>', '{{{', '<style>a{b', '<p>"\'</p>', '}}}}', '<a href="x>', '\u0000']) for (const n of ['a.html', 'a.css', 'a.tsx']) lintSource(s, n); });
test('a very long file is read quickly', () => { const t = Date.now(); lintSource(page('.a{color:red}'.repeat(3000), '<div class="a"><p>word</p></div>'.repeat(6000)), 'big.html'); assert.ok(Date.now() - t < 5000, `${Date.now() - t}ms`); });

test('an exception needs a reason, and the floor has none', () => {
  const eyebrow = '<p class="eyebrow">March 2026</p><h1>Spring programme</h1>';
  const f = (c) => lintSource(page('', c + eyebrow), 'a.html').find((x) => x.id === 'eyebrow');
  assert.ok(f('').waived === undefined); assert.ok(f('<!-- antislop-allow: eyebrow — dates are what readers filter this page by -->').waived); assert.ok(!f('<!-- antislop-allow: eyebrow — looks nice -->').waived);
  const alt = lintSource(page('', '<!-- antislop-allow: missing-alt — we decided that this is fine for us --><img src="a.png">'), 'a.html').find((x) => x.id === 'missing-alt'); assert.ok(!alt.waived);
});

test('every rule is complete and unique', () => { assert.equal(new Set(RULES.map((r) => r.id)).size, RULES.length); for (const r of RULES) { assert.ok(r.tell && r.why && r.fix && r.from.length, r.id); assert.ok(['static', 'render', 'both', 'swift'].includes(r.by)); assert.equal(r.family === 'floor', r.weight === 0, r.id); } });
test('every rule id used by an engine exists', () => { for (const n of ['lint', 'look', 'copy']) { const s = readFileSync(new URL(`../skills/anti-slop-design-pro/scripts/lib/${n}.mjs`, import.meta.url), 'utf8'); for (const m of s.matchAll(/(?:hit|add)\('([a-z-]+)'/g)) assert.ok(RULE[m[1]], `${n}: ${m[1]}`); } });

test('every ground solves its contrast at every hue', () => { let n = 0; for (const g of GROUNDS) for (let h = 0; h < 360; h += 15) for (const a of [90, 180, 270]) { const { tokens, pairs } = palette(g, h, (h + a) % 360); assert.ok(contrast(tokens.ink, tokens.ground) >= 7, `${g.id} ${h}`); assert.ok(pairs); n++; } assert.equal(n, GROUNDS.length * 24 * 3); });
test('a deal is repeatable, varied, and remembers', () => {
  const b = { subject: 'A bicycle repair workshop in Pune where people book a slot', mode: 'persuade', material: ['data', 'words'] }; const a = direct(b); assert.deepEqual(a, direct(b)); assert.notDeepEqual(a.directions, direct({ ...b, round: 1 }).directions);
  for (const k of ['voice', 'ground', 'composition', 'move']) assert.equal(new Set(a.directions.map((d) => d[k].id)).size, 3, k);
  const log = a.directions.map((d) => ({ voice: d.voice.id, ground: d.ground.id, composition: d.composition.id })); const used = new Set(log.map((l) => l.voice)); for (const d of direct(b, log).directions) assert.ok(!used.has(d.voice.id));
});
test('no deal lands on a worn face, violet, or cream', () => {
  const worn = new Set([...WORN_FACES, ...REFLEX_FACES]); for (const v of VOICES) assert.ok(!worn.has(v.display.family.toLowerCase()), v.id);
  for (const mode of Object.keys(MODES)) for (let round = 0; round < 60; round++) for (const d of direct({ subject: 'An unusual small business with a story to tell', mode, material: MATERIALS, round }).directions) { assert.ok(!(d.ground.hue >= 268 && d.ground.hue <= 322)); assert.equal(has(page(`${tokensCss(d)} body{background:var(--ground)} h1{font-family:var(--font-display)}`), 'cream-serif-clay'), false); }
});
test('pins are obeyed and bad input explains itself', () => {
  const d = direct({ subject: 'A bicycle repair workshop in Pune', pins: { hue: 28, voice: 'shopfront' } }).directions[0]; assert.equal(d.ground.hue, 28); assert.equal(d.voice.id, 'shopfront');
  assert.throws(() => direct({ subject: 'a site' }), /sentence/); assert.throws(() => direct({ subject: 'A bicycle workshop in Pune', mode: 'x' }), /Unknown mode/); assert.throws(() => direct({ subject: 'A bicycle workshop in Pune', pins: { voice: 'nope' } }), /Known/);
});

test('command line: exit codes, init and log', () => {
  const run = (args, cwd) => spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8' }); const dir = mkdtempSync(join(tmpdir(), 'antislop-test-'));
  assert.equal(run(['lint', fileURLToPath(fx('clean'))], dir).status, 0); assert.equal(run(['lint', fileURLToPath(fx('default'))], dir).status, 1); assert.equal(run(['lint', 'nothing-here'], dir).status, 2); assert.equal(run(['wat'], dir).status, 2); assert.equal(run([], dir).status, 0);
  writeFileSync(join(dir, 'AGENTS.md'), '# Ours\n\nKeep this line.\n'); assert.equal(run(['init', '--parts', 'skill,agents,cursor,ci,config'], dir).status, 0); run(['init'], dir);
  const agents = readFileSync(join(dir, 'AGENTS.md'), 'utf8'); assert.match(agents, /Keep this line/); assert.equal(agents.split('anti-slop-design-pro:start').length, 2, 'added once');
  for (const f of ['.claude/skills/anti-slop-design-pro/SKILL.md', '.cursor/rules/anti-slop-design-pro.mdc', '.github/workflows/anti-slop.yml', 'antislop.json']) assert.ok(existsSync(join(dir, f)), f);
  const own = join(dir, '.claude/skills/anti-slop-design-pro/scripts/cli.mjs'); mkdirSync(join(dir, 'src')); writeFileSync(join(dir, 'src/a.css'), '.x{transition:all .2s}');
  const out = execFileSync(process.execPath, [own, 'lint', '.'], { cwd: dir, encoding: 'utf8' }); assert.match(out, /transition-all/); assert.match(out, /1 file\./, 'skips its own copy');
  assert.equal(run(['log', 'add', '--page', 'home', '--voice', 'shopfront', '--hue', '28'], dir).status, 0); assert.match(run(['log'], dir).stdout, /shopfront/);
  writeFileSync(join(dir, 'antislop.json'), '{"allow":{"not-a-rule":"x"}}'); assert.match(run(['lint', 'src'], dir).stderr, /not a rule/);
});

test('the hook speaks only when needed', () => {
  const hook = (file) => spawnSync(process.execPath, [fileURLToPath(new URL('../hooks/after-edit.mjs', import.meta.url))], { input: JSON.stringify({ tool_input: { file_path: file }, cwd: tmpdir() }), encoding: 'utf8' });
  assert.equal(hook(fileURLToPath(fx('clean'))).stdout, ''); const r = hook(fileURLToPath(fx('costume'))); assert.equal(r.status, 0); assert.match(JSON.parse(r.stdout).hookSpecificOutput.additionalContext, /costume \d+\/7/); assert.equal(hook('/nowhere.html').status, 0);
  const codex = (command) => spawnSync(process.execPath, [fileURLToPath(new URL('../hooks/after-edit.mjs', import.meta.url))], { input: JSON.stringify({ tool_name: 'apply_patch', tool_input: { command }, cwd: fileURLToPath(new URL('./fixtures', import.meta.url)) }), encoding: 'utf8' });
  const page = fileURLToPath(fx('costume')).split('/').pop(); assert.match(JSON.parse(codex(`*** Begin Patch\n*** Update File: ${page}\n@@\n-a\n+b\n*** End Patch`).stdout).hookSpecificOutput.additionalContext, /costume \d+\/7/, 'Codex sends a patch, not a file name'); assert.equal(codex('*** Begin Patch\n*** Delete File: gone.html\n*** End Patch').stdout, '');
});
test('a focus ring drawn on a part or a neighbour counts', () => {
  const ids = (css) => lintSource(`<!doctype html><html lang="en"><title>t</title><style>${css}</style><h1>Orders</h1>`, 'x.html').map((f) => f.id);
  assert.ok(ids('.r:focus-visible{outline:none}').includes('focus-removed'));
  assert.ok(!ids('.r:focus-visible{outline:none}.r:focus-visible::-webkit-slider-thumb{outline:3px solid #000}').includes('focus-removed'));
  assert.ok(!ids('.r:focus-visible{outline:none}.r:focus-visible + label{box-shadow:0 0 0 3px #000}').includes('focus-removed'));
});

test('a promised fact is found in other words, and a wrong figure is not', async () => {
  const { says, stranger, strangerText, factsIn } = await import('../skills/anti-slop-design-pro/scripts/lib/stranger.mjs');
  assert.ok(says('Three invoices a month are free. After that it is €9', 'Free for 3 invoices a month')); assert.ok(says('Rooms are from £1,150 a week', '£1150 a week')); assert.ok(!says('Rooms from £1,250 a week', 'Rooms from £1,150 a week'));
  assert.ok(says('Families never need to book. You can visit at any hour', 'Families can visit at any hour')); assert.ok(!says('You can visit in the middle of the day', 'A care home in Leeds for people living with dementia')); assert.deepEqual(factsIn('# Facts\n- 14 residents\n\n2. Arrange a visit'), ['Facts', '14 residents', 'Arrange a visit']);
  const t = (t, y, size, x = 40) => ({ t, y, x, w: 400, h: size, size, weight: 700 }), page = (H) => ({ W: 1440, H, actions: [{ t: 'Arrange a visit', x: 40, y: 300, w: 200, h: 50, fill: true }], texts: [t('A small home', 80, 80), t('in Leeds', 165, 80), t('14 residents', 280, 20), t('From £1,150 a week', 2000, 30)] });
  const s = stranger(page(900), page(844), 'A home in Leeds\n14 residents\n£1,150 a week'); assert.equal(s.desktop.loud[0].t, 'A small home in Leeds'); assert.deepEqual(s.facts.map((f) => f.desktop), ['yes', 'yes', '2.2 screens down']); assert.match(strangerText(s), /£1,150 a week: desktop, 2\.2 screens down/);
});

test('research comes before the deal, and says what is missing or guessed', async () => {
  const { mkdtempSync, readFileSync, writeFileSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path');
  const { readResearch, startResearch, researchText, researchBrief } = await import('../skills/anti-slop-design-pro/scripts/lib/research.mjs');
  const cwd = mkdtempSync(join(tmpdir(), 'research-')), form = readFileSync(new URL('../skills/anti-slop-design-pro/assets/research.md', import.meta.url), 'utf8');
  assert.match(researchBrief(readResearch(cwd)), /Research first/); assert.ok(startResearch(form, cwd)); assert.ok(!startResearch('gone', cwd), 'never overwrites'); assert.equal(readResearch(cwd).empty.length, 5);
  writeFileSync(join(cwd, '.antislop/research.md'), '## Users\n- A daughter choosing a home for her father, on her phone at night (told by the owner)\n## Uses\n- See the price and book a visit (assumed)\n## Questions, in order\n- Is it safe?\n## What good ones do\n- Price first https://example.com\n## So we will\n- Put the price on the first screen\n');
  const r = readResearch(cwd); assert.deepEqual([r.empty, r.assumed, r.bare, r.lines], [[], 1, 1, 4]); assert.match(researchText(r), /1 of 4 lines are assumptions/); assert.match(researchBrief(r), /^For: A daughter[\s\S]*Decided: Put the price/);
});

test('references: each lends only the part asked for, and pins still win', async () => {
  const { partsIn, worn, askText, doorOf } = await import('../skills/anti-slop-design-pro/scripts/lib/like.mjs'), { direct } = await import('../skills/anti-slop-design-pro/scripts/lib/direct.mjs'), { USES, useOf, use, useText } = await import('../skills/anti-slop-design-pro/scripts/lib/uses.mjs'), { house } = await import('../skills/anti-slop-design-pro/scripts/lib/houses.mjs');
  assert.deepEqual(partsIn('fonts and colors'), ['type', 'colour']); assert.equal(partsIn('').length, 6); assert.throws(() => partsIn('logo'), /not something to take/); assert.match(doorOf('YouTube'), /youtube\.com/); assert.throws(() => doorOf('some shop'), /address/);
  const likes = worn([{ id: 'google', take: ['colour'], system: 'google' }, { id: 'apple', take: ['motion'], system: 'apple' }, { id: 'pic', take: ['type'], system: null }]); assert.deepEqual(Object.keys(likes), ['colour', 'motion']);
  const subject = 'A map museum on a river', plain = direct({ subject }), d = direct({ subject, likes }); assert.deepEqual(d.lent, { colour: 'google', motion: 'apple' });
  d.directions.forEach((x, i) => { assert.equal(x.ground.tokens.accent, house('google').light.accent); assert.equal(x.motion.id, 'house-apple'); assert.equal(x.voice.id, plain.directions[i].voice.id); assert.equal(x.shape.id, plain.directions[i].shape.id); });
  assert.deepEqual(direct({ subject, likes, pins: { ground: 'deep' } }).lent, { motion: 'apple' }); assert.deepEqual(direct({ subject, likes, house: 'ibm' }).lent, {});
  assert.equal(useOf('A trading dashboard for options').id, 'market'); assert.equal(useOf('A dashboard for a bakery').id, 'dashboard'); assert.equal(useOf('A shop selling lamps').id, 'product'); assert.equal(useOf('a cat'), null); assert.match(askText(use('video')), /YouTube/);
  for (const u of USES) { assert.equal(u.ways.length, 3); assert.ok(u.trips.every(([, l]) => /^https:/.test(l)) && u.asks.length >= 3 && u.study.length, u.id); assert.match(useText(u), /first screen/); }
});

test('DESIGN.md: read, written, and the same after a round trip', async () => {
  const { parseDesign, fromDesign, toDesign } = await import('../skills/anti-slop-design-pro/scripts/lib/designmd.mjs'), { house } = await import('../skills/anti-slop-design-pro/scripts/lib/houses.mjs'), { direct } = await import('../skills/anti-slop-design-pro/scripts/lib/direct.mjs');
  for (const id of ['ibm', 'google', 'github']) { const h = house(id), b = fromDesign(toDesign(h)); assert.deepEqual([b.light.ground, b.light.ink, b.light.accent, b.light.field], [h.light.ground, h.light.ink, h.light.accent, h.light.field].map((x) => x.toLowerCase()), id); assert.equal(b.dark.ground, h.dark.ground.toLowerCase()); assert.equal(b.display.family, h.display.family); assert.equal(b.shape.r1, `${parseFloat(h.shape.r1)}px`); assert.equal(b.motion.panel, h.motion.panel); }
  const theirs = fromDesign(`---\nname: Example\ncolors:\n  primary: "#1A1C1E" # ink\n  surface: "#F7F5F2"\n  accent: "#B8422E"\ntypography:\n  h1:\n    fontFamily: Public Sans\n    fontSize: 3rem\n  body-md:\n    fontFamily: Public Sans\n    fontSize: 16px\nrounded:\n  md: 8px\ncomponents:\n  button-primary:\n    rounded: "{rounded.md}"\n---\n## Overview\nCalm.`);
  assert.equal(theirs.light.ground, '#f7f5f2'); assert.equal(theirs.light.accent, '#b8422e'); assert.equal(theirs.light.ink, '#1a1c1e'); assert.equal(theirs.shape.r1, '8px'); assert.match(theirs.text[4], /3rem\)$/);
  assert.equal(fromDesign('# Notes\nno tokens'), null); assert.deepEqual(parseDesign('---\nname: a\nbad: {x: 1}\n__proto__:\n  y: 1\n---').odd, ['bad: {x: 1}']); assert.equal({}.y, undefined);
  assert.equal(direct({ subject: 'Prices for a printer', house: theirs }).directions[0].ground.tokens.accent, '#b8422e');
});
