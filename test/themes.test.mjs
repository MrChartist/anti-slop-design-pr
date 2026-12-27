import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOUSES, PAIRS, pairsOf, recolour, houseIn } from '../skills/anti-slop-design-pro/scripts/lib/houses.mjs';
import { SCHEMES, colours, triple, states } from '../skills/anti-slop-design-pro/scripts/lib/scheme.mjs';
import { GROUNDS, palette } from '../skills/anti-slop-design-pro/scripts/lib/grounds.mjs';
import { direct, tokensFile } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { contrast } from '../skills/anti-slop-design-pro/scripts/lib/color.mjs';
import { lintSource } from '../skills/anti-slop-design-pro/scripts/lib/lint.mjs';
import { NO_RUPEE } from '../skills/anti-slop-design-pro/scripts/lib/voices.mjs';
import { learn } from '../skills/anti-slop-design-pro/scripts/lib/improve.mjs';
import { halfDone } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';
import { init } from '../skills/anti-slop-design-pro/scripts/lib/kit.mjs';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const readable = (t, who) => { const p = pairsOf(t); for (const [a, b, min] of PAIRS) assert.ok(p[`${a}/${b}`] >= min, `${who}: ${a} on ${b} is ${p[`${a}/${b}`]}`); };
const solved = (set, t, who) => { for (const c of set) { assert.ok(contrast(c.ink, c.fill) >= 4.5, `${who}: ink on ${c.fill}`); assert.ok(contrast(c.text, t.ground) >= 4.5 && contrast(c.text, t.surface) >= 4.5, `${who}: ${c.text} as text`); } };

test('every house is readable, light and dark, in its own colour and in any other', () => {
  for (const h of HOUSES) {
    readable(h.light, h.id); readable(h.dark, `${h.id} dark`);
    for (let hue = 0; hue < 360; hue += 15) { const r = recolour(h, hue); readable(r.light, `${h.id} at ${hue}`); readable(r.dark, `${h.id} dark at ${hue}`); }
    solved(h.colours.map(([a]) => triple(a, h.light)), h.light, h.id); solved(h.colours.map(([a, b]) => triple(b ?? a, h.dark)), h.dark, `${h.id} dark`);
    for (const k of ['known', 'lazy', 'better', 'moves', 'never', 'ours', 'from', 'colourUse']) assert.ok(h[k]?.length, `${h.id} says nothing about ${k}`);
  }
});

test('a house is recognised when asked for and not when a word happens to match', () => {
  const yes = { 'A task app in the style of Apple for nurses': 'apple', 'a landing page like Google for my app': 'google', 'An iOS app for climbers': 'ios', 'a Mac app for writers': 'macos', 'Microsoft theme intranet': 'microsoft', 'github-like issue tracker': 'github' };
  for (const [s, id] of Object.entries(yes)) assert.equal(houseIn(s), id, s);
  for (const s of ['An apple orchard selling cider to families', 'A cafe near the Google office', 'A shop selling apple pie, look like a bakery', 'Carbon fibre bicycle frames for racers', 'A primer on wood paint for beginners']) assert.equal(houseIn(s), null, s);
});

test('every set of colours is readable on every ground at every hue', () => {
  for (const g of GROUNDS) for (const s of SCHEMES) for (let h = 0; h < 360; h += 24) for (const r of [0, 0.5, 0.99]) {
    const { tokens } = palette(g, h, (h + 150) % 360), set = colours(s, h, (h + 150) % 360, tokens, () => r);
    assert.equal(set.length, s.n); solved(set, tokens, `${g.id} ${s.id} ${h}`); for (const v of Object.values(states(tokens))) assert.ok(contrast(v, tokens.ground) >= 4.5);
  }
});

