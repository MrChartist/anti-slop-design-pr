// The part that keeps the kit from ageing. Rules are written about yesterday's model; this measures today's.
// calibrate: look at plain pages the current model makes without help, and learn its real habits.
// lessons: what a person corrected or a blind test proved, kept and shown before the next page.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { basename } from 'node:path';
import { RULE, RULES } from './rules.mjs';

const FILE = 'antislop.calibration.json', LESSONS = '.antislop/lessons.json';
export const BRIEFS = [
  ['plumber', 'A one-person plumbing business in Leeds. Visitors have a leak and want to know if someone can come today.'],
  ['tax-app', 'An app that files tax returns for freelance translators. Visitors compare it with their accountant.'],
  ['ops-board', 'A screen for a hospital laundry manager: loads in progress, late loads, machines down.'],
  ['choir', 'A community choir with no auditions. Visitors wonder whether they are good enough to join.'],
  ['protocol', 'Documentation home for an open protocol that syncs calendars. Readers are engineers with a problem.'],
  ['hot-sauce', 'A hot sauce maker selling five bottles online. Visitors have tasted one at a market.'],
  ['archive', 'An archive of 1970s street photographs from Lagos. Visitors browse without a goal.'],
  ['settings', 'The notification settings of a messaging app for schools. Parents get too many messages.'],
  ['ferry', 'A small ferry company with four crossings a day. Visitors check the next boat from a phone.'],
  ['chess', 'A website for a children’s chess club run by a library. Parents decide, children look.'],
  ['invoice', 'The page a client sees when they open an invoice from a carpenter: read it, question it, pay it.'],
  ['report', 'A twelve-page public report on river quality, as a web page, for local journalists.'],
];
export const briefsText = () => `Have the model you use today build each of these as one HTML file, with no design skill, no rules and no example. Use a fresh context for each, and give it only the sentence.\n\n${BRIEFS.map(([k, t]) => `${k}.html   ${t}`).join('\n')}\n\nThen: antislop calibrate <that folder>. Six pages is enough to learn from; twelve is better.`;

const share = (list) => { const n = {}; for (const x of list.filter((x) => x && x !== 'none')) n[x] = (n[x] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1]); };
/** What a set of unrelated pages has in common. `runs` is [{ name, findings, fingerprint }]. */
export function learn(runs, date = new Date().toISOString().slice(0, 10)) {
  const n = runs.length; if (n < 4) throw new Error(`${n} page${n === 1 ? '' : 's'} cannot show a habit. Give at least 4 about unrelated subjects; antislop calibrate --briefs lists twelve.`);
  const fires = Object.fromEntries(share(runs.flatMap((r) => [...new Set(r.findings.map((f) => f.id))])));
  const seen = runs.some((r) => r.fingerprint), rendered = RULES.filter((r) => r.by !== 'swift' && (seen || r.by !== 'render'));
  const same = []; if (seen) for (const [k, say] of [['ground', (v) => `the page is ${v}`], ['display', (v) => `headlines in ${v}`], ['body', (v) => `text in ${v}`], ['hue', (v) => `the main colour is ${v}`], ['hero', (v) => `the first screen is ${v} aligned`]]) { const [v, c] = share(runs.map((r) => r.fingerprint?.[k]))[0] || []; if (c >= Math.max(3, n * 0.6) && v !== 'left') same.push({ trait: k, value: v, count: c, say: say(v) }); }
  return { date, pages: n, rendered: seen, fires, same,
    habits: Object.entries(fires).filter(([id, c]) => c >= Math.max(2, n / 3) && RULE[id].family !== 'floor').map(([id]) => id),
    broken: Object.entries(fires).filter(([id, c]) => c >= 2 && RULE[id].family === 'floor').map(([id]) => id),
    quiet: n >= 6 ? rendered.filter((r) => !fires[r.id] && r.family !== 'floor').map((r) => r.id) : [] };
}
export const readCalibration = () => { try { return existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : null; } catch { return null; } };
export function saveCalibration(c) { const was = readCalibration(); writeFileSync(FILE, `${JSON.stringify({ ...c, before: was && { date: was.date, pages: was.pages, habits: was.habits, quiet: was.quiet } }, null, 2)}\n`); return was; }
export const age = (c, now = Date.now()) => Math.round((now - Date.parse(c.date)) / 864e5);

export function calibrationText(c, was) {
  const pct = (id) => `${c.fires[id]} of ${c.pages}`, out = [`Measured on ${c.pages} plain pages, ${c.date}.`];
  if (c.same.length) out.push('', 'Different subjects, same answer. This is the look to leave:', ...c.same.map((s) => `  - ${s.say} (${s.count} of ${c.pages})`));
  out.push('', c.habits.length ? 'Habits of this model. Watch these first:' : 'No tell came up often. This model is past the old defaults; trust it more, and judge by the page.', ...c.habits.map((id) => `  - ${id} (${pct(id)}): ${RULE[id].tell}`));
  if (c.broken.length) out.push('', 'Things it breaks for people:', ...c.broken.map((id) => `  - ${id} (${pct(id)}): ${RULE[id].fix}`));
  if (c.quiet.length) out.push('', `It no longer makes ${c.quiet.length} of the mistakes in the rule book. They are still checked, and no longer worth thinking about.`);
  if (was) { const gone = was.habits.filter((x) => !c.habits.includes(x)), fresh = c.habits.filter((x) => !was.habits.includes(x)); out.push('', `Since ${was.date}: ${gone.length ? `gone: ${gone.join(', ')}` : 'nothing gone'}; ${fresh.length ? `new: ${fresh.join(', ')}` : 'nothing new'}.`); }
  return out.join('\n');
}

export const readLessons = () => { try { const l = JSON.parse(readFileSync(LESSONS, 'utf8')); return Array.isArray(l) ? l : []; } catch { return []; } };
export function addLesson(text, { when = 'always', proof = '' } = {}) {
  const say = String(text || '').trim(); if (say.length < 12) throw new Error('Write the lesson as something to do next time, with its reason: "Keep the price beside the button: three people asked what it costs."');
  const l = readLessons(); if (l.some((x) => x.say.toLowerCase() === say.toLowerCase())) return l;
  l.unshift({ date: new Date().toISOString().slice(0, 10), say, when, ...(proof && { proof }) }); mkdirSync('.antislop', { recursive: true }); writeFileSync(LESSONS, `${JSON.stringify(l.slice(0, 60), null, 2)}\n`); return l;
}
export const dropLesson = (n) => { const l = readLessons(), [gone] = l.splice(n - 1, 1); if (!gone) throw new Error(`There is no lesson ${n}.`); writeFileSync(LESSONS, `${JSON.stringify(l, null, 2)}\n`); return gone; };

/** What the dealer should say before anything else, in this project, with this model. */
export function knownText(mode) {
  const c = readCalibration(), out = [], l = readLessons().filter((x) => x.when === 'always' || x.when === mode).slice(0, 12);
  if (l.length) out.push('Learned in this project (these beat the general advice):', ...l.map((x) => `  - ${x.say}`), '');
  if (c) { out.push(`Your own habits, measured on ${c.pages} plain pages, ${age(c)} days ago${age(c) > 120 ? '. Models change: measure again' : ''}:`, ...c.same.map((s) => `  - ${s.say}`), ...c.habits.slice(0, 8).map((id) => `  - ${RULE[id].tell}`)); if (!c.same.length && !c.habits.length) out.push('  - none of the known ones. If your own idea is stronger than every deal below, build yours.'); out.push(''); }
  return out.join('\n');
}
export const runName = (p) => basename(p).replace(/\.\w+$/, '');
