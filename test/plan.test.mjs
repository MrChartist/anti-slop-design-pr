import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { find, kindsText } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { giveText, joinPages, markPart, planFaults, planText, readPlan, startPlan } from '../skills/anti-slop-design-pro/scripts/lib/plan.mjs';
import { readResearch } from '../skills/anti-slop-design-pro/scripts/lib/research.mjs';
import { isService, useOf } from '../skills/anti-slop-design-pro/scripts/lib/uses.mjs';

const CLI = fileURLToPath(new URL('../skills/anti-slop-design-pro/scripts/cli.mjs', import.meta.url)), folder = () => mkdtempSync(join(tmpdir(), 'antislop-plan-'));
const put = (d, f, t) => { mkdirSync(join(d, f, '..'), { recursive: true }); writeFileSync(join(d, f), t); };
const OUT = `# Outline: Pennywell, dog grooming

idea: four dogs on the table are the price list
tokens: .antislop/tokens.css

## all/nav  The way round
says: prices, hours, ring us

## home/first  Prices at a glance
says: full groom £38 to £78; behind the post office
does: press a dog, see its price
part: tabs

## home/hours  When it is open
says: Monday to Friday 8:30 to 17:30
states: closed now; bank holiday

## all/foot  The end
says: 7 Foundry Row
`;

test('an outline names every section by its place, and says what is wrong with itself', () => {
  const d = folder(); assert.equal(startPlan('a dog groomer in a small town', ['home', 'book'], useOf('a dog groomer in a small town'), d), true); assert.equal(startPlan('x', ['home'], null, d), false);
  const p = readPlan(d); assert.ok(p.parts.length > 5); assert.ok(p.parts.every((s) => /^[a-z]+\/[a-z0-9-]+$/.test(s.name)), p.parts.map((s) => s.name).join()); assert.ok(p.parts.some((s) => s.name === 'book/first')); assert.match(planFaults(p).join('\n'), /no idea yet/);
  put(d, '.antislop/outline.md', OUT.replace('part: tabs', 'part: tabz').replace('home/hours ', 'home/first ')); const f = planFaults(readPlan(d)).join('\n'); assert.match(f, /there is no part “tabz”/); assert.match(f, /home\/first is there twice/);
  assert.match(planFaults(p).join('\n'), /“must:” is empty/); // a first outline asks what everybody must be able to do, and the one who checks the site tries each
  put(d, '.antislop/outline.md', OUT.replace('tokens:', 'must: book a groom; ring the salon\ntokens:')); const m = readPlan(d); assert.deepEqual(planFaults(m), []); assert.match(giveText(m, 'check', { cwd: d }), /from beginning to end: book a groom; ring the salon/);
  put(d, '.antislop/outline.md', OUT); assert.deepEqual(planFaults(readPlan(d)), []);
});

test('the picture everyone draws is taken, and the idea shows in every section', () => {
  const d = folder(), want = (e, idea, shows = '') => { put(d, '.antislop/outline.md', OUT.replace(/idea:.*/, `everyone: ${e}\nidea: ${idea}`).replaceAll('says:', `shows: ${shows}\nsays:`)); return planFaults(readPlan(d)).join('\n'); };
  assert.match(planFaults((startPlan('a dog groomer', ['home'], null, d), readPlan(d))).join('\n'), /“everyone:” is empty/);
  assert.match(want('dogs in a row, small to giant, the price below', 'Four dogs stand on the table, each beside its price'), /the picture everyone draws \(dog, price\)/);
  const towels = want('dogs in a row, small to giant, the price below', 'Four towels on a rail, longer for a bigger dog, the price woven in'); assert.doesNotMatch(towels, /everyone draws/); assert.match(towels, /Where does the idea show in home\/first, home\/hours\?/);
  assert.equal(want('dogs in a row', 'Four towels on a rail', 'quiet, on purpose'), '');
});

test('a worker gets its own slice, whole and short', () => {
  const d = folder(); put(d, '.antislop/outline.md', OUT); put(d, '.antislop/tokens.css', ':root{--paper:#fff;--ink:#111}'); const p = readPlan(d), one = giveText(p, 'home/first', { cwd: d });
  assert.match(one, /full groom £38 to £78/); assert.match(one, /antislop component tabs/); assert.match(one, /--paper --ink/); assert.match(one, /home\/hours/); assert.doesNotMatch(one, /8:30 to 17:30/); assert.ok(one.length < 3000, String(one.length));
  assert.match(giveText(p, 'home', { cwd: d }), /these 4 sections[\s\S]*8:30 to 17:30/); assert.throws(() => giveText(p, 'home/prices', { cwd: d }), /Nothing in the outline/);
  put(d, 'src/home/first.html', '<section>built</section>'); put(d, '.antislop/outline.md', OUT.replace('## all/nav', 'Sums live in Shop.sum().\n\n## all/nav')); const rest = giveText(readPlan(d), 'home', { cwd: d }); assert.match(rest, /these 3 sections/); assert.match(rest, /From the chief:\nSums live in Shop\.sum\(\)/); assert.match(rest, /not yours[^\n]*home\/first/);
  for (const k of ['users', 'sites', 'facts', 'pictures']) { const t = giveText(null, `research/${k}`, { subject: 'a bakery' }); assert.match(t, /At most 30 lines/); assert.ok(t.length < 1800); }
  assert.match(giveText(p, 'check', { cwd: d }), /checked\.md/);
});

