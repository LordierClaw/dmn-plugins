# Release Policy

This document defines the versioning and release process for `dmn-claude-marketplace`.

---

## Versioning

This project uses [Semantic Versioning](https://semver.org/):

- **MAJOR**: breaking changes to skill behavior, hook contracts, or plugin manifest schema
- **MINOR**: new skills, new supporting docs, new examples, backward-compatible hook changes
- **PATCH**: bug fixes, typo corrections, example updates

---

## Release Checklist

Before bumping the version:

1. [ ] Run `claude plugin validate ./plugins/dmn-decision-tools --strict`
2. [ ] Run manual skill smoke tests (see `docs/local-dev.md`)
3. [ ] Update `CHANGELOG.md` with the new version entry
4. [ ] Bump `version` in `.claude-plugin/marketplace.json`
5. [ ] Bump `version` in `plugins/dmn-decision-tools/.claude-plugin/plugin.json`
6. [ ] Tag the git commit: `git tag v0.x.y`
7. [ ] Push tag: `git push origin v0.x.y`

---

## Plan 2 Handoff Notes

The following items are **intentionally excluded from Plan 1** and must be implemented in Plan 2:

| Item | Notes |
|---|---|
| `dmn-draw` skill | Generates DMN XML/XLSX from DMN IR using deterministic tooling |
| `dmn-build` skill | CLI-based DMN builder |
| `dmn-builder-cli` | Node.js CLI tool wrapping dmn-js for XML/XLSX generation |
| `dmn-validator-cli` | Full DMN validator beyond the hook placeholder |
| MCP server (`dmn-builder-mcp`) | Exposes `validate-ir`, `generate-xml`, `generate-xlsx` as MCP tools |
| `.mcp.json` | Plugin root MCP config (omitted in Plan 1) |
| `mcpServers` in `plugin.json` | Re-add once MCP server binary exists |

When starting Plan 2:
1. Implement `dmn-builder-cli` under `servers/dmn-builder-cli/`
2. Implement `dmn-validator-cli` under `servers/dmn-validator-cli/`
3. Implement `dmn-builder-mcp` under `servers/dmn-builder-mcp/`
4. Add `.mcp.json` to `plugins/dmn-decision-tools/`
5. Re-add `"mcpServers": "./.mcp.json"` to `plugin.json`
6. Create `plugins/dmn-decision-tools/skills/dmn-draw/SKILL.md`
7. Update the hook scripts to fail non-zero in strict mode when validator is missing
