# Converter Definition of Done

The DMN converter/generator is **done** only when all of the following pass.

---

## Checklist

| # | Criterion | Command | Status |
|---|---|---|---|
| 1 | Simple YAML normalizes to valid IR | `dmn-builder normalize input.yaml --out dmn-ir.json` | ⬜ |
| 2 | IR schema validation passes | `dmn-builder validate-ir dmn-ir.json` | ⬜ |
| 3 | FEEL classification runs without crash | `dmn-builder validate-feel dmn-ir.json` | ⬜ |
| 4 | Graph validation passes | `dmn-builder validate-graph dmn-ir.json` (via validate-ir) | ⬜ |
| 5 | XML generation produces valid XML | `dmn-builder generate-xml dmn-ir.json --out generated.dmn` | ⬜ |
| 6 | dmn-moddle roundtrip parse passes | `dmn-builder roundtrip-xml generated.dmn` | ⬜ |
| 7 | Preview markdown is generated | `dmn-builder preview-md dmn-ir.json --out preview.md` | ⬜ |
| 8 | All 5 examples pass full pipeline | `tools/test-e2e.sh` | ⬜ |
| 9 | dmn-js renders DRD (manual) | Open `generated.dmn` in https://demo.bpmn.io/dmn | ⬜ |

---

## Status Key

| Symbol | Meaning |
|---|---|
| ⬜ | Not yet run |
| ✅ | Passed |
| ❌ | Failed |
| 🔶 | Known issue, approved |
| ⏭️ | Skipped (not applicable) |

---

## MCP Server Acceptance Criteria

| # | Criterion | Status |
|---|---|---|
| 1 | Plugin loads MCP server successfully (no error at startup) | ⬜ |
| 2 | Claude Code sees MCP tools in `/tools` | ⬜ |
| 3 | `dmn-draw` skill can use MCP tools when available | ⬜ |

---

## What is NOT required for "done"

- Full DMN TCK compliance
- XLSX generation
- Full FEEL interpreter (static classifier only)
- Complex overlap/gap analysis for arbitrary FEEL
