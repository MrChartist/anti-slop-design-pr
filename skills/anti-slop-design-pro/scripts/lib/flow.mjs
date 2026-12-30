// The way from “make me a website” to a finished one: eleven steps, each with a gate. What was learned has to arrive on the page, so every
// question people have and every decision taken is followed to the section that carries it. Nothing here judges taste; it only says what is missing.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readBrief, missing, subjectOf } from './ask.mjs';
import { readResearch } from './research.mjs';
import { detailFaults } from './details.mjs';
import { RESEARCHERS, coverage, partFaults, planFaults, readPlan, researchFile, startOf } from './plan.mjs';

const link = /https?:\/\/([^/\s),]+)/i, count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const text = (cwd, f) => (existsSync(join(cwd, f)) ? readFileSync(join(cwd, f), 'utf8').trim() : ''), when = (cwd, f) => (existsSync(join(cwd, f)) ? statSync(join(cwd, f)).mtimeMs : 0);

/** What the gathering still lacks before anybody may decide from it. */
export function collectFaults(r, cwd = process.cwd()) {
  if (!r) return ['Nothing is collected yet.'];
  const out = [], s = (k) => r.sections[k] || [], away = RESEARCHERS.filter((k) => !existsSync(join(cwd, researchFile(k))));
  if (away.length && away.length < RESEARCHERS.length) out.push(`Not back yet: ${away.join(', ')}.`);
  for (const k of ['Users', 'Uses', 'Questions, in order', 'What good ones do']) if (!s(k).length) out.push(`“${k}” is empty.`);
  const words = s('In their words').filter((l) => link.test(l)).length;
  if (words < 5) out.push(`${words ? `Only ${count(words, 'line')}` : 'Nothing'} in the words of real people. What the client told is known already; five lines or more from reviews, forums and questions say what it leaves out. Under “In their words”, each with its link.`);
  const seen = [...s('Looked at'), ...s('What good ones do')].filter((l) => link.test(l)), hosts = new Set(seen.map((l) => link.exec(l)[1].replace(/^www\./, ''))), same = seen.filter((l) => /same size/i.test(l)).length;
  if (hosts.size < 5) out.push(`${count(hosts.size, 'site')} looked at. Five, so that a habit can be told from an accident. Under “Looked at”, each with its link.`);
  if (same < 2) out.push(`${same ? 'Only one of them is' : 'None of them is'} of the same kind and size. A cruise line teaches little about a company with one boat. Write “same size” on the line.`);
  const ways = s('The way through').filter((l) => link.test(l)).length;
  if (ways < 3) out.push(`The main task was walked through on ${count(ways, 'site')}. Three: how a thing is used is seen by doing it, not by its picture. Under “The way through”, each with its link.`);
  return out;
}

/** Whether something was decided from it, and whether each decision says why and where it will be seen. */
export function decideFaults(r, p, cwd = process.cwd()) {
  const will = r?.sections['So we will'] || [], out = [];
  if (will.length < 3) out.push(`${will.length ? `Only ${count(will.length, 'decision')}` : 'Nothing is decided'} under “So we will”. Three to seven: “show the last boat back before the price, because people fear being stranded (home/first)”.`);
  will.forEach((l, i) => { if (!/\bbecause\b/i.test(l)) out.push(`Decision ${i + 1} does not say because of what: “${l.slice(0, 70)}”. If it is taste, say “because we like it”.`); });
  if (p) will.forEach((l, i) => { const at = [...l.matchAll(/\b[a-z0-9][\w-]*\/[a-z0-9][\w-]*\b/g)].map((m) => m[0]).filter((n) => !/https?:/.test(l.slice(Math.max(0, l.indexOf(n) - 40), l.indexOf(n)))); if (!at.some((n) => p.parts.some((x) => x.name === n))) out.push(`Decision ${i + 1} names no section that is in the outline: where will it be seen?`); });
  if (!text(cwd, '.antislop/plain.txt')) out.push('.antislop/plain.txt is missing: the first screen as five to ten plain facts, one a line, in the order a stranger needs them.');
  return out;
}

const marks = (t) => [...t.matchAll(/\b(clear|own|now|made|works|brief|live|ship)\b[^\d\n]{0,12}(10|[1-9])\b/gi)].map((m) => [m[1].toLowerCase(), Number(m[2])]);

