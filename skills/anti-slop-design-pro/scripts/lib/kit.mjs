// `init`: drops the kit into a project as an asset, for whichever agents it uses.
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SKILL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const asset = (n) => readFileSync(join(SKILL_DIR, 'assets', n), 'utf8');
const OPEN = '<!-- anti-slop-design-pro:start -->', CLOSE = '<!-- anti-slop-design-pro:end -->';
export const PARTS = ['skill', 'agents', 'cursor', 'codex', 'ci', 'config'];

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
    else { cpSync(SKILL_DIR, to, { recursive: true, filter: (s) => !/node_modules|\.antislop/.test(s.slice(SKILL_DIR.length)) }); done.push('wrote    .claude/skills/anti-slop-design-pro/'); }
    const more = join(SKILL_DIR, '../anti-slop-improve'), at = join(cwd, '.claude/skills/anti-slop-improve'); if (existsSync(more) && resolve(more) !== resolve(at)) { cpSync(more, at, { recursive: true }); done.push('wrote    .claude/skills/anti-slop-improve/'); }
  }
  if (parts.includes('agents')) {
    const p = join(cwd, 'AGENTS.md'); const block = `${OPEN}\n${asset('agents.md').trim()}\n${CLOSE}`; const was = existsSync(p) ? readFileSync(p, 'utf8') : '';
    const next = was.includes(OPEN) && was.includes(CLOSE) ? was.slice(0, was.indexOf(OPEN)) + block + was.slice(was.indexOf(CLOSE) + CLOSE.length) : `${was.trimEnd()}${was.trim() ? '\n\n' : ''}${block}\n`;
    writeFileSync(p, next); done.push(`${was ? 'updated ' : 'wrote   '} AGENTS.md`);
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
