// What a stranger stumbled over on the first day, kept from coming back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { useOf } from '../skills/anti-slop-design-pro/scripts/lib/uses.mjs';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';

const CLI = fileURLToPath(new URL('../skills/anti-slop-design-pro/scripts/cli.mjs', import.meta.url)), folder = () => mkdtempSync(join(tmpdir(), 'newcomer-')), run = (cwd, ...a) => spawnSync(process.execPath, [CLI, ...a], { cwd, encoding: 'utf8', timeout: 90000 });
const browser = await findPlaywright().catch(() => null);

test('init says what to do next, and a command that names antislop says how to run it', () => {
  const d = folder(), r = run(d, 'init', '--for', 'claude'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /Ready\. Start your assistant again/); assert.match(r.stdout, /Use the anti-slop-design-pro skill\./);
  const f = run(d, 'flow'); assert.match(f.stderr, /\(antislop = node .*cli\.mjs\)/); assert.doesNotMatch(f.stdout, /done {2}11 Keep/); assert.match(f.stdout, /1 Ask/);
  assert.doesNotMatch(run(d, 'component', '--json').stderr, /antislop =/);
});
test('a large part goes to a file, a small one is printed', () => {
  const d = folder(), r = run(d, 'component', 'page-home'); assert.ok(r.stdout.length < 3000); assert.ok(existsSync(join(d, '.antislop/parts/page-home.html'))); assert.ok(run(d, 'component', 'page-home', '--print').stdout.length > 14000); assert.match(run(d, 'component', 'tabs').stdout, /role="tab"/);
});
test('somebody who mends things has a local business, not a product', () => {
  for (const t of ['a shop that repairs umbrellas in Porto', 'Clock restorer', 'I mend chairs']) assert.equal(useOf(t).id, 'local', t);
  assert.equal(useOf('a shop that sells umbrellas').id, 'product');
});
test('a cropped picture covers only what is seen of it, and the long word is blamed, not its neighbour', { skip: !browser }, () => {
  const d = folder(), page = (b) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Umbrellas mended</title><style>body{margin:20px;font:18px/1.5 system-ui}h1{font-size:44px}.r{display:grid;grid-template-columns:1fr 1fr;gap:24px}.c{height:300px;overflow:hidden}.c img{width:200%;margin-left:-100%;height:300px}a{display:inline-block;padding:12px}</style></head><body><main>${b}</main></body></html>`, pic = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22300%22%3E%3Crect width=%22800%22 height=%22300%22 fill=%22teal%22/%3E%3C/svg%3E';
  writeFileSync(join(d, 'a.html'), page(`<h1>Umbrellas mended</h1><div class="r"><p>Handle or shaft: bring it in, or post it to us in a tube.</p><div class="c"><img alt="An umbrella" src="${pic}"></div></div>`));
  writeFileSync(join(d, 'b.html'), page('<div style="display:grid"><h1>Regenschirmreparaturwerkstattannahmestelle</h1><a class="go" href="#x" id="x">Bring one in</a></div>'));
  assert.doesNotMatch(run(d, 'checkup', 'a.html').stdout, /run out of their column/); const s = run(d, 'stress', 'b.html').stdout; assert.match(s, /scrolls sideways by \d+px, from h1/); assert.doesNotMatch(s, /from a\.go/);
});
