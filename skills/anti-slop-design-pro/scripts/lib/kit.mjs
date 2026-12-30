// `init`: drops the kit into a project as an asset, for whichever agents it uses.
// init() writes the parts it is told to; serve() writes what each named assistant reads, from the table in assistants.mjs.
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASSISTANTS, HOOK_SCRIPT, IDS, SERVER, SHAPES, assistant } from './assistants.mjs';

export const SKILL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const asset = (n) => readFileSync(join(SKILL_DIR, 'assets', n), 'utf8');
const OPEN = '<!-- anti-slop-design-pro:start -->', CLOSE = '<!-- anti-slop-design-pro:end -->';
export const PARTS = ['skill', 'agents', 'cursor', 'codex', 'ci', 'config'];

/** Takes files out of a renewed copy that the kit once had and has since dropped: only the names in assets/gone.txt. */
function sweep(copy) {
  let n = 0; for (const f of asset('gone.txt').split('\n')) if (/^[\w./-]+$/.test(f) && !f.includes('..') && existsSync(join(copy, f)) && !existsSync(join(SKILL_DIR, f))) { rmSync(join(copy, f)); n++; }
  return n ? `, ${n} dropped part${n > 1 ? "s" : ""} taken out` : '';
}

/** Puts our block into a text file, or renews it. Everything else in the file stays. */
function mark(p, body) {
  const block = `${OPEN}\n${body}\n${CLOSE}`, was = existsSync(p) ? readFileSync(p, 'utf8') : '';
  const next = was.includes(OPEN) && was.includes(CLOSE) ? was.slice(0, was.indexOf(OPEN)) + block + was.slice(was.indexOf(CLOSE) + CLOSE.length) : `${was.trimEnd()}${was.trim() ? '\n\n' : ''}${block}\n`;
  if (next !== was) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, next); } return { was, same: next === was };
}

export function init(cwd = process.cwd(), parts = ['skill', 'agents', 'config']) {
  const bad = parts.filter((p) => !PARTS.includes(p)); if (bad.length) throw new Error(`Unknown part "${bad[0]}". Use: ${PARTS.join(', ')}.`);
  const done = [];
  const put = (rel, text, { keep = true } = {}) => {
    const p = join(cwd, rel);
    if (keep && existsSync(p)) { done.push(`kept     ${rel} (already there)`); return; }
    mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); done.push(`wrote    ${rel}`);
  };
  if (parts.includes('skill')) {
    const to = join(cwd, '.claude/skills/anti-slop-design-pro');
    if (resolve(to) === SKILL_DIR || SKILL_DIR.startsWith(resolve(to) + sep)) done.push('kept     .claude/skills/anti-slop-design-pro (this copy)');
    else { cpSync(SKILL_DIR, to, { recursive: true, filter: (s) => !/node_modules|\.antislop/.test(s.slice(SKILL_DIR.length)) }); done.push(`wrote    .claude/skills/anti-slop-design-pro/${sweep(to)}`); }
    const more = join(SKILL_DIR, '../anti-slop-improve'), at = join(cwd, '.claude/skills/anti-slop-improve'); if (existsSync(more) && resolve(more) !== resolve(at)) { cpSync(more, at, { recursive: true }); done.push('wrote    .claude/skills/anti-slop-improve/'); }
  }
  if (parts.includes('agents')) {
    const { was } = mark(join(cwd, 'AGENTS.md'), asset('agents.md').trim()); done.push(`${was ? 'updated ' : 'wrote   '} AGENTS.md`);
  }
  if (parts.includes('cursor')) put('.cursor/rules/anti-slop-design-pro.mdc', `---\ndescription: Direction and checks for anything a person will look at\nglobs: ["**/*.html","**/*.css","**/*.tsx","**/*.jsx","**/*.vue","**/*.svelte","**/*.astro"]\nalwaysApply: false\n---\n\n${asset('agents.md').trim()}\n`);
  if (parts.includes('codex')) {
    if (!existsSync(join(cwd, '.claude/skills/anti-slop-design-pro/scripts/after-edit.mjs')) && !parts.includes('skill')) done.push('missing  .claude/skills/anti-slop-design-pro: the check needs it, so run init skill as well');
    put('.codex/hooks.json', `${JSON.stringify({ hooks: { PostToolUse: [{ matcher: 'Edit|Write', hooks: [{ type: 'command', command: 'node "$(git rev-parse --show-toplevel)/.claude/skills/anti-slop-design-pro/scripts/after-edit.mjs"', timeout: 10 }] }] } }, null, 2)}\n`); done.push('then     type /hooks in Codex and trust it: Codex skips a new hook until you do');
  }
  if (parts.includes('ci')) put('.github/workflows/anti-slop.yml', asset('ci.yml'));
  if (parts.includes('config')) put('antislop.json', asset('antislop.json'));
  return done;
}

