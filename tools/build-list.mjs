// The list of everything a site or an app is made of. The lines are in tools/list.txt.
//   node tools/build-list.mjs    writes docs/COMPONENTS.md
// A part that is on no line stops the build, and so does a line that names a part that is not there.
import { readFileSync, writeFileSync } from 'node:fs';
import { components } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

const G = [];
for (const l of readFileSync(new URL('list.txt', import.meta.url), 'utf8').split('\n')) {
  if (l.startsWith('## ')) { const [, code, name] = /^## (\w+)\. (.+)$/.exec(l); G.push({ code, name, rows: [] }); } else if (l && !l.startsWith('#')) {
    const [name, kinds = '', ids = ''] = l.split('|').map((x) => x.trim()), list = ids.split(/[ ,]+/).filter(Boolean);
    G.at(-1).rows.push({ name, kinds, ids: list.map((i) => i.replace('*', '')), state: !list.length ? 'to make' : list.every((i) => i[0] === '*') ? 'finished' : 'works, new finish next' });
  }
}
const all = G.flatMap((g) => g.rows), have = new Set(components().map((c) => c.id)), listed = new Set(all.flatMap((r) => r.ids));
const lost = [...have].filter((id) => !listed.has(id)), wrong = [...listed].filter((id) => !have.has(id));
if (lost.length || wrong.length) { console.error(`tools/list.txt: ${lost.length ? `on no line: ${lost.join(', ')}. ` : ''}${wrong.length ? `no such part: ${wrong.join(', ')}` : ''}`); process.exit(1); }
const n = (s) => all.filter((r) => r.state === s).length;
const text = `# Every part of a website or an app

**${all.length} parts in ${G.length} groups.** ${n('finished')} finished, ${n('works, new finish next')} work and get the new finish next, ${n('to make')} still to make. Each has a number, so "do B5" is enough.

The new finish: glass over real pictures, soft touch, one light, big smooth corners, quiet type. \`antislop component <id>\` prints a part that is made; all of them, working, are in \`docs/guide.html\`. The lines are in \`tools/list.txt\`.

${G.map((g) => `## ${g.code}. ${g.name}\n\n| No. | Part | Kinds and states | Now | Id |\n|---|---|---|---|---|\n${g.rows.map((r, i) => `| ${g.code}${i + 1} | ${r.name} | ${r.kinds} | ${r.state} | ${r.ids.map((x) => `\`${x}\``).join(' ')} |`).join('\n')}`).join('\n\n')}
`;
const to = new URL('../docs/COMPONENTS.md', import.meta.url); let was = ''; try { was = readFileSync(to, 'utf8'); } catch { /* first build */ }
if (was !== text) { if (process.argv.includes('--check')) { console.error('docs/COMPONENTS.md is out of date: npm run build'); process.exitCode = 1; } else { writeFileSync(to, text); console.log(`wrote docs/COMPONENTS.md, ${all.length} parts in ${G.length} groups`); } }
