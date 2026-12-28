// After an interface file is written, tells the agent what is broken or drifting. Silent when all is well,
// and never blocks: a hook that nags gets switched off.
// Every assistant sends JSON on stdin and hears JSON on stdout, each in its own words: --for <id> says which (the ids are in
// lib/assistants.mjs). Without it the answer is the one Claude Code and Codex read.
// Most name the file; some send the patch, so the names are read out of it.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { EXT, lintSource } from './lib/lint.mjs';
import { verdict } from './lib/verdict.mjs';
import { readConfig } from './lib/project.mjs';
import { RULE } from './lib/rules.mjs';

/** What to say about one file, or nothing. */
function check(file, config) {
  if (!EXT.test(file) || /node_modules|\.min\.|[\\/]dist[\\/]/.test(file) || statSync(file).size > 600_000) return '';
  // A single file cannot prove that another one lacks the reduced-motion or focus rule.
  const text = readFileSync(file, 'utf8'), doc = /<html\b/i.test(text), f = lintSource(text, file, { config }).filter((x) => doc || !['no-reduced-motion', 'focus-removed'].includes(x.id)), v = verdict(f, config.limit); if (v.pass) return '';
  const show = f.filter((x) => !x.waived && (RULE[x.id].family === 'floor' || v.over.length)).sort((a, b) => RULE[a.id].weight - RULE[b.id].weight).slice(0, 8);
  return `anti-slop-design-pro, ${file}: ${v.floor.length ? `${v.floor.length} floor problem(s)` : ''}${v.floor.length && v.over.length ? '; ' : ''}${v.over.length ? `drift default ${v.drift.default}/${v.limit.default}, costume ${v.drift.costume}/${v.limit.costume}` : ''}.\n${show.map((x) => `- ${x.id} (line ${x.line}): ${RULE[x.id].fix}`).join('\n')}`;
}

const env = process.env, obj = (v) => { if (typeof v !== 'string') return v || {}; try { const o = JSON.parse(v); return o && typeof o === 'object' ? o : { patch: v }; } catch { return { patch: v }; } };

/** The files an edit touched. Not every documentation names the field, so all the usual names are read. */
function touched(input) {
  const args = [input.tool_input, input.toolArgs, input.toolCall?.args].filter(Boolean).map(obj), named = args.flatMap((t) => [t.file_path, t.path, t.filePath, t.Path]).filter((x) => x && typeof x === 'string');
  const patch = args.flatMap((t) => [t.command, t.input, t.patch, t.patchText]).flat().filter((x) => typeof x === 'string').join('\n');
  return [...new Set(named.length ? named : [...patch.matchAll(/^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm)].map((m) => m[1].trim()))].slice(0, 6);
}

/** Cursor, Copilot, Devin and Trae can run the hooks in .claude/settings.json too. Where one has a hook of its own, that one speaks. */
function twice(input, cwd) {
  const own = (on, file) => on && existsSync(join(cwd, file)) && readFileSync(join(cwd, file), 'utf8').includes('after-edit.mjs');
  return own(input.cursor_version, '.cursor/hooks.json') || own(env.DEVIN_PROJECT_DIR, '.devin/hooks.v1.json') || own(env.TRAE_PROJECT_DIR || input.llm_tool_name, '.trae/hooks.json') || own(input.timestamp, '.github/hooks/anti-slop-design-pro.json');
}

const claude = (event) => (additionalContext) => ({ hookSpecificOutput: { hookEventName: event, additionalContext } });
const ANSWER = {
  gemini: claude('AfterTool'),
  cursor: (additional_context) => ({ additional_context }),
  copilot: (additionalContext) => ({ additionalContext }),
  // Antigravity can only replace what the tool said, so the tool's own words come first.
  antigravity: (text, { result }) => ({ overwriteResult: [typeof result === 'string' ? result : result && JSON.stringify(result), text].filter(Boolean).join('\n\n') }),
};

try {
  const input = JSON.parse(readFileSync(0, 'utf8')), who = process.argv[process.argv.indexOf('--for') + 1 || Infinity], roots = [input.workspacePaths, input.workspace_roots].flat().filter((x) => typeof x === 'string');
  const cwd = input.cwd || env.CLAUDE_PROJECT_DIR || env.DEVIN_PROJECT_DIR || env.TRAE_PROJECT_DIR || roots[0] || process.cwd();
  const files = touched(input).filter((f) => EXT.test(f)), config = files.length ? readConfig(cwd) : null;
  const said = files.length && !(who === 'claude' && twice(input, roots[0] || env.CLAUDE_PROJECT_DIR || cwd)) ? files.map((f) => { try { return check(resolve(cwd, f), config); } catch { return ''; } }).filter(Boolean) : [];
  if (said.length) console.log(JSON.stringify((ANSWER[who] || claude('PostToolUse'))(`${said.join('\n\n')}\nDo not swap one tell for its opposite.`, input)));
} catch { /* never get in the way of an edit */ }