/** The four workers (gatherer, builder, checker, reader), knowing where the skill lies. */
export const workers = (skill, from = SKILL_DIR) => (existsSync(join(from, 'assets/workers')) ? readdirSync(join(from, 'assets/workers')) : []).sort().map((f) => [f.slice(0, -3), readFileSync(join(from, 'assets/workers', f), 'utf8').replaceAll('@SKILL@', skill)]);

const NAME = 'anti-slop-design-pro', OURS = [NAME, 'anti-slop-improve'];
const isMap = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const dig = (v, at) => at.reduce((o, k) => (isMap(o) ? o[k] : undefined), v);
const nest = (at, v) => at.reduceRight((o, k) => ({ [k]: o }), v);
const real = (p) => { try { return realpathSync(p); } catch { return resolve(p); } };

/** Reads JSON. `plain` is false when it has comments or trailing commas, which writing it back would lose. */
function parse(text) {
  const t = text.replace(/^\uFEFF/, ''); if (!t.trim()) return { value: {}, plain: true };
  try { return { value: JSON.parse(t), plain: true }; } catch { /* perhaps JSON with comments */ }
  const bare = t.replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (m) => (m[0] === '"' ? m : ' ')).replace(/"(?:\\.|[^"\\])*"|,(?=\s*[}\]])/g, (m) => (m[0] === '"' ? m : ''));
  try { return { value: JSON.parse(bare), plain: false }; } catch { return { value: undefined, plain: false }; }
}
const load = (p) => (existsSync(p) ? parse(readFileSync(p, 'utf8')).value : undefined);

/** Something in the project that is not only our own skill folder. */
function theirs(p) {
  if (!existsSync(p)) return false; if (!statSync(p).isDirectory()) return true;
  return readdirSync(p).some((n) => (n === 'skills' ? readdirSync(join(p, n)).some((s) => !OURS.includes(s) && s[0] !== '.') : n !== '.DS_Store'));
}

/** Which assistants this project already uses, and what showed it. */
export const detect = (cwd = process.cwd()) => ASSISTANTS.map((a) => ({ id: a.id, name: a.name, by: a.marks.find((m) => { try { return theirs(join(cwd, m)); } catch { return false; } }) })).filter((a) => a.by);

