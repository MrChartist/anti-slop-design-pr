import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { siteOf, tradeText, trades, tradesOf } from '../skills/anti-slop-design-pro/scripts/lib/world.mjs';
import { doorOf } from '../skills/anti-slop-design-pro/scripts/lib/like.mjs';
import { FORMS, tokensAs } from '../skills/anti-slop-design-pro/scripts/lib/tokens.mjs';
import { comparePage } from '../skills/anti-slop-design-pro/scripts/lib/compare.mjs';

const CLI = fileURLToPath(new URL('../skills/anti-slop-design-pro/scripts/cli.mjs', import.meta.url));

test('world: every trade is whole', () => {
  const all = trades(), ids = all.map((t) => t.id); assert.equal(new Set(ids).size, ids.length); assert.equal(all.length, 330);
  for (const t of all) { assert.ok(t.sites.length >= 6 && t.asks.length >= 3 && t.words.length >= 4 && t.all && t.best, t.id); for (const s of t.sites) { assert.match(s.u, /^https:\/\/[^\s]+$/, s.u); assert.ok(s.see.length > 12 && s.see.length <= 120, `${t.id} ${s.n}`); assert.match(s.c, /^(?:world|[A-Z]{2})$/); } assert.ok(tradeText(t).includes(t.sites[0].u)); }
  assert.equal(new Set(all.map((t) => t.isic)).size, 20); // every section of the UN list of industries but one: households as employers
});

test('world: people find their trade in their own words', () => {
  const want = { 'charting platform': 'charting', 'a charting platform for stock traders': 'charting', 'an app like Groww': 'broker', 'quick commerce delivery in 10 minutes': 'quick-commerce', 'a site like Instamart': 'quick-commerce', 'online shopping like Amazon and Flipkart': 'marketplace', 'mobile phone company': 'phones', 'like Samsung and Apple': 'phones', 'a bicycle workshop in Pune where people book a repair slot': 'bicycles', 'a dentist in Leeds': 'dentist', 'crypto exchange': 'crypto-exchange', 'gold jewellery shop': 'jewellery', 'a bakery that takes orders': 'bakery', 'hospital': 'hospital', 'sell old phones': 'refurbished', 'a law firm for start-ups': 'law-firm', 'our wedding': 'weddings', 'farm shop': 'farm', 'city council': 'city', 'an AI coding assistant': 'ai-coding', 'electric cars': 'electric-car', 'courier tracking': 'courier' };
  const wrong = Object.entries(want).filter(([q, id]) => tradesOf(q, 3)[0]?.id !== id).map(([q, id]) => `${q}: wanted ${id}, got ${tradesOf(q, 3).map((t) => t.id)}`); assert.deepEqual(wrong, []);
  assert.deepEqual(tradesOf('hello there'), []); assert.equal(siteOf('Blinkit').trade.id, 'quick-commerce'); assert.match(doorOf('TradingView'), /tradingview\.com/);
});

test('tokens: every form reads back', () => {
  const css = ':root { --ground: #ffffff; --surface: #f4f4f4; --ink: #111111; --muted: #555; --line: #ccc; --accent: #0055aa; --accent-ink: #fff; --wrong: #a00; --font-body: "Mukta", sans-serif; --text-5: clamp(2rem, 6vw + 1rem, 5rem); --radius-control: 8px; --space-3: 12px; --t-small: 170ms; --ease-out: cubic-bezier(0.2, 1, 0.3, 1); }\n@media (prefers-color-scheme: dark) { :root { --ground: #101010; --ink: #eeeeee; } }';
  for (const f of Object.keys(FORMS)) assert.ok(tokensAs(f, css).length > 200, f);
  const d = JSON.parse(tokensAs('dtcg', css)); assert.equal(d.color.ground.$value.hex, '#ffffff'); assert.equal(d.color.ground.$extensions['on-purpose.dark'].hex, '#101010'); assert.deepEqual(d.text['5'].$value, { value: 5, unit: 'rem' });
  assert.match(tokensAs('shadcn', css), /--primary: #0055aa;[\s\S]*\.dark \{\n {2}--background: #101010;/); assert.match(tokensAs('tailwind', css), /--color-ground: var\(--ground\);/); assert.throws(() => tokensAs('tailwind', 'p{color:red}'), /No tokens/);
});

test('lint: only what a change added', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'since-')), git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { cwd, stdio: 'pipe' }), run = (...a) => { try { return execFileSync('node', [CLI, 'lint', '.', ...a], { cwd, encoding: 'utf8' }); } catch (e) { return e.stdout; } };
  const old = '<!doctype html><html lang="en"><head><style>\nh1{background:linear-gradient(90deg,#6366f1,#8b5cf6)}\n</style></head><body><h1>Hi</h1></body></html>\n'; git('init', '-q', '-b', 'main', '.'); writeFileSync(join(cwd, 'a.html'), old); git('add', '.'); git('commit', '-qm', 'one');
  assert.doesNotMatch(run('--since', 'main', '--as', 'github'), /^::/m); writeFileSync(join(cwd, 'a.html'), `${old}<style>button:focus{outline:none}</style>\n`);
  const said = run('--since', 'main', '--as', 'github').split('\n').filter((l) => l.startsWith('::')); assert.equal(said.length, 1); assert.match(said[0], /^::error file=a\.html,line=4,title=focus-removed::/);
  assert.equal(JSON.parse(run('--as', 'sarif')).runs[0].results.some((r) => r.ruleId === 'ai-gradient'), true);
});

test('compare: every version is in the page, the present one first', () => {
  const h = comparePage([CLI, CLI], { now: 'https://example.com' }); assert.equal(h.match(/<iframe/g).length, 3); assert.ok(h.indexOf('title="Version Now"') < h.indexOf('title="Version A"')); assert.throws(() => comparePage(['nothing.html']), /Nothing at/);
});
