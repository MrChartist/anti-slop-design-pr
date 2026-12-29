// The coding assistants `init` can serve: what each one reads and where, as its own documentation says.
// Data only. kit.mjs writes the files, after-edit.mjs answers the hooks.
//
//   marks     files or folders that show a project already uses it
//   skills    the folders it looks for skills in, the first one preferred; none when its documentation names none
//   agents    false when its documentation does not say it reads AGENTS.md
//   imports   a file of its own that has to point at AGENTS.md: always, or only when one of `when` is there;
//             not when `unless` (a setting of its own) already names AGENTS.md
//   hides     files that make it stop reading AGENTS.md
//   instead   a file it reads only while there is no AGENTS.md
//   rules     a rule file, for the one that has no AGENTS.md
//   mcp       files (the first that exists, else the first), the path of the server list, and the shape of an entry
//   hook      the check after each edit. `cmd` is the command, @ is the script; `at` the path of the list, `entry` what is added to it
//             `else` is another file of its own that wins when it already holds that event; `answer` how it speaks to the model
//             `unsaid`: its documentation does not name the fields of an edit, so the script accepts the usual ones
//   then      what the person still has to do
//   docs      where this was read, on the day in READ

export const READ = '2026-12-28';
const NAME = 'anti-slop-design-pro', SCRIPT = `${NAME}/scripts/after-edit.mjs`;
export const HOOK_SCRIPT = SCRIPT, SERVER = 'anti-slop';

const run = { command: 'npx', args: ['-y', 'github:MrChartist/anti-slop-design-pr#kit', 'mcp'] };
export const SHAPES = { plain: run, typed: { type: 'stdio', ...run }, list: { type: 'local', command: [run.command, ...run.args] } };

const AGENTS = '.agents/skills', CLAUDE = '.claude/skills', EVENT = ['hooks', 'PostToolUse'];
const group = (matcher, more = {}) => (command) => ({ matcher, hooks: [{ type: 'command', command, timeout: 10, ...more }] });
const TRUST = (who) => `${who} runs a project's hook only in a folder you trust: say yes when it asks`;
const CLAUDE_FORM = 'hookSpecificOutput.additionalContext, JSON on stdout';

