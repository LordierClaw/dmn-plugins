# Input Entry vs Expression Examples

Illustrates the difference between inputEntry (unary-test) and full expression.

---

## Scenario: Check if customerType is VIP

### ✅ Correct (inputEntry context)

```
inputExpression: customerType
inputEntry: "VIP"
```

**How it works**: The engine evaluates `"VIP"` as a unary-test against the value of `customerType`. It matches if `customerType = "VIP"`.

### ❌ Wrong (using full expression in inputEntry)

```
inputExpression: customerType
inputEntry: customerType = "VIP"   ← WRONG
```

---

## Scenario: Check if amount is between 0 and 1000

### ✅ Correct

```
inputExpression: amount
inputEntry: [0..1000]
```

### ❌ Wrong

```
inputExpression: amount
inputEntry: amount >= 0 and amount <= 1000   ← WRONG in inputEntry
```

---

## Scenario: Literal expression in BKM

```
literalExpression: amount >= 0 and amount <= 1000   ← CORRECT here
```

In a literal expression (BKM body or context value), full expressions are expected.
