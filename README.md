# DMN Claude Marketplace

A Claude Code plugin marketplace for DMN (Decision Model and Notation) workflows.

This repository packages DMN-related skills, shared conventions, and hooks into a distributable plugin marketplace.

> **Note:** The DMN drawing/generation skill is **not included** in this repository. It belongs to Plan 2 (`dmn-draw` / `dmn-build`). See handoff notes in [`docs/release.md`](docs/release.md).

---

## Included Plugin: `dmn-decision-tools`

The `dmn-decision-tools` plugin provides four skills for Claude Code:

| Skill | Command | Purpose |
|---|---|---|
| FEEL Authoring | `/dmn-decision-tools:dmn-feel` | Write, review, or fix FEEL expressions for DMN/dmn-js decision tables |
| DMN Validation | `/dmn-decision-tools:dmn-validate` | Validate DMN IR, FEEL, decision graphs, XML, XLSX, and smoke tests |
| Test Generation | `/dmn-decision-tools:dmn-test` | Design DMN test cases, smoke tests, and Java differential tests |
| Migration Analysis | `/dmn-decision-tools:dmn-migrate` | Analyze Java/SQL/DB to propose DMN migration with evidence |

All skills output **Vietnamese** by default. If the user explicitly requests English, skills will comply.

---

## Quick Install

```bash
# 1. Add this marketplace
/plugin marketplace add ./dmn-claude-marketplace

# 2. Install the plugin
/plugin install dmn-decision-tools@dmn-ai-tools

# 3. Reload plugins
/reload-plugins
```

---

## Validate the Plugin

```bash
claude plugin validate ./plugins/dmn-decision-tools --strict
```

---

## What is NOT included (Plan 2)

- `dmn-draw` skill — generates DMN XML from structured input
- `dmn-build` / `dmn-builder-cli` — converts DMN IR to XML/XLSX
- `dmn-validator-cli` — full validator beyond hook placeholder
- MCP server (`dmn-builder-mcp`)

These will be implemented in Plan 2.

---

## Repository Structure

```
dmn-claude-marketplace/
├── README.md
├── CHANGELOG.md
├── LICENSE
├── .gitignore
├── .claude-plugin/
│   └── marketplace.json          ← marketplace catalog
├── docs/
│   ├── research/
│   │   └── source-map.md         ← doc research notes
│   ├── install.md
│   ├── local-dev.md
│   ├── release.md
│   └── security.md
└── plugins/
    └── dmn-decision-tools/
        ├── README.md
        ├── .claude-plugin/
        │   └── plugin.json       ← plugin manifest
        ├── skills/               ← four skills
        │   ├── dmn-feel/
        │   ├── dmn-validate/
        │   ├── dmn-test/
        │   └── dmn-migrate/
        ├── docs/dmn-conventions/ ← shared conventions
        ├── hooks/                ← post-write DMN validation hook
        └── examples/             ← example outputs
```

---

## Contributing

See [`docs/release.md`](docs/release.md) for release policy and versioning.
