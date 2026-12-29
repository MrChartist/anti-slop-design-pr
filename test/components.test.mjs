import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { components, find } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

const css = (h) => [...h.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const gather = (re, from) => { const own = {}; for (const c of components()) for (const [, n] of from(c).matchAll(re)) (own[n] ??= new Set()).add(c.id); return Object.entries(own).filter(([, s]) => s.size > 1).map(([n, s]) => `${n}: ${[...s].join(', ')}`); };

test('a part registers no property under a name others use', () => {
  // @property is for the whole document: one part registering --r once turned every button's corners into ovals.
  const reg = components().flatMap((c) => [...c.html.matchAll(/@property (--[\w-]+)|registerProperty\(\{ name: '(--[\w-]+)'/g)].map((m) => [c.id, m[1] || m[2]]));
  for (const [id, name] of reg) { assert.ok(name.length > 4, `${id} registers ${name}, which is too short to be its own`); const also = components().filter((c) => c.id !== id && new RegExp(`${name}(?![\\w-])`).test(c.html)).map((c) => c.id); assert.deepEqual(also, [], `${id} registers ${name}, which others use`); }
});

test('every part is complete', () => {
  for (const c of components()) { for (const k of ['id', 'title', 'use', 'not', 'motion', 'keys']) assert.ok(c[k], `${c.id} has no ${k}`); if (/transition|animat|startViewTransition/i.test(c.html.replace(/transition:none/g, ''))) assert.match(c.html, /prefers-reduced-motion/, `${c.id} ignores reduced motion`); }
});

test('parts can share a page: no class, name or id belongs to two of them', () => {
  assert.deepEqual(gather(/\.(c-[\w-]+)/g, (c) => css(c.html)), []);
  assert.deepEqual(gather(/@keyframes ([\w-]+)/g, (c) => css(c.html)), []);
  assert.deepEqual(gather(/\sid="([^"$]+)"/g, (c) => c.html), []);
});

// A part built on a photograph, or on a scene like the sky, takes its ground from that. Its typefaces still come from the tokens.
test('parts take every colour and face from the tokens', () => {
  for (const c of components()) {
    const loose = css(c.html).match(/#[0-9a-f]{3,8}\b(?![^{}]*\{)|\bfont-family:(?!\s*(?:var|inherit|ui-monospace))[^;}]+/gi) || [];
    assert.deepEqual(loose.filter((x) => !/^#(?:0000?|fff)$/i.test(x) && !((c.picture || c.scene) && x[0] === '#')), [], c.id);
  }
});

test('everything the guide shows or fetches is really there', () => {
  const docs = new URL('../docs/', import.meta.url), root = new URL('../', docs), read = (f) => readFileSync(new URL(f, root), 'utf8'), kinds = readdirSync(new URL('parts/', root)).filter((f) => f.endsWith('.html')).map((f) => read(`parts/${f}`)), beside = readdirSync(new URL('guide/', docs), { recursive: true }).filter((f) => /^(?:parts-|show\/|items|site)[\w/-]*\.(?:js|css)$/.test(f)), pages = ['index.html', 'learn.html', '404.html'].map(read), all = [...pages, ...kinds, ...beside.map((f) => read(`docs/guide/${f}`))].join('');
  assert.deepEqual(all.match(/["'(]pictures\/[\w-]+\.webp/g) || [], []);
  const paths = new Set([...all.match(/\bskills\/[\w/-]+\.webp/g), ...all.match(/\bdocs\/(?:img|guide)\/[\w/-]+\.(?:webp|avif|js|css)/g)]); assert.ok(paths.size > 900);
  for (const p of paths) assert.ok(existsSync(new URL(p, root)), p);
  for (const c of components()) { assert.equal(kinds.filter((k) => k.includes(`<a href="#part-${c.id}" data-part="${c.id}">`) || k.includes(`<a class="go" href="#part-${c.id}" data-part="${c.id}">`)).length, 1, `${c.id} is on no page, or on two`); assert.ok(existsSync(new URL(`guide/p/${c.id}.avif`, docs)), `no picture of ${c.id}: node tools/build-thumbs.mjs`); }
});

test('a part is found by the word people use for it', () => {
  const first = (w) => find(w, 6).map((c) => c.id.split('-')[0]);
  for (const [say, kind] of [['login', 'acc'], ['navigation bar with glass', 'nav'], ['weather', 'card'], ['faq', 'sec'], ['delivery tracking', 'shop'], ['stock chart', 'dat'], ['hero for a hotel', 'hero'], ['upload a photo', 'drop']]) assert.ok(first(say).includes(kind), `${say}: ${first(say)}`);
});

test('the page for a wrong address finds its files wherever the site stands', () => {
  const page = readFileSync(new URL('../404.html', import.meta.url), 'utf8'), { homepage } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.ok(page.indexOf('<base ') > 0 && page.indexOf('<base ') < page.indexOf('<link ')); assert.ok(!page.includes(homepage));
});
