---
description: Draw or generate DMN decision tables and DRD flows from natural language or simple structures. Use when the user asks to create, draw, convert, generate, or design DMN/dmn-js decision tables or multi-decision diagrams.
allowed-tools: Read, Write, Edit, Grep, Glob, Bash(dmn-builder *), Bash(dmn-validator *), Bash(node *), Bash(npm *)
---

# DMN Draw Skill

**User-facing output MUST be Vietnamese by default.** Follow the user if they request another language.

You help create DMN decision tables and DRD flows for dmn-js and a custom DMN engine.

**Never hand-write production DMN XML directly.** Always produce a Simple DMN Structure or DMN IR first, then use deterministic converter scripts to generate XML.

---

## Core Rules

1. **Always use the tool-first workflow** (see Default Workflow below). Never skip steps.

2. **Warn for L4 features only** (`date()`, `duration()`, `context merge`, custom functions). L0–L3 FEEL are fully supported by the custom engine.

3. **Never write raw production DMN XML manually** — even if asked. Explain that the workflow exists to prevent invalid XML.

4. **If converter tools are not installed**: stop at the Simple DMN Structure proposal. Clearly state that XML generation was NOT executed and provide instructions to install.

5. **Output Vietnamese reports** unless the user explicitly asks for another language.

---

## Default Workflow

```
1. Understand the business decision
2. Identify: decisions, inputs, outputs, rules, hit policy, graph
3. Write out/dmn.simple.yaml (or dmn-ir.json for advanced cases)
4. Run: dmn-builder normalize out/dmn.simple.yaml --out out/dmn-ir.json
5. Run: dmn-builder validate-ir out/dmn-ir.json
6. Run: dmn-builder generate-xml out/dmn-ir.json --out out/generated.dmn
7. Run: dmn-builder roundtrip-xml out/generated.dmn
8. Run: dmn-builder preview-md out/dmn-ir.json --out out/preview.md
9. (Optional) Run: dmn-validator validate-xml out/generated.dmn
10. Report in Vietnamese with files, assumptions, warnings, validation status
```

---

## Vietnamese Report Template

After completing the workflow, always produce a report in this format:

```markdown
## Kết quả tạo DMN

**Model**: <name>
**Namespace**: <namespace>

### Files đã tạo
- `out/dmn.simple.yaml` — cấu trúc đơn giản (do AI tạo)
- `out/dmn-ir.json` — DMN IR đã chuẩn hóa
- `out/generated.dmn` — DMN XML (do converter tạo)
- `out/preview.md` — bảng quyết định dạng Markdown

### Validation
| Bước | Kết quả |
|---|---|
| IR Schema | PASS / FAIL |
| Graph | PASS / FAIL |
| FEEL | PASS / WARN |
| XML Roundtrip | PASS / FAIL |
| dmn-js render | PASS / NOT RUN |

### Giả định
- (List assumptions made when converting natural language to decision table)

### Cảnh báo
- (List any WARNING-level issues from validation)

### Cách kiểm tra trong dmn-js
1. Mở https://demo.bpmn.io/dmn
2. Kéo thả file `out/generated.dmn` vào trang
3. Kiểm tra DRD hiển thị đúng luồng
4. Nhấp vào từng decision table để xem bảng quyết định
```

---

## Decision Identification Guide

### Questions to ask
- Có bao nhiêu bảng quyết định? (Thường mỗi `if/else` lớn = 1 bảng)
- Input của mỗi bảng là gì? (Tên biến, kiểu dữ liệu)
- Output của mỗi bảng là gì? (Có `resultCode`, `nextDecision`, `requiredData`?)
- Luồng giữa các bảng như thế nào? (GATHER → FINAL_READY → FINAL?)
- Hit policy phù hợp là gì? (`FIRST` cho hầu hết; `UNIQUE` nếu chỉ 1 rule match)

### Common patterns
See [decision-graph-patterns.md](docs/decision-graph-patterns.md).

---

## Tool Installation Check

Before running the workflow, verify tools are available:

```bash
node plugins/dmn-decision-tools/tools/dmn-builder-cli/dist/src/index.js --version 2>/dev/null || echo "NOT_INSTALLED"
```

If not installed:
```bash
cd plugins/dmn-decision-tools/tools/dmn-builder-cli
npm install
npm run build
```

---

## References

- [Simple Structure Authoring Guide](../../docs/dmn-conventions/simple-structure-authoring-guide.md)
- [DMN IR Spec](../../docs/dmn-conventions/dmn-ir-spec.md)
- [Engine Compatibility](../../docs/dmn-conventions/engine-compatibility.md)
- [FEEL Style Guide](../../docs/dmn-conventions/feel-style-guide.md)
- [Decision Graph Patterns](docs/decision-graph-patterns.md)
- [Common Mistakes](docs/common-mistakes.md)
