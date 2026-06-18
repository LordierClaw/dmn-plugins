# DMN Preview: Customer Risk Approval

> Namespace: `https://example.local/dmn/customer-risk`

## Decision Graph

**Root decisions**: D1_RISK_CHECK

---

## Decision: Risk Check

| Property | Value |
|---|---|
| Key | `D1_RISK_CHECK` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **customerType** (`customerType`:string) | **amount** (`amount`:number) | **resultCode** (:string) | **reason** (:string) |
| --- | --- | --- | --- |
| `"VIP"` | `<= 100000000` | `"FINAL"` | `"VIP approved"` | <!-- VIP customer within limit — approve -->
| `"STANDARD"` | `<= 50000000` | `"FINAL"` | `"Standard approved"` | <!-- Standard customer, check amount -->
| `-` | `> 100000000` | `"REJECT"` | `"Exceeds max limit"` | <!-- Any customer exceeding limit -->
| `null` | `-` | `"REJECT"` | `"Unknown customer type"` | <!-- Null/unknown customer type -->
