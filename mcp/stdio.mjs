#!/usr/bin/env node
// Local server: works on the project it is started in.
import { existsSync, statSync, readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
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
import { askPage } from '../skills/anti-slop-design-pro/scripts/lib/askpage.mjs';
import { readBrief, saveBrief, parseAnswers, askQuestions, briefText, missing, subjectOf } from '../skills/anti-slop-design-pro/scripts/lib/ask.mjs';
import * as live from '../skills/anti-slop-design-pro/scripts/lib/live.mjs';
import { checkup, checkupText } from '../skills/anti-slop-design-pro/scripts/lib/checkup.mjs';
import { readResearch, researchBrief } from '../skills/anti-slop-design-pro/scripts/lib/research.mjs';
import { searchPictures, takePicture, cutPicture, picturesText } from '../skills/anti-slop-design-pro/scripts/lib/pictures.mjs';
import { useOf } from '../skills/anti-slop-design-pro/scripts/lib/uses.mjs';
import { houseText } from '../skills/anti-slop-design-pro/scripts/lib/houses.mjs';
import { component, readPart } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';
import { fit, fitText, keepPart } from '../skills/anti-slop-design-pro/scripts/lib/fit.mjs';
import { flowText, readFlow } from '../skills/anti-slop-design-pro/scripts/lib/flow.mjs';
import { giveText, markPart, partsText, planText, readPlan, startPlan } from '../skills/anti-slop-design-pro/scripts/lib/plan.mjs';
import { lintText, stressText, lookText } from '../skills/anti-slop-design-pro/scripts/lib/text.mjs';

let running; // live mode, while this server runs
const project = {
  brief: () => readBrief(),
  ask(answers, about) {
    if (!answers) { let page = ''; try { mkdirSync('.antislop', { recursive: true }); writeFileSync('.antislop/ask.html', askPage(readBrief())); page = resolve('.antislop/ask.html'); } catch { /* the questions in words are enough */ } return askQuestions(readBrief(), about).replace(/ Easier for them:.*$/m, page ? ` Easier for them: open ${page}, where every look is drawn to click on; they paste back the text it copies.` : '').replaceAll('antislop ask save', 'antislop_ask with answers:').replace('antislop like <site> --for <what they like in it>', 'antislop_like'); }
    const { brief, notes } = saveBrief(parseAnswers(answers)), left = missing(brief); return [briefText(brief), ...notes, left.length ? `Still to ask: ${left.map((q) => q.ask).join(' ')}` : 'Kept. Next: research, then antislop_direct.'].join('\n\n');
  },
  async live({ do: what, target, n, note, files = [], names = [] }) {
    if (what === 'open') { await running?.close(); running = await live.startLive(target || '.'); return `${running.url}\nHand them this address. They press “Point at a part”, click something and write what should change. Then call this with do: next.`; }
    if (what === 'done') { if (!n || !note) throw new Error('Say which request (n) and what is different now (note).'); live.answer(n, 'done', { note }); return `Request ${n} is done, and the page says so.`; }
    if (what === 'ways') return `${live.giveWays(n, files, names)} versions of request ${n} are on the page. Call this with do: next to wait for the choice.`;
    for (const until = Date.now() + 45_000; ;) { const r = live.nextOpen(); if (r) return live.requestText(r).replace(/antislop live (done|ways) (\d+)[^.\n]*/g, 'this tool with do: $1, n: $2'); if (Date.now() > until) return 'Nothing asked yet. Call this with do: next again to go on waiting.'; await new Promise((ok) => setTimeout(ok, 300)); }
  },
  async checkup({ target, pages, mine, as }) {
    const c = readConfig(), r = await checkup(target, { pages, mine, as, allow: c.allow, limits: c.limit }), dir = resolve('.antislop/checkup/pictures'), pics = r.pages.slice(0, 3).flatMap((p) => [`${p.id}-desktop.jpg`, `${p.id}-phone.jpg`]).filter((f) => existsSync(join(dir, f)) && statSync(join(dir, f)).size < 900_000);
    return { content: [...pics.slice(0, 4).map((f) => ({ type: 'image', data: readFileSync(join(dir, f)).toString('base64'), mimeType: 'image/jpeg' })), { type: 'text', text: checkupText(r) }] };
  },
  async flow({ do: what = 'where', name, subject, pages }) {
    const p = readPlan(), r = readResearch(), b = readBrief(), say = (t) => t.replaceAll('antislop flow', 'antislop_flow').replace(/antislop plan give ([\w/<>-]+)/g, 'antislop_flow with do: give, name: $1').replaceAll('antislop plan parts', 'antislop_flow with do: parts');
    if (what === 'where') return say(flowText(readFlow()));
    if (what === 'plan') { if (!p) { const s = subject || subjectOf(b); if (!s) throw new Error('Of what? Give a subject.'); startPlan(s, pages?.length ? pages : ['home'], useOf(s), process.cwd(), r, { said: b?.manner, trade: b?.trade, kind: b?.kind }); } return say(planText(readPlan(), r)); }
    if (what === 'give') return giveText(p, name, { subject: p?.subject || subjectOf(b), brief: b ? briefText(b) : '' }); // for a worker with a shell: its commands stay as they are
    if (what === 'try' || what === 'keep') { if (!name) throw new Error('Which file?'); const k = what === 'keep' ? await keepPart(name) : await fit(existsSync(name) ? readPart(readFileSync(name, 'utf8'), name) : component(name)); return `${fitText(k)}${what === 'keep' ? `\n  ${k.kept ? `kept: ${k.kept}` : 'not kept'}` : ''}`; }
    if (!p) throw new Error('There is no outline yet: do: plan with a subject.');
    if (what === 'ok') { if (!name) throw new Error('Which section?'); markPart(name); return say(planText(readPlan(), r)); }
    return say(partsText(p));
  },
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
  kept: async (page, asked, words) => { const r = await kept(page, { asked, words }); return keptText(r).replaceAll('--asked', 'asked'); },
  design: designHere,
  match: async (page, file) => matchText(await match(page, file)),
  worn: () => worn(readLikes()),
  async like({ what, take, why }) {
    if (!what) { const l = readLikes(); return { content: [{ type: 'text', text: l.length ? likeText(l) : askText(null) }] }; }
    const e = await addLike(what, { parts: take, why }), pics = e.shots.map((f) => ({ type: 'image', data: readFileSync(f).toString('base64'), mimeType: /\.jpe?g$/i.test(f) ? 'image/jpeg' : /\.webp$/i.test(f) ? 'image/webp' : 'image/png' }));
    return { content: [...pics, { type: 'text', text: [likeText([e]), ...e.notes].join('\n\n') }] };
  },
  async pictures({ words, from, take, as, cut }) {
    const say = (t, pics = []) => ({ content: [...pics.map((d) => ({ type: 'image', data: d, mimeType: 'image/png' })), { type: 'text', text: t }] });
    if (take) { const r = await takePicture(take, { as }); return say(`Saved ${r.file}, with its credit in credits.json beside it: “${r.title}”, ${r.by}, ${r.licence}.`); }
    if (cut) return say(`Cut: ${await cutPicture(cut)}. Look at its edge over the colour it will stand on.`);
    if (!words) return say('Give one to three plain words for what to find.');
    const r = await searchPictures(words, { from }); let pic = []; if (r.found.length) try { const { chromium } = await findPlaywright(), b = await chromium.launch(); try { const p = await b.newPage({ viewport: { width: 1400, height: 900 } }); await p.goto(pathToFileURL(resolve(r.dir, 'sheet.html')).href, { waitUntil: 'load' }); pic = [(await p.screenshot({ fullPage: true })).toString('base64')]; } finally { await b.close(); } } catch { /* the list still helps */ }
    return say(picturesText(r, words).replace(/antislop pictures take (\S+) --as <name>/g, 'take: $1'), pic);
  },
  async adopt(target, save) { const h = await adopt(target, { name: save }); if (save) { mkdirSync('.antislop/houses', { recursive: true }); writeFileSync(`.antislop/houses/${h.id}.json`, `${JSON.stringify(h, null, 2)}\n`); } return `${houseText(h)}\n\n${save ? `Saved as ${h.id}.` : 'Not saved.'}\n${JSON.stringify({ light: h.light, dark: h.dark, text: h.text, motion: h.motion })}`; },
  async stress(target) { return stressText(await stress(target)); },
  async picture(html) {
    const { chromium } = await findPlaywright(); const b = await chromium.launch();
    try { const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); await p.setContent(html, { waitUntil: 'networkidle' }); await p.waitForSelector('html[data-fitted]', { timeout: 5000 }).catch(() => {}); return (await p.screenshot({ fullPage: true })).toString('base64'); } finally { await b.close(); }
  },
};
export const start = () => { serveStdio(() => createServer({ local: true, project })); console.error(process.stdin.isTTY ? 'On Purpose is running and waits for an app to speak to it. Nothing is wrong: this command is for your editor, not for a terminal.\nIn Claude Code: claude mcp add on-purpose -- npx -y github:MrChartist/on-purpose#kit mcp\nIn other apps: https://onpurpose.mrchartist.com/#mcp\nCtrl+C stops it here.' : 'On Purpose: MCP server on stdio'); };
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) start();
