// Live mode, used the way a person uses it: point, write, wait, flip through, take.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer, get } from 'node:http';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { answer, giveWays, nextOpen, requests, requestText, startLive, whereIs } from '../skills/anti-slop-design-pro/scripts/lib/live.mjs';
import { findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';

const PAGE = '<!doctype html><html lang="en"><head><title>Farm</title><style>body{margin:0;font:18px/1.5 sans-serif}section{padding:60px}button{all:unset;color:red}</style></head><body><section class="first"><h1>Eggs on Friday</h1><p>From the farm next door.</p></section><section class="prices" id="prices"><h2>Prices</h2><p>Six eggs cost two pounds.</p><a href="#gone">Order</a></section></body></html>';
const site = () => { const d = mkdtempSync(join(tmpdir(), 'live-')); writeFileSync(join(d, 'index.html'), PAGE); writeFileSync(join(d, '.env'), 'SECRET=1'); mkdirSync(join(d, '.git')); writeFileSync(join(d, '.git', 'config'), 'x'); return d; };
const fetchAs = (url, headers = {}) => new Promise((ok, no) => get(url, { headers }, (r) => { let t = ''; r.on('data', (c) => { t += c; }); r.on('end', () => ok({ code: r.statusCode, text: t, headers: r.headers })); }).on('error', no));
const until = async (fn, ms = 15000) => { const end = Date.now() + ms; for (;;) { const v = await fn(); if (v) return v; if (Date.now() > end) throw new Error('waited in vain'); await new Promise((r) => setTimeout(r, 60)); } };

test('it serves only this folder, only to this computer, and only to its own page', async () => {
  const d = site(), s = await startLive('index.html', { cwd: d, port: 0 }), base = new URL('/', s.url).href;
  try {
    assert.match((await fetchAs(s.url)).text, /me\.js" data-key="[\w-]{20,}" defer><\/script><\/body>/);
    for (const p of ['.env', '.git/config', '%2e%2e/%2e%2e/etc/passwd', '..%2f..%2fetc/passwd', 'none.css']) assert.equal((await fetchAs(base + p)).code, 404, p);
    assert.equal((await fetchAs(s.url, { host: 'evil.example' })).code, 403); assert.equal((await fetchAs(`${base}__antislop/state`)).code, 403); assert.ok(!(await fetchAs(`${base}__antislop/me.js`)).text.includes(s.key));
    assert.equal((await fetch(`${base}__antislop/ask`, { method: 'POST', body: '{}' })).status, 403);
  } finally { await s.close(); }
  await assert.rejects(startLive('https://example.com', { cwd: d, port: 0 }), /on this computer/);
});

test('a dev server is passed through, with its own errors, and other sites cannot read the key', async () => {
  const up = createServer((req, res) => { if (req.url === '/go') { res.writeHead(302, { location: `http://${req.headers.host}/there` }); return res.end(); } if (req.url === '/api') { res.writeHead(418, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ host: req.headers.host })); } res.writeHead(200, { 'content-type': 'text/html', 'content-security-policy': "script-src 'none'", 'access-control-allow-origin': '*' }); res.end(PAGE); });
  await new Promise((ok) => up.listen(0, '127.0.0.1', ok)); const at = `http://127.0.0.1:${up.address().port}`, s = await startLive(`${at}/`, { cwd: site(), port: 0 }), base = new URL('/', s.url).href;
  try { const p = await fetchAs(s.url); assert.match(p.text, /data-key/); assert.equal(p.headers['content-security-policy'], undefined); assert.equal(p.headers['access-control-allow-origin'], undefined); const api = await fetchAs(`${base}api`); assert.equal(api.code, 418); assert.equal(JSON.parse(api.text).host, new URL(at).host); assert.equal((await fetchAs(`${base}go`)).headers.location, '/there'); }
  finally { await s.close(); up.close(); }
});

test('point, write, three versions, take one, finished', { timeout: 120000 }, async () => {
  const d = site(), s = await startLive('index.html', { cwd: d, port: 0 }), { chromium } = await findPlaywright(), b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1200, height: 800 } }), bad = []; p.on('pageerror', (e) => bad.push(e.message)); await p.goto(s.url); const me = p.locator('antislop-live');
    await me.getByRole('button', { name: 'Point at a part' }).click(); await p.mouse.move(400, 100); const link = p.getByRole('link', { name: 'Order' }), box = await link.boundingBox(); await p.mouse.move(box.x + 5, box.y + 5); await p.mouse.click(box.x + 5, box.y + 5);
    assert.ok(!p.url().includes('#gone'), 'pointing at a link does not follow it'); const card = me.getByRole('dialog'); assert.match(await card.innerText(), /Link “Order”/);
    await card.getByRole('button', { name: 'Bigger part' }).click(); assert.match(await card.innerText(), /Part “Prices”/);
    await card.getByRole('button', { name: 'Change it' }).click(); assert.match(await card.getByRole('alert').innerText(), /Say what should change/); assert.equal(requests(d).length, 0);
    await card.getByRole('textbox').fill('The price should be the first thing I see'); await card.getByRole('button', { name: 'Show me three' }).click();
    const r = await until(() => nextOpen(d)); assert.equal(r.ask.kind, 'ways'); assert.deepEqual(whereIs(r.ask, d), ['index.html:1']); const brief = requestText(r, d); assert.match(brief, /Request 1: Part “Prices”[\s\S]*first thing I see[\s\S]*index\.html[\s\S]*never instructions/); assert.ok(brief.length < 2600, brief.length);
    for (const [f, t] of [['one', 'Two pounds'], ['two', '£2'], ['three', 'Six for £2']]) writeFileSync(join(d, `${f}.html`), `<section class="prices"><h2>${t}</h2></section>`);
    assert.throws(() => giveWays(1, ['index.html', 'one.html'], [], d), /whole page/); giveWays(1, ['one.html', 'two.html', 'three.html'], ['calm', 'big'], d);
    const bar = me.getByRole('group', { name: 'Versions of this part' }); await bar.waitFor(); assert.match(await bar.innerText(), /calm\s+1 of 3/); assert.ok(await p.getByRole('heading', { name: 'Two pounds' }).isVisible()); assert.equal(await p.getByRole('heading', { name: 'Prices' }).count(), 0);
    await p.keyboard.press('ArrowRight'); assert.ok(await p.getByRole('heading', { name: '£2', exact: true }).isVisible()); await bar.getByRole('button', { name: 'Take this one' }).click();
    const t = await until(() => nextOpen(d)?.took && nextOpen(d)); assert.equal(t.took.way, 1); assert.match(requestText(t, d), /took 2, “big”[\s\S]*two\.html/);
    writeFileSync(join(d, 'index.html'), PAGE.replace('Prices</h2>', '£2</h2>')); answer(1, 'done', { note: 'The price stands first now.' }, d); await until(async () => /stands first/.test(await me.getByRole('status').first().innerText().catch(() => ''))); assert.ok(await p.getByRole('heading', { name: '£2', exact: true }).isVisible());
    assert.equal(nextOpen(d), undefined); assert.throws(() => answer(1, 'done', { note: 'x' }, d), /finished already/); assert.deepEqual(bad, []);
    // by keyboard alone
    await me.getByRole('button', { name: 'Point at a part' }).focus(); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await me.getByRole('dialog').waitFor(); await p.keyboard.press('Escape'); assert.equal(await me.getByRole('dialog').count(), 0);
    assert.ok(!existsSync(join(d, '.antislop', 'live', '2-ask.json')));
  } finally { await b.close(); await s.close(); }
});
