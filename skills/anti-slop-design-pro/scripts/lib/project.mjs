// Files, config and the design log. Everything that touches the disk is here, so the hosted server can leave it out.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { EXT, lintSource } from './lint.mjs';
import { RULE } from './rules.mjs';
import { LIMIT, verdict } from './verdict.mjs';

const SKIP = new Set(['node_modules', '.git', 'dist', 'build', 'out', 'coverage', 'vendor', '.next', '.nuxt', '.svelte-kit', '.astro', '.antislop', '.claude', '.agents', '.cursor', 'anti-slop-design-pro']);

export function readConfig(cwd = process.cwd()) {
  const p = join(cwd, 'antislop.json');
  if (!existsSync(p)) return { allow: {}, ignore: [], limit: LIMIT };
  let c; try { c = JSON.parse(readFileSync(p, 'utf8')); } catch (e) { throw new Error(`antislop.json is not valid JSON: ${e.message}`); }
  for (const id of Object.keys(c.allow || {})) if (!RULE[id]) throw new Error(`antislop.json allows "${id}", which is not a rule. Run \`antislop rules\` for the list.`);
  return { allow: c.allow || {}, ignore: c.ignore || [], limit: { ...LIMIT, ...(c.limit || {}) } };
}

export function collect(paths, ignore = []) {
  const out = [];
  const walk = (p) => {
    const st = statSync(p, { throwIfNoEntry: false });
    if (!st) throw new Error(`Nothing at ${p}`);
    if (st.isDirectory()) { for (const n of readdirSync(p).sort()) if (!SKIP.has(n) && !ignore.some((i) => join(p, n).includes(i))) { const q = join(p, n); if (statSync(q).isDirectory() || EXT.test(n)) walk(q); } } else out.push(p);
  };
  paths.forEach((p) => walk(p));
  return out.filter((p) => !/\.(?:test|spec|stories)\.|\.min\./.test(p));
}

/** Lints a set of files as one product: a rule that one file answers for the others is dropped from them. */
export function lintFiles(files, config = readConfig()) {
  const src = files.map((f) => [f, readFileSync(f, 'utf8')]);
  const every = src.map(([, s]) => s).join('\n');
  const answered = new Set([/prefers-reduced-motion|motion-(?:reduce|safe):|useReducedMotion/.test(every) && 'no-reduced-motion', /:focus-visible\s*[,{]|focus-visible:(?:ring|outline)/.test(every) && 'focus-removed'].filter(Boolean));
  const results = src.map(([file, s]) => ({ file: relative(process.cwd(), resolve(file)), findings: lintSource(s, file, { config }).filter((f) => files.length === 1 || !answered.has(f.id)) }));
  return { results, verdict: verdict(results.flatMap((r) => r.findings), config.limit) };
}

const LOG = (cwd) => join(cwd, '.antislop', 'log.json');
export function readLog(cwd = process.cwd()) {
  try { const l = JSON.parse(readFileSync(LOG(cwd), 'utf8')); return Array.isArray(l) ? l : []; } catch { return []; }
}
const KEYS = ['voice', 'ground', 'colours', 'composition', 'move', 'motion', 'shape', 'make', 'hue', 'why'];
export function addLog(entry, cwd = process.cwd()) {
  const e = { date: new Date().toISOString().slice(0, 10), page: String(entry.page || 'untitled') };
  for (const k of KEYS) if (entry[k] !== undefined && entry[k] !== '') e[k] = k === 'hue' ? Number(entry[k]) : String(entry[k]);
  const log = [e, ...readLog(cwd)].slice(0, 40);
  mkdirSync(dirname(LOG(cwd)), { recursive: true }); writeFileSync(LOG(cwd), JSON.stringify(log, null, 2) + '\n');
  return e;
}
