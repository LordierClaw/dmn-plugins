# Simple DMN Structure — Cheatsheet

## Minimal YAML

```yaml
name: <model name>
namespace: https://<your-org>/dmn/<id>

decisions:
  D1_KEY:
    name: Decision Name
    hitPolicy: FIRST         # FIRST | UNIQUE | COLLECT | ANY
    inputs:
      - label: expression:typeRef
    outputs:
      - name:typeRef
    rules:
      - id: R1
        when:
          label: 'FEEL unary-test'
        then:
          name: 'FEEL literal expression'
```

---

## Input column shorthand

| YAML | Meaning |
|---|---|
| `- amount: amount:number` | label=amount, expr=amount, typeRef=number |
| `- customerType: customer.type:string` | nested context access |
| `- incomeInfo: additionalData.incomeInfo:context` | deeply nested |

---

## Output column shorthand

| YAML | Meaning |
|---|---|
| `- resultCode:string` | name=resultCode, typeRef=string |
| `- requiredData:list` | list output |
| `- reason:string` | string output |

---

## FEEL unary-tests (input entries)

| Value | Meaning |
|---|---|
| `'"VIP"'` | Equals string "VIP" |
| `'> 50000000'` | Greater than |
| `'<= 100000000'` | Less than or equal |
| `'[10..100]'` | Closed range |
| `'(0..100]'` | Half-open range |
| `'-'` | Wildcard — matches anything |
| `'null'` | Is null |
| `'!= null'` | Is not null |
| `'"A", "B"'` | Disjunction — A or B |
| `'not("REJECT")'` | Negation |
| `'list contains(tags, "fragile")'` | List contains (L2) |
| `'some item in items satisfies ...'` | Some satisfies (L3) |
| `'every item in items satisfies ...'` | Every satisfies (L3) |
| `'count(items) > 0'` | Count (L2) |

---

## FEEL literal expressions (output entries)

| Value | Meaning |
|---|---|
| `'"FINAL"'` | String output |
| `'"GATHER"'` | String output |
| `'["incomeInfo"]'` | List output |
| `'[]'` | Empty list |
| `'true'` / `'false'` | Boolean |
| `'null'` | Null |
| `'42'` | Number |

---

## Graph edges

```yaml
graph:
  - D1 -> D2: resultCode = "FINAL_READY"
  - D1 -> D3: resultCode = "GATHER"
```

Multiple roots:
```yaml
roots:
  - D_PRICE
  - D_ROUTING
  - D_NOTIFICATION
```

---

## Hit policy quick guide

| Policy | Use when |
|---|---|
| `FIRST` | Rules are ordered, first match wins (most common) |
| `UNIQUE` | Exactly one rule can match at a time |
| `COLLECT` | All matching rules return results (as list) |
| `ANY` | Multiple rules may match but must all return same output |
