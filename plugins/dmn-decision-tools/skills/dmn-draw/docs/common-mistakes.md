# Common Mistakes in DMN Drawing

## FEEL Expression Mistakes

### 1. Full expression in inputEntry (wrong mode)

❌ Wrong:
```yaml
when:
  amount: 'amount > 50000000'  # Full expression — should be unary-test
```

✅ Correct:
```yaml
when:
  amount: '> 50000000'  # Unary-test (no variable name)
```

---

### 2. Unquoted string in output

❌ Wrong:
```yaml
then:
  resultCode: 'GATHER'  # Unquoted — FEEL will treat as variable name
```

✅ Correct:
```yaml
then:
  resultCode: '"GATHER"'  # Quoted string in FEEL
```

---

### 3. Missing wildcard for don't-care condition

❌ Wrong (omitting a condition):
```yaml
when:
  amount: '> 50000000'
  # incomeInfo not specified → error: condition count mismatch
```

✅ Correct:
```yaml
when:
  amount: '> 50000000'
  incomeInfo: '-'  # Wildcard = match anything
```

---

### 4. Wrong null check syntax

❌ Wrong:
```yaml
when:
  incomeInfo: '== null'     # == is not FEEL
  incomeInfo: 'is null'     # not valid FEEL
```

✅ Correct:
```yaml
when:
  incomeInfo: 'null'        # Matches null in inputEntry
  incomeInfo: '!= null'     # Not null
```

---

### 5. List output not quoted correctly

❌ Wrong:
```yaml
then:
  requiredData: '[incomeInfo]'   # incomeInfo treated as variable
```

✅ Correct:
```yaml
then:
  requiredData: '["incomeInfo"]'  # incomeInfo as string literal
```

---

## Graph Mistakes

### 6. FINAL rule with nextDecision set

❌ Wrong:
```yaml
then:
  resultCode: '"FINAL"'
  nextDecision: '"D2"'     # FINAL should not route to another decision
```

✅ Correct:
```yaml
then:
  resultCode: '"FINAL"'
  nextDecision: 'null'
```

Validator code: `FINAL_WITH_NEXT_DECISION`

---

### 7. GATHER with empty requiredData

❌ Wrong:
```yaml
then:
  resultCode: '"GATHER"'
  requiredData: '[]'    # No fields to gather!
```

✅ Correct:
```yaml
then:
  resultCode: '"GATHER"'
  requiredData: '["incomeInfo"]'
```

Validator code: `GATHER_WITH_EMPTY_REQUIRED_DATA`

---

### 8. nextDecision references non-existent decision

❌ Wrong:
```yaml
then:
  nextDecision: '"D3_DOES_NOT_EXIST"'
```

Validator code: `UNKNOWN_NEXT_DECISION`

✅ Correct: Create decision `D3_DOES_NOT_EXIST` or fix the key.

---

## Hit Policy Mistakes

### 9. Wrong hit policy for business rules

| Situation | Wrong | Correct |
|---|---|---|
| Multiple rules can match, want first | `UNIQUE` | `FIRST` |
| Want all matching outputs | `FIRST` | `COLLECT` |
| Want deterministic single result | `COLLECT` | `UNIQUE` or `FIRST` |

---

## XML/Generation Mistakes

### 10. Hand-writing DMN XML directly

**Never do this.** Hand-written XML is error-prone, not validated, and cannot be verified with dmn-moddle.

Always use the workflow:
```
YAML → dmn-builder normalize → IR → dmn-builder generate-xml → XML
```
