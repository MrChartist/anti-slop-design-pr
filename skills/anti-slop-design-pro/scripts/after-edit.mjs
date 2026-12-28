// After an interface file is written, tells the agent what is broken or drifting. Silent when all is well,
// and never blocks: a hook that nags gets switched off.
// Claude Code names the file; Codex sends the patch, so the names are read out of it.
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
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

try {
  const input = JSON.parse(readFileSync(0, 'utf8')), cwd = input.cwd || process.cwd(), t = input.tool_input || {}, patch = [t.command, t.input].flat().filter((x) => typeof x === 'string').join('\n');
  const files = t.file_path ? [t.file_path] : [...new Set([...patch.matchAll(/^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm)].map((m) => m[1].trim()))].slice(0, 6), config = files.length ? readConfig(cwd) : null;
  const said = files.map((f) => { try { return check(resolve(cwd, f), config); } catch { return ''; } }).filter(Boolean);
  if (said.length) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: `${said.join('\n\n')}\nDo not swap one tell for its opposite.` } }));
} catch { /* never get in the way of an edit */ }
