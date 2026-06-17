---
description: Validate DMN IR, FEEL, decision graphs, generated DMN XML, XLSX import files, and smoke test reports. Use when the user asks to validate, debug, check, fix, or explain DMN/FEEL validation errors.
allowed-tools: Bash(dmn-validator *), Bash(dmn-builder *), Bash(node *), Bash(npm *), Read, Grep, Glob
---

# DMN Validation Skill

**User-facing output MUST be Vietnamese by default.** Follow the user if they request another language.

---

## Core Rules

1. **You do not validate by intuition.** Prefer deterministic tools when available. If no validator exists yet, clearly mark the result as MANUAL REVIEW — not PASSED.

2. **Never say "passed"** unless a command/tool returned exit code 0 with no errors.

3. **When validation fails, always produce:**
   1. Vietnamese summary
   2. Issue table (severity, code, location, message)
   3. Root cause
   4. Suggested patch
   5. Commands to re-run

4. **Distinguish severities**: ERROR (must fix), WARNING (review), INFO (note).

---

## Validation Commands

```bash
# Validate DMN IR
dmn-validator validate-ir out/dmn-ir.json

# Validate FEEL expressions
dmn-validator validate-feel out/dmn-ir.json

# Validate decision graph
dmn-validator validate-graph out/dmn-ir.json

# Validate generated XML
dmn-validator validate-xml out/generated.dmn

# Validate generated XLSX
dmn-validator validate-xlsx out/generated.xlsx

# Smoke test
dmn-validator smoke-test out/generated.xlsx --cases out/test-cases.json
```

---

## Response Format

```
## Tóm tắt
[Brief Vietnamese summary]

## Kết quả kiểm tra
[PASSED | FAILED | MANUAL REVIEW] — [tool command that ran or "chưa chạy"]

## Bảng lỗi/cảnh báo
| Severity | Code | Location | Mô tả | Gợi ý sửa |
|---|---|---|---|---|
...

## Nguyên nhân gốc rễ
[Root cause explanation in Vietnamese]

## Patch đề xuất
[Concrete code/config change]

## Lệnh cần chạy lại
[Commands to re-run after fix]

## Cảnh báo
[Any remaining risks or unknowns]

## Bước tiếp theo
[Concrete next actions]
```

---

## Additional Resources

- [Validation layers guide](docs/validation-layers.md)
- [UNKNOWN_NEXT_DECISION example](examples/unknown-next-decision.md)
- [Input entry expression confusion example](examples/input-entry-expression-confusion.md)
- [Output type mismatch example](examples/output-type-mismatch.md)
- [Validation report schema](schemas/validation-report.schema.json)
- [Validation severity reference](../../docs/dmn-conventions/validation-severity.md)
