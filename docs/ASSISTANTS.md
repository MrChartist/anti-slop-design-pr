# Coding assistants

```bash
npx github:MrChartist/anti-slop-design-pr#kit init                       # those the project already uses
npx github:MrChartist/anti-slop-design-pr#kit init --for cursor,gemini   # those you name
```

**What was checked, and what was not.** Every file name and shape below was read in the assistant's own documentation on 28 December 2026. Tests write the files, read them back, feed the check what each documentation says it will be sent, and look at the answer. The assistants themselves were not run here. If one of them does not pick something up, its documentation has probably moved on: please open an issue.

| Assistant | `--for` | Instructions | Skill | MCP server | Check after each edit |
|---|---|---|---|---|---|
| Claude Code | `claude` | `AGENTS.md`, and a line in `CLAUDE.md` if there is one | `.claude/skills` | `.mcp.json` | `.claude/settings.json` |
| Codex | `codex` | `AGENTS.md` | `.agents/skills` | `.codex/config.toml` | `.codex/hooks.json` |
| Cursor | `cursor` | `AGENTS.md` | `.agents/skills` | `.cursor/mcp.json` | `.cursor/hooks.json` |
| Gemini CLI | `gemini` | `AGENTS.md`, through a line in `GEMINI.md` | `.agents/skills` | `.gemini/settings.json` | `.gemini/settings.json` |
| GitHub Copilot | `copilot` | `AGENTS.md` | `.agents/skills` | `.mcp.json` | `.github/hooks/anti-slop-design-pro.json` |
| Devin Desktop and CLI (Windsurf before) | `devin` | `AGENTS.md` | `.agents/skills` | `.devin/mcp_config.json` | `.devin/hooks.v1.json` |
| Qwen Code | `qwen` | `AGENTS.md` | `.agents/skills` | `.qwen/settings.json` | `.qwen/settings.json` |
| Factory Droid | `factory` | `AGENTS.md` | `.agents/skills` | `.factory/mcp.json` | `.factory/hooks.json` |
| Kiro | `kiro` | `AGENTS.md` | `.kiro/skills` | `.kiro/settings/mcp.json` | `.kiro/hooks/anti-slop-design-pro.json` |
| Antigravity | `antigravity` | `AGENTS.md` | `.agents/skills` | `.agents/mcp_config.json` | `.agents/hooks.json` |
| Trae | `trae` | `AGENTS.md` | `.agents/skills` | `.trae/mcp.json` | `.trae/hooks.json` |
| OpenCode | `opencode` | `AGENTS.md` | `.agents/skills` | `.opencode/opencode.json` | no |
| Kilo Code | `kilo` | `AGENTS.md` | `.agents/skills` | `kilo.jsonc` | no |
| Zed | `zed` | `AGENTS.md` | `.agents/skills` | `.zed/settings.json` | no |
| Junie | `junie` | `AGENTS.md` | `.agents/skills` | `.junie/mcp/mcp.json` | no |
| Warp | `warp` | `AGENTS.md` | `.agents/skills` | `.warp/.mcp.json` | no |
| Amp | `amp` | `AGENTS.md` | `.agents/skills` | `.amp/settings.json` | no |
| Cline | `cline` | `AGENTS.md` | `.agents/skills` | by hand, `init` prints it | no |
| Goose | `goose` | `AGENTS.md` | `.agents/skills` | by hand | no |
| Continue | `continue` | `.continue/rules/anti-slop-design-pro.md` | through the rule | `.continue/mcpServers/mcp.json` | no |

Windsurf is now Devin Desktop: `--for windsurf` means `devin`. `--for vscode` means `copilot`, `--for droid` means `factory`. The list itself is data: [assistants.mjs](../skills/anti-slop-design-pro/scripts/lib/assistants.mjs).

## What `init` does

- **One copy of the skill.** It goes where most of the named assistants look, `.agents/skills` or `.claude/skills`, or stays where a copy already is. An assistant that looks only somewhere else gets a short `SKILL.md` there that points at the copy.
- **Instructions.** A marked block in `AGENTS.md`. Running it again renews the block and touches nothing else.
- **JSON files** keep all they hold. Only our MCP server and our check are added, once. A file with comments, or one that cannot be read, is left alone, and `init` prints what to put into it.
- **Helpers for Claude Code.** Four files in `.claude/agents`: one that gathers, one that builds a section, one that checks, one that reads the finished page. A file of yours with the same name is left alone. Every other assistant can give the same work to its own helpers with the text of `antislop plan give`.
- **Nothing found?** Then it writes the skill for Claude Code, `AGENTS.md` and `antislop.json`, and tells you how to name an assistant.
- `init --parts skill,agents,cursor,codex,ci,config` works as before.

