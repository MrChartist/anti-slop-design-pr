// What lint found, in the forms a code host reads, and only what a change added.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { lintSource } from './lint.mjs';
import { RULE } from './rules.mjs';
import { verdict } from './verdict.mjs';

/** Drops everything that was there before. Old pages are not this change's fault, and a check that blames them gets switched off. */
export function onlyNew(r, base, config, cwd = process.cwd()) {
  const git = (...a) => execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64e6 });
  let from; try { from = git('merge-base', 'HEAD', base).trim(); } catch { try { from = git('rev-parse', '--verify', `${base}^{commit}`).trim(); } catch { throw new Error(`git does not know "${base}" here. In a workflow, check out with fetch-depth: 0.`); } }
  const root = git('rev-parse', '--show-toplevel').trim();
  const results = r.results.map((x) => {
    let was = ''; try { was = git('show', `${from}:${relative(root, resolve(cwd, x.file)).replaceAll('\\', '/')}`); } catch { return x; } // a new file: all of it is new
    const old = Object.fromEntries(lintSource(was, x.file, { config }).map((f) => [f.id, f.count || 1]));
    // The finding names the first place it occurs; the reader wants the place this change made.
    const now = readFileSync(resolve(cwd, x.file), 'utf8').split('\n'), added = []; try { for (const m of git('diff', '-U0', from, '--', resolve(cwd, x.file)).matchAll(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/gm)) for (let i = 0; i < Number(m[2] ?? 1); i++) added.push(Number(m[1]) + i); } catch { /* the first place will do */ }
    const spot = (f) => (added.includes(f.line) || !added.length ? f.line : added.find((n) => (f.samples || []).some((q) => { const w = String(q).replace(/^\S+ (?=\S*\()/, '').slice(0, 24); return w.length > 2 && now[n - 1]?.includes(w); })) || added[0]);
    return { ...x, findings: x.findings.filter((f) => (f.count || 1) > (old[f.id] || 0)).map((f) => ({ ...f, line: spot(f) })) };
  });
  return { results, verdict: verdict(results.flatMap((x) => x.findings), config.limit), since: base };
}

const list = (r) => r.results.flatMap((x) => x.findings.filter((f) => !f.waived).map((f) => ({ ...f, file: x.file.replaceAll('\\', '/'), rule: RULE[f.id], floor: RULE[f.id].family === 'floor' })));
const esc = (s) => String(s).replace(/%/g, '%25').replace(/\r?\n/g, '%0A');

/** Lines GitHub turns into notes beside the code. Only the floor is an error; a tell is a question. */
export const githubText = (r) => list(r).map((f) => `::${f.floor ? 'error' : 'warning'} file=${esc(f.file).replace(/[:,]/g, encodeURIComponent)},line=${f.line || 1},title=${esc(f.id).replace(/[:,]/g, encodeURIComponent)}::${esc(`${f.rule.why} ${f.rule.fix}`)}`).join('\n');

export function sarif(r, version = '1') {
  const all = list(r), ids = [...new Set(all.map((f) => f.id))];
  return { $schema: 'https://json.schemastore.org/sarif-2.1.0.json', version: '2.1.0', runs: [{ tool: { driver: { name: 'On Purpose', version, informationUri: 'https://github.com/MrChartist/anti-slop-design-pr', rules: ids.map((id) => ({ id, shortDescription: { text: RULE[id].tell }, fullDescription: { text: RULE[id].why }, help: { text: RULE[id].fix } })) } },
    results: all.map((f) => ({ ruleId: f.id, level: f.floor ? 'error' : 'warning', message: { text: `${RULE[f.id].tell}. ${RULE[f.id].fix}` }, locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line || 1 } } }] })) }] };
}
