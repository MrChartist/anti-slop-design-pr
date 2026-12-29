import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { isMarket, redUp, marketColours, marketTokens, apart } from '../skills/anti-slop-design-pro/scripts/lib/market.mjs';
import { contrast, parse } from '../skills/anti-slop-design-pro/scripts/lib/color.mjs';
import { GROUNDS } from '../skills/anti-slop-design-pro/scripts/lib/grounds.mjs';
import { HOUSES } from '../skills/anti-slop-design-pro/scripts/lib/houses.mjs';
import { direct, tokensFile } from '../skills/anti-slop-design-pro/scripts/lib/direct.mjs';
import { directText } from '../skills/anti-slop-design-pro/scripts/lib/text.mjs';
import { useOf } from '../skills/anti-slop-design-pro/scripts/lib/uses.mjs';
import { look } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';

test('market: knows when a brief is about buying and selling, and where red is up', () => {
  for (const s of ['Create a dashboard for crypto traders', 'an app for people who trade stocks', 'an order book for forex']) assert.ok(isMarket(s), s);
  for (const s of ['a bakery', 'a shop for trading cards', 'a used car trader in Leeds', 'a dashboard for a dairy']) assert.ok(!isMarket(s), s);
  assert.equal(redUp('stocks for people in Tokyo'), 'JP'); assert.equal(redUp('crypto traders in India'), null);
  assert.equal(useOf('Create a dashboard for crypto traders').id, 'market'); assert.equal(useOf('a dashboard for a dairy').id, 'dashboard'); assert.equal(useOf('a landing page for a trading app').id, 'landing');
});

test('market: buyers and sellers are two colours on every ground, for every eye', () => {
  const rgb = (h) => parse(h).rgb;
  for (const t of [...HOUSES.flatMap((h) => [h.light, h.dark]).filter(Boolean), { ground: '#ffffff', surface: '#ffffff', ink: '#111111' }, { ground: '#0b0d12', surface: '#15181f', ink: '#ffffff' }]) {
    const { up, down } = marketColours(t); for (const c of [up, down]) { assert.ok(contrast(c.text, t.ground) >= 4.5, `${c.text} on ${t.ground}`); assert.ok(contrast(c.ink, c.fill) >= 4.5, `${c.ink} on ${c.fill}`); }
    const d = apart(rgb(up.fill), rgb(down.fill)); assert.ok(d.all >= 25 && d.least >= 9, `${t.ground}: ${JSON.stringify(d)}`);
  }
  const w = { ground: '#ffffff', surface: '#ffffff', ink: '#111111' }; assert.equal(marketTokens(w, { land: 'JP' }).up, marketTokens(w).down); assert.ok(GROUNDS.length);
});

test('market: the brief brings the two colours along, and only then', () => {
  const r = direct({ subject: 'Create a dashboard for crypto traders', mode: 'operate', material: ['data'] }), css = tokensFile(r.directions[0]); assert.match(directText(r), /Market colours/); for (const k of ['up', 'up-ink', 'up-text', 'down', 'down-ink', 'down-text']) assert.match(css, new RegExp(`--${k}: #`));
  for (let round = 0; round < 8; round++) for (const d of direct({ subject: 'Create a dashboard for crypto traders', mode: 'operate', material: ['data'], round }).directions) for (const h of [d.ground.hue, d.ground.accentHue]) assert.ok(!(h <= 52 || h >= 335 || (h >= 118 && h <= 195)), `hue ${h} is taken by buying or selling`);
  const b = direct({ subject: 'A bakery whose customers order bread for the morning', material: ['photo'] }); assert.doesNotMatch(directText(b), /Market colours/); assert.doesNotMatch(tokensFile(b.directions[0]), /--up:/);
});

test('market: look says when the two sides cannot be told apart', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'market-')), page = (a, b, extra = '') => { const f = join(dir, `${Math.random()}.html`); writeFileSync(f, `<!doctype html><html lang="en"><title>Desk</title><meta name="viewport" content="width=device-width"><body style="font:16px sans-serif;background:#fff;color:#111"><h1>Desk</h1><button style="background:${a};color:#fff;padding:14px 30px;border:0">Buy BTC</button> <button style="background:${b};color:#fff;padding:14px 30px;border:0">Sell BTC</button>${extra}</body></html>`); return f; };
  const said = async (...a) => (await look(page(...a), { fonts: false })).faults.join('\n'); let ok; try { ok = await said('#007f5d', '#db2d23', '<p style="color:#db2d23">−1.2%</p>'); } catch (e) { if (/Playwright/i.test(e.message)) return t.skip('no browser'); throw e; }
  assert.doesNotMatch(ok, /buyers and sellers|same colour|one colour for|colour only/);
  assert.match(await said('#222222', '#222222'), /without a colour of their own/); assert.match(await said('#1d6fe0', '#2a78e4'), /nearly the same colour/); assert.match(await said('#5b8c1a', '#b0701c'), /one colour for somebody|nearly the same/);
  assert.match(await said('#007f5d', '#db2d23', '<ul><li><b>SOL</b> <span style="color:#db2d23">1.20%</span></li></ul>'), /colour only/);
});
