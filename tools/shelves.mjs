// The parts as the site shows them: each once, in the first group of the list that names it. The guide, its pictures and the pages for each kind are all built from this.
import { groups } from './list.mjs';
import { components } from '../skills/anti-slop-design-pro/scripts/lib/components.mjs';

export const shelves = () => {
  const have = new Set(components().map((c) => c.id)), shown = new Set();
  return groups().map((g) => ({ id: g.anchor, name: g.name.split(':')[0].split(', or')[0], say: g.lead, nav: g.nav, ids: [...new Set(g.rows.flatMap((r) => r.ids))].filter((id) => have.has(id) && !shown.has(id) && shown.add(id)) })).filter((g) => g.ids.length);
};
