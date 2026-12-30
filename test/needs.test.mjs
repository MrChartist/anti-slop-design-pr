// A redesign starts from what today's site offers, and nothing of it gets lost unseen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { coloursOf, lost, lostText, needsText, partsOf, waysOf } from '../skills/anti-slop-design-pro/scripts/lib/needs.mjs';

const PAGE = `<title>Transport &amp; roads</title><header><a href="/">Home</a><a href="#main">Skip to content</a><input placeholder="Search"></header>
<nav><ul><li><a href="#">Vehicle</a><ul><li><a href="/noc">No Objection Certificate</a></li><li><a href="/transfer"><span>Transfer</span> of ownership</a></li></ul></li><li><a href="#">Licence</a><ul><li><a href="/renew">Renewal</a></li></ul></li></ul></nav>
<script>var a = '<a href="/never">Never</a>'</script><!-- <a href="/gone">Gone</a> -->
<h2>Pay online</h2><a href="https://pay.example.org/fine"><img alt="Pay a fine" src="x.png"></a><a href="/more">Read more</a><h3><a href="/tax">Road tax</a></h3>
<footer><a href="/contact">Contact us</a></footer>`;

test('every way on is read once, under its own menu, without the page’s script', () => {
  const r = needsText(PAGE, 'https://roads.example/'), names = r.ways.map((w) => w.name);
  assert.deepEqual(names, ['No Objection Certificate', 'Transfer of ownership', 'Renewal', 'Pay a fine', 'Road tax', 'Contact us']);
  assert.match(r.text, /### Vehicle\n- No Objection Certificate <https:\/\/roads\.example\/noc>/); assert.match(r.text, /### Licence\n- Renewal/); assert.match(r.text, /### Pay online\n- Pay a fine/); assert.match(r.text, /fields: Search/); assert.match(r.text, /Transport & roads/);
  assert.equal(waysOf('<div>nothing here').length, 0);
});

test('the check names what the new page lost: by name, by address, and not what was dropped on purpose', () => {
  const dir = mkdtempSync(join(tmpdir(), 'needs-')), { text } = needsText(PAGE, 'https://roads.example/');
  writeFileSync(join(dir, 'index.html'), '<a href="https://roads.example/transfer">Sell my car</a><p>Renewal</p><a href="https://pay.example.org/fine">Fines</a>'); writeFileSync(join(dir, 'data.js'), 'const x = { n: "Road tax" };');
  assert.deepEqual(lost(text, [dir]).lost.map((w) => w.name), ['No Objection Certificate', 'Contact us']);
  const said = text.replace(/(- Contact us <[^>]+>)/, '$1  dropped: the number stands on every page'), r = lost(said, [dir]); assert.deepEqual(r.lost.map((w) => w.name), ['No Objection Certificate']);
  writeFileSync(join(dir, 'app.js'), "const at = 'https://roads.example/' + 'objection-form'"); assert.equal(lost('- Objection <https://roads.example/content/objection-form>', [dir]).lost.length, 0);
  assert.match(lostText(r), /1 of the 6/); assert.throws(() => lost(text, [join(dir, 'no')]), /No file or folder/);
});

test('a redesign stays them: name, colours, sections and pictures are written down and asked for again', () => {
  const css = 'a{color:#114dab}b{color:rgb(17,77,171)}.btn{color:#007bff}p{color:#333}i{color:#00487f}', img = '<img src="a.jpg">'.repeat(9);
  const html = `<title>Welcome! | Roadsewa</title><h2>Vehicle Related Services</h2><h3>Fancy number</h3>${img}<h2>Dashboards and reports</h2><h2>Public media</h2><footer><h2>Policies</h2></footer>`;
  assert.deepEqual(coloursOf(css)[0], '#114dab'); assert.ok(!coloursOf(css).includes('#007bff'));
  assert.deepEqual(partsOf(html).map((p) => [p.name, p.has.length, p.pictures]), [['Vehicle Related Services', 1, 9], ['Dashboards and reports', 0, 0], ['Public media', 0, 0]]);
  const { text } = needsText(html, 'https://roads.example/', '', css), dir = mkdtempSync(join(tmpdir(), 'them-')), page = join(dir, 'index.html');
  writeFileSync(page, '<style>a{color:#0e4f3c}</style><h1>Everything for the road</h1><h2>Vehicles</h2><img src="hill.webp">');
  const gone = lost(text, [dir]).who; assert.equal(gone.name, 'Roadsewa'); assert.ok(gone.colours.includes('#114dab')); assert.deepEqual(gone.pictures, [9, 1]); assert.deepEqual(gone.parts.map((p) => p.split(' ')[0]), ['Dashboards', 'Public']); assert.match(lostText(lost(text, [dir])), /Is it still them/);
  writeFileSync(page, '<style>a{color:#1550b0}</style><h1>Road Sewa</h1><h2>Vehicles</h2><h2>Reports and dashboards</h2><h2>News</h2><img src="a.webp"><img src="b.webp"><img src="c.webp">');
  const kept = lost(text.replace(/(- Section: Public media.*)/, '$1  now: News'), [dir]).who; assert.deepEqual(kept, { parts: [] });
});

test('a link to a whole site counts, whatever it is called on the new page; a longer name does not', () => {
  const dir = mkdtempSync(join(tmpdir(), 'host-')); writeFileSync(join(dir, 'index.html'), '<a href="https://mygov.example/">Take part</a><a href="https://notnic.example/">Other</a>');
  assert.deepEqual(lost('- My Gov <https://www.mygov.example/>\n- National Informatics Centre <https://nic.example/>', [dir]).lost.map((l) => l.name), ['National Informatics Centre']);
});
