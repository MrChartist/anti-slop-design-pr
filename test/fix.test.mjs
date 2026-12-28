import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fixSource, fixFiles, fixText, changed } from '../skills/anti-slop-design-pro/scripts/lib/fix.mjs';

const page = `<!doctype html>
<html lang="en"><head><title>Boats</title><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>
a:focus { outline: none }
.b { transition: all .2s ease; font-size: 10px }
@keyframes in { from { transform: translateY(20px) } }
.c { animation: in 1s }
</style></head><body><h1>Boats</h1>
<a href="/a">See boats →</a> <a href="/b">Hire one →</a> <button>✨ Generate copy</button>
</body></html>`;

test('fix: mends what has one answer, changes nothing twice, leaves decisions alone', () => {
  const r = fixSource(page, 'a.html'), ids = r.done.map((d) => d.id);
  for (const id of ['focus-removed', 'no-reduced-motion', 'zoom-locked', 'transition-all', 'glued-arrow', 'ai-sparkle']) assert.ok(ids.includes(id), `${id} is mended`);
  assert.match(r.src, /See boats<\/a>/); assert.match(r.src, />Generate copy</); assert.match(r.src, /content="width=device-width, initial-scale=1"/); assert.doesNotMatch(r.src, /transition: all/);
  const again = fixSource(r.src, 'a.html'); assert.equal(again.src, r.src, 'a second run changes nothing'); assert.equal(again.done.length, 0);
  assert.ok(changed(page, r.src).length > 6);
});

test('fix: writes only when told, and one answer serves the whole site', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fix-')), a = join(dir, 'a.html'), b = join(dir, 'b.html'); writeFileSync(a, page); writeFileSync(b, page);
  const dry = fixFiles([a, b]); assert.equal(readFileSync(a, 'utf8'), page, 'nothing written yet'); assert.match(fixText(dry), /--write/);
  fixFiles([a, b], { write: true }); const both = readFileSync(a, 'utf8') + readFileSync(b, 'utf8'); assert.equal(both.match(/prefers-reduced-motion/g).length, 1);
  assert.equal(fixSource('.a{color:red}', 'x.css').done.length, 0);
});
