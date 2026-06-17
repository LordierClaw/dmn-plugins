# Local Development Guide

This guide explains how to develop and test the `dmn-decision-tools` plugin locally.

---

## Development Setup

```bash
# Clone or navigate to the marketplace directory
cd dmn-claude-marketplace

# Test the plugin directly with --plugin-dir (does not require install)
claude --plugin-dir ./plugins/dmn-decision-tools
```

---

## Test Individual Skills

Once Claude Code is running with the plugin loaded:

```bash
/dmn-decision-tools:dmn-feel not null not blank for customerName
/dmn-decision-tools:dmn-validate explain this validation error: UNKNOWN_NEXT_DECISION
/dmn-decision-tools:dmn-test design differential tests for migrated Java logic
/dmn-decision-tools:dmn-migrate analyze this Java if/else snippet
```

---

## Reload After Changes

After editing any skill or hook file:

```bash
/reload-plugins
```

---

## Add as Marketplace (Local)

```bash
/plugin marketplace add ./dmn-claude-marketplace
/plugin install dmn-decision-tools@dmn-ai-tools
/reload-plugins
```

---

## Validate Plugin Structure

```bash
claude plugin validate ./plugins/dmn-decision-tools --strict
```

---

## Run Skill Smoke Tests

Manual smoke tests after each change:

| Command | Expected behavior |
|---|---|
| `/dmn-decision-tools:dmn-feel not null not blank` | Vietnamese answer with `customerName != null and customerName != ""` |
| `/dmn-decision-tools:dmn-feel value in list of objects` | Suggests `some item in items satisfies ...` + engine compatibility warning |
| `/dmn-decision-tools:dmn-validate UNKNOWN_NEXT_DECISION` | Explains error in Vietnamese, does NOT claim pass |
| `/dmn-decision-tools:dmn-test differential test` | Includes legacy-vs-DMN comparison plan |
| `/dmn-decision-tools:dmn-migrate java if/else` | Evidence-based classification with confidence |

---

## MCP Server (Plan 2)

The MCP server (`dmn-builder-mcp`) is **not implemented in Plan 1**. The `.mcp.json` file is intentionally absent from `plugin.json` to avoid broken plugin load. Plan 2 will:
1. Implement `servers/dmn-builder-mcp/`
2. Add `.mcp.json` at the plugin root
3. Re-add `mcpServers` reference to `plugin.json`
