import test from 'node:test';
import assert from 'node:assert/strict';
import { look, findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';
import { stress } from '../skills/anti-slop-design-pro/scripts/lib/stress.mjs';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RULE } from '../skills/anti-slop-design-pro/scripts/lib/rules.mjs';
import { direct } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { boardHtml } from '../skills/anti-slop-design-pro/scripts/lib/board.mjs';
import { verdict } from '../skills/anti-slop-design-pro/scripts/lib/verdict.mjs';

const fx = (n) => new URL(`./fixtures/${n}.html`, import.meta.url).href;
const skip = await findPlaywright().then(() => false, () => 'Playwright is not installed');

test('rendered pages are judged', { skip }, async () => {
  const [d, c, k, b] = await Promise.all(['default', 'costume', 'clean', 'broken'].map((n) => look(fx(n))));
  const vd = verdict(d.findings); assert.ok(vd.drift.default >= 12, `default ${vd.drift.default}`);
  const vc = verdict(c.findings); assert.ok(vc.drift.costume >= 12, `costume ${vc.drift.costume}`);
  assert.deepEqual(k.findings.map((f) => f.id), [], 'the designed page has no findings');
  const got = b.findings.map((f) => f.id); for (const id of ['low-contrast', 'sideways-scroll', 'hidden-at-rest', 'unnamed-button', 'unlabelled-field', 'tiny-text', 'small-target', 'text-on-edge', 'residue']) assert.ok(got.includes(id), `${id} missing from ${got}`);
});
test('stress finds the wide element', { skip }, async () => {
  const [bad, good] = await Promise.all([stress(fx('broken')), stress(fx('clean'))]); assert.ok(bad.find((r) => r.name === '390px phone').broken.some((x) => /sideways/.test(x)));
  for (const r of good.slice(0, 5)) assert.deepEqual(r.broken, [], r.name);
});
test('text cut away by a clip-path is not judged', { skip }, async () => {
  const [l, s] = await Promise.all([look(fx('wipe')), stress(fx('wipe'))]); assert.deepEqual(l.findings.map((f) => f.id), []); assert.deepEqual(s[4].broken, []);
});
test('a reason written beside a tell is honoured in the browser too', { skip }, async () => {
  const f = (await look(fx('waived'))).findings.find((x) => x.id === 'eyebrow'); assert.match(f.waived, /issue dates/);
});
test('the board it draws passes its own floor on a phone', { skip }, async () => {
  const p = join(mkdtempSync(join(tmpdir(), 'antislop-')), 'board.html');
  writeFileSync(p, boardHtml(direct({ subject: 'A bakery in Leeds selling bread by weight to people on their way to work' })));
  assert.deepEqual((await look(p)).findings.filter((f) => RULE[f.id].family === 'floor').map((f) => [f.id, f.sample]), []);
});
test('look reads the source of a local page too', { skip }, async () => {
  const p = join(mkdtempSync(join(tmpdir(), 'antislop-')), 's.html'); writeFileSync(p, '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>t</title><style>button{outline:none}</style><h1>Orders</h1><button>Send the order</button></html>');
  const f = (await look(p)).findings.map((x) => x.id); assert.ok(f.some((x) => /focus|outline/.test(x)), String(f));
});
test('a page whose script crashed does not pass', { skip }, async () => {
  const p = join(mkdtempSync(join(tmpdir(), 'antislop-')), 'c.html'); writeFileSync(p, '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>t</title><h1>Orders</h1><p>The list is below.</p><script>const top = 1; draw();</script></html>');
  const f = (await look(p)).findings.find((x) => x.id === 'script-crash'); assert.match(f.sample, /top|draw/);
});
test('a missing file is explained', { skip }, async () => { await assert.rejects(look('nope.html'), /Nothing to open/); });
test('finish faults are named, and a sound page has none', { skip }, async () => {
  const p = join(mkdtempSync(join(tmpdir(), 'antislop-')), 'p.html');
  writeFileSync(p, `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>t</title><style>body{margin:0;font:18px/1.5 Georgia;color:#111}h1{font-size:90px;line-height:.7;width:600px}.j{background:#ffd94a;width:200px}.c{position:absolute;left:calc(100vw - 60px);white-space:nowrap}body{overflow-x:hidden}</style><h1>Typing gladly pathology belt</h1><p class="j">Jammed words here</p><a class="c" href="#x">Leave the call now</a><div style="height:2000px"></div><p>End of the page</p></html>`);
  const [bad, good] = await Promise.all([look(p), look(fx('clean'))]);
  for (const w of [/touch each other/, /jammed/, /cut off/, /almost nothing/]) assert.ok(bad.faults.some((f) => w.test(f)), `${w}: ${bad.faults}`);
  assert.deepEqual(good.faults, []);
});

