// What `init --for` writes for each assistant, and what the check after each edit says to it.
// The shapes come from each assistant's documentation (lib/assistants.mjs has the links). No assistant is started here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ASSISTANTS, IDS, READ, assistant } from '../skills/anti-slop-design-pro/scripts/lib/assistants.mjs';
import { detect, init, serve } from '../skills/anti-slop-design-pro/scripts/lib/kit.mjs';

const CLI = fileURLToPath(new URL('../skills/anti-slop-design-pro/scripts/cli.mjs', import.meta.url)), NAME = 'anti-slop-design-pro', BAD = readFileSync(new URL('./fixtures/costume.html', import.meta.url), 'utf8');
const HOOKED = ASSISTANTS.filter((a) => a.hook), made = []; test.afterEach(() => { for (const d of made.splice(0)) rmSync(d, { recursive: true, force: true }); });
const folder = (files = {}) => { const d = mkdtempSync(join(tmpdir(), 'antislop-for-')); made.push(d); for (const [f, t] of Object.entries(files)) { mkdirSync(dirname(join(d, f)), { recursive: true }); writeFileSync(join(d, f), typeof t === 'string' ? t : JSON.stringify(t, null, 2)); } return d; };
const read = (d, f) => readFileSync(join(d, f), 'utf8'), json = (d, f) => JSON.parse(read(d, f)), dig = (v, at) => at.reduce((o, k) => o?.[k], v);
const all = (d, at = '') => readdirSync(join(d, at)).flatMap((n) => { const p = join(at, n); return statSync(join(d, p)).isDirectory() ? all(d, p) : [p.replaceAll('\\', '/')]; }).sort();
const snapshot = (d) => Object.fromEntries(all(d).filter((f) => !f.includes(`${NAME}/assets/`)).map((f) => [f, read(d, f)]));
const cli = (cwd, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8' });

test('the table is whole: more than ten assistants, at least five with a check, each with its source', () => {
  assert.ok(IDS.length > 10); assert.ok(HOOKED.length >= 5); assert.match(READ, /^\d{4}-\d\d-\d\d$/); const ids = ASSISTANTS.flatMap((a) => [a.id, ...(a.also || [])]); assert.equal(new Set(ids).size, ids.length);
  for (const a of ASSISTANTS) { assert.ok(a.name && a.marks.length, a.id); for (const k of ['instructions', ...(a.skills ? ['skill'] : []), ...(a.mcp ? ['mcp'] : []), ...(a.hook ? ['hook'] : [])]) assert.match(a.docs[k] || '', /^https:\/\//, `${a.id} ${k}`); }
  assert.equal(assistant('windsurf').id, 'devin'); const help = cli(tmpdir(), 'help').stdout; for (const id of IDS) assert.match(help, new RegExp(`\\b${id}\\b`), `the help names ${id}`);
});

test('the README and docs/ASSISTANTS.md say what the table says', () => {
  const page = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), docs = page('docs/ASSISTANTS.md'), readme = page('README.md');
  for (const a of ASSISTANTS) {
    const row = (t) => t.split('\n').find((l) => l.startsWith(`| ${a.name} | \`${a.id}\` |`)) || ''; assert.match(row(readme), a.hook ? /\| yes \|$/ : /\| no \|$/, a.id); assert.ok(row(docs).endsWith(a.hook ? `| \`${a.hook.file}\` |` : '| no |'), a.id); if (a.mcp?.files) assert.ok(row(docs).includes(`\`${a.mcp.files[0]}\``), a.id);
    for (const link of Object.values(a.docs)) assert.ok(docs.includes(`(${link})`), link);
  }
});

// The files and the place in them, written out by hand from the documentation, so a slip in the table is caught.
const MCP = {
  claude: ['.mcp.json', 'mcpServers'], cursor: ['.cursor/mcp.json', 'mcpServers'], gemini: ['.gemini/settings.json', 'mcpServers'], copilot: ['.mcp.json', 'mcpServers'], devin: ['.devin/mcp_config.json', 'mcpServers'], qwen: ['.qwen/settings.json', 'mcpServers'],
  factory: ['.factory/mcp.json', 'mcpServers'], kiro: ['.kiro/settings/mcp.json', 'mcpServers'], antigravity: ['.agents/mcp_config.json', 'mcpServers'], trae: ['.trae/mcp.json', 'mcpServers'], opencode: ['.opencode/opencode.json', 'mcp', 'servers'], kilo: ['kilo.jsonc', 'mcp'],
  zed: ['.zed/settings.json', 'context_servers'], junie: ['.junie/mcp/mcp.json', 'mcpServers'], warp: ['.warp/.mcp.json', 'mcpServers'], amp: ['.amp/settings.json', 'amp.mcpServers'], continue: ['.continue/mcpServers/mcp.json', 'mcpServers'],
};
// file, the list, the field that holds the command, the tools it must and must not fire for, and the unit of the time limit
const HOOK = {
  claude: ['.claude/settings.json', ['hooks', 'PostToolUse'], ['Edit', 'Write'], 'Read', 10], codex: ['.codex/hooks.json', ['hooks', 'PostToolUse'], ['Edit', 'Write'], 'Bash', 10], cursor: ['.cursor/hooks.json', ['hooks', 'postToolUse'], ['Write'], 'Shell', 10],
  gemini: ['.gemini/settings.json', ['hooks', 'AfterTool'], ['write_file', 'replace'], 'read_file', 10_000], copilot: ['.github/hooks/anti-slop-design-pro.json', ['hooks', 'postToolUse'], ['create', 'edit', 'apply_patch'], 'view', 10], devin: ['.devin/hooks.v1.json', ['PostToolUse'], ['write', 'edit', 'apply_patch'], 'read', 10],
  qwen: ['.qwen/settings.json', ['hooks', 'PostToolUse'], ['write_file', 'edit'], 'notebook_edit', 10], factory: ['.factory/hooks.json', ['PostToolUse'], ['Create', 'Edit', 'ApplyPatch'], 'Read', 10], kiro: ['.kiro/hooks/anti-slop-design-pro.json', ['hooks'], ['fs_write', 'fs_append', 'str_replace'], 'fs_read', 10],
  antigravity: ['.agents/hooks.json', [NAME, 'PostToolUse'], ['write_file', 'edit_file'], 'run_command', 10], trae: ['.trae/hooks.json', ['hooks', 'PostToolUse'], ['Write', 'Edit'], 'Read', 10],
};
const hookOf = (d, id) => { const e = dig(json(d, HOOK[id][0]), HOOK[id][1])[0], c = e.hooks?.[0] || e.action || e; return { matcher: e.matcher, command: c.command, limit: c.timeout ?? c.timeoutSec ?? e.timeout, type: c.type }; };

for (const a of ASSISTANTS) test(`${a.name}: init --for ${a.id} writes what its documentation asks for, once`, () => {
  const d = folder(), said = serve(d, [a.id]), once = snapshot(d); for (const f of Object.keys(once)) if (/\.jsonc?$/.test(f) && !f.includes('/skills/')) assert.doesNotThrow(() => JSON.parse(once[f]), f);
  const copies = Object.keys(once).filter((f) => f.endsWith(`${NAME}/scripts/cli.mjs`)); assert.equal(copies.length, 1, 'one copy of the skill'); const home = copies[0].split(`/${NAME}/`)[0];
  if (a.skills) { assert.ok(a.skills.includes(home), `${home} is a folder it reads`); assert.match(once[`${home}/${NAME}/SKILL.md`], /^---\nname: anti-slop-design-pro\ndescription: /); }
  const page = a.id === 'continue' ? once['.continue/rules/anti-slop-design-pro.md'] : once['AGENTS.md']; assert.ok(page.includes(`${home}/${NAME}/SKILL.md`)); if (home !== '.claude/skills') assert.ok(!page.includes('.claude/skills'), 'no path to a folder that is not there');
  if (MCP[a.id]) { const [file, ...at] = MCP[a.id], s = dig(json(d, file), at)['anti-slop']; assert.deepEqual([s.command, s.args].flat().filter(Boolean), ['npx', '-y', 'github:MrChartist/anti-slop-design-pr#kit', 'mcp']); if (['opencode', 'kilo'].includes(a.id)) assert.equal(s.type, 'local'); }
  else if (a.id === 'codex') assert.match(once['.codex/config.toml'], /^\[mcp_servers\.anti-slop\]\ncommand = "npx"\nargs = \["-y", "github:MrChartist\/anti-slop-design-pr#kit", "mcp"\]\n$/); else if (a.id === 'cline') assert.match(said.join('\n'), /cline_mcp_settings\.json:\n[\s\S]*"mcpServers"/); else assert.equal(a.id, 'goose');
  assert.equal(!!a.hook, a.id in HOOK); if (a.hook) {
    const h = hookOf(d, a.id), [file, , on, off, limit] = HOOK[a.id]; assert.equal(h.limit, limit); if (a.id !== 'cursor') assert.equal(h.type, 'command'); const re = new RegExp(`^(?:${h.matcher})$`); for (const t of on) assert.match(t, re); assert.doesNotMatch(off, re);
    const script = h.command.match(/\.[\w./-]*after-edit\.mjs/)[0]; assert.ok(existsSync(join(d, a.id === 'antigravity' ? '.agents' : '', script)), `${script} is there, seen from ${file}`); assert.match(h.command, new RegExp(` --for ${a.id}$`));
  }
  if (a.id === 'cursor' || a.id === 'copilot' || a.id === 'trae') assert.equal(json(d, HOOK[a.id][0]).version, 1); if (a.id === 'kiro') { const f = json(d, HOOK.kiro[0]); assert.equal(f.version, 'v1'); assert.equal(f.hooks[0].trigger, 'PostToolUse'); }
  if (a.id === 'gemini') assert.match(once['GEMINI.md'], /^@\.\/AGENTS\.md$/m); assert.ok(!('CLAUDE.md' in once) && !('.github/copilot-instructions.md' in once));
  serve(d, [a.id]); assert.deepEqual(snapshot(d), once, 'twice is the same as once');
});

test('all of them together still share one copy, and twice is the same as once', () => {
  const d = folder({ 'CLAUDE.md': '# Ours\n' }); serve(d, IDS); const once = snapshot(d); assert.equal(Object.keys(once).filter((f) => f.endsWith('scripts/cli.mjs')).length, 1);
  for (const f of ['.claude', '.kiro']) { const p = once[`${f}/skills/${NAME}/SKILL.md`]; assert.match(p, /^---\nname: anti-slop-design-pro\ndescription: /); assert.match(p, /`\.agents\/skills\/anti-slop-design-pro\/SKILL\.md`/); } assert.match(once['CLAUDE.md'], /^# Ours\n\n[\s\S]*^@\.\/AGENTS\.md$/m);
  serve(d, IDS); assert.deepEqual(snapshot(d), once); for (const id of Object.keys(HOOK)) assert.equal(dig(json(d, HOOK[id][0]), HOOK[id][1]).length, 1, id);
});

test('a configuration that exists keeps everything it had', () => {
  const server = { command: 'node', args: ['mine.js'] };
  for (const id of IDS) {
    const [mf, ...mat] = MCP[id] || [], [hf, hat] = HOOK[id] || [], put = (o, at, v) => { const last = at.at(-1); at.slice(0, -1).reduce((x, k) => (x[k] ??= {}), o)[last] = v; }, files = {};
    if (mf) { files[mf] ??= { mine: { deep: [1, 2] } }; put(files[mf], mat, { mine: id === 'opencode' || id === 'kilo' ? { type: 'local', command: ['node', 'mine.js'] } : server }); }
    if (hf) { files[hf] ??= { mine: { deep: [1, 2] } }; put(files[hf], hat, [{ matcher: 'Mine', command: 'mine' }]); } if (!Object.keys(files).length) continue;
    const d = folder({ ...files, 'AGENTS.md': '# Ours\n\nKeep this line.\n' }); serve(d, [id]); const once = snapshot(d); assert.match(once['AGENTS.md'], /^# Ours\n\nKeep this line\.\n/);
    for (const f of Object.keys(files)) assert.deepEqual(json(d, f).mine, { deep: [1, 2] }, `${id} ${f}`);
    if (mf) { const s = dig(json(d, mf), mat); assert.ok(s.mine && s['anti-slop'], id); } if (hf) { const h = dig(json(d, hf), hat); assert.equal(h.length, 2, id); assert.equal(h[0].command, 'mine'); }
    serve(d, [id]); assert.deepEqual(snapshot(d), once, id); rmSync(d, { recursive: true });
  }
  const d = folder({ '.codex/config.toml': 'model_provider = "ours"\n\n[mcp_servers.mine]\ncommand = "node"' }); serve(d, ['codex']); serve(d, ['codex']); const t = read(d, '.codex/config.toml'); assert.ok(t.startsWith('model_provider = "ours"\n\n[mcp_servers.mine]\ncommand = "node"\n\n[mcp_servers.anti-slop]\n')); assert.equal(t.split('anti-slop]').length, 2);
  const tabs = folder({ '.mcp.json': '{\n\t"mcpServers": {}\n}\n' }); serve(tabs, ['claude']); assert.match(read(tabs, '.mcp.json'), /^\t"mcpServers"/m, 'its indent stays');
});

test('a file that cannot be changed safely is left alone, with what to paste', () => {
  const broken = '{ "mcpServers": {', notes = '// ours\n{ "context_servers": { "a": { "command": "x" }, }, }\n', toml = 'mcp_servers = { a = { command = "x" } }\n', list = '{"mcpServers":[1]}';
  const d = folder({ '.cursor/mcp.json': broken, '.zed/settings.json': notes, '.codex/config.toml': toml, '.trae/mcp.json': list }), said = serve(d, ['cursor', 'zed', 'codex', 'trae']).join('\n');
  assert.equal(read(d, '.cursor/mcp.json'), broken); assert.equal(read(d, '.zed/settings.json'), notes); assert.equal(read(d, '.codex/config.toml'), toml); assert.equal(read(d, '.trae/mcp.json'), list); assert.ok(existsSync(join(d, '.cursor/hooks.json')), 'and the rest goes on');
  assert.match(said, /left {5}\.cursor\/mcp\.json alone: it could not be read[^\n]*\n\s+\{\n\s+"mcpServers"/); assert.match(said, /\.zed\/settings\.json alone: it has comments[^\n]*\n\s+\{\n\s+"context_servers"/); assert.match(said, /\.codex\/config\.toml alone[^\n]*\n\s+\[mcp_servers\.anti-slop\]/); assert.match(said, /\.trae\/mcp\.json alone/);
  const has = folder({ '.zed/settings.json': '// "a, }"\n{ "url": "http://x", "context_servers": { "anti-slop": { "command": "npx" }, }, }\n' }); assert.match(serve(has, ['zed']).join('\n'), /kept {5}\.zed\/settings\.json/, 'comments do not hide that it is there');
});

test('details that would otherwise break somebody', () => {
  const droid = folder({ '.factory/settings.json': { hooks: { PostToolUse: [{ matcher: 'Mine', hooks: [] }] } } }); serve(droid, ['droid']); assert.ok(!existsSync(join(droid, '.factory/hooks.json')), 'hooks.json would switch theirs off'); assert.equal(json(droid, '.factory/settings.json').hooks.PostToolUse.length, 2);
  const v1 = folder({ 'opencode.json': { mcp: { mine: { type: 'local', command: ['x'] } } } }); serve(v1, ['opencode']); assert.deepEqual(Object.keys(json(v1, 'opencode.json').mcp), ['mine', 'anti-slop'], 'the older shape stays the older shape');
  const named = folder({ '.gemini/settings.json': { context: { fileName: ['AGENTS.md'] } } }); serve(named, ['gemini']); assert.ok(!existsSync(join(named, 'GEMINI.md')));
  const link = folder({ 'AGENTS.md': '# Ours\n' }); symlinkSync('AGENTS.md', join(link, 'CLAUDE.md')); serve(link, ['claude']); assert.equal(read(link, 'AGENTS.md').split(`${NAME}:start`).length, 2); assert.doesNotMatch(read(link, 'AGENTS.md'), /^@/m, 'a file never imports itself');
  const inside = folder({ '.claude/CLAUDE.md': '# Ours\n' }); serve(inside, ['claude']); assert.match(read(inside, '.claude/CLAUDE.md'), /^@\.\.\/AGENTS\.md$/m);
  const rules = folder({ 'WARP.md': '# Ours\n', 'CLAUDE.md': '# Ours\n' }), said = serve(rules, ['warp', 'amp']).join('\n'); assert.match(said, /Warp reads WARP\.md in place of AGENTS\.md/); assert.match(said, /Amp reads it in place of CLAUDE\.md/);
  assert.throws(() => serve(folder(), ['cursor', 'nobody']), /Unknown assistant "nobody"\. Known: claude/); assert.throws(() => serve(folder(), []), /Name at least one/);
});

test('a copy that is there already stays the copy', () => {
  const old = folder(); init(old, ['skill', 'codex']); const before = read(old, '.codex/hooks.json'); serve(old, ['codex']); assert.equal(read(old, '.codex/hooks.json'), before, 'the older hook still names a script that is there'); assert.match(read(old, `.agents/skills/${NAME}/SKILL.md`), /`\.claude\/skills\/anti-slop-design-pro\/SKILL\.md`/);
  const own = folder(); mkdirSync(join(own, '.agents/skills'), { recursive: true }); cpSync(new URL('../skills/anti-slop-design-pro', import.meta.url), join(own, `.agents/skills/${NAME}`), { recursive: true });
  const r = spawnSync(process.execPath, [join(own, `.agents/skills/${NAME}/scripts/cli.mjs`), 'init', '--for', 'claude,codex'], { cwd: own, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /kept {5}\.agents\/skills\/anti-slop-design-pro \(this copy\)/); assert.equal(all(own).filter((f) => f.endsWith('scripts/cli.mjs')).length, 1);
});

test('an update brings new workers, keeps yours, and takes out parts the kit has dropped', () => {
  const d = folder(); serve(d, ['claude']); const skill = `.claude/skills/${NAME}`, B = '.claude/agents/antislop-builder.md', C = '.claude/agents/antislop-checker.md';
  const put = (rel, text) => writeFileSync(join(d, rel), text), now = read(d, B), W = `${skill}/assets/workers/antislop-builder.md`;
  put(W, `${read(d, W)}\nAn older line.\n`); put(B, `${now}\nAn older line.\n`); put(C, 'Mine.\n'); // as an older kit left them, one changed by the person
  const gone = read(d, `${skill}/assets/gone.txt`).split('\n')[0]; put(`${skill}/${gone}`, 'old'); put(`${skill}/assets/components/zz-mine.html`, 'mine');
  const said = serve(d, ['claude']).join('\n'); assert.equal(read(d, B), now); assert.equal(read(d, C), 'Mine.\n'); assert.ok(!existsSync(join(d, skill, gone))); assert.ok(existsSync(join(d, skill, 'assets/components/zz-mine.html')), 'only names on the list go');
  assert.match(said, /1 dropped part taken out/); assert.match(said, /updated +\.claude\/agents\/antislop-builder\.md/); assert.match(said, /antislop-checker\.md \(yours differs\)/);
  for (const f of read(d, `${skill}/assets/gone.txt`).split('\n').filter(Boolean)) assert.ok(!existsSync(new URL(`../skills/anti-slop-design-pro/${f}`, import.meta.url)), `${f} is on the list and still there`);
});

test('init alone serves what the project uses, says so, and names the rest', () => {
  const d = folder({ '.cursor/rules/ours.mdc': 'x', 'GEMINI.md': '# Ours\n' }), r = cli(d, 'init'); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /found {4}Cursor \(\.cursor\)\nfound {4}Gemini CLI \(GEMINI\.md\)/); assert.match(r.stdout, /init --for claude,codex/);
  assert.ok(existsSync(join(d, '.cursor/hooks.json')) && existsSync(join(d, '.gemini/settings.json'))); assert.ok(!existsSync(join(d, '.claude')) && !existsSync(join(d, '.codex')), 'nothing for those it does not use'); assert.match(read(d, 'GEMINI.md'), /^# Ours\n/);
  const once = snapshot(d); cli(d, 'init'); assert.deepEqual(snapshot(d), once);
  const none = folder(), n = cli(none, 'init'); assert.match(n.stdout, /none {5}no assistant's files/); assert.deepEqual(readdirSync(none).sort(), ['.claude', 'AGENTS.md', 'antislop.json']); assert.deepEqual(detect(none), [], 'our own folder is not a sign that somebody uses it'); const first = snapshot(none); cli(none, 'init'); assert.deepEqual(snapshot(none), first);
  assert.equal(cli(folder(), 'init', '--for', 'nobody').status, 2); assert.equal(cli(folder(), 'init', '--for', 'claude', '--parts', 'skill').status, 2);
});

// ── the check after each edit ───────────────────────────────────────────────
// What each one sends, after the example in its documentation. `unsaid` in the table marks those whose documentation
// does not name the fields of an edit: for them every usual name is tried.
const PATCH = (f) => `*** Begin Patch\n*** Update File: ${f}\n@@\n-a\n+b\n*** End Patch`;
const SENDS = {
  claude: (f, cwd) => [{ session_id: 'abc123', transcript_path: '/x.jsonl', cwd, permission_mode: 'default', hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: join(cwd, f), content: 'x' }, tool_response: { filePath: join(cwd, f), success: true }, tool_use_id: 'toolu_01' }],
  codex: (f, cwd) => [{ session_id: 'abc', turn_id: 't', cwd, hook_event_name: 'PostToolUse', tool_name: 'apply_patch', tool_use_id: 'c', tool_input: { command: PATCH(f) }, tool_response: 'Done' }],
  cursor: (f, cwd) => [{ file_path: join(cwd, f), content: 'x' }, { path: join(cwd, f) }].map((tool_input) => ({ conversation_id: 'c', generation_id: 'g', hook_event_name: 'postToolUse', cursor_version: '1', workspace_roots: [cwd], tool_name: 'Write', tool_input, tool_output: '{"ok":true}', tool_use_id: 'u', cwd, duration: 12 })),
  gemini: (f, cwd) => [{ session_id: 's', transcript_path: '/x', cwd, hook_event_name: 'AfterTool', timestamp: '2026-01-01T00:00:00Z', tool_name: 'write_file', tool_input: { file_path: f, content: 'x' }, tool_response: { llmContent: 'ok', returnDisplay: 'ok', error: null } }],
  copilot: (f, cwd) => [{ path: join(cwd, f), old_str: 'a' }, JSON.stringify({ path: join(cwd, f) }), PATCH(f), { input: PATCH(f) }].map((toolArgs) => ({ sessionId: 's', timestamp: 1, cwd, toolName: 'edit', toolArgs, toolResult: { resultType: 'success', textResultForLlm: 'ok' } })),
  devin: (f, cwd) => [{ file_path: join(cwd, f) }, { path: f }, { patch: PATCH(f) }].map((tool_input) => ({ hook_event_name: 'PostToolUse', tool_name: 'edit', tool_input, tool_response: { success: true, output: 'ok', error: null }, session_id: 's', prompt_id: 'p' })),
  qwen: (f, cwd) => [{ session_id: 's', transcript_path: '/x', cwd, hook_event_name: 'PostToolUse', timestamp: '2026-01-01T00:00:00Z', permission_mode: 'default', tool_name: 'write_file', tool_input: { file_path: join(cwd, f), content: 'x' }, tool_response: {}, tool_use_id: 'u' }],
  factory: (f, cwd) => [{ tool_name: 'Create', tool_input: { file_path: join(cwd, f), content: 'x' } }, { tool_name: 'ApplyPatch', tool_input: { input: PATCH(f) } }].map((t) => ({ session_id: 's', transcript_path: '/x', cwd, permission_mode: 'off', hook_event_name: 'PostToolUse', ...t, tool_response: {} })),
  kiro: (f, cwd) => [{ path: f }, { file_path: f }].map((tool_input) => ({ hook_event_name: 'PostToolUse', cwd, session_id: 's', tool_name: 'fs_write', tool_input, tool_response: { success: true } })),
  antigravity: (f, cwd) => [{ toolCall: { id: 'toolu_01', name: 'write_file', args: { Path: join(cwd, f), Content: 'x' } }, stepIdx: 5, result: 'Wrote the file.\n', error: '', hookEventName: 'PostToolUse', cwd, workspacePaths: [cwd] }],
  trae: (f, cwd) => [{ session_id: 's', cwd, hook_event_name: 'PostToolUse', workspace_roots: [cwd], tool_use_id: 'u', tool_name: 'Edit', llm_tool_name: 'edit', tool_input: { file_path: join(cwd, f) }, tool_response: {} }],
};
const nested = (event) => (o) => { assert.deepEqual(Object.keys(o), ['hookSpecificOutput']); assert.equal(o.hookSpecificOutput.hookEventName, event); return o.hookSpecificOutput.additionalContext; }, only = (key) => (o) => { assert.deepEqual(Object.keys(o), [key]); return o[key]; };
const HEARS = { ...Object.fromEntries(Object.keys(HOOK).map((id) => [id, nested('PostToolUse')])), gemini: nested('AfterTool'), cursor: only('additional_context'), copilot: only('additionalContext'), antigravity: (o) => { const t = only('overwriteResult')(o); assert.ok(t.startsWith('Wrote the file.\n'), 'what the tool said comes first'); return t; } };
// Runs the command exactly as init wrote it, from where that assistant starts it.
const ENV = { claude: 'CLAUDE_PROJECT_DIR', gemini: 'GEMINI_PROJECT_DIR', devin: 'DEVIN_PROJECT_DIR', qwen: 'QWEN_PROJECT_DIR', factory: 'FACTORY_PROJECT_DIR' };
const fire = (d, id, input) => spawnSync('sh', ['-c', hookOf(d, id).command], { cwd: id === 'antigravity' ? join(d, '.agents') : d, env: { PATH: process.env.PATH, HOME: d, ...(ENV[id] && { [ENV[id]]: d }) }, input: typeof input === 'string' ? input : JSON.stringify(input), encoding: 'utf8' });

for (const a of HOOKED) test(`${a.name}: the check answers in its words, and is silent when there is nothing to say`, () => {
  const d = folder({ 'bad.css': '.x{outline:none;transition:all .2s}\n.y{color:#777;background:#888}\n', 'bad.html': BAD, 'good.css': '.x{color:#111;background:#fff}\n', 'notes.md': '# Notes\n', 'a.py': 'x = 1\n' }); if (a.id === 'codex') spawnSync('git', ['init', '-q'], { cwd: d }); serve(d, [a.id]);
  for (const input of SENDS[a.id]('bad.html', d)) { const r = fire(d, a.id, input); assert.equal(r.status, 0, r.stderr); assert.match(HEARS[a.id](JSON.parse(r.stdout)), /bad\.html: [\s\S]*costume \d+\/7[\s\S]*\n- /, JSON.stringify(input)); }
  for (const f of ['good.css', 'notes.md', 'a.py', 'gone.html']) for (const input of SENDS[a.id](f, d)) { const r = fire(d, a.id, input); assert.equal(r.status, 0); assert.equal(r.stdout + r.stderr, '', f); }
  for (const junk of ['', 'not json', 'null', '[]', '{}', '{"tool_input":7,"toolArgs":"{","toolCall":null}']) { const r = fire(d, a.id, junk); assert.equal(r.status, 0, junk); assert.equal(r.stdout + r.stderr, '', junk); }
});

test('a CSS file is spoken about too', () => {
  const css = folder({ 'bad.css': 'button{outline:none;background:linear-gradient(135deg,#6366f1,#a855f7);transition:all .3s;font-family:Inter}\n.card{border-left:4px solid #6366f1;border-radius:16px;backdrop-filter:blur(12px);box-shadow:0 0 40px #a855f7}\nh1{background:linear-gradient(90deg,#6366f1,#ec4899);-webkit-background-clip:text;color:transparent}\n' });
  serve(css, ['gemini', 'cursor']); for (const id of ['gemini', 'cursor']) assert.match(HEARS[id](JSON.parse(fire(css, id, SENDS[id]('bad.css', css)[0]).stdout)), /bad\.css/);
});

test('one edit is spoken about once where an assistant runs the Claude Code hook as well', () => {
  const d = folder({ 'bad.html': BAD }); serve(d, ['claude']); const input = SENDS.cursor('bad.html', d)[0]; assert.match(fire(d, 'claude', input).stdout, /costume/, 'without a hook of its own the Claude Code one speaks');
  serve(d, ['cursor']); assert.equal(fire(d, 'claude', input).stdout, ''); assert.match(fire(d, 'cursor', input).stdout, /costume/); assert.match(fire(d, 'claude', SENDS.claude('bad.html', d)[0]).stdout, /costume/, 'Claude Code itself still hears it');
});
