# DMN Preview: Order Processing — Multiple Independent Roots

> Namespace: `https://example.local/dmn/multiple-roots`

## Decision Graph

**Root decisions**: D_PRICE_DECISION, D_ROUTING_DECISION, D_NOTIFICATION_DECISION

---

## Decision: Price Decision

| Property | Value |
|---|---|
| Key | `D_PRICE_DECISION` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **orderType** (`orderType`:string) | **quantity** (`quantity`:number) | **discount** (:number) | **priceCategory** (:string) |
| --- | --- | --- | --- |
| `"BULK"` | `>= 100` | `0.2` | `"BULK_DISCOUNT"` |
| `"RETAIL"` | `-` | `0` | `"RETAIL"` |

---

## Decision: Routing Decision

| Property | Value |
|---|---|
| Key | `D_ROUTING_DECISION` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **deliveryZone** (`deliveryZone`:string) | **priority** (`priority`:string) | **warehouse** (:string) | **estimatedDays** (:number) |
| --- | --- | --- | --- |
| `"NORTH"` | `"EXPRESS"` | `"HN_EXPRESS"` | `1` |
| `"SOUTH"` | `-` | `"HCM_STANDARD"` | `3` |

---

## Decision: Notification Decision

| Property | Value |
|---|---|
| Key | `D_NOTIFICATION_DECISION` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **customerPreference** (`customerPreference`:string) | **orderValue** (`orderValue`:number) | **channel** (:string) | **template** (:string) |
| --- | --- | --- | --- |
| `"SMS"` | `> 1000000` | `"SMS"` | `"HIGH_VALUE_SMS"` |
| `-` | `-` | `"EMAIL"` | `"STANDARD_EMAIL"` |