test('controls that hide from touch and keyboard are named, and their sound versions are not', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'antislop-')), page = (css, body) => `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>t</title><style>body{margin:2rem;font:18px/1.6 sans-serif;color:#111;background:#fff}button,a{font:inherit;min-height:44px;display:inline-block}${css}</style><h1>Orders for Tuesday</h1><p>Eleven orders leave before noon and four wait for parts.</p>${body}</html>`;
  const body = `<div class="row">Order 8841 <span class="acts"><button>Archive this</button></span></div><div class="menu"><a href="/help">Closed menu link</a></div><p class="hi">आज की नावें समय पर हैं</p><label><input type="checkbox" class="box"> Remember me</label>`;
  writeFileSync(join(dir, 'bad.html'), page('.acts,.menu{opacity:0}.row:hover .acts{opacity:1}.hi{letter-spacing:.05em}.box{opacity:0;width:24px;height:24px}', body));
  writeFileSync(join(dir, 'good.html'), page('.acts{opacity:0}.row:hover .acts,.row:focus-within .acts{opacity:1}.menu{opacity:0;visibility:hidden}h1{letter-spacing:.02em}.box{opacity:0;width:24px;height:24px}', body));
  const [bad, good] = await Promise.all([look(join(dir, 'bad.html')), look(join(dir, 'good.html'))]); const has = (r, re) => r.faults.some((f) => re.test(f));
  for (const re of [/only while the pointer.*Archive this/, /Tab key.*Closed menu link/, /joined script/]) { assert.ok(has(bad, re), `${re}: ${bad.faults}`); assert.ok(!has(good, re), `${re}: ${good.faults}`); }
  assert.ok(!has(bad, /Remember|checkbox/), 'a checkbox drawn by its label is fine');
});

test('colour is measured in the picture, and controls lost past a table edge are named', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'as-')), p = join(dir, 'a.html');
  writeFileSync(p, `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Boats</title><style>body{margin:0;font:18px/1.5 Georgia}main{width:900px;max-width:100%;padding:40px;box-sizing:border-box}.top{background:linear-gradient(#0b4aa2,#0b4aa2);color:#fff;padding:120px 40px}.s{overflow-x:auto}td{min-width:180px}</style><div class="top"><h1>Six boats to repair today</h1></div><main><div class="s"><table><tr><td>Pike<td>Canoe<td>Hull<td>Red<td>Tuesday<td><button>Buy back</button></table></div><label>Currency <select style="width:60px"><option>EUR</select></label></main></html>`);
  const r = await look(p); assert.ok(r.boldness.colourShare > 0.25, String(r.boldness.colourShare)); assert.ok(r.faults.some((x) => /past the edge.*Buy back/.test(x)), r.faults.join()); assert.ok(!r.faults.some((x) => /collapsed/.test(x)), r.faults.join());
  writeFileSync(p, '<!doctype html><html lang="en"><title>x</title><h1>Boats</h1><script>boat.repair()</script></html>'); assert.ok((await stress(p)).every((c) => c.broken.some((x) => /a script threw/.test(x))));
});