test('what several gatherers bring is read as one research', () => {
  const d = folder(); put(d, '.antislop/research/users.md', '## Users\n- owners of one dog (told)\n## Uses\n- the price (told)\n## Questions, in order\n- how much? (seen)\n'); put(d, '.antislop/research/sites.md', '## What good ones do\n- price first https://example.org\n'); put(d, '.antislop/research.md', '## So we will\n- show the price first\n');
  const r = readResearch(d); assert.deepEqual(r.empty, []); assert.equal(r.sections.Users.length, 1); assert.equal(r.bare, 0);
});

test('pages are joined from their sections, each script and style once, and progress is kept', () => {
  const d = folder(); put(d, '.antislop/outline.md', OUT); put(d, '.antislop/tokens.css', ':root{--ink:#111}'); assert.throws(() => joinPages(readPlan(d), '.', d), /No section is built/);
  put(d, 'src/all/nav.html', '<style>.nav{color:var(--ink)}</style><header class="nav">Prices</header>'); put(d, 'src/home/first.html', "<style>.first{margin:0}</style><section class=\"first\"><h1>£38</h1></section><script>const q = '$&'; document.title += q;</script>"); put(d, 'src/home/hours.html', '<section><h2>Open</h2></section><script type="application/ld+json">{"a":1}</script><script>const q = 2;</script>'); put(d, 'src/all/foot.html', '<footer>7 Foundry Row</footer>');
  assert.deepEqual(joinPages(readPlan(d), '.', d), ['index.html: all/nav, home/first, home/hours, all/foot']); const h = readFileSync(join(d, 'index.html'), 'utf8');
  assert.ok(h.indexOf('<header') < h.indexOf('<main') && h.indexOf('<h1>') < h.indexOf('<h2>') && h.indexOf('</main>') < h.indexOf('<footer')); assert.equal(h.match(/<style>/g).length, 1); assert.ok(h.includes("const q = '$&'")); assert.ok(h.includes('{"a":1}')); assert.ok(h.indexOf('--ink:#111') < h.indexOf('</head>'));
  markPart('home/first', 'checked', d); markPart('home/first', 'checked', d); const p = readPlan(d); assert.equal(p.parts.find((s) => s.name === 'home/first').state, 'checked'); assert.equal(readFileSync(join(d, '.antislop/outline.md'), 'utf8').match(/^state:/gm).length, 1); assert.match(planText(p), /checked +home\/first/);
});

test('nobody has to read a list of a thousand parts', () => {
  assert.ok(kindsText().length < 3000); const run = (...a) => execFileSync(process.execPath, [CLI, 'component', ...a], { encoding: 'utf8' });
  assert.ok(run().length < 3000); assert.ok(run('find', 'compare prices').length < 3500); assert.throws(() => execFileSync(process.execPath, [CLI, 'component', 'tabz'], { stdio: 'pipe' }), (e) => String(e.stderr).length < 600);
  for (const [ask, want] of [['compare plans', /plan|price|compare/], ['choose a size', /size/], ['date picker', /date|cal|day/], ['footer', /^foot/], ['basket', /basket|bag|shop/], ['tabs', /tab/]]) assert.ok(find(ask, 5).some((c) => want.test(c.id)), `${ask}: ${find(ask, 5).map((c) => c.id)}`);
});

test('the guide that every session carries stays small', () => {
  const at = new URL('../skills/anti-slop-design-pro/', import.meta.url), t = readFileSync(new URL('SKILL.md', at), 'utf8'); assert.ok(t.length < 15000, String(t.length));
  for (const [, f] of t.matchAll(/`(references\/[\w-]+\.md)`/g)) assert.ok(existsSync(new URL(f, at)), f);
});

test('a service people depend on is told: professional and easy first', () => {
  for (const s of ["the website of India's road transport service, parivahan.gov.in", 'the weather service of the country, for everybody', 'amazon.in, the shop that sells everything', 'home page of a bank', 'a hospital in Pune: appointments and reports', 'the railway: trains and tickets', 'local classifieds, like craigslist']) assert.ok(isService(s), s);
  for (const s of ['a bakery that takes orders', 'a dashboard for crypto traders', 'a dog groomer in Leeds', 'a poster about a railway', 'a food bank in Leeds', 'a landing page for a notes app', 'a tea shop']) assert.ok(!isService(s), s);
  const d = folder(); startPlan("the website of India's road transport service", ['home'], null, d); const p = readPlan(d); assert.equal(p.everyone, undefined);
  assert.match(readFileSync(join(d, '.antislop/outline.md'), 'utf8'), /professional and easy is the idea/); assert.match(giveText(p, 'home', { cwd: d }), /no slider for a date/); assert.match(giveText(p, 'read', { cwd: d }), /service\.md/);
  const e = folder(); startPlan('a bakery that takes orders', ['home'], null, e); assert.doesNotMatch(giveText(readPlan(e), 'home', { cwd: e }), /People depend/);
});
