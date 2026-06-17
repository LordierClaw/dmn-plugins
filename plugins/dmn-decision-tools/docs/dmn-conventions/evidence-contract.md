# Evidence Contract

This document defines how migration skills must cite evidence when extracting business rules from Java, SQL, database schemas, Confluence docs, tests, and logs.

---

## Purpose

Every business rule proposed for DMN migration must be traceable to a source. If no source is found, the rule must be marked as an **assumption**, not a fact.

---

## Evidence Types

| Type | Description | Required Fields |
|---|---|---|
| `JAVA` | Java source code | `file`, `symbol`, `lines` |
| `SQL` | SQL query or stored procedure | `file`, `query`, `lines` |
| `DB_SCHEMA` | Database table or column definition | `table`, `column`, `constraint` |
| `CONFLUENCE` | Confluence page or business spec | `pageTitle`, `url`, `section` |
| `TEST` | Existing unit or integration test | `file`, `testName`, `lines` |
| `LOG` | Observed behavior from production logs | `logFile`, `pattern`, `sampleLine` |
| `ASSUMPTION` | No source found; AI-inferred rule | `basisDescription` |

---

## Rule Evidence Schema

```json
{
  "type": "JAVA",
  "file": "src/main/java/com/example/CustomerService.java",
  "symbol": "checkEligibility",
  "lines": "120-140",
  "quote": "if (customerType.equals(\"VIP\") && amount <= limit) { return \"APPROVE\"; }",
  "confidence": "HIGH"
}
```

```json
{
  "type": "ASSUMPTION",
  "basisDescription": "Inferred from similar logic in checkPremiumEligibility. No direct source found.",
  "confidence": "LOW"
}
```

---

## Confidence Levels

| Level | Meaning |
|---|---|
| `HIGH` | Direct evidence from source code or authoritative document |
| `MEDIUM` | Indirect evidence (similar code, inferred from test) |
| `LOW` | Assumption or extrapolation — explicitly mark as assumption |

---

## Rules for Migration Skills

1. **Every proposed business rule must have at least one `evidence` entry.**
2. **If evidence is missing, use `type: ASSUMPTION`** and set `confidence: LOW`.
3. **Never present an assumption as a confirmed rule.**
4. **Include line ranges** when available in Java or SQL sources.
5. **Do not fabricate evidence.** If a file path or function name is not confirmed, say so.

---

## Example: Correct Evidence Citation

```json
{
  "id": "BR-001",
  "ruleVi": "Nếu customerType = VIP và amount <= limit thì approve.",
  "recommendedTarget": "DMN",
  "confidence": "HIGH",
  "evidence": [
    {
      "type": "JAVA",
      "file": "src/main/java/com/example/CustomerService.java",
      "symbol": "checkEligibility",
      "lines": "120-140",
      "confidence": "HIGH"
    }
  ]
}
```

## Example: Assumption Without Evidence

```json
{
  "id": "BR-005",
  "ruleVi": "Nếu customerType = CORPORATE thì cần thêm xét duyệt.",
  "recommendedTarget": "DMN",
  "confidence": "LOW",
  "evidence": [
    {
      "type": "ASSUMPTION",
      "basisDescription": "Không tìm thấy source code liên quan. Suy đoán từ logic của BR-001.",
      "confidence": "LOW"
    }
  ]
}
```
