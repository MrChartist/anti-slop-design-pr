#!/usr/bin/env node
// run.mjs <office|shop|theatre|clinic> [out] : serves both copies, sends the checkup through them and lays what it said beside the key, ready for a marker.
import { createServer } from 'node:http'; import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs'; import { join, extname, resolve, sep } from 'node:path'; import { fileURLToPath } from 'node:url';
import { checkup, checkupText } from '../../skills/anti-slop-design-pro/scripts/lib/checkup.mjs';
const here = fileURLToPath(new URL('.', import.meta.url)), [site, out = `.antislop/exam/${process.argv[2]}`] = process.argv.slice(2), TYPE = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
if (!site || !existsSync(join(here, site, 'key.json'))) { console.error('Which one? office, shop, theatre or clinic.'); process.exit(1); }
const serve = (dir) => new Promise((ok) => { const s = createServer((q, a) => { const f = resolve(dir, `.${decodeURIComponent(q.url.split('?')[0])}`.replace(/\/$/, '/index.html')); if (!(f + sep).startsWith(resolve(dir) + sep) || !existsSync(f) || !statSync(f).isFile()) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); a.end(readFileSync(f)); }).listen(0, '127.0.0.1', () => ok(s)); });
mkdirSync(out, { recursive: true }); copyFileSync(join(here, site, 'key.json'), join(out, 'key.json'));
await Promise.all(['faulty', 'clean'].map(async (which) => { const s = await serve(join(here, site, which)); try { const r = await checkup(`http://127.0.0.1:${s.address().port}/`, { mine: true, outside: false, out: join(out, which) }); writeFileSync(join(out, `K1-${which}.txt`), checkupText(r)); console.log(`${which}: ${r.must} to mend`); } finally { s.close(); } }));
console.log(`Now give a fresh marker the folder ${resolve(out)} and eval/checks/MARK.md.`);
