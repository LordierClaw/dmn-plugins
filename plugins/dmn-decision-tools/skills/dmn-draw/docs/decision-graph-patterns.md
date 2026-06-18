# Decision Graph Patterns

Common DRD (Decision Requirements Diagram) patterns for the custom engine.

---

## Pattern 1: Single Decision Table

```
[Input Data] → [D1: Main Decision]
```

Use when: One self-contained decision rule set.

```yaml
name: Single Decision
namespace: https://example.local/dmn/single
decisions:
  D1_MAIN:
    name: Main Decision
    hitPolicy: FIRST
    inputs:
      - x: x:string
    outputs:
      - result:string
    rules:
      - ...
```

---

## Pattern 2: Gather → Final

```
[D1: Check Required Data]
  ├── resultCode = "GATHER" → back to D1 (wait for more data)
  └── resultCode = "FINAL_READY" → [D2: Final Decision]
```

Use when: Data gathering is needed before the final business decision.

Key outputs in D1:
- `resultCode`: `"GATHER"` or `"FINAL_READY"`
- `requiredData`: list of missing fields (e.g. `["incomeInfo"]`)
- `nextDecision`: key of next decision to execute

```yaml
name: Gather Final Flow
namespace: https://example.local/dmn/gather-final
root: D1_CHECK_REQUIRED_DATA

decisions:
  D1_CHECK_REQUIRED_DATA:
    outputs:
      - resultCode:string
      - requiredData:list
      - nextDecision:string
      - reason:string
    rules:
      - id: R1
        when: { amount: '> 50000000', incomeInfo: 'null' }
        then:
          resultCode: '"GATHER"'
          requiredData: '["incomeInfo"]'
          nextDecision: '"D1_CHECK_REQUIRED_DATA"'
          reason: '"Cần thêm thông tin thu nhập"'
      - id: R2
        when: { amount: '-', incomeInfo: '!= null' }
        then:
          resultCode: '"FINAL_READY"'
          requiredData: '[]'
          nextDecision: '"D2_FINAL_DECISION"'
          reason: '"Đủ dữ liệu"'

  D2_FINAL_DECISION:
    ...

graph:
  - D1_CHECK_REQUIRED_DATA -> D2_FINAL_DECISION: resultCode = "FINAL_READY"
```

---

## Pattern 3: Multiple Upstream → One Root

```
[D_SEGMENT] ──┐
               ├→ [D_FINAL]
[D_RISK] ─────┘
```

Use when: Final decision depends on outputs of multiple upstream decisions.

```yaml
root: D_FINAL_DECISION

decisions:
  D_CUSTOMER_SEGMENT:
    outputs: [segment:string]
    ...
  D_RISK_SCORE:
    outputs: [riskLevel:string]
    ...
  D_FINAL_DECISION:
    inputs:
      - segment: segment:string    # from D_CUSTOMER_SEGMENT output
      - riskLevel: riskLevel:string # from D_RISK_SCORE output
    outputs: [resultCode:string, reason:string]
    ...

graph:
  - D_CUSTOMER_SEGMENT -> D_FINAL_DECISION: always
  - D_RISK_SCORE -> D_FINAL_DECISION: always
```

---

## Pattern 4: Multiple Independent Roots

```
[D_PRICE_DECISION]
[D_ROUTING_DECISION]        (no connections between them)
[D_NOTIFICATION_DECISION]
```

Use when: Multiple self-contained decisions run in parallel.

```yaml
roots:
  - D_PRICE_DECISION
  - D_ROUTING_DECISION
  - D_NOTIFICATION_DECISION

decisions:
  D_PRICE_DECISION: ...
  D_ROUTING_DECISION: ...
  D_NOTIFICATION_DECISION: ...
```

---

## Antipatterns to avoid

| Antipattern | Problem | Solution |
|---|---|---|
| FINAL with non-empty `nextDecision` | Contradictory — final should not route further | Set `nextDecision: 'null'` for FINAL rules |
| GATHER with empty `requiredData` | No-op gather | Always set `requiredData` to non-empty list |
| Circular graph | Infinite loop | Validator detects: `GRAPH_CYCLE_DETECTED` |
| Orphan decisions | Never executed | Connect via graph edge or add to `roots` |
