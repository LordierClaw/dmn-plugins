# Decision Output Contract

This document defines the standard output columns for DMN decision tables and the canonical result codes.

---

## Standard Output Columns

All decision tables should include these output columns (as applicable):

| Column | Type | Required | Description |
|---|---|---|---|
| `resultCode` | string | Yes | Canonical result code (see below) |
| `requiredData` | string[] | Conditional | Data fields needed to proceed (required when `resultCode = GATHER`) |
| `nextDecision` | string | Conditional | Next decision key to invoke (required when `resultCode` implies continuation) |
| `reason` | string | No | Human-readable reason (Vietnamese preferred) |

Optional domain-specific columns (e.g., `approvalLimit`, `riskScore`) may be added after the standard columns.

---

## Canonical Result Codes

| Code | Meaning | Rules |
|---|---|---|
| `FINAL` | Decision is complete with a definitive outcome | Must NOT have `nextDecision` set |
| `FINAL_READY` | Decision is complete and ready for the next stage | May have `nextDecision` |
| `GATHER` | More data is needed before a decision can be made | `requiredData` MUST be non-empty |
| `REJECT` | Request is rejected | `reason` SHOULD be set |
| `ERROR` | An unexpected error occurred | `reason` SHOULD be set |
| `NO_MATCH` | No rule matched the input | Skills should flag this as a gap |

---

## Constraint Rules

| Rule | Condition |
|---|---|
| `GATHER` requires `requiredData` | If `resultCode = GATHER`, `requiredData` must not be empty |
| `FINAL` must not point to another decision | If `resultCode = FINAL`, `nextDecision` must be null or absent |
| `nextDecision` must be known | If `nextDecision` is set, it must match a known decision key in the DMN graph |

---

## Example

```json
{
  "resultCode": "GATHER",
  "requiredData": ["incomeInfo", "employmentStatus"],
  "nextDecision": null,
  "reason": "Cần thêm thông tin thu nhập để tiếp tục đánh giá."
}
```

```json
{
  "resultCode": "FINAL",
  "requiredData": [],
  "nextDecision": null,
  "reason": "Khách hàng VIP với hạn mức phù hợp — phê duyệt."
}
```
