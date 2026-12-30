// The project's own research: who uses this, for what, and what good ones do. Kept in one file so every later page starts from it.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const RESEARCH = '.antislop/research.md';
const NEED = ['Users', 'Uses', 'Questions, in order', 'What good ones do', 'So we will'];
const at = (cwd) => join(cwd, RESEARCH);

/** Null when there is no file. Otherwise its sections, which needed ones are still empty, and how much of it is guesswork. */
export function readResearch(cwd = process.cwd()) {
  const dir = join(cwd, '.antislop/research'), from = [at(cwd), ...(existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => join(dir, f)) : [])].filter((f) => existsSync(f)); if (!from.length) return null; // what gatherers brought lies beside it, a file each
  const sections = {}; let now = null;
  for (const l of from.map((f) => readFileSync(f, 'utf8')).join('\n').replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) { const h = /^##\s+(.+?)[.:]?\s*$/.exec(l); if (h) sections[now = NEED.find((n) => n.toLowerCase().startsWith(h[1].toLowerCase())) || h[1]] ??= []; else if (now && l.trim()) sections[now].push(l.trim().replace(/^[-*]\s+/, '')); }
  const lines = Object.entries(sections).filter(([k]) => !/^(?:So we will|Not known)$/.test(k)).flatMap(([, v]) => v);
  return { sections, empty: NEED.filter((k) => !sections[k]?.length), lines: lines.length, assumed: lines.filter((l) => /\(assumed\)/i.test(l)).length, bare: lines.filter((l) => !/https?:\/\/|\((?:assumed|told|from|seen)\b/i.test(l)).length };
}

export function startResearch(template, cwd = process.cwd()) {
  if (existsSync(at(cwd))) return false;
  mkdirSync(dirname(at(cwd)), { recursive: true }); writeFileSync(at(cwd), template); return true;
}

const HOW = `Do this before designing, in this order:
  1. Ask, or read the project: who comes, and to do what?
  2. Look at five or more real, current examples of the same use. Open them; do not work from memory.
  3. Search for tested findings about this kind of page or task.
  4. Write down what follows. Mark guesses (assumed). A cheaper model can gather; decide yourself.`;

export function researchText(r) {
  if (!r) return `No research for this project yet.\n\n${HOW}`;
  const say = Object.entries(r.sections).filter(([, v]) => v.length).map(([k, v]) => `${k}\n${v.map((l) => `  - ${l}`).join('\n')}`).join('\n\n');
  const doubt = [r.empty.length && `Still empty: ${r.empty.join('; ')}.`, r.assumed && `${r.assumed} of ${r.lines} lines are assumptions. Check the ones the design depends on.`, r.bare && `${r.bare} line${r.bare > 1 ? 's do' : ' does'} not say where ${r.bare > 1 ? 'they come' : 'it comes'} from.`].filter(Boolean);
  return `${say || 'The file is there but empty.'}${doubt.length ? `\n\n${doubt.join('\n')}` : ''}${r.empty.length ? `\n\n${HOW}` : ''}`;
}

/** The few lines worth repeating above every deal. */
export function researchBrief(r) {
  if (!r || r.empty.includes('Users') || r.empty.includes('Uses')) return `Research first: ${r ? `${RESEARCH} does not say yet who uses this and for what` : 'nothing is known yet about who uses this and for what'}. Run \`antislop research\` and fill it in, then deal again. A direction chosen before that is a guess.\n\n`;
  return `For: ${r.sections.Users[0]}\nTo: ${r.sections.Uses[0]}\n${r.sections['So we will']?.length ? `Decided: ${r.sections['So we will'].slice(0, 5).join(' | ')}\n` : ''}(from ${RESEARCH}; a direction that serves this badly is out, however good it looks)\n\n`;
}
