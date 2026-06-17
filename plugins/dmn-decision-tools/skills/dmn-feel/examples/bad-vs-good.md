# Bad vs Good FEEL Examples

---

## NULL GUARD

### ❌ Bad
```feel
customerName != ""
```
Missing null check. If `customerName` is null, this may return null or throw error.

### ✅ Good
```feel
customerName != null and customerName != ""
```

---

## INPUT ENTRY vs FULL EXPRESSION

### ❌ Bad (full expression in inputEntry)
```
inputExpression: customerType
inputEntry: customerType = "VIP"
```

### ✅ Good
```
inputExpression: customerType
inputEntry: "VIP"
```

---

## OUTPUT ENTRY TYPE

### ❌ Bad (unary-test in outputEntry)
```
outputEntry: "APPROVE", "REJECT"
```
This looks like disjunction. In outputEntry you can only have ONE literal.

### ✅ Good
```
outputEntry: "APPROVE"
```

---

## RANGE

### ❌ Bad (trying to write range as expression)
```
inputEntry: amount >= 100 and amount < 500
```

### ✅ Good
```
inputEntry: [100..500)
```

---

## OBJECT LIST ACCESS

### ❌ Bad (wrong syntax)
```feel
items.type contains "fragile"
```

### ✅ Good
```feel
some item in items satisfies item.type = "fragile"
```
⚠️ Note: `some/satisfies` is L3 — unknown support in custom engine. Verify before using.
