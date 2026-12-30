import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { start } from '../mcp/http.mjs';

const code = readFileSync(new URL('./fixtures/costume.html', import.meta.url), 'utf8');
const brief = { subject: 'A ferry timetable for people crossing from Mandwa to Mumbai', mode: 'persuade', material: ['data'] };
const body = (r) => r.content.filter((c) => c.type === 'text').map((c) => c.text).join('\n');

async function shared(client) {
  const deal = await client.callTool({ name: 'antislop_direct', arguments: brief }); assert.match(body(deal), /1\. .+ on /);
  const css = await client.callTool({ name: 'antislop_direct', arguments: { ...brief, css: 2 } }); assert.match(body(css), /--ground: #/);
  assert.match(body(await client.callTool({ name: 'antislop_lint', arguments: { code, filename: 'a.html' } })), /costume drift 1\d\/7/i);
  assert.match(body(await client.callTool({ name: 'antislop_ask', arguments: { about: 'a bakery' } })), /Which looks do you love/);
  const told = body(await client.callTool({ name: 'antislop_direct', arguments: { ...brief, answers: 'kind: local; love: glass; theme: dark; hate: purple' } })); assert.match(told, /they love glass/); assert.equal(told.match(/make=glass|antislop_buttons name: "glass"/g).length, 3);
  assert.match(body(await client.callTool({ name: 'antislop_rules', arguments: { query: 'eyebrow' } })), /Fine if/);
  assert.match(body(await client.callTool({ name: 'antislop_guide', arguments: { chapter: 'workflow' } })), /^# On Purpose/m);
  const { resources } = await client.listResources(); assert.equal(resources.length, 22); assert.match((await client.readResource({ uri: 'antislop://guide/copy' })).contents[0].text, /# Words/);
  const { prompts } = await client.listPrompts(); assert.deepEqual(prompts.map((p) => p.name).sort(), ['critique', 'design', 'improve']); assert.ok((await client.getPrompt({ name: 'design', arguments: { what: 'a menu' } })).messages.length);
  const made = body(await client.callTool({ name: 'antislop_component', arguments: { id: 'tabs', as: 'react' } })); for (const f of [/===== Tabs\.tsx/, /===== tabs\.css/, /===== antislop-scope\.ts/, /useId/]) assert.match(made, f);
  const bad = await client.callTool({ name: 'antislop_direct', arguments: { ...brief, mode: 'nope' } }).catch((e) => ({ isError: true, content: [{ type: 'text', text: e.message }] })); assert.ok(bad.isError);
}

test('stdio: the bundled server, with no packages of its own', async () => {
  const client = new Client({ name: 'test', version: '1' }); await client.connect(new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL('../mcp/stdio.bundle.mjs', import.meta.url))], stderr: 'ignore' }));
  try {
    const { tools } = await client.listTools(); assert.deepEqual(tools.map((t) => t.name).sort(), ['antislop_adopt', 'antislop_ask', 'antislop_board', 'antislop_buttons', 'antislop_checkup', 'antislop_component', 'antislop_direct', 'antislop_flow', 'antislop_guide', 'antislop_hero', 'antislop_house', 'antislop_keep', 'antislop_like', 'antislop_lint', 'antislop_live', 'antislop_log', 'antislop_look', 'antislop_match', 'antislop_pictures', 'antislop_rules', 'antislop_sites', 'antislop_stress', 'antislop_use']);
    assert.match(body(await client.callTool({ name: 'antislop_flow', arguments: {} })), /1 Ask[\s\S]*11 Keep/); assert.match(body(await client.callTool({ name: 'antislop_flow', arguments: { do: 'give', name: 'research/sites' } })), /same size/);
    await shared(client);
    const r = await client.callTool({ name: 'antislop_look', arguments: { target: fileURLToPath(new URL('./fixtures/clean.html', import.meta.url)) } }, { timeout: 60000 });
    if (!/needs Playwright/.test(body(r))) { assert.equal(r.content.filter((c) => c.type === 'image').length, 2); assert.match(body(r), /PASS/); }
  } finally { await client.close(); }
});

