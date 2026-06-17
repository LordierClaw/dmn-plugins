# Example: UNKNOWN_NEXT_DECISION Error

## Scenario

The validator reports:

```json
{
  "severity": "ERROR",
  "code": "UNKNOWN_NEXT_DECISION",
  "decisionKey": "LoanApproval",
  "ruleId": "rule-003",
  "path": "$.decisions[LoanApproval].rules[2].outputEntry.nextDecision",
  "message": "nextDecision = 'CreditCheck' không tồn tại trong DMN graph.",
  "suggestedFix": "Thêm decision 'CreditCheck' hoặc sửa lại giá trị nextDecision."
}
```

---

## Vietnamese Explanation

**Lỗi**: Rule số 3 trong decision `LoanApproval` có `nextDecision = "CreditCheck"`, nhưng decision `CreditCheck` không tồn tại trong DMN IR.

**Nguyên nhân phổ biến**:
1. Tên decision bị gõ sai (typo)
2. Decision `CreditCheck` chưa được định nghĩa trong DMN IR
3. Decision đã bị xóa hoặc đổi tên

---

## Suggested Fix

**Option A**: Thêm decision `CreditCheck` vào DMN IR.

**Option B**: Sửa lại giá trị `nextDecision` trong rule 3:
```json
{
  "ruleId": "rule-003",
  "outputEntry": {
    "resultCode": "GATHER",
    "nextDecision": "IncomeVerification"
  }
}
```

---

## Commands to Re-run

```bash
dmn-validator validate-graph out/dmn-ir.json
```
