# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

## [0.1.0] — 2026-06-17

### Added

- Marketplace catalog: `.claude-plugin/marketplace.json` with `dmn-ai-tools` marketplace definition
- Plugin manifest: `plugins/dmn-decision-tools/.claude-plugin/plugin.json`
- Shared conventions docs:
  - `docs/dmn-conventions/README.md`
  - `docs/dmn-conventions/vietnamese-output-contract.md`
  - `docs/dmn-conventions/feel-style-guide.md`
  - `docs/dmn-conventions/engine-compatibility.md`
  - `docs/dmn-conventions/decision-output-contract.md`
  - `docs/dmn-conventions/validation-severity.md`
  - `docs/dmn-conventions/evidence-contract.md`
  - `docs/dmn-conventions/migration-definition-of-done.md`
- Four skills: `dmn-feel`, `dmn-validate`, `dmn-test`, `dmn-migrate`
- Post-write hook skeleton: `hooks/hooks.json` + `hooks/scripts/`
- Docs: `docs/install.md`, `docs/local-dev.md`, `docs/release.md`, `docs/security.md`
- Research notes: `docs/research/source-map.md`

### Not included (planned for Plan 2)

- `dmn-draw` skill
- `dmn-builder-cli` / `dmn-validator-cli`
- MCP server (`dmn-builder-mcp`)
- DMN XML generation
