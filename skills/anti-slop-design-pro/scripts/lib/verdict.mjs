// Turns findings into two drift readings and one verdict. Shared by the static and rendered engines.
import { RULE } from './rules.mjs';

// One tell proves nothing: good sites carry a few. Tells matter when they cluster, so each family adds up
// on its own, every rule counting once however often it fires.
// `total` catches the page that is half one and half the other.
export const LIMIT = { default: 7, costume: 7, total: 10 };

export function verdict(findings, limit = LIMIT) {
  const open = findings.filter((f) => !f.waived);
  const ids = new Set(open.map((f) => f.id));
  const drift = { default: 0, costume: 0 };
  for (const id of ids) if (RULE[id].family !== 'floor') drift[RULE[id].family] += RULE[id].weight;
  const floor = [...ids].filter((id) => RULE[id].family === 'floor');
  drift.total = drift.default + drift.costume;
  const over = Object.keys(drift).filter((k) => drift[k] >= limit[k]);
  return { pass: floor.length === 0 && over.length === 0, floor, drift, limit, over };
}

export function report(findings, name, v = verdict(findings)) {
  const line = (f) => {
    const r = RULE[f.id];
    const at = f.line ? `:${f.line}` : '';
    const n = f.count > 1 ? ` (${f.count})` : '';
    return `  ${f.id}${n}${at}${f.view ? ` [${f.view}]` : ''}\n    ${r.tell}${f.sample ? `\n    found: ${f.sample}` : ''}\n    fix: ${r.fix}${r.earned ? `\n    fine if: ${r.earned}` : ''}`;
  };
  const out = [name];
  const live = findings.filter((f) => !f.waived);
  for (const fam of ['floor', 'default', 'costume']) {
    const hits = live.filter((f) => RULE[f.id].family === fam).sort((a, b) => RULE[b.id].weight - RULE[a.id].weight);
    if (hits.length) out.push(`\n${{ floor: 'Broken for someone (fix all)', default: 'Generated-default tells', costume: 'Anti-slop-costume tells' }[fam]}`, ...hits.map(line));
  }
  const waived = findings.filter((f) => f.waived);
  if (waived.length) out.push('\nAllowed on purpose', ...waived.map((f) => `  ${f.id}: ${f.waived}`));
  out.push(`\nDefault drift ${v.drift.default}/${v.limit.default}, costume drift ${v.drift.costume}/${v.limit.costume}, together ${v.drift.total}/${v.limit.total}, floor ${v.floor.length}. ${v.pass ? 'PASS' : 'FAIL'}`);
  if (v.pass && live.length) out.push('Passing is not praise: the tells above are still choices to defend or drop.');
  return out.join('\n');
}