export const ASSISTANTS = [
  {
    id: 'claude', name: 'Claude Code', marks: ['.claude', 'CLAUDE.md', 'CLAUDE.local.md'], skills: [CLAUDE],
    imports: { files: ['CLAUDE.md', '.claude/CLAUDE.md'], when: ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md'] },
    mcp: { files: ['.mcp.json'], at: ['mcpServers'], shape: 'typed' },
    hook: { file: '.claude/settings.json', at: EVENT, cmd: 'node "${CLAUDE_PROJECT_DIR}/@" --for claude', entry: group('Edit|Write'), answer: CLAUDE_FORM },
    docs: { hook: 'https://code.claude.com/docs/en/hooks', mcp: 'https://code.claude.com/docs/en/mcp', skill: 'https://code.claude.com/docs/en/skills', instructions: 'https://code.claude.com/docs/en/memory' },
  },
  {
    id: 'codex', name: 'Codex', marks: ['.codex', 'AGENTS.override.md'], skills: [AGENTS], hides: ['AGENTS.override.md'],
    mcp: { files: ['.codex/config.toml'], toml: true, shape: 'plain' },
    hook: { file: '.codex/hooks.json', at: EVENT, cmd: 'node "$(git rev-parse --show-toplevel)/@" --for codex', entry: group('Edit|Write'), answer: CLAUDE_FORM, then: 'type /hooks in Codex and trust it: Codex skips a new hook until you do' },
    docs: { hook: 'https://learn.chatgpt.com/docs/hooks', mcp: 'https://learn.chatgpt.com/docs/extend/mcp', skill: 'https://learn.chatgpt.com/docs/build-skills', instructions: 'https://learn.chatgpt.com/docs/agent-configuration/agents-md' },
  },
  {
    id: 'cursor', name: 'Cursor', marks: ['.cursor', '.cursorrules'], skills: [AGENTS, CLAUDE],
    mcp: { files: ['.cursor/mcp.json'], at: ['mcpServers'], shape: 'typed' },
    hook: { file: '.cursor/hooks.json', top: { version: 1 }, at: ['hooks', 'postToolUse'], cmd: 'node @ --for cursor', entry: (command) => ({ command, matcher: 'Write', timeout: 10 }), answer: 'additional_context, JSON on stdout', unsaid: true },
    docs: { hook: 'https://cursor.com/docs/hooks', mcp: 'https://cursor.com/docs/mcp', skill: 'https://cursor.com/docs/skills', instructions: 'https://cursor.com/docs/rules' },
  },
  {
    id: 'gemini', name: 'Gemini CLI', marks: ['.gemini', 'GEMINI.md'], skills: [AGENTS], imports: { files: ['GEMINI.md'], unless: { file: '.gemini/settings.json', at: ['context', 'fileName'] } },
    mcp: { files: ['.gemini/settings.json'], at: ['mcpServers'], shape: 'plain' },
    hook: { file: '.gemini/settings.json', at: ['hooks', 'AfterTool'], cmd: 'node "$GEMINI_PROJECT_DIR/@" --for gemini', entry: group('write_file|replace', { name: NAME, timeout: 10_000 }), answer: CLAUDE_FORM, then: 'Gemini CLI warns before it runs a new project hook: allow it' },
    docs: { hook: 'https://geminicli.com/docs/hooks/reference/', mcp: 'https://geminicli.com/docs/tools/mcp-server/', skill: 'https://geminicli.com/docs/cli/skills/', instructions: 'https://geminicli.com/docs/cli/gemini-md/' },
  },
  {
    id: 'copilot', name: 'GitHub Copilot', also: ['vscode'], marks: ['.github/copilot-instructions.md', '.github/copilot', '.github/instructions', '.github/prompts', '.github/hooks', '.github/skills', '.github/mcp.json'], skills: [AGENTS, CLAUDE],
    mcp: { files: ['.mcp.json'], at: ['mcpServers'], shape: 'typed', then: 'on github.com the coding agent takes its MCP servers from the repository settings, not from a file' },
    hook: { file: '.github/hooks/anti-slop-design-pro.json', top: { version: 1 }, at: ['hooks', 'postToolUse'], cmd: 'node @ --for copilot', entry: (command) => ({ type: 'command', matcher: 'create|edit|str_replace_editor|apply_patch', command, cwd: '.', timeoutSec: 10 }), answer: 'additionalContext, JSON on stdout', unsaid: true },
    docs: { hook: 'https://docs.github.com/en/copilot/reference/hooks-reference', mcp: 'https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers', skill: 'https://docs.github.com/en/copilot/concepts/customizations/agent-skills', instructions: 'https://docs.github.com/en/copilot/reference/custom-instructions-support' },
  },
  {
    id: 'devin', name: 'Devin Desktop and CLI (Windsurf before)', also: ['windsurf'], marks: ['.devin', '.windsurf', '.windsurfrules'], skills: [AGENTS, CLAUDE],
    mcp: { files: ['.devin/mcp_config.json'], at: ['mcpServers'], shape: 'plain' },
    hook: { file: '.devin/hooks.v1.json', at: ['PostToolUse'], cmd: 'node "$DEVIN_PROJECT_DIR/@" --for devin', entry: group('^(write|edit|apply_patch)$'), answer: CLAUDE_FORM, unsaid: true, then: TRUST('Devin') },
    docs: { hook: 'https://docs.devin.ai/cli/extensibility/hooks/overview', mcp: 'https://docs.devin.ai/cli/extensibility/mcp/configuration', skill: 'https://docs.devin.ai/cli/extensibility/skills/overview', instructions: 'https://docs.devin.ai/cli/extensibility/rules' },
  },
  {
    id: 'qwen', name: 'Qwen Code', marks: ['.qwen', 'QWEN.md'], skills: [AGENTS],
    mcp: { files: ['.qwen/settings.json'], at: ['mcpServers'], shape: 'plain' },
    hook: { file: '.qwen/settings.json', at: EVENT, cmd: 'node "$QWEN_PROJECT_DIR/@" --for qwen', entry: group('^(write_file|edit)$', { name: NAME }), answer: CLAUDE_FORM, then: TRUST('Qwen Code') },
    docs: { hook: 'https://qwenlm.github.io/qwen-code-docs/en/users/features/hooks/', mcp: 'https://qwenlm.github.io/qwen-code-docs/en/users/features/mcp/', skill: 'https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/', instructions: 'https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/' },
  },
  {
    id: 'factory', name: 'Factory Droid', also: ['droid'], marks: ['.factory'], skills: [AGENTS],
    mcp: { files: ['.factory/mcp.json'], at: ['mcpServers'], shape: 'typed' },
    hook: { file: '.factory/hooks.json', at: ['PostToolUse'], cmd: 'node "$FACTORY_PROJECT_DIR/@" --for factory', else: { file: '.factory/settings.json', at: EVENT }, entry: group('Create|Edit|ApplyPatch'), answer: CLAUDE_FORM, then: TRUST('Droid') },
    docs: { hook: 'https://docs.factory.com/harness/hooks', mcp: 'https://docs.factory.com/harness/mcp', skill: 'https://docs.factory.com/harness/skills', instructions: 'https://docs.factory.com/harness/agents-md' },
  },
  {
    id: 'kiro', name: 'Kiro', marks: ['.kiro'], skills: ['.kiro/skills'],
    mcp: { files: ['.kiro/settings/mcp.json'], at: ['mcpServers'], shape: 'plain' },
    hook: { file: '.kiro/hooks/anti-slop-design-pro.json', top: { version: 'v1' }, at: ['hooks'], cmd: 'node @ --for kiro', entry: (command) => ({ name: 'Interface check after an edit', trigger: 'PostToolUse', matcher: '^(fs_write|fs_append|str_replace)$', action: { type: 'command', command }, timeout: 10 }), answer: CLAUDE_FORM, unsaid: true },
    docs: { hook: 'https://kiro.dev/docs/hooks/types/', mcp: 'https://kiro.dev/docs/mcp/configuration/', skill: 'https://kiro.dev/docs/skills/', instructions: 'https://kiro.dev/docs/steering/' },
  },
  {
    id: 'antigravity', name: 'Antigravity', marks: ['.agents/rules', '.agents/hooks.json', '.agents/mcp_config.json'], skills: [AGENTS],
    mcp: { files: ['.agents/mcp_config.json'], at: ['mcpServers'], shape: 'plain' },
    // Its commands start in the folder of hooks.json, so the path is given from there.
    hook: { file: '.agents/hooks.json', from: '.agents', at: [NAME, 'PostToolUse'], cmd: 'node @ --for antigravity', entry: group('write_file|edit_file'), answer: "overwriteResult, JSON on stdout: the tool's own result with ours under it" },
    docs: { hook: 'https://antigravity.google/docs/hooks/', mcp: 'https://antigravity.google/docs/mcp/', skill: 'https://antigravity.google/docs/skills/', instructions: 'https://antigravity.google/docs/rules/' },
  },
  {
    id: 'trae', name: 'Trae', marks: ['.trae'], skills: [AGENTS],
    mcp: { files: ['.trae/mcp.json'], at: ['mcpServers'], shape: 'plain' },
    hook: { file: '.trae/hooks.json', top: { version: 1 }, at: EVENT, cmd: 'node @ --for trae', entry: group('^(Write|Edit)$'), answer: CLAUDE_FORM, unsaid: true, then: 'switch the project hook on in Trae: Settings, Hooks. AGENTS.md and the .agents skill folder have a switch in its settings as well' },
    docs: { hook: 'https://docs.trae.ai/ide/hook-configuration-reference', mcp: 'https://docs.trae.ai/ide/add-mcp-servers', skill: 'https://docs.trae.ai/ide/skills', instructions: 'https://docs.trae.ai/ide/rules' },
  },
  {
    id: 'opencode', name: 'OpenCode', marks: ['.opencode', 'opencode.json', 'opencode.jsonc'], skills: [AGENTS, CLAUDE], instead: 'CLAUDE.md',
    // Kilo Code reads opencode.json in the root as well and wants another shape there, so a new file goes into the folder.
    mcp: { files: ['.opencode/opencode.json', '.opencode/opencode.jsonc', 'opencode.json', 'opencode.jsonc'], at: ['mcp', 'servers'], older: ['mcp'], shape: 'list' },
    docs: { mcp: 'https://opencode.ai/docs/mcp-servers/', skill: 'https://opencode.ai/docs/skills/', instructions: 'https://opencode.ai/docs/instructions/' },
  },
  {
    id: 'kilo', name: 'Kilo Code', marks: ['.kilo', '.kilocode', 'kilo.json', 'kilo.jsonc'], skills: [AGENTS],
    mcp: { files: ['kilo.jsonc', 'kilo.json', '.kilo/kilo.jsonc', '.kilo/kilo.json'], at: ['mcp'], shape: 'list' },
    docs: { mcp: 'https://kilo.ai/docs/automate/mcp/using-in-cli', skill: 'https://kilo.ai/docs/customize/skills', instructions: 'https://kilo.ai/docs/customize/agents-md' },
  },
  {
    id: 'zed', name: 'Zed', marks: ['.zed', '.rules'], skills: [AGENTS], instead: 'CLAUDE.md', hides: ['.rules', '.cursorrules', '.windsurfrules', '.clinerules', '.github/copilot-instructions.md', 'AGENT.md'],
    mcp: { files: ['.zed/settings.json'], at: ['context_servers'], shape: 'plain' },
    docs: { mcp: 'https://zed.dev/docs/ai/mcp', skill: 'https://zed.dev/docs/ai/skills', instructions: 'https://zed.dev/docs/ai/instructions' },
  },
  {
    id: 'junie', name: 'Junie', marks: ['.junie'], skills: [AGENTS], hides: ['.junie/AGENTS.md'],
    mcp: { files: ['.junie/mcp/mcp.json'], at: ['mcpServers'], shape: 'plain' },
    docs: { mcp: 'https://junie.jetbrains.com/docs/junie-cli-mcp-configuration.html', skill: 'https://junie.jetbrains.com/docs/agent-skills.html', instructions: 'https://junie.jetbrains.com/docs/guidelines-and-memory.html' },
  },
  {
    id: 'warp', name: 'Warp', marks: ['.warp', 'WARP.md'], skills: [AGENTS, CLAUDE], hides: ['WARP.md'],
    mcp: { files: ['.warp/.mcp.json'], at: ['mcpServers'], shape: 'plain', then: "Warp never starts a project's MCP server by itself: start it once in its MCP settings" },
    docs: { mcp: 'https://docs.warp.dev/agents/capabilities/mcp/', skill: 'https://docs.warp.dev/agents/capabilities/skills/', instructions: 'https://docs.warp.dev/agents/capabilities/rules/' },
  },
  {
    id: 'amp', name: 'Amp', marks: ['.amp'], skills: [AGENTS, CLAUDE], instead: 'CLAUDE.md',
    mcp: { files: ['.amp/settings.json', '.amp/settings.jsonc'], at: ['amp.mcpServers'], shape: 'plain' },
    docs: { mcp: 'https://ampcode.com/docs/customize/mcp', skill: 'https://ampcode.com/docs/customize/skills', instructions: 'https://ampcode.com/docs/customize/agents-md' },
  },
  {
    id: 'cline', name: 'Cline', marks: ['.cline', '.clinerules'], skills: [AGENTS, CLAUDE],
    mcp: { own: '~/.cline/data/settings/cline_mcp_settings.json', at: ['mcpServers'], shape: 'plain' },
    docs: { mcp: 'https://docs.cline.bot/mcp/mcp-overview', skill: 'https://docs.cline.bot/getting-started/config', instructions: 'https://docs.cline.bot/customization/cline-rules' },
  },
  {
    id: 'goose', name: 'Goose', marks: ['.goose', '.goosehints'], skills: [AGENTS, CLAUDE],
    docs: { skill: 'https://goose-docs.ai/docs/guides/context-engineering/using-skills', instructions: 'https://goose-docs.ai/docs/guides/context-engineering/using-goosehints' },
  },
  {
    id: 'continue', name: 'Continue', marks: ['.continue'], agents: false,
    rules: { file: '.continue/rules/anti-slop-design-pro.md', head: 'name: Interface design\ndescription: Direction and checks for anything a person will look at\nalwaysApply: true' },
    mcp: { files: ['.continue/mcpServers/mcp.json'], at: ['mcpServers'], shape: 'plain' },
    docs: { mcp: 'https://docs.continue.dev/customize/deep-dives/mcp', instructions: 'https://docs.continue.dev/customize/deep-dives/rules' },
  },
];

export const IDS = ASSISTANTS.map((a) => a.id);
export const assistant = (id) => ASSISTANTS.find((a) => a.id === id || a.also?.includes(id));
