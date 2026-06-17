# Source Map — Research Notes

> This document records which official documentation sources were used, what key rules they imply, and how they informed the implementation of this marketplace.

---

## Sources Consulted

| Source | URL | Date Read |
|---|---|---|
| Claude Code Skills | https://code.claude.com/docs/en/skills.md | 2026-06-17 |
| Claude Code Create Plugins | https://code.claude.com/docs/en/plugins.md | 2026-06-17 |
| Claude Code Plugins Reference | https://code.claude.com/docs/en/plugins-reference.md | 2026-06-17 |
| Claude Code Plugin Marketplaces | https://code.claude.com/docs/en/plugin-marketplaces.md | 2026-06-17 |
| Claude Code Discover/Install Plugins | https://code.claude.com/docs/en/discover-plugins.md | 2026-06-17 |
| Claude Code MCP | https://code.claude.com/docs/en/mcp.md | 2026-06-17 |
| Claude Code Hooks Guide | https://code.claude.com/docs/en/hooks-guide.md | 2026-06-17 |
| Claude Code Hooks Reference | https://code.claude.com/docs/en/hooks.md | 2026-06-17 |
| Agent Skills Open Standard | https://agentskills.io/ | 2026-06-17 |
| dmn-js toolkit | https://bpmn.io/toolkit/dmn-js/ | Background |
| Camunda FEEL docs | https://docs.camunda.io/docs/components/modeler/feel/ | Background |

---

## Key Rules Derived from Documentation

### Plugin Structure
- `.claude-plugin/` directory contains **only** `plugin.json`. Never put `skills/`, `hooks/`, `.mcp.json`, or `agents/` inside `.claude-plugin/`.
- All other directories (`skills/`, `hooks/`, `.mcp.json`, `agents/`) must be at the **plugin root level**.
- Plugin skills are namespaced: e.g., `/dmn-decision-tools:dmn-feel`.

### Skills (`SKILL.md`)
- Skills follow the [Agent Skills](https://agentskills.io) open standard.
- Each skill is a directory with `SKILL.md` as the entrypoint.
- The directory name under `skills/` becomes the invocation name (namespaced under the plugin).
- `SKILL.md` requires YAML frontmatter with `description` for Claude to auto-discover.
- `allowed-tools` in frontmatter grants permission without prompting.
- `disable-model-invocation: true` prevents Claude from auto-invoking (user-only trigger).
- Keep `SKILL.md` under 500 lines; move detailed reference to supporting files.
- Dynamic context injection: `` !`command` `` runs shell commands before Claude reads the content.

### Marketplace (`marketplace.json`)
- Lives at `.claude-plugin/marketplace.json` in the marketplace root.
- Required fields: `name`, `owner`, `plugins`.
- Plugin entry requires: `name`, `source`.
- Relative path source must start with `./` (e.g., `"./plugins/dmn-decision-tools"`).
- Reserved marketplace names include `claude-plugins-*`, `anthropic-*` — not applicable here.
- `version` in plugin entry or `plugin.json` pins the version. Without it, git SHA is used.

### Plugin Manifest (`plugin.json`)
- Supported fields (confirmed from official docs): `name`, `displayName`, `version`, `description`, `author`, `license`, `keywords`, `skills`, `hooks`, `mcpServers`.
- `defaultEnabled` is in the reference but only available in Claude Code v2.1.154+. **Omitted for safety.**
- `$schema` not available as an official URL at this time — omitted.
- `skills` field value: `"./skills/"` points to the skills directory.
- `hooks` field value: `"./hooks/hooks.json"` points to the hooks file.

### Hooks
- Plugin hooks file: `hooks/hooks.json` at plugin root.
- Format: `{ "hooks": { "PostToolUse": [...] } }`.
- Hook scripts receive JSON on stdin; use `jq` to extract fields.
- Use `${CLAUDE_PLUGIN_ROOT}` variable in hook command paths.
- Exit code 0 = non-blocking. Exit non-zero = blocking (use strict mode only).

### MCP Servers
- `.mcp.json` at plugin root references MCP server command + args.
- **Plan 1 decision: Omit MCP** (Option A). The `mcpServers` field is removed from `plugin.json` to avoid broken plugin load since the server binary doesn't exist yet.
- Document in README: MCP server is built in Plan 2.

### Security
- Skills with `allowed-tools` in project `.claude/skills/` take effect only after workspace trust dialog is accepted.
- Review plugin skills before trusting a repository, as a skill can grant itself broad tool access.
- Hook scripts should validate input before executing commands.

---

## DMN / FEEL Rules (for shared conventions)

### FEEL Cell Contexts
- **Input expression**: full FEEL expression (e.g., `customerType`)
- **Input entry**: unary-test (e.g., `"VIP"`, `< 100`, `-`)
- **Output entry**: literal expression (e.g., `"APPROVE"`, `["incomeInfo"]`)
- **Literal expression**: full FEEL expression (e.g., `customerType = "VIP"`)

### Custom Engine Compatibility
- The custom engine is "Camunda-like" FEEL but not fully standard FEEL.
- Skills must not claim support for features not confirmed in `engine-compatibility.md`.

### Vietnamese Output Convention
- All user-facing skill output defaults to Vietnamese.
- Technical terms use bilingual labeling on first use.
- Final reports include: Summary, Files changed, Validation status, Warnings, Next actions.
