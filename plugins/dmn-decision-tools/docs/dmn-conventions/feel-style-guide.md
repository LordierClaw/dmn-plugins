# FEEL Style Guide

This guide defines how to write FEEL expressions correctly for DMN decision tables, dmn-js, and the custom Camunda-like FEEL engine.

---

## Cell Contexts — The Most Important Rule

FEEL semantics differ depending on **where** the expression appears in the decision table:

| Context | In DMN | FEEL Type | Example |
|---|---|---|---|
| `inputExpression` | Column header (input) | Full FEEL expression | `customerType` |
| `inputEntry` | Cell value in input column | Unary-test | `"VIP"`, `< 100`, `-` |
| `outputEntry` | Cell value in output column | Literal expression | `"APPROVE"`, `["incomeInfo"]` |
| `literalExpression` | Standalone expression (BKM, context) | Full FEEL expression | `customerType = "VIP"` |

> **Never use a full expression in an inputEntry. Never use a unary-test in a literalExpression.**

---

## Null and Blank Checks

```feel
# Not null:
customerName != null

# Not blank (not null and not empty string):
customerName != null and customerName != ""

# Is null or blank:
customerName = null or customerName = ""
```

---

## List Operations

```feel
# Contains check (primitive list):
"fragile" in tags

# First item:
items[1]

# Count:
count(items) > 0

# Filter:
items[type = "fragile"]

# Some/every:
some item in items satisfies item.type = "fragile"
every item in items satisfies item.weight < 10
```

---

## Ranges (Input Entry Only)

```feel
# Closed range:
[10..100]

# Open range:
(10..100)

# One-sided:
>= 18
< 0
```

---

## Disjunction (Input Entry Only)

```feel
# OR in unary-test:
"VIP", "GOLD"
```

---

## Bad vs Good Examples

### ❌ Bad: Full expression in inputEntry

```feel
# inputEntry context — WRONG
customerType = "VIP"
```

### ✅ Good: Unary-test in inputEntry

```feel
# inputEntry context — CORRECT
"VIP"
```

---

### ❌ Bad: Unary-test in outputEntry

```feel
# outputEntry context — WRONG
"APPROVE", "REJECT"
```

### ✅ Good: Literal in outputEntry

```feel
# outputEntry context — CORRECT
"APPROVE"
```

---

### ❌ Bad: Missing null guard

```feel
# Risky — customerName could be null
customerName != ""
```

### ✅ Good: Full null guard

```feel
customerName != null and customerName != ""
```

---

## Camunda FEEL vs Standard FEEL

The custom engine is **Camunda-like** but may not support all Camunda extensions. Always check [`engine-compatibility.md`](engine-compatibility.md) before using:
- Temporal expressions (`date()`, `duration()`)
- Context merge (`context merge`)
- Custom functions
- `string length()`, `substring()` and other built-in functions
