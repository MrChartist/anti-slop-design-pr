// The finished website, opened in a browser and pressed. A script that stops on the way in leaves a page that looks right and does nothing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start } from '../mcp/http.mjs';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';
import { USES } from '../skills/anti-slop-design-pro/scripts/lib/uses.mjs';

const up = async (host) => { const http = start(0, host); await new Promise((r) => http.on('listening', r)); return { url: `http://127.0.0.1:${http.address().port}`, stop: () => { http.close(); http.closeAllConnections(); } }; };
const found = await findPlaywright().catch(() => null);

test('the website: no script stops, and what can be pressed answers', { skip: !found && 'no browser here' }, async () => {
  const s = await up('127.0.0.1'), b = await found.chromium.launch();
  const open = async (path, width) => {
    const p = await b.newPage({ viewport: { width, height: 860 } }), bad = []; p.on('pageerror', (e) => bad.push(`${path} ${width}: ${e.message}`)); await p.goto(s.url + path);
    await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)); } }); await p.waitForTimeout(400); return { p, bad };
  };
  try {
    await Promise.all([1440, 390].map(async (w) => {
      const { p, bad } = await open('/', w); assert.deepEqual(bad, []);
      // the look: the panel opens, and the page changes its clothes
      const worn = () => p.locator('#wear').evaluate((x) => x.textContent), first = await worn(); await p.locator('#open-dress').click(); await p.locator('#d-look').selectOption({ index: 3 }); await p.waitForFunction((t) => document.querySelector('#wear').textContent !== t, first); await p.keyboard.press('Escape');
      // the connector: offered, and with this address
      await p.locator('[data-way-in=mcp]').click(); const box = p.locator('[data-in=mcp]'); assert.ok(await box.isVisible()); assert.equal(await box.locator('code').first().textContent(), `${s.url}/mcp`);
      for (const [app, has] of [['cursor', 'mcpServers'], ['vscode', 'servers'], ['own', '#kit mcp'], ['code', '--transport http']]) { await box.locator(`[data-app=${app}]`).click(); const line = await box.locator('#app-take').getAttribute('data-take'); assert.ok(line.includes(has), app); if (line[0] === '{') JSON.parse(line); }
      // the foot: every kind of part folds out
      await p.locator('.f-all summary').click({ timeout: 4000 }); assert.ok(await p.locator('.f-all .kinds a').first().isVisible()); assert.deepEqual(bad, []); await p.close();
    }).concat((async () => {
      const { p, bad } = await open('/learn.html', 1440); assert.deepEqual(bad, []);
      for (const u of USES) { await p.locator(`#kinds [data-kind=${u.id}]`).click(); assert.equal(await p.locator('#use-name').textContent(), u.name); } assert.deepEqual(bad, []); await p.close();
    })(), ...['/parts/clocks.html', '/parts/buttons.html'].map(async (x) => { const { p, bad } = await open(x, 1440); assert.deepEqual(bad, []); await p.close(); })));
  } finally { await b.close(); s.stop(); }
});

test('the connector at a public address: an app in a browser may call it, a slash at the end does not matter', async () => {
  const s = await up('0.0.0.0'), from = { origin: 'https://app.example' };
  try {
    const ask = await fetch(`${s.url}/mcp`, { method: 'OPTIONS', headers: { ...from, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type,mcp-protocol-version' } });
    assert.equal(ask.status, 204); assert.equal(ask.headers.get('access-control-allow-origin'), '*'); assert.match(ask.headers.get('access-control-allow-headers'), /mcp-protocol-version/); assert.equal(ask.headers.get('access-control-allow-credentials'), null);
    for (const path of ['/mcp', '/mcp/']) { const r = await fetch(s.url + path, { method: 'POST', headers: { ...from, 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' }); assert.equal(r.status, 200); assert.equal(r.headers.get('access-control-allow-origin'), '*'); assert.match(await r.text(), /antislop_ask/); }
  } finally { s.stop(); }
});