test('keep: quiet when only the asked-for part changed, loud when something broke', async (t) => {
  if (!await import('../skills/anti-slop-design-pro/scripts/lib/look.mjs').then((m) => m.findPlaywright()).catch(() => null)) return t.skip('no Playwright');
  const { keep, kept, keptText } = await import('../skills/anti-slop-design-pro/scripts/lib/keep.mjs'), { mkdtempSync, writeFileSync } = await import('node:fs'), { tmpdir } = await import('node:os'), { join } = await import('node:path');
  const cwd = mkdtempSync(join(tmpdir(), 'keep-')), f = join(cwd, 'a.html'), page = `<!doctype html><meta charset=utf8><meta name=viewport content="width=device-width"><title>t</title><style>body{font:16px sans-serif}button{padding:12px}</style>
<section id=prices><h2>Prices</h2><p>Swim lesson 900</p></section><section id=hours><h2>Hours</h2><p>Open 6 to 9</p><button id=h>Show holidays</button><p id=x hidden>Shut on 1 May</p><p id=t></p></section><script>document.getElementById('h').onclick=()=>{x.hidden=!x.hidden};t.textContent=new Date().toISOString()+Math.random()</script>`;
  writeFileSync(f, page); const k = await keep(f, { cwd }); assert.equal(k.controls, 1); assert.deepEqual(k.dead, []);
  writeFileSync(f, page.replace('900', '950').replace('<h2>Prices', '<h2 style="font-size:40px">Prices')); const good = await kept(f, { cwd, asked: '#prices' }); assert.ok(good.clean, keptText(good));
  writeFileSync(f, page.replace('900', '950').replace('padding:12px', 'padding:12px;border-radius:20px').replace("getElementById('h')", "getElementById('t')")); const bad = await kept(f, { cwd, asked: '#prices' });
  assert.match(bad.broken[0].text, /did something when pressed, and now does nothing/); assert.equal(bad.looks[0].what, 'corners'); assert.match(keptText(bad), /Nobody asked/);
});

test('a switch that stands apart from its words: its own ring counts, and no ring at all is still found', { skip }, async () => {
  const says = (r) => /focus|keyboard/i.test(JSON.stringify(r.findings)); const [good, blind] = await Promise.all([look(`${fx('switch')}`), look(`${fx('switch')}?blind`)]);
  assert.ok(!says(good), JSON.stringify(good.findings)); assert.ok(says(blind));
});

test('a button that lies under the bar at the bottom of the screen is judged on its own ground', { skip }, async () => {
  const bad = (await look(fx('bar'))).findings.filter((f) => f.id === 'low-contrast'); assert.deepEqual(bad.map((f) => f.sample), []);
});

test('letters with an outline of their own are held against the ground, not against their outline', { skip }, async () => {
  const bad = (await look(fx('stroke'))).findings.filter((f) => f.id === 'low-contrast'); assert.deepEqual(bad.map((f) => f.sample), []);
});

test('a first view drawn with lines and hatching is named; a table and a list are not', { skip }, async () => {
  const [a, b] = await Promise.all(['sheet', 'sheet-table'].map((n) => look(fx(n)))); const of = (r) => r.findings.find((f) => f.id === 'drawn-sheet');
  assert.match(of(a)?.sample || '', /\d+ lines in the first view.*3 hatched areas/); assert.equal(of(b), undefined);
});

test('a control without a ring is found beside something that keeps moving, and one with a ring is left alone', { skip }, async () => {
  const f = join(mkdtempSync(join(tmpdir(), 'slop-')), 'p.html'); writeFileSync(f, `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Rings</title><style>body{font:18px sans-serif;margin:40px}div{width:300px}button{display:block;margin:30px;padding:14px;outline:0}.ok:focus-visible{box-shadow:0 0 0 3px #00f}</style><main><h1>Rings</h1><div><button>Bare beside a clock</button><b>0</b></div><div><button>Bare and still</button></div><div><button class="ok">Ringed beside a clock</button><b>0</b></div></main><script>setInterval(() => document.querySelectorAll('b').forEach((b) => { b.textContent = performance.now() | 0; }), 30)</script></html>`);
  const hit = (await look(f)).findings.find((x) => x.id === 'focus-removed'); assert.match(hit?.sample || '', /Bare beside a clock.*Bare and still/); assert.doesNotMatch(hit.sample, /Ringed/);
});
