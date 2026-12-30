// Results as text, shared by the command line and the MCP server.
import { strangerText } from './stranger.mjs';
import { MODES } from './direct.mjs';
import { report } from './verdict.mjs';
import { heroesFor } from './heroes.mjs';
import { marketText } from './market.mjs';
import { isService, SERVICE_NOTE } from './uses.mjs';
import { mannerText } from './manner.mjs';

export function directText(r) {
  const h = r.house, house = h ? [`House: ${h.name} (${h.how}${h.recoloured ? ', in your colour' : ''})`, `  known for: ${h.known}`, `  motion: ${h.moves}`, '  do instead of copying:', ...h.better.map((x) => `    - ${x}`), `  never take: ${h.never}`, ''] : [];
  const out = [`Mode: ${r.mode}. ${MODES[r.mode]}`, '', ...(r.manner ? [`The type of website decides the manner: ${mannerText(r.manner)}`, ''] : []), ...(isService(r.subject || '') ? [SERVICE_NOTE, 'From the directions below take type and colours only. The way the page is arranged stays the one people know.', ''] : []), ...(r.use ? [`This is a ${r.use.name.toLowerCase()} (antislop use ${r.use.id}). The first screen owes them: ${r.use.first}.`, `Any of these must fit inside that. The look to leave: ${r.use.leave}`, ...(r.mode !== 'operate' && heroesFor(r.use.id).length ? [`First screens that suit it: ${heroesFor(r.use.id).map((x) => `${x.name.toLowerCase()} (${x.id})`).join('; ')}. antislop hero <id>; a real picture: antislop pictures "…"`] : []), ''] : []), ...(Object.keys(r.lent || {}).length ? [`From your references: ${Object.entries(r.lent).map(([p, id]) => `${p} from ${id}`).join(', ')}. Take the idea, never the page.`, ''] : []), ...(r.market ? [...marketText(r.market.land), ''] : []), ...house, 'The page this subject always gets (do not build it, and do not build its mirror image):', ...r.rut.map((x) => `  - ${x}`)];
  for (const d of r.directions) out.push('', h ? `${d.n}. ${d.composition.name}` : `${d.n}. ${d.voice.display} on ${d.ground.name}, ${d.composition.name}`,
    ...(h ? [] : [`   type         ${d.voice.id}: ${d.voice.says}. Body: ${d.voice.body}`, `   ground       ${d.ground.says} Hue ${d.ground.hue} (${d.ground.hueName}), accent ${d.ground.accentHue}`, ...(d.voice.loose?.length ? [`                note: digits in ${d.voice.loose.join(' and ')} do not line up in columns; set tables in ${d.voice.loose.includes(d.voice.body) ? 'another face' : d.voice.body}`] : []), ...(d.ground.moved || []).map((x) => `                note: ${x}`)]),
    `   colours      ${d.colours.id === 'house' ? '' : `${d.colours.id}: `}${d.colours.says} ${d.colours.set.map((c, i) => `${i + 1} ${c.name} ${c.fill}${c.job ? ` for ${c.job}` : ''}`).join('; ')}`,
    `   first screen ${d.composition.id}: ${d.composition.says}`, `                on a phone: ${d.composition.phone}`, `                fails when: ${d.composition.failsWhen}`, `   one move     ${d.move.id}: ${d.move.says}`, `                fails when: ${d.move.failsWhen}`, ...(h ? [] : [`   motion       ${d.motion.id}: ${d.motion.says}`, `   shape        ${d.shape.id}`]), `   buttons      ${d.make.id}: ${d.make.says} antislop buttons ${d.make.id}`, `   to keep it   ${h ? `--house ${h.id} --pin ` : `--pin voice=${d.voice.id},ground=${d.ground.id},`}composition=${d.composition.id},move=${d.move.id}${h ? '' : `,make=${d.make.id}`}${d.colours.id === 'house' ? '' : `,colours=${d.colours.id}`}${h && !h.recoloured ? '' : `,hue=${d.ground.hue}`}${h ? '' : `,accent=${d.ground.accentHue}`}`);
  out.push('', 'Before building:', ...r.makeItTheirs.map((x) => `  - ${x}`));
  return out.join('\n');
}

const drift = (v) => `Default drift ${v.drift.default}/${v.limit.default}, costume drift ${v.drift.costume}/${v.limit.costume}, together ${v.drift.total}/${v.limit.total}, floor ${v.floor.length}. ${v.pass ? 'PASS' : 'FAIL'}`;

export function lintText(r, n) {
  const files = r.results.filter((x) => x.findings.length).map((x) => report(x.findings, x.file, r.verdict).split('\nDefault drift')[0].trimEnd());
  return [...files, `${n} file${n > 1 ? 's' : ''}. ${drift(r.verdict)}`, 'Nothing was rendered. Open the page (look) before saying it looks right.'].join('\n\n');
}

export function lookText(r, name, v) {
  const f = r.fingerprint, b = r.boldness;
  return `${report(r.findings, name, v)}${r.faults?.length ? `\n\nUnfinished (look at each one; fix it or know why it stays):\n${r.faults.map((x) => `  - ${x}`).join('\n')}` : ''}\n\nReads as: ${f.ground} page, ${f.display ? `${f.display} headline at ${f.headline}px` : 'no headline found'}, ${f.hue === 'none' ? 'no strong colour' : f.hue}, ${f.hero} aligned.\nLargest type is ${b.typeRatio}x the text. Colour covers ${Math.round(b.colourShare * 100)}% of the page.${r.stranger ? `\n\n${strangerText(r.stranger)}` : ''}${b.thin.length >= 2 ? `\n\nPossibly dull (a persuade or experience page should answer this; a tool or an article may not need to):\n${b.thin.map((x) => `  - ${x}`).join('\n')}` : ''}${r.shots.length ? `\n\nLook at these before acting on the report:\n  ${r.shots.join('\n  ')}` : ''}`;
}

export const stressText = (r) => r.map((c) => `${c.broken.length ? 'BROKEN' : 'holds '}  ${c.name}${c.broken.map((b) => `\n          ${b}`).join('')}`).join('\n');
