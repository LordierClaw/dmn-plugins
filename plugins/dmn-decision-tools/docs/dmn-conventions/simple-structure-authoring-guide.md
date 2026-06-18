# Simple DMN Structure Authoring Guide

The **Simple DMN Structure** is the human/AI-friendly input format for the `dmn-builder` toolchain. It is more compact than DMN IR and is normalized into strict DMN IR before XML generation.

Supported file extensions: `.dmn.simple.yaml`, `.dmn.simple.json`

---

## Minimal Example (single decision)

```yaml
name: Customer Risk Approval
namespace: https://example.local/dmn/customer-risk

decisions:
  D1_RISK_CHECK:
    name: Risk Check
    hitPolicy: FIRST
    inputs:
      - customerType: customerType:string
      - amount: amount:number
    outputs:
      - resultCode:string
      - reason:string
    rules:
      - id: R1
        when:
          customerType: '"VIP"'
          amount: '<= 100000000'
        then:
          resultCode: '"FINAL"'
          reason: '"VIP approved"'
      - id: R2
        when:
          customerType: '-'
          amount: '> 100000000'
        then:
          resultCode: '"REJECT"'
          reason: '"Exceeds limit"'
```

---

## Full Example (gather → final flow)

```yaml
name: Loan Approval
namespace: https://example.local/dmn/loan-approval
feelDialect: camunda-like
root: D1_CHECK_REQUIRED_DATA

decisions:
  D1_CHECK_REQUIRED_DATA:
    name: Check Required Data
    hitPolicy: FIRST
    inputs:
      - amount: amount:number
      - incomeInfo: additionalData.incomeInfo:context
    outputs:
      - resultCode:string
      - requiredData:list
      - nextDecision:string
      - reason:string
    rules:
      - id: R1
        when:
          amount: '> 50000000'
          incomeInfo: 'null'
        then:
          resultCode: '"GATHER"'
          requiredData: '["incomeInfo"]'
          nextDecision: '"D1_CHECK_REQUIRED_DATA"'
          reason: '"Need income info for large amount"'
      - id: R2
        when:
          amount: '-'
          incomeInfo: '!= null'
        then:
          resultCode: '"FINAL_READY"'
          requiredData: '[]'
          nextDecision: '"D2_FINAL_DECISION"'
          reason: '"Ready for final decision"'

  D2_FINAL_DECISION:
    name: Final Decision
    hitPolicy: FIRST
    inputs:
      - amount: amount:number
      - riskScore: additionalData.riskScore:number
    outputs:
      - resultCode:string
      - reason:string
    rules:
      - id: R1
        when:
          amount: '<= 100000000'
          riskScore: '<= 70'
        then:
          resultCode: '"FINAL"'
          reason: '"Approved - low risk"'
      - id: R2
        when:
          amount: '-'
          riskScore: '> 70'
        then:
          resultCode: '"REJECT"'
          reason: '"High risk score"'

graph:
  - D1_CHECK_REQUIRED_DATA -> D2_FINAL_DECISION: resultCode = "FINAL_READY"
```

---

## Input Column Syntax

### Shorthand

```yaml
- label: expression:typeRef
```

Examples:
```yaml
- amount: amount:number
- customerType: customer.type:string
- incomeInfo: additionalData.incomeInfo:context
```

### Expanded (for complex fields)

```yaml
inputs:
  - id: InputClause_Amount
    label: amount
    expression: amount
    typeRef: number
```

---

## Output Column Syntax

### Shorthand

```yaml
- name:typeRef
```

Examples:
```yaml
outputs:
  - resultCode:string
  - requiredData:list
  - nextDecision:string
  - reason:string
```

### Expanded

```yaml
outputs:
  - id: OutputClause_ResultCode
    name: resultCode
    typeRef: string
```

---

## Rule Syntax

```yaml
rules:
  - id: R1
    description: Optional annotation shown in dmn-js
    when:
      inputLabel: 'FEEL unary-test'
    then:
      outputName: 'FEEL literal expression'
```

**Important**: `when` keys must match the input `label` values. `then` keys must match output `name` values.

---

## FEEL Values — Escaping Rules

| Value type | YAML syntax | Meaning |
|---|---|---|
| String literal | `'"VIP"'` | FEEL `"VIP"` |
| Number range | `'> 50000000'` | FEEL `> 50000000` |
| Wildcard | `'-'` | FEEL `-` (matches anything) |
| Null check | `'null'` | FEEL `null` (matches null input) |
| Not-null | `'!= null'` | FEEL `!= null` |
| List output | `'["incomeInfo"]'` | FEEL list `["incomeInfo"]` |
| Empty list | `'[]'` | FEEL empty list |
| Disjunction | `'"A", "B"'` | FEEL `"A", "B"` (OR) |
| Range | `'[0..100]'` | FEEL closed range |
| Not | `'not("REJECT")'` | FEEL negation |

**Golden rule**: Wrap FEEL values in single quotes in YAML to prevent YAML parser from interpreting them. The converter preserves the raw FEEL string as-is (only XML-escaping `<`, `>`, `&` during XML serialization).

---

## Graph Edge Syntax

### YAML shorthand

```yaml
graph:
  - D1 -> D2: resultCode = "FINAL_READY"
  - D1 -> D3: resultCode = "GATHER"
```

### JSON expanded

```json
{
  "graph": {
    "edges": [
      { "from": "D1", "to": "D2", "type": "NEXT", "condition": "resultCode = \"FINAL_READY\"" }
    ]
  }
}
```

---

## Multiple Root Decisions

```yaml
roots:
  - D_PRICE_DECISION
  - D_ROUTING_DECISION
  - D_NOTIFICATION_DECISION
```

Or using `root` (single):

```yaml
root: D_PRICE_DECISION
```

---

## Convert to DMN IR

```bash
dmn-builder normalize my-file.dmn.simple.yaml --out out/dmn-ir.json
```

## Convert to DMN XML

```bash
dmn-builder validate-ir out/dmn-ir.json
dmn-builder generate-xml out/dmn-ir.json --out out/generated.dmn
dmn-builder roundtrip-xml out/generated.dmn
```