## The check after each edit

After an interface file is written, the script reads it and tells the assistant what is broken or drifting. It says nothing about other files, nothing when all is well, and never blocks an edit. It needs Node 20.3 or later on the path, and the commands are written for a POSIX shell.

| Assistant | Answer it gets | The fields of an edit | Before it runs |
|---|---|---|---|
| Claude Code | `hookSpecificOutput.additionalContext` | documented |  |
| Codex | `hookSpecificOutput.additionalContext` | documented | Type /hooks in Codex and trust it: Codex skips a new hook until you do |
| Cursor | `additional_context` | not named in the documentation |  |
| Gemini CLI | `hookSpecificOutput.additionalContext` | documented | Gemini CLI warns before it runs a new project hook: allow it |
| GitHub Copilot | `additionalContext` | not named in the documentation |  |
| Devin Desktop and CLI (Windsurf before) | `hookSpecificOutput.additionalContext` | not named in the documentation | Devin runs a project's hook only in a folder you trust: say yes when it asks |
| Qwen Code | `hookSpecificOutput.additionalContext` | documented | Qwen Code runs a project's hook only in a folder you trust: say yes when it asks |
| Factory Droid | `hookSpecificOutput.additionalContext` | documented | Droid runs a project's hook only in a folder you trust: say yes when it asks |
| Kiro | `hookSpecificOutput.additionalContext` | not named in the documentation |  |
| Antigravity | `overwriteResult` | documented |  |
| Trae | `hookSpecificOutput.additionalContext` | not named in the documentation | Switch the project hook on in Trae: Settings, Hooks. AGENTS.md and the .agents skill folder have a switch in its settings as well |

- Where the documentation does not name the fields, the script accepts `file_path`, `path`, `filePath`, `Path` and a patch. If an assistant sends something else, the check stays silent.
- Antigravity has no way to add a remark. It can only replace what the tool said, so the tool's own words are repeated with ours under them.
- Kiro documents this answer for the IDE. For its command line, the documentation promises only that a hook's output is read at the start of a session and with a prompt, so the check may go unheard there.
- Cursor, Copilot, Devin and Trae can run the hooks in `.claude/settings.json` as well. The Claude Code hook stays silent when it sees that one of them has its own.
- The Claude Code plugin brings the check with it. If you use the plugin, take our entry out of `.claude/settings.json`, or you hear everything twice.
- **Junie** has hooks, but ignores those in a project unless the person asks for them. For yourself, put one with the matcher `Edit|Write|apply_patch` into `~/.junie/config.json`.
- **OpenCode, Kilo Code and Amp** offer this only through a plugin written in JavaScript or TypeScript, and **Cline** through its SDK. We write none.
- **Zed, Goose, Warp and Continue:** no hook after an edit was found in their documentation.

## By hand

1. Put the folder [skills/anti-slop-design-pro](../skills/anti-slop-design-pro) into the skill folder from the table.
2. Copy [assets/agents.md](../skills/anti-slop-design-pro/assets/agents.md) into `AGENTS.md`, and change `.claude/skills` in it if the skill lies elsewhere. For Claude Code with a `CLAUDE.md`, add the line `@AGENTS.md` there. For Gemini CLI, add `@./AGENTS.md` to `GEMINI.md`.
3. Add the MCP server to the file in the table. Most take this:

```json
{
  "mcpServers": {
    "anti-slop": {
      "command": "npx",
      "args": [
        "-y",
        "github:MrChartist/anti-slop-design-pr#kit",
        "mcp"
      ]
    }
  }
}
```

Others keep the same entry elsewhere: OpenCode under `mcp`, then `servers` (as `"type": "local", "command": ["npx", "-y", …]`); Kilo Code under `mcp` (as `"type": "local", "command": ["npx", "-y", …]`); Zed under `context_servers`; Amp under `amp.mcpServers`. Codex takes TOML:

```toml
[mcp_servers.anti-slop]
command = "npx"
args = ["-y", "github:MrChartist/anti-slop-design-pr#kit", "mcp"]
```

For Goose, add it as an extension in its own settings. The Copilot coding agent on github.com takes its servers from the repository's settings.

4. Add the check. The entry for each, for a skill in the folder the path names. Change the path if yours lies elsewhere:

<details><summary>Claude Code: <code>.claude/settings.json</code></summary>

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/skills/anti-slop-design-pro/scripts/after-edit.mjs\" --for claude",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

</details>

<details><summary>Codex: <code>.codex/hooks.json</code></summary>

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$(git rev-parse --show-toplevel)/.agents/skills/anti-slop-design-pro/scripts/after-edit.mjs\" --for codex",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