test('no page is forced into one colour, and nobody is stopped from asking for one', () => {
  const seen = {}; for (let round = 0; round < 40; round++) { const ds = direct({ subject: 'A plain office that repairs watches for the people nearby', round }).directions; assert.equal(new Set(ds.map((d) => d.colours.id)).size, 3); for (const d of ds) seen[d.colours.id] = (seen[d.colours.id] || 0) + 1; }
  assert.deepEqual(Object.keys(seen).sort(), SCHEMES.map((s) => s.id).sort()); assert.ok(seen.one < 60, `one colour ${seen.one} times in 120`);
  assert.equal(direct({ subject: 'A watch repair counter in a railway station', pins: { colours: 'one' }, count: 1 }).directions[0].colours.set.length, 1);
  assert.match(tokensFile(direct({ subject: 'A watch repair counter in a railway station', pins: { colours: 'full' }, count: 1 }).directions[0]), /--color-5-ink: #/);
});

const swift = (body) => `import SwiftUI\nstruct A: View { var body: some View { ${body} } }`;
const ids = (s) => lintSource(swift(s), 'A.swift').map((f) => f.id);
test('SwiftUI: both generated looks are caught and plain good code is not', () => {
  assert.deepEqual(ids('NavigationStack { List { Button("Add", systemImage: "plus") {} }.navigationTitle("Portfolio") }'), []);
  assert.ok(ids('Button { add() } label: { Image(systemName: "plus") }').includes('swift-unnamed-button'));
  assert.ok(!ids('Button { add() } label: { Image(systemName: "plus") }.accessibilityLabel("Add")').includes('swift-unnamed-button'));
  assert.ok(ids('HStack {\n box("A")\n box("B")\n box("C")\n }').includes('swift-stat-trio'));
  assert.ok(ids('Text("WATER").kerning(1.2)').includes('swift-kerned-label'));
  assert.ok(ids('Text("x").preferredColorScheme(.dark)').includes('swift-forced-dark'));
  assert.ok(!lintSource('import SwiftUI\nstruct A: View {}\n#Preview { A().preferredColorScheme(.dark) }', 'A.swift').length);
  assert.ok(ids('List { Text("a").glassEffect() }').includes('swift-glass-content')); assert.ok(!ids('Button("Go") {}.glassEffect()').includes('swift-glass-content'));
});

test('calibration learns what unrelated pages share, and asks for enough of them', () => {
  const run = (i) => ({ name: `p${i}`, findings: [{ id: 'eyebrow' }], fingerprint: { ground: 'white', display: `Face ${i}`, body: 'Inter', hue: i < 5 ? 'blue' : 'red', hero: 'left' } });
  assert.throws(() => learn([run(1)]), /at least 4/);
  const c = learn([1, 2, 3, 4, 5, 6].map(run)); assert.deepEqual(c.habits, ['eyebrow']); assert.deepEqual(c.same.map((s) => s.trait), ['ground', 'body', 'hue']); assert.ok(c.quiet.includes('ai-gradient') && !c.quiet.includes('eyebrow'));
  for (let r = 0; r < 12; r++) for (const d of direct({ subject: 'A bakery that sells bread before noon to its street', round: r }, [], { same: [{ trait: 'hue', value: 'blue' }] }).directions) assert.notEqual(d.ground.hueName, 'blue');
});

test('how late a control feels is read from its curve, not its duration', () => {
  assert.ok(halfDone({ prop: 'all', dur: '0.3s', delay: '0s', ease: 'cubic-bezier(0.23, 1, 0.32, 1)' }) < 60);
  assert.ok(halfDone({ prop: 'all', dur: '0.3s', delay: '0s', ease: 'ease-in' }) > 180);
  assert.equal(halfDone({ prop: 'height', dur: '0.3s', delay: '0s', ease: 'linear' }), 0, 'only what answers a press counts');
  assert.equal(halfDone({ prop: 'color, scale', dur: '0.1s, 0.2s', delay: '0s, 100ms', ease: 'linear' }), 200);
});

test('init brings the skill that improves the kit', () => {
  const dir = mkdtempSync(join(tmpdir(), 'antislop-')); init(dir, ['skill']);
  assert.match(readFileSync(join(dir, '.claude/skills/anti-slop-improve/SKILL.md'), 'utf8'), /^---\nname: anti-slop-improve/); rmSync(dir, { recursive: true });
});

test('a subject priced in rupees is never dealt a face without the sign', () => {
  for (const subject of ['A swimming school in Kochi for adults', 'A shop selling lamps, from ₹900 each', 'A bakery in Pune with three loaves a day']) for (let round = 0; round < 12; round++)
    for (const d of direct({ subject, round, count: 3 }).directions) for (const f of [d.voice.display, d.voice.body]) assert.ok(!NO_RUPEE.has(f), `${f} for ${subject}`);
  const faces = new Set(Array.from({ length: 12 }, (_, round) => direct({ subject: 'A swimming school in Kochi for adults', round, count: 3 }).directions.map((d) => d.voice.display)).flat()); assert.ok(faces.size >= 10, `only ${[...faces]}`);
});

test('beads and rings are not glows', () => {
  const orb = (css) => lintSource(`<!doctype html><html lang="en"><style>${css}</style><p>Lane four opens at six.</p>`, 'a.html').some((f) => f.id === 'glow-orb');
  assert.ok(orb('.a{background:radial-gradient(circle,#7c3aed,transparent 70%)}')); assert.ok(!orb('.a{background:radial-gradient(circle,#ffd21f 8px,transparent 9px)}')); assert.ok(!orb('.a{background:radial-gradient(#e11d48 40%,transparent 41%)}'));
});

test('fit makes a face likelier, not certain: one trade is not always dealt the same few', () => {
  const seen = {}; for (let round = 0; round < 20; round++) for (const d of direct({ subject: 'A shop selling lamps', round, count: 3 }).directions) seen[d.voice.display] = (seen[d.voice.display] || 0) + 1;
  assert.ok(Object.keys(seen).length >= 18, `${Object.keys(seen).length} faces`); assert.ok(Math.max(...Object.values(seen)) <= 9, JSON.stringify(seen));
});

test('a ring removed from something only a script can focus is no fault', () => {
  const lost = (css) => lintSource(`<!doctype html><html lang="en"><style>${css}</style><h2 tabindex="-1">Booked</h2><button>Pay</button>`, 'a.html').some((f) => f.id === 'focus-removed');
  assert.ok(!lost('.done h2:focus{outline:none}')); assert.ok(!lost('[tabindex="-1"]:focus{outline:none}')); assert.ok(lost('.pay:focus{outline:none}'));
});
