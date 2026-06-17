# Security Policy

---

## Trusted Input Principle

All skills in this plugin follow the principle: **AI proposes; deterministic tools judge**.

Skills will never claim validation has passed unless a command or tool returned a success exit code.

---

## Skill Tool Permissions

Skills declare `allowed-tools` in their frontmatter to restrict which tools can run without user confirmation. These permissions are reviewed per skill:

| Skill | Allowed tools |
|---|---|
| `dmn-feel` | `Bash(node *)`, `Bash(npm *)`, `Bash(dmn-validator *)`, `Bash(dmn-builder *)` |
| `dmn-validate` | `Bash(dmn-validator *)`, `Bash(dmn-builder *)`, `Bash(node *)`, `Bash(npm *)`, `Read`, `Grep`, `Glob` |
| `dmn-test` | `Bash(dmn-test-harness *)`, `Bash(mvn *)`, `Bash(gradle *)`, `Bash(node *)`, `Bash(npm *)`, `Read`, `Grep`, `Glob` |
| `dmn-migrate` | `Read`, `Grep`, `Glob`, `Bash(git *)`, `Bash(mvn *)`, `Bash(gradle *)`, `Bash(node *)`, `Bash(npm *)`, `Bash(dmn-validator *)`, `Bash(dmn-test-harness *)` |

> **Note:** `allowed-tools` in project-level skills only takes effect after the workspace trust dialog is accepted. Review plugin skills before trusting a repository.

---

## Hook Security

The post-write hook (`hooks/scripts/post-write-dmn-validate.sh`) follows these safety rules:

1. Reads file path from stdin JSON using `jq` (or grep/sed fallback)
2. Only runs known validator commands (`dmn-validator`)
3. If the validator is not installed, prints a non-blocking warning and exits `0`
4. Uses `DMN_PLUGIN_STRICT_VALIDATE=1` environment variable to enable strict mode (non-zero exit on missing validator)
5. Does not execute arbitrary commands from the hook input
6. Does not read or write files outside the project directory

---

## Sensitive Data

- Skills do not collect, store, or transmit user data
- Skills do not access credentials, API keys, or environment secrets
- The MCP server (Plan 2) will follow the same principle

---

## Reporting Issues

Contact: `dmn-platform@example.com`
