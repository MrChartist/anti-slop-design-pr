// Reads tools/list.txt: every part a website or an app can need, in groups. The list and the guide are both built from it.
import { readFileSync } from 'node:fs';
export const groups = () => { const G = [];
  for (const l of readFileSync(new URL('list.txt', import.meta.url), 'utf8').split('\n')) {
    if (l.startsWith('## ')) { const [head, anchor, nav, lead] = l.slice(3).split(' | '), [, code, name] = /^(\w+)\. (.+)$/.exec(head); G.push({ code, name, anchor, nav, lead, rows: [] }); } else if (l && !l.startsWith('#')) {
      const [name, kinds = '', ids = ''] = l.split('|').map((x) => x.trim()), list = ids.split(/[ ,]+/).filter(Boolean);
      G.at(-1).rows.push({ name, kinds, ids: list.map((i) => i.replace('*', '')), state: !list.length ? 'to make' : list.every((i) => i[0] === '*') ? 'finished' : 'works, new finish next' });
    }
  } return G; };
