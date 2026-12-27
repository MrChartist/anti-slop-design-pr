#!/usr/bin/env node
// Local server: works on the project it is started in.
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './server.mjs';
import { collect, lintFiles, readConfig, readLog, addLog } from '../skills/anti-slop-design-pro/scripts/lib/project.mjs';
import { look, findPlaywright } from '../skills/anti-slop-design-pro/scripts/lib/look.mjs';
import { stress } from '../skills/anti-slop-design-pro/scripts/lib/stress.mjs';
import { report, verdict } from '../skills/anti-slop-design-pro/scripts/lib/verdict.mjs';
import { adopt } from '../skills/anti-slop-design-pro/scripts/lib/adopt.mjs';
import { match, matchText } from '../skills/anti-slop-design-pro/scripts/lib/match.mjs';
import { designHere } from '../skills/anti-slop-design-pro/scripts/lib/designmd.mjs';
import { keep, kept, keepText, keptText } from '../skills/anti-slop-design-pro/scripts/lib/keep.mjs';
import { readLikes, addLike, worn, likeText, askText } from '../skills/anti-slop-design-pro/scripts/lib/like.mjs';
import { readResearch, researchBrief } from '../skills/anti-slop-design-pro/scripts/lib/research.mjs';
import { houseText } from '../skills/anti-slop-design-pro/scripts/lib/houses.mjs';
import { lintText, stressText, lookText } from '../skills/anti-slop-design-pro/scripts/lib/text.mjs';

const project = {
  researchBrief: () => researchBrief(readResearch()), readLog: () => readLog(), addLog: (e) => addLog(e),
  lint(paths) { const c = readConfig(); const files = collect(paths, c.ignore); if (!files.length) throw new Error('No interface files found there.'); return lintText(lintFiles(files, c), files.length); },
  async look(target, pictures, plain) {
    const c = readConfig(); const out = pictures ? mkdtempSync(join(tmpdir(), 'antislop-')) : undefined;
    try {
      const r = await look(target, { out, allow: c.allow, plain }); const v = verdict(r.findings, c.limit);
      const pics = r.shots.filter((p) => /first-screen|phone-top/.test(p)).map((p) => ({ type: 'image', data: readFileSync(p).toString('base64'), mimeType: 'image/png' }));
      return { content: [...pics, { type: 'text', text: lookText({ ...r, shots: [] }, target, v) }] };
    } finally { if (out) rmSync(out, { recursive: true, force: true }); }
  },
  keep: async (page) => keepText(await keep(page)).replace(/antislop kept (.*) --asked "(.*)"$/, 'antislop_keep again with page $1, after: true, and asked: $2'),
  kept: async (page, asked) => { const r = await kept(page, { asked }); return keptText(r).replaceAll('--asked', 'asked'); },
  design: designHere,
  match: async (page, file) => matchText(await match(page, file)),
  worn: () => worn(readLikes()),
  async like({ what, take, why }) {
    if (!what) { const l = readLikes(); return { content: [{ type: 'text', text: l.length ? likeText(l) : askText(null) }] }; }
    const e = await addLike(what, { parts: take, why }), pics = e.shots.map((f) => ({ type: 'image', data: readFileSync(f).toString('base64'), mimeType: /\.jpe?g$/i.test(f) ? 'image/jpeg' : /\.webp$/i.test(f) ? 'image/webp' : 'image/png' }));
    return { content: [...pics, { type: 'text', text: [likeText([e]), ...e.notes].join('\n\n') }] };
  },
  async adopt(target, save) { const h = await adopt(target, { name: save }); if (save) { mkdirSync('.antislop/houses', { recursive: true }); writeFileSync(`.antislop/houses/${h.id}.json`, `${JSON.stringify(h, null, 2)}\n`); } return `${houseText(h)}\n\n${save ? `Saved as ${h.id}.` : 'Not saved.'}\n${JSON.stringify({ light: h.light, dark: h.dark, text: h.text, motion: h.motion })}`; },
  async stress(target) { return stressText(await stress(target)); },
  async picture(html) {
    const { chromium } = await findPlaywright(); const b = await chromium.launch();
    try { const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); await p.setContent(html, { waitUntil: 'networkidle' }); await p.waitForSelector('html[data-fitted]', { timeout: 5000 }).catch(() => {}); return (await p.screenshot({ fullPage: true })).toString('base64'); } finally { await b.close(); }
  },
};
export const start = () => { serveStdio(() => createServer({ local: true, project })); console.error('anti-slop-design-pro: MCP server on stdio'); };
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) start();