test('http: the connector, without anything that touches the disk', async () => {
  const http = start(0, '127.0.0.1'); await new Promise((r) => http.on('listening', r)); const url = `http://127.0.0.1:${http.address().port}`;
  try {
    const client = new Client({ name: 'test', version: '1' }); await client.connect(new StreamableHTTPClientTransport(new URL(`${url}/mcp`)));
    const { tools } = await client.listTools(); assert.deepEqual(tools.map((t) => t.name).sort(), ['antislop_ask', 'antislop_board', 'antislop_buttons', 'antislop_component', 'antislop_direct', 'antislop_guide', 'antislop_hero', 'antislop_house', 'antislop_lint', 'antislop_rules', 'antislop_sites', 'antislop_use']); assert.ok(!('paths' in tools.find((t) => t.name === 'antislop_lint').inputSchema.properties));
    await shared(client);
    const sneaky = await client.callTool({ name: 'antislop_lint', arguments: { paths: ['/etc/passwd'] } }).catch((e) => ({ isError: true, content: [{ type: 'text', text: e.message }] })); assert.ok(sneaky.isError); assert.doesNotMatch(body(sneaky), /root:/);
    const board = body(await client.callTool({ name: 'antislop_board', arguments: { ...brief, content: { lede: '<img src=x onerror=alert(1)>', claim: ['<b onclick=x>'] } } })); assert.ok(!board.includes('<img src=x') && !board.includes('<b onclick'), 'supplied words are escaped');
    const many = await Promise.all(Array.from({ length: 12 }, (_, i) => client.callTool({ name: 'antislop_direct', arguments: { ...brief, round: i } }))); assert.equal(new Set(many.map(body)).size, 12);
    await client.close();
    // The website stands at the same address, and nothing but the website.
    const home = await fetch(url); assert.equal(home.status, 200); assert.match(await home.text(), /<title>On Purpose/); for (const p of ['parts/buttons.html', 'docs/guide/wall.avif', 'docs/img/brand/favicon.svg', 'llms.txt', 'sitemap.xml']) assert.equal((await fetch(`${url}/${p}`)).status, 200, p);
    assert.equal((await fetch(`${url}/docs/guide/wall.avif`, { headers: { range: 'bytes=0-99' } })).status, 206); for (const p of ['package.json', 'mcp/server.mjs', '.git/config', 'docs/../package.json', 'docs%2f..%2fpackage.json', 'docs/COMPARE.md']) assert.equal((await fetch(`${url}/${p}`)).status, 404, p);
    // Every address any page names is one the server knows: a folder it has not heard of would show up as missing pictures.
    const names = new Set(), root = new URL('../', import.meta.url); for (const page of ['index.html', 'learn.html', ...readdirSync(new URL('parts/', root)).map((f) => `parts/${f}`)]) for (const m of readFileSync(new URL(page, root), 'utf8').matchAll(/ (?:href|src|srcset|poster)="([^"]+)"/g)) for (const one of m[1].split(/,\s*/)) { const u = new URL(one.trim().split(/\s/)[0], `${url}/${page}`); if (u.origin === url) names.add(u.pathname); }
    assert.ok(names.size > 200); const list = [...names], lost = []; await Promise.all(Array.from({ length: 8 }, async () => { for (let p; (p = list.pop());) { const r = await fetch(url + p, { method: 'HEAD' }); if (r.status !== 200) lost.push(`${r.status} ${p}`); } })); assert.deepEqual(lost, []);
    const person = { headers: { accept: 'text/html' }, redirect: 'manual' }, to = async (p) => { const r = await fetch(url + p, person); return `${r.status} ${r.headers.get('location') || ''}`; };
    assert.equal(await to('/learn'), '301 /learn.html'); assert.equal(await to('/parts/clocks/'), '301 /parts/clocks.html'); assert.equal(await to('/parts'), '301 /'); assert.equal(await to('/mcp'), '302 /#connector');
    const wrong = await fetch(`${url}/a/wrong/one`, person); assert.equal(wrong.status, 404); assert.match(await wrong.text(), /Nothing was put here/); assert.match(await (await fetch(url)).text(), /<html data-served /);
    for (const origin of ['null', 'nonsense']) assert.equal((await fetch(`${url}/mcp`, { method: 'POST', headers: { origin }, body: '{}' })).status, 403);
    assert.equal((await fetch(`${url}/nothing`)).status, 404); assert.equal((await fetch(`${url}/health`)).status, 200); assert.equal((await fetch(`${url}/mcp`, { method: 'POST', headers: { origin: 'https://evil.example' }, body: '{}' })).status, 403);
    assert.equal((await fetch(`${url}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: `{"a":"${'x'.repeat(1_200_000)}"}` })).status, 413);
  } finally { http.close(); http.closeAllConnections(); }
});

test('one version number everywhere, and the changelog knows it', () => {
  const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), { version } = JSON.parse(read('package.json'));
  assert.equal(JSON.parse(read('package-lock.json')).version, version);
  assert.equal(JSON.parse(read('.claude-plugin/plugin.json')).version, version);
  assert.match(read('mcp/stdio.bundle.mjs'), new RegExp(`VERSION\\d* = ["']${version.replaceAll('.', '\\.')}["']`), 'run npm run build');
  for (const a of [['--version'], ['-v'], ['version']]) { const r = spawnSync('node', ['skills/anti-slop-design-pro/scripts/cli.mjs', ...a], { encoding: 'utf8', cwd: new URL('..', import.meta.url) }); assert.equal(r.stdout.trim(), version); assert.equal(r.stderr, ''); }
  assert.match(read('CHANGELOG.md'), new RegExp(`^## ${version.replaceAll('.', '\\.')}, `, 'm'));
});

// Reached from claude.ai there is no command line, no browser and no project: nothing may be said that sends someone there.
test('http: the connector names only tools it has', async () => {
  const http = start(0, '127.0.0.1'); await new Promise((r) => http.on('listening', r));
  try {
    const client = new Client({ name: 'test', version: '1' }); await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${http.address().port}/mcp`)));
    const have = new Set((await client.listTools()).tools.map((t) => t.name)), wrong = [], ask = async (name, args) => body(await client.callTool({ name, arguments: args }));
    const hold = (from, t) => { for (const m of t.matchAll(/antislop_[a-z]+/g)) if (!have.has(m[0])) wrong.push(`${from}: ${m[0]}`); for (const m of t.matchAll(/antislop [a-z<"].{0,40}|\.antislop\/\S*|--(?:pin|in|for|css|house)\b/g)) wrong.push(`${from}: ${m[0]}`); };
    hold('instructions', client.getInstructions()); for (const t of (await client.listTools()).tools) hold(t.name, JSON.stringify(t));
    const { heroes, houses, makes } = { heroes: ['new', 'behind', 'stare'], houses: ['apple', 'google'], makes: ['key', 'glass', 'sheet'] };
    for (const [n, a] of [['ask', {}], ['ask', { about: 'a bakery' }], ['ask', { answers: 'kind: local; love: glass' }], ['direct', brief], ['direct', { ...brief, answers: 'kind: local; love: glass; have: photos' }], ['direct', { ...brief, house: 'apple' }], ['use', {}], ['use', { kind: 'booking' }], ['sites', {}], ['sites', { trade: 'bakery', country: 'IN' }], ['sites', { trade: 'zzqx' }], ['hero', {}], ['buttons', {}], ['component', {}], ['component', { find: 'compare prices' }], ['component', { id: 'btn-price-roll', as: 'react' }], ['lint', { code: '<h1>Hi</h1>' }], ['rules', { query: 'floor' }], ...heroes.map((name) => ['hero', { name }]), ...makes.map((name) => ['buttons', { name }]), ...houses.map((id) => ['house', { id }])]) hold(`${n} ${JSON.stringify(a)}`, await ask(`antislop_${n}`, a));
    assert.deepEqual(wrong, []); assert.match(await ask('antislop_guide', { chapter: 'workflow' }), /^Read through the connector\./);
    const pins = [...(await ask('antislop_direct', brief)).matchAll(/pins: \{ (.+?) \}/g)].map((m) => m[1]).join(' '); assert.match(pins, /voice: "/); assert.doesNotMatch(pins, /make/); // what it says to send back is what the tool takes
    await client.close();
  } finally { http.close(); }
});