/** Writes what each named assistant reads: one copy of the skill, the instructions, the MCP server and the check after each edit. */
export function serve(cwd = process.cwd(), names = []) {
  const list = [...new Set(names.map((n) => { const a = assistant(n.toLowerCase()); if (!a) throw new Error(`Unknown assistant "${n}". Known: ${IDS.join(', ')}.`); return a; }))];
  if (!list.length) throw new Error(`Name at least one assistant. Known: ${IDS.join(', ')}.`);
  const done = [], then = new Set(), say = (what, rel, more = '') => { const line = `${what.padEnd(8)} ${rel}${more && ` (${more})`}`; if (!done.includes(line)) done.push(line); };
  const at = (rel) => join(cwd, rel), here = (rel) => existsSync(at(rel)), indent = (t) => t.trimEnd().replace(/^/gm, '           '), paste = (rel, why, what) => { done.push(`left     ${rel} alone: ${why}. Put this into it yourself:\n${indent(what)}`); };

  // The skill: where a full copy already is, else where most of these look. Any other folder they need gets a page that points at it.
  const reads = list.map((a) => a.skills || []), folders = [...new Set(['.agents/skills', '.claude/skills', ...reads.flat()])], full = (f) => here(`${f}/${HOOK_SCRIPT}`);
  const votes = (f) => reads.filter((r) => r.includes(f)).length, linked = (f) => lstatSync(at(`${f}/${NAME}`)).isSymbolicLink() || lstatSync(at(f)).isSymbolicLink();
  const home = folders.find((f) => full(f) && real(at(`${f}/${NAME}`)) === real(SKILL_DIR)) || folders.find((f) => full(f) && !linked(f)) || folders.find(full) || (reads.flat().length ? folders.reduce((a, b) => (votes(b) > votes(a) ? b : a)) : '.agents/skills');
  const last = new Map(workers(`${home}/${NAME}`, at(`${home}/${NAME}`))); // the workers as the copy before this one wrote them
  for (const [name, from] of [[NAME, SKILL_DIR], ['anti-slop-improve', join(SKILL_DIR, '../anti-slop-improve')]]) {
    const rel = `${home}/${name}`; if (!existsSync(from)) continue;
    if (real(at(rel)) === real(from)) { say('kept', rel, 'this copy'); continue; }
    const had = here(rel); cpSync(from, had ? real(at(rel)) : at(rel), { recursive: true, filter: (s) => !/node_modules|\.antislop/.test(s.slice(from.length)) }); say(had ? 'renewed' : 'wrote', `${rel}/`, had && name === NAME ? sweep(real(at(rel))).slice(2) : '');
  }
  const head = readFileSync(join(SKILL_DIR, 'SKILL.md'), 'utf8').match(/^---\n[\s\S]*?\n---\n/)[0];
  const pointer = `${head}\n${OPEN}\nThis project keeps one copy of the skill. Read \`${home}/${NAME}/SKILL.md\`, from the root of the project, and follow it. Every path in it starts in that folder, and the \`anti-slop-improve\` skill lies beside it.\n${CLOSE}\n`;
  for (const r of reads) {
    if (!r.length || r.includes(home)) continue; const rel = `${r[0]}/${NAME}/SKILL.md`, was = here(rel) ? readFileSync(at(rel), 'utf8') : '';
    if (was === pointer || (was && !was.includes(OPEN)) || full(r[0])) { say('kept', rel, 'already there'); continue; }
    mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), pointer); say(was ? 'updated' : 'wrote', rel, `points at ${home}`);
  }

  if (list.some((a) => a.id === 'claude')) for (const [name, body] of workers(home + '/' + NAME)) { const rel = `.claude/agents/${name}.md`; const was = here(rel) ? readFileSync(at(rel), 'utf8') : ''; if (was === body) { say('kept', rel, 'already there'); continue; } if (was && was !== last.get(name)) { say('kept', rel, 'yours differs'); continue; } mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), body); say(was ? 'updated' : 'wrote', rel); }

  // The instructions: one block in AGENTS.md, and a line in the files of those that read something else.
  const text = asset('agents.md').trim().replaceAll('.claude/skills/', `${home}/`), block = (rel, body) => { const { was, same } = mark(at(rel), body); say(same ? 'kept' : was ? 'updated' : 'wrote', rel, same ? 'already there' : ''); };
  const readers = list.filter((a) => a.agents !== false), fresh = !here('AGENTS.md');
  if (readers.length) block('AGENTS.md', text);
  for (const a of readers) {
    const over = a.hides?.find((f) => here(f)); if (over) then.add(`${a.name} reads ${over} in place of AGENTS.md: put a line into it that points at AGENTS.md`);
    if (fresh && a.instead && here(a.instead)) then.add(`AGENTS.md is new here and ${a.name} reads it in place of ${a.instead}: tell it there what it still has to know`);
    const i = a.imports; if (!i || (i.when && !i.when.some((f) => here(f)))) continue;
    if (i.unless && [dig(load(at(i.unless.file)), i.unless.at)].flat().includes('AGENTS.md')) continue;
    const rel = i.files.find((f) => here(f)) || i.files[0], up = posix.relative(posix.dirname(rel), 'AGENTS.md'), line = `@${up.startsWith('.') ? up : `./${up}`}`;
    if (here(rel) && (real(at(rel)) === real(at('AGENTS.md')) || /@(?:\.{1,2}\/)*AGENTS\.md/.test(readFileSync(at(rel), 'utf8')))) say('kept', rel, 'already reads AGENTS.md'); else block(rel, line);
  }
  for (const a of list) if (a.rules) {
    const page = `---\n${a.rules.head}\n---\n\n${OPEN}\n${text}\n${CLOSE}\n`;
    if (here(a.rules.file)) block(a.rules.file, text); else { mkdirSync(dirname(at(a.rules.file)), { recursive: true }); writeFileSync(at(a.rules.file), page); say('wrote', a.rules.file); }
  }

  /** Adds ours to a JSON file and keeps the rest. `add(node)` puts it in; `has(node)` says why nothing is needed. */
  const merge = (rel, path, empty, { has, add, top = {} }) => {
    const p = at(rel), raw = here(rel) ? readFileSync(p, 'utf8') : '', { value, plain } = parse(raw), show = () => { const o = empty(); add(o); return JSON.stringify({ ...top, ...nest(path, o) }, null, 2); };
    if (value === undefined) return paste(rel, 'it could not be read as JSON', show());
    const was = dig(value, path), why = was === undefined ? '' : has(was); if (why) return say('kept', rel, why);
    if (!plain) return paste(rel, 'it has comments that would be lost', show());
    let o = value; if (!isMap(o)) return paste(rel, 'it does not hold what was expected', show());
    for (const k of path.slice(0, -1)) { if (o[k] === undefined) o[k] = {}; o = o[k]; if (!isMap(o)) return paste(rel, `"${k}" in it is not what was expected`, show()); }
    const last = path.at(-1); if (o[last] === undefined) o[last] = empty(); if (Array.isArray(o[last]) !== Array.isArray(empty()) || !isMap(o[last]) && !Array.isArray(o[last])) return paste(rel, `"${last}" in it is not what was expected`, show());
    add(o[last]); for (const [k, v] of Object.entries(top)) value[k] ??= v;
    const first = raw.trim() ? value : { ...top, ...value }, out = `${JSON.stringify(first, null, raw.match(/^([ \t]+)"/m)?.[1] ?? 2)}\n`;
    mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, raw.includes('\r\n') ? out.replaceAll('\n', '\r\n') : out); say(raw ? 'updated' : 'wrote', rel);
  };

  // The MCP server.
  for (const { name, mcp } of list) {
    if (!mcp) continue; const entry = SHAPES[mcp.shape], known = (o) => (isMap(o) && (o[SERVER] || /anti-slop-design-pr|MrChartist\/on-purpose/.test(JSON.stringify(o))) ? 'the MCP server is there' : '');
    if (mcp.then) then.add(mcp.then);
    if (mcp.own) { then.add(`${name} keeps its MCP servers with the person, not the project. Put this into ${mcp.own}:\n${indent(JSON.stringify(nest(mcp.at, { [SERVER]: entry }), null, 2))}`); continue; }
    const rel = mcp.files.find((f) => here(f)) || mcp.files[0];
    if (mcp.toml) {
      const was = here(rel) ? readFileSync(at(rel), 'utf8') : '', table = `[mcp_servers.${SERVER}]\ncommand = ${JSON.stringify(entry.command)}\nargs = [${entry.args.map((x) => JSON.stringify(x)).join(', ')}]\n`;
      if (/^\s*\[mcp_servers\."?anti-slop"?\]/m.test(was) || /anti-slop-design-pr|MrChartist\/on-purpose/.test(was)) say('kept', rel, 'the MCP server is there');
      else if (/^\s*mcp_servers\s*=/m.test(was) || /^\s*mcp_servers\."?anti-slop/m.test(was)) paste(rel, 'its servers are written on one line', table);
      else { mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), `${was}${was ? (was.endsWith('\n') ? '\n' : '\n\n') : ''}${table}`); say(was ? 'updated' : 'wrote', rel); }
      continue;
    }
    const before = mcp.older && dig(load(at(rel)), mcp.older), old = isMap(before) && !before.servers && Object.values(before).some((v) => v?.type);
    merge(rel, old ? mcp.older : mcp.at, () => ({}), { has: known, add: (o) => { o[SERVER] = entry; } });
  }

  // The check after each edit.
  for (const { hook } of list) {
    if (!hook) continue; const script = `${home}/${HOOK_SCRIPT}`, path = hook.from ? posix.relative(hook.from, script).replace(/^(?!\.)/, './') : script;
    const other = hook.else && !dig(load(at(hook.file)), hook.at) && here(hook.else.file) && readFileSync(at(hook.else.file), 'utf8').includes(`"${hook.else.at.at(-1)}"`) ? hook.else : hook;
    const has = (o) => { const s = JSON.stringify(o); return !s.includes('after-edit.mjs') || !s.includes(NAME) ? '' : s.includes(path) ? 'the check is there' : `it names another copy of the check: it should be ${path}`; };
    merge(other.file, other.at, () => [], { has, add: (o) => { o.push(hook.entry(hook.cmd.replace('@', path))); }, top: other === hook ? hook.top : {} });
    if (hook.then) then.add(hook.then);
  }
  if (here('antislop.json')) say('kept', 'antislop.json', 'already there'); else { writeFileSync(at('antislop.json'), asset('antislop.json')); say('wrote', 'antislop.json'); }
  return [...done, ...[...then].map((t) => `then     ${t}`)];
}

/** `init` with nothing named: serves what the project already uses, or puts in the plain parts when that is nobody. */
export function initHere(cwd = process.cwd()) {
  const found = detect(cwd), more = `init --for ${IDS.join(',')}`;
  if (!found.length) return [...init(cwd), `none     no assistant's files were found here, so only the skill for Claude Code and AGENTS.md were written. Name yours: ${more}`];
  return [...found.map((a) => `found    ${a.name} (${a.by})`), ...serve(cwd, found.map((a) => a.id)), `more     for another assistant: ${more}`];
}
