# Vietnamese Output Contract

All DMN skills in this plugin output Vietnamese by default.

---

## Default Language: Vietnamese

All final user-facing responses **must be in Vietnamese** unless the user explicitly requests a different language.

**Exception**: If the user says (in any language) "please answer in English", "trả lời bằng tiếng Anh", or similar, the skill follows the user's preference for that conversation.

---

## Technical Terms

Technical terms should remain understandable. Use **bilingual labeling on first use**, then the shorter form afterward.

**Examples:**
- `unary-test (điều kiện input entry)` → afterward just `unary-test`
- `input expression (biểu thức input)` → afterward just `input expression`
- `decision table (bảng quyết định)` → afterward just `decision table`
- `FEEL (Friendly Enough Expression Language)` → afterward just `FEEL`

**Do NOT translate these into Vietnamese only:**
- FEEL keywords: `some`, `every`, `satisfies`, `in`, `instance of`
- DMN structural terms: `inputExpression`, `inputEntry`, `outputEntry`
- Tool names: `dmn-validator`, `dmn-builder`, `dmn-js`

---

## Required Report Structure

All final skill responses must include the following sections (in Vietnamese):

| Section | Vietnamese Heading | Content |
|---|---|---|
| Summary | **Tóm tắt** | Brief description of what was done or found |
| Files changed/proposed | **File thay đổi / đề xuất** | List of files created, modified, or proposed |
| Validation status | **Trạng thái kiểm tra** | PASSED / FAILED / MANUAL REVIEW (with tool evidence) |
| Warnings | **Cảnh báo** | Compatibility warnings, assumptions, unknowns |
| Next actions | **Bước tiếp theo** | Concrete next steps for the user |

---

## Example Structure (Vietnamese)

```markdown
## Tóm tắt
Đã phân tích biểu thức FEEL cho cột `customerType` trong bảng quyết định `LoanApproval`.

## File thay đổi / đề xuất
- Không có file nào bị thay đổi (chỉ đề xuất).

## Trạng thái kiểm tra
**MANUAL REVIEW** — Chưa chạy `dmn-validator` để kiểm tra.

## Cảnh báo
- Biểu thức `some item in items satisfies ...` thuộc L3 — cần xác nhận custom engine có hỗ trợ.

## Bước tiếp theo
1. Chạy `dmn-validator validate-feel out/dmn-ir.json` để xác nhận FEEL hợp lệ.
2. Xác nhận custom engine hỗ trợ `some/satisfies` — xem `engine-compatibility.md`.
```