/** [{ id, name, who, done, faults, run }] in order; the first one not done is where you are. */
export function readFlow(cwd = process.cwd()) {
  const b = readBrief(cwd), r = readResearch(cwd), p = readPlan(cwd), own = p?.parts || [], open = own.filter((s) => !s.built), made = Math.max(0, ...own.filter((s) => s.built).map((s) => when(cwd, s.file)));
  const read = text(cwd, '.antislop/read.md'), low = marks(read).filter(([, n]) => n <= 7), late = (f) => when(cwd, f) && made > when(cwd, f) + 1000, all = p ? planFaults(p, r) : [], idea = all.filter((f) => /idea|everyone:|must:/i.test(f)), rest = all.filter((f) => !idea.includes(f));
  const step = (id, name, who, faults, run) => ({ id, name, who, faults, done: !faults.length, run });
  return [
    step('ask', 'Ask', 'you, one message', b ? missing(b).filter((q) => q.key !== 'what' || !p?.subject).map((q) => q.ask) : ['Nobody has asked yet what it is, who comes and which looks they love.'], 'antislop ask "<what they said>"'),
    step('collect', 'Collect', `${RESEARCHERS.length} small models at once`, collectFaults(r, cwd), 'antislop plan give research'),
    step('decide', 'Decide', 'you, the strongest model', decideFaults(r, null, cwd), 'antislop research   then write “So we will” into .antislop/research.md'),
    step('idea', 'Idea', 'you', p ? idea : ['No idea is written down.'], 'antislop plan new "<subject>" --pages home   then fill in everyone:, idea: and must:   (references/idea.md)'),
    step('outline', 'Outline', 'you', p ? [...rest, ...(will(r) ? decideFaults(r, p, cwd).filter((f) => /names no section/.test(f)) : []), ...(p.tokens && !existsSync(join(cwd, p.tokens)) ? [`${p.tokens} is missing: antislop direct … --css 1 > ${p.tokens}`] : [])] : ['There is no outline.'], 'antislop plan'),
    step('parts', 'Parts', 'a small model looks, you choose', p ? partFaults(p) : ['There is no outline.'], 'antislop plan parts   (or hand it out: antislop plan give parts)'),
    step('build', 'Build', 'first screen you, the rest a middle model', !p ? ['Nothing to build from.'] : open.length ? [`${open.length} of ${own.length} sections open: ${open.slice(0, 6).map((s) => s.name).join(', ')}${open.length > 6 ? ' …' : ''}.`] : [], p ? 'antislop plan give home' : 'antislop plan'),
    step('check', 'Check', 'the tools, then a small model', !text(cwd, '.antislop/checked.md') ? ['Nobody has gone through the finished site.'] : late('.antislop/checked.md') ? ['It was changed after it was checked.'] : [], 'antislop plan give check'),
    step('details', 'Details', 'a strong model marks, a middle one mends', open.length || !own.length ? ['Nothing is made yet.'] : detailFaults(cwd), 'antislop plan give details   then   antislop plan give mend   (three times)'),
    step('read', 'Read', 'a strong model that knows nothing of it', !read ? ['Nobody has seen it for the first time yet.'] : low.length ? [`Marked ${low.map(([k, n]) => `${k} ${n}`).join(', ')}. Mend the cause, then the same reader scores the repairs.`] : [], 'antislop plan give read'),
    step('keep', 'Keep', 'a middle model', own.some((s) => s.built) ? own.filter((s) => s.built && startOf(s).how === 'new' && !s.kept).map((s) => `${s.name} was made new. Good enough for next time? Make it a part, try it, keep it. Or say “kept: no, because …”.`) : ['Nothing is made yet.'], 'antislop component try <file>   then   antislop component keep <file>'),
  ];
}
const will = (r) => r?.sections['So we will']?.length;

export function flowText(steps, cwd = process.cwd()) {
  const now = steps.findIndex((s) => !s.done), p = readPlan(cwd), r = readResearch(cwd), subject = p?.subject || subjectOf(readBrief(cwd)), at = steps[now], on = p && r ? coverage(p, r) : [];
  return [subject || 'A new website', '', ...steps.map((s, i) => `  ${s.done ? 'done' : i === now ? 'NOW ' : '    '}  ${i + 1} ${s.name.padEnd(8)} ${s.who}`), '',
    ...(at ? [`${at.name}. Before the next step:`, ...at.faults.slice(0, 9).map((f) => `  - ${f}`), ...(at.faults.length > 9 ? [`  - and ${at.faults.length - 9} more`] : []), '', `Next: ${at.run}`] : ['All eleven steps are done. Hand it over, and say what is still open.']),
    ...(on.length && now > 3 ? ['', 'What people ask, and where it is answered:', ...on.map((c) => `  ${c.id.padEnd(4)}${c.text.slice(0, 74).padEnd(76)}${c.where.join(', ') || 'nowhere'}`)] : []),
    ...(now >= 0 && now < 3 ? ['', 'For a repair or one more section none of this is needed. A small thing takes minutes for steps 1 to 6, not none.'] : [])].join('\n');
}
