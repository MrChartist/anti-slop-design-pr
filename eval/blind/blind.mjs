#!/usr/bin/env node
// A blind test of design kits. Builders make the same pages, letters hide who made what, judges mark, then the letters are opened.
//   node blind.mjs deal <made> <out> [judges]   made/<who>/<page>/index.html -> out/judge-1/<page>/<letter>/ with pictures, one shuffle for each judge
//   node blind.mjs count <out>                  reads every out/judge-N/result.json and says who came where
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), [cmd, a, b, c] = process.argv.slice(2), dirs = (d) => readdirSync(d).filter((f) => !f.startsWith('.') && statSync(join(d, f)).isDirectory()).sort(), MARKS = ['clear', 'own', 'now', 'made', 'works', 'brief', 'ship'];
const mix = (l) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = randomInt(i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };

if (cmd === 'deal' && a && b) {
  const made = resolve(a), out = resolve(b), who = dirs(made), pages = [...new Set(who.flatMap((w) => dirs(join(made, w))))].filter((p) => who.every((w) => existsSync(join(made, w, p, 'index.html')))), key = {};
  if (who.length < 2 || !pages.length) throw new Error(`Nothing to compare in ${made}: it needs two or more folders, each with the same pages, such as ${join('ours', 'a', 'index.html')}`);
  if (existsSync(join(out, 'KEY.json'))) throw new Error(`${out} already holds a test. Give another folder, so an earlier result is not lost.`);
  const { findPlaywright } = await import('../../skills/anti-slop-design-pro/scripts/lib/look.mjs'), browser = await (await findPlaywright()).chromium.launch(), shots = join(out, 'pictures'), jobs = who.flatMap((w) => pages.map((p) => [w, p]));
  const shoot = async ([w, p]) => { const d = join(shots, w, p); mkdirSync(d, { recursive: true });
    for (const [name, viewport] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
      const page = await browser.newPage({ viewport }); await page.goto(pathToFileURL(join(made, w, p, 'index.html')).href, { waitUntil: 'load' }).catch(() => {}); await page.waitForTimeout(1500);
      await page.screenshot({ path: join(d, `${name}-first.jpg`), type: 'jpeg', quality: 80 }); const tall = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0, n = 1; y < tall && n <= 14; y += viewport.height, n++) { await page.evaluate((t) => scrollTo({ top: t, behavior: 'instant' }), y); await page.waitForTimeout(500); await page.screenshot({ path: join(d, `${name}-${String(n).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 72 }); }
      await page.close(); } };
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await shoot(j); })); await browser.close();
  for (let n = 1; n <= (Number(c) || 3); n++) { const room = join(out, `judge-${n}`); mkdirSync(room, { recursive: true }); cpSync(join(here, 'JUDGE.md'), join(room, 'JUDGE.md')); cpSync(existsSync(join(made, 'BRIEFS.md')) ? join(made, 'BRIEFS.md') : join(here, 'BRIEFS.md'), join(room, 'BRIEFS.md'));
    for (const p of pages) mix(who).forEach((w, i) => { const l = String.fromCharCode(80 + i), d = join(room, p, l); key[`${n} ${p} ${l}`] = w; cpSync(join(shots, w, p), d, { recursive: true }); cpSync(join(made, w, p), join(d, 'live'), { recursive: true }); }); }
  writeFileSync(join(out, 'KEY.json'), JSON.stringify(key, null, 1));
  console.log(`${who.length} builders, ${pages.length} pages, ${Number(c) || 3} judges.\n\nGive each judge only its own folder (${join(out, 'judge-1')}) and the words: read JUDGE.md and do what it says.\nKEY.json says who is who, and pictures/ has their names on it: keep both from them. Then: node blind.mjs count ${b}`);
} else if (cmd === 'count' && a) {
  const key = JSON.parse(readFileSync(join(a, 'KEY.json'), 'utf8')), all = {}, rooms = dirs(a).filter((d) => /^judge-\d+$/.test(d)); let judged = 0;
  for (const room of rooms) { const f = join(a, room, 'result.json'), n = room.slice(6); if (!existsSync(f)) { console.log(`judge ${n}: no result yet`); continue; } judged++;
    for (const [p, marks] of Object.entries(JSON.parse(readFileSync(f, 'utf8')))) { const order = Object.keys(marks).sort((x, y) => marks[y].ship - marks[x].ship), lost = order.filter((l) => !key[`${n} ${p} ${l}`]); if (lost.length) throw new Error(`judge ${n} marked ${p} ${lost}, which was never dealt`);
      console.log(`judge ${n}, ${p}: ${order.map((l) => `${key[`${n} ${p} ${l}`]} ${marks[l].ship}`).join(' > ')}`); order.forEach((l, i) => { const w = (all[key[`${n} ${p} ${l}`]] ??= { place: [], marks: {} }); w.place.push(i + 1); for (const m of MARKS) (w.marks[m] ??= []).push(marks[l][m]); }); } }
  const mean = (l) => l.reduce((x, y) => x + y, 0) / l.length; console.log(`\n| | mean place | first | last | ${MARKS.join(' | ')} |\n|---|---|---|---|${MARKS.map(() => '---').join('|')}|`); const size = Object.keys(all).length;
  for (const [w, d] of Object.entries(all).sort((x, y) => mean(x[1].place) - mean(y[1].place))) console.log(`| ${w} | ${mean(d.place).toFixed(1)} | ${d.place.filter((x) => x === 1).length} | ${d.place.filter((x) => x === size).length} | ${MARKS.map((m) => mean(d.marks[m]).toFixed(1)).join(' | ')} |`);
  if (judged) console.log(`\n${judged} judge${judged > 1 ? 's' : ''}. A difference of one place is noise.`);
} else console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 4).map((l) => l.slice(3)).join('\n'));
