# Validation Severity

This document defines the severity levels for DMN validation issues and the canonical issue schema.

---

## Severity Levels

| Severity | Code | Meaning | Action Required |
|---|---|---|---|
| `ERROR` | E | Must fix before import/runtime | Blocking — cannot deploy |
| `WARNING` | W | Can continue, but must be reviewed | Non-blocking now, but risky |
| `INFO` | I | Useful note, not blocking | Informational only |

---

## Canonical Issue Fields

Every validation issue returned by `dmn-validator` or reported by a skill must include these fields:

| Field | Type | Required | Description |
|---|---|---|---|
| `severity` | `"ERROR" \| "WARNING" \| "INFO"` | Yes | Severity level |
| `code` | string | Yes | Short issue code (e.g., `UNKNOWN_NEXT_DECISION`, `MISSING_REQUIRED_DATA`) |
| `decisionKey` | string | No | Key of the affected decision table (if applicable) |
| `ruleId` | string | No | ID of the affected rule/row (if applicable) |
| `path` | string | No | JSON path or XPath to the affected element |
| `message` | string | Yes | Human-readable description (Vietnamese preferred) |
| `suggestedFix` | string | No | Concrete suggestion for how to fix the issue |

---

## Example Issue Objects

```json
{
  "severity": "ERROR",
  "code": "UNKNOWN_NEXT_DECISION",
  "decisionKey": "LoanApproval",
  "ruleId": "rule-003",
  "path": "$.decisions[LoanApproval].rules[2].outputEntry.nextDecision",
  "message": "nextDecision = 'CreditCheck' không tồn tại trong DMN graph.",
  "suggestedFix": "Thêm decision 'CreditCheck' vào DMN IR hoặc sửa lại giá trị nextDecision."
}
```

```json
{
  "severity": "WARNING",
  "code": "MISSING_REASON_ON_REJECT",
  "decisionKey": "EligibilityCheck",
  "ruleId": "rule-007",
  "path": "$.decisions[EligibilityCheck].rules[6].outputEntry.reason",
  "message": "Rule REJECT không có trường 'reason'. Khuyến nghị bổ sung lý do từ chối.",
  "suggestedFix": "Thêm giá trị cho cột 'reason' trong rule 7."
}
```

---

## Known Issue Codes

| Code | Severity | Description |
|---|---|---|
| `UNKNOWN_NEXT_DECISION` | ERROR | `nextDecision` references a decision key not in the DMN graph |
| `MISSING_REQUIRED_DATA` | ERROR | `resultCode = GATHER` but `requiredData` is empty |
| `FINAL_WITH_NEXT_DECISION` | ERROR | `resultCode = FINAL` but `nextDecision` is set |
| `INPUT_ENTRY_IS_FULL_EXPRESSION` | WARNING | An inputEntry contains a full FEEL expression instead of a unary-test |
| `OUTPUT_ENTRY_IS_UNARY_TEST` | WARNING | An outputEntry contains a unary-test instead of a literal expression |
| `FEEL_SYNTAX_ERROR` | ERROR | FEEL expression has invalid syntax |
| `TYPE_MISMATCH` | WARNING | Output value type does not match declared output type |
| `NO_MATCH_POSSIBLE` | WARNING | No rule in the table can match for valid inputs (gap in coverage) |
| `MISSING_REASON_ON_REJECT` | WARNING | `resultCode = REJECT` but `reason` is absent |
| `ENGINE_UNKNOWN_FEATURE` | WARNING | Expression uses a FEEL feature with unknown engine support |
