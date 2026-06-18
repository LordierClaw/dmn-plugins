# DMN Preview: Loan Final Decision — Multi-Input

> Namespace: `https://example.local/dmn/multi-decision-root`

## Decision Graph

**Root decisions**: D_FINAL_DECISION

**Flow edges**:
- `D_CUSTOMER_SEGMENT` → `D_FINAL_DECISION` — when `always`
- `D_RISK_SCORE` → `D_FINAL_DECISION` — when `always`

---

## Decision: Customer Segment

| Property | Value |
|---|---|
| Key | `D_CUSTOMER_SEGMENT` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **customerType** (`customerType`:string) | **loyaltyYears** (`loyaltyYears`:number) | **segment** (:string) |
| --- | --- | --- |
| `"VIP"` | `>= 5` | `"PREMIUM"` |
| `"VIP"` | `< 5` | `"STANDARD_VIP"` |
| `-` | `-` | `"STANDARD"` |

---

## Decision: Risk Score

| Property | Value |
|---|---|
| Key | `D_RISK_SCORE` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **debtRatio** (`debtRatio`:number) | **hasCollateral** (`hasCollateral`:boolean) | **riskLevel** (:string) |
| --- | --- | --- |
| `<= 0.3` | `true` | `"LOW"` |
| `<= 0.5` | `-` | `"MEDIUM"` |
| `> 0.5` | `-` | `"HIGH"` |

---

## Decision: Final Loan Decision

| Property | Value |
|---|---|
| Key | `D_FINAL_DECISION` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **segment** (`segment`:string) | **riskLevel** (`riskLevel`:string) | **resultCode** (:string) | **reason** (:string) |
| --- | --- | --- | --- |
| `"PREMIUM"` | `"LOW"` | `"FINAL"` | `"Premium + Low risk — approved"` |
| `"PREMIUM"` | `"MEDIUM"` | `"FINAL"` | `"Premium + Medium risk — approved"` |
| `-` | `"HIGH"` | `"REJECT"` | `"High risk — rejected"` |
| `"STANDARD"` | `"MEDIUM"` | `"REJECT"` | `"Standard + Medium risk — rejected"` |
