# Engine Compatibility

This document defines FEEL compatibility levels for the custom Camunda-like DMN engine.

Skills **must not claim support** for any feature unless it is marked `supported` here or confirmed by running a validator tool.

---

## Compatibility Levels

| Level | Description |
|---|---|
| L0 | string, number, boolean, null, wildcard (`-`) |
| L1 | unary-tests, ranges (`[a..b]`, `>`, `<`, `>=`, `<=`), disjunction (`,`), negation (`not(...)`) |
| L2 | context access (`obj.field`), list literal (`[a, b, c]`), `list contains`, `count` |
| L3 | `some/every ... in ... satisfies`, list filter (`list[condition]`), simple aggregations (`sum`, `min`, `max`) |
| L4 | advanced functions, temporal (`date()`, `duration()`), context merge, custom functions |

---

## Feature Compatibility Table

| FEEL Pattern | Level | Status | Notes |
|---|---|---|---|
| `"VIP"` (string literal in inputEntry) | L0 | **supported** | |
| `< 100` (range in inputEntry) | L1 | **supported** | |
| `[10..100]` (closed range) | L1 | **supported** | |
| `"A", "B"` (disjunction in inputEntry) | L1 | **supported** | |
| `not("VIP")` (negation) | L1 | **supported** | |
| `-` (wildcard) | L0 | **supported** | |
| `null` check: `= null` | L0 | **supported** | |
| `customerType` (context access, 1 level) | L2 | **supported** | |
| `order.customer.type` (nested context) | L2 | **unknown** | Needs test |
| `["A", "B"]` (list literal in outputEntry) | L2 | **supported** | |
| `list contains(items, "fragile")` | L2 | **unknown** | Needs test |
| `count(items)` | L2 | **unknown** | Needs test |
| `some item in items satisfies ...` | L3 | **unknown** | Needs test |
| `every item in items satisfies ...` | L3 | **unknown** | Needs test |
| `items[type = "fragile"]` (filter) | L3 | **unknown** | Needs test |
| `sum(items)` | L3 | **unknown** | Needs test |
| `date("2024-01-01")` | L4 | **not-supported-yet** | Not confirmed |
| `duration("P1Y")` | L4 | **not-supported-yet** | Not confirmed |
| `string length(s)` | L4 | **unknown** | |
| `context merge(a, b)` | L4 | **not-supported-yet** | |
| Custom functions | L4 | **not-supported-yet** | |

---

## Status Definitions

| Status | Meaning |
|---|---|
| `supported` | Confirmed working in custom engine |
| `unknown` | Not yet tested; may or may not work |
| `not-supported-yet` | Known to not be supported in current engine version |

---

## Warning Rule

Skills **must** warn the user whenever they propose an expression at `L3` or `L4`, or any `unknown` feature. Example warning (Vietnamese):

> ⚠️ **Cảnh báo tương thích engine**: Biểu thức `some item in items satisfies ...` thuộc mức L3 và chưa được xác nhận trên custom engine. Hãy kiểm tra với `dmn-validator` hoặc team engine trước khi deploy.