</details>

<details><summary>Cursor: <code>.cursor/hooks.json</code></summary>

```json
{
  "version": 1,
  "hooks": {
    "postToolUse": [
      {
        "command": "node .agents/skills/anti-slop-design-pro/scripts/after-edit.mjs --for cursor",
        "matcher": "Write",
        "timeout": 10
      }
    ]
  }
}
```

</details>

<details><summary>Gemini CLI: <code>.gemini/settings.json</code></summary>

```json
{
  "hooks": {
    "AfterTool": [
      {
        "matcher": "write_file|replace",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$GEMINI_PROJECT_DIR/.agents/skills/anti-slop-design-pro/scripts/after-edit.mjs\" --for gemini",
            "timeout": 10000,
            "name": "anti-slop-design-pro"
          }
        ]
      }
    ]
  }
}
```

</details>

<details><summary>GitHub Copilot: <code>.github/hooks/anti-slop-design-pro.json</code></summary>

```json
{
  "version": 1,
  "hooks": {
    "postToolUse": [
      {
        "type": "command",
        "matcher": "create|edit|str_replace_editor|apply_patch",
        "command": "node .agents/skills/anti-slop-design-pro/scripts/after-edit.mjs --for copilot",
        "cwd": ".",
        "timeoutSec": 10
      }
    ]
  }
}
```

</details>

<details><summary>Devin Desktop and CLI (Windsurf before): <code>.devin/hooks.v1.json</code></summary>

```json
{
  "PostToolUse": [
    {
      "matcher": "^(write|edit|apply_patch)$",
      "hooks": [
        {
          "type": "command",
          "command": "node \"$DEVIN_PROJECT_DIR/.agents/skills/anti-slop-design-pro/scripts/after-edit.mjs\" --for devin",
          "timeout": 10
        }
      ]
    }
  ]
}
```

</details>

