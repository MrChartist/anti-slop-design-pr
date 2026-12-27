// After an interface file is written, tells the agent what is broken or drifting. Silent when all is well,
// and never blocks: a hook that nags gets switched off.
import { readFileSync, statSync } from 'node:fs';
import { EXT, lintSource } from '../skills/anti-slop-design-pro/scripts/lib/lint.mjs';
import { verdict } from '../skills/anti-slop-design-pro/scripts/lib/verdict.mjs';
import { readConfig } from '../skills/anti-slop-design-pro/scripts/lib/project.mjs';
import { RULE } from '../skills/anti-slop-design-pro/scripts/lib/rules.mjs';

try {
  const input = JSON.parse(readFileSync(0, 'utf8')); const file = input.tool_input?.file_path;
  if (file && EXT.test(file) && !/node_modules|\.min\.|[\\/]dist[\\/]/.test(file) && statSync(file).size < 600_000) {
    const config = readConfig(input.cwd || process.cwd());
    // A single file cannot prove that another one lacks the reduced-motion or focus rule.
    const doc = /<html\b/i.test(readFileSync(file, 'utf8'));
    const f = lintSource(readFileSync(file, 'utf8'), file, { config }).filter((x) => doc || !['no-reduced-motion', 'focus-removed'].includes(x.id)); const v = verdict(f, config.limit);
    if (!v.pass) {
      const show = f.filter((x) => !x.waived && (RULE[x.id].family === 'floor' || v.over.length)).sort((a, b) => RULE[a.id].weight - RULE[b.id].weight).slice(0, 8);
      const msg = `anti-slop-design-pro, ${file}: ${v.floor.length ? `${v.floor.length} floor problem(s)` : ''}${v.floor.length && v.over.length ? '; ' : ''}${v.over.length ? `drift default ${v.drift.default}/${v.limit.default}, costume ${v.drift.costume}/${v.limit.costume}` : ''}.\n${show.map((x) => `- ${x.id} (line ${x.line}): ${RULE[x.id].fix}`).join('\n')}\nDo not swap one tell for its opposite.`;
      console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: msg } }));
    }
  }
} catch { /* never get in the way of an edit */ }
