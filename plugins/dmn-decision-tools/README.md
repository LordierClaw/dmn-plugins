# dmn-decision-tools Plugin

This plugin provides DMN and FEEL skills for Claude Code.

---

## Skills

| Skill | Invoke | Description |
|---|---|---|
| FEEL Authoring | `/dmn-decision-tools:dmn-feel` | Write, review, and fix FEEL expressions for decision tables |
| DMN Validation | `/dmn-decision-tools:dmn-validate` | Validate DMN IR, FEEL, graph, XML, XLSX, smoke tests |
| Test Generation | `/dmn-decision-tools:dmn-test` | Design differential, smoke, and boundary tests |
| Migration Analysis | `/dmn-decision-tools:dmn-migrate` | Analyze Java/SQL → propose DMN migration with evidence |

All skills respond in **Vietnamese by default**.

---

## Directory Structure

```
dmn-decision-tools/
├── .claude-plugin/
│   └── plugin.json           ← plugin manifest
├── skills/
│   ├── dmn-feel/             ← FEEL expression authoring
│   ├── dmn-validate/         ← DMN validation
│   ├── dmn-test/             ← test design
│   └── dmn-migrate/          ← migration analysis
├── docs/
│   └── dmn-conventions/      ← shared convention docs
│       ├── README.md
│       ├── vietnamese-output-contract.md
│       ├── feel-style-guide.md
│       ├── engine-compatibility.md
│       ├── decision-output-contract.md
│       ├── validation-severity.md
│       ├── evidence-contract.md
│       └── migration-definition-of-done.md
└── hooks/
    ├── hooks.json             ← post-write validation hook
    └── scripts/
        ├── post-write-dmn-validate.sh
        └── post-write-dmn-validate.ps1
```

---

## Hook

The post-write hook (`hooks/hooks.json`) runs after any `Write`/`Edit`/`MultiEdit` on `.json`, `.dmn`, or `.xlsx` files in `out/` or `output/` directories. It calls `dmn-validator` if available; otherwise, it prints a non-blocking warning.

Enable strict mode:
```bash
export DMN_PLUGIN_STRICT_VALIDATE=1
```

---

## Not Included (Plan 2)

- `dmn-draw` skill
- MCP server (`dmn-builder-mcp`)
- `dmn-builder-cli` / `dmn-validator-cli`