<details><summary>Qwen Code: <code>.qwen/settings.json</code></summary>

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "^(write_file|edit)$",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$QWEN_PROJECT_DIR/.agents/skills/anti-slop-design-pro/scripts/after-edit.mjs\" --for qwen",
            "timeout": 10,
            "name": "anti-slop-design-pro"
          }
        ]
      }
    ]
  }
}
```

</details>

<details><summary>Factory Droid: <code>.factory/hooks.json</code></summary>

```json
{
  "PostToolUse": [
    {
      "matcher": "Create|Edit|ApplyPatch",
      "hooks": [
        {
          "type": "command",
          "command": "node \"$FACTORY_PROJECT_DIR/.agents/skills/anti-slop-design-pro/scripts/after-edit.mjs\" --for factory",
          "timeout": 10
        }
      ]
    }
  ]
}
```

</details>

<details><summary>Kiro: <code>.kiro/hooks/anti-slop-design-pro.json</code></summary>

```json
{
  "version": "v1",
  "hooks": [
    {
      "name": "Interface check after an edit",
      "trigger": "PostToolUse",
      "matcher": "^(fs_write|fs_append|str_replace)$",
      "action": {
        "type": "command",
        "command": "node .agents/skills/anti-slop-design-pro/scripts/after-edit.mjs --for kiro"
      },
      "timeout": 10
    }
  ]
}
```

</details>

<details><summary>Antigravity: <code>.agents/hooks.json</code></summary>

```json
{
  "anti-slop-design-pro": {
    "PostToolUse": [
      {
        "matcher": "write_file|edit_file",
        "hooks": [
          {
            "type": "command",
            "command": "node ./skills/anti-slop-design-pro/scripts/after-edit.mjs --for antigravity",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

</details>

<details><summary>Trae: <code>.trae/hooks.json</code></summary>

```json
{
  "version": 1,
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "^(Write|Edit)$",
        "hooks": [
          {
            "type": "command",
            "command": "node .agents/skills/anti-slop-design-pro/scripts/after-edit.mjs --for trae",
            "timeout": 10
          }
        ]
      }
    ]
  }
}
```

</details>

## Sources

All read on 28 December 2026.

| Assistant | Instructions | Skill | MCP | Hook |
|---|---|---|---|---|
| Claude Code | [page](https://code.claude.com/docs/en/memory) | [page](https://code.claude.com/docs/en/skills) | [page](https://code.claude.com/docs/en/mcp) | [page](https://code.claude.com/docs/en/hooks) |
| Codex | [page](https://learn.chatgpt.com/docs/agent-configuration/agents-md) | [page](https://learn.chatgpt.com/docs/build-skills) | [page](https://learn.chatgpt.com/docs/extend/mcp) | [page](https://learn.chatgpt.com/docs/hooks) |
| Cursor | [page](https://cursor.com/docs/rules) | [page](https://cursor.com/docs/skills) | [page](https://cursor.com/docs/mcp) | [page](https://cursor.com/docs/hooks) |
| Gemini CLI | [page](https://geminicli.com/docs/cli/gemini-md/) | [page](https://geminicli.com/docs/cli/skills/) | [page](https://geminicli.com/docs/tools/mcp-server/) | [page](https://geminicli.com/docs/hooks/reference/) |
| GitHub Copilot | [page](https://docs.github.com/en/copilot/reference/custom-instructions-support) | [page](https://docs.github.com/en/copilot/concepts/customizations/agent-skills) | [page](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers) | [page](https://docs.github.com/en/copilot/reference/hooks-reference) |
| Devin Desktop and CLI (Windsurf before) | [page](https://docs.devin.ai/cli/extensibility/rules) | [page](https://docs.devin.ai/cli/extensibility/skills/overview) | [page](https://docs.devin.ai/cli/extensibility/mcp/configuration) | [page](https://docs.devin.ai/cli/extensibility/hooks/overview) |
| Qwen Code | [page](https://qwenlm.github.io/qwen-code-docs/en/users/features/memory/) | [page](https://qwenlm.github.io/qwen-code-docs/en/users/features/skills/) | [page](https://qwenlm.github.io/qwen-code-docs/en/users/features/mcp/) | [page](https://qwenlm.github.io/qwen-code-docs/en/users/features/hooks/) |
| Factory Droid | [page](https://docs.factory.com/harness/agents-md) | [page](https://docs.factory.com/harness/skills) | [page](https://docs.factory.com/harness/mcp) | [page](https://docs.factory.com/harness/hooks) |
| Kiro | [page](https://kiro.dev/docs/steering/) | [page](https://kiro.dev/docs/skills/) | [page](https://kiro.dev/docs/mcp/configuration/) | [page](https://kiro.dev/docs/hooks/types/) |
| Antigravity | [page](https://antigravity.google/docs/rules/) | [page](https://antigravity.google/docs/skills/) | [page](https://antigravity.google/docs/mcp/) | [page](https://antigravity.google/docs/hooks/) |
| Trae | [page](https://docs.trae.ai/ide/rules) | [page](https://docs.trae.ai/ide/skills) | [page](https://docs.trae.ai/ide/add-mcp-servers) | [page](https://docs.trae.ai/ide/hook-configuration-reference) |
| OpenCode | [page](https://opencode.ai/docs/instructions/) | [page](https://opencode.ai/docs/skills/) | [page](https://opencode.ai/docs/mcp-servers/) |  |
| Kilo Code | [page](https://kilo.ai/docs/customize/agents-md) | [page](https://kilo.ai/docs/customize/skills) | [page](https://kilo.ai/docs/automate/mcp/using-in-cli) |  |
| Zed | [page](https://zed.dev/docs/ai/instructions) | [page](https://zed.dev/docs/ai/skills) | [page](https://zed.dev/docs/ai/mcp) |  |
| Junie | [page](https://junie.jetbrains.com/docs/guidelines-and-memory.html) | [page](https://junie.jetbrains.com/docs/agent-skills.html) | [page](https://junie.jetbrains.com/docs/junie-cli-mcp-configuration.html) |  |
| Warp | [page](https://docs.warp.dev/agents/capabilities/rules/) | [page](https://docs.warp.dev/agents/capabilities/skills/) | [page](https://docs.warp.dev/agents/capabilities/mcp/) |  |
| Amp | [page](https://ampcode.com/docs/customize/agents-md) | [page](https://ampcode.com/docs/customize/skills) | [page](https://ampcode.com/docs/customize/mcp) |  |
| Cline | [page](https://docs.cline.bot/customization/cline-rules) | [page](https://docs.cline.bot/getting-started/config) | [page](https://docs.cline.bot/mcp/mcp-overview) |  |
| Goose | [page](https://goose-docs.ai/docs/guides/context-engineering/using-goosehints) | [page](https://goose-docs.ai/docs/guides/context-engineering/using-skills) |  |  |
| Continue | [page](https://docs.continue.dev/customize/deep-dives/rules) |  | [page](https://docs.continue.dev/customize/deep-dives/mcp) |  |

Goose's settings: [page](https://goose-docs.ai/docs/guides/config-files). Junie's hooks: [page](https://junie.jetbrains.com/docs/junie-cli-hooks.html).

**Left out.** Roo Code: its documentation says the extension was shut down on 15 May 2026.
