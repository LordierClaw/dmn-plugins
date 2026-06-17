# Null, Blank, List, and Object Examples

---

## Null Checks

```feel
# Not null (inputEntry or literalExpression):
!= null

# In literalExpression context:
customerName != null
```

---

## Blank Checks (Null or Empty String)

```feel
# Full null + blank check:
customerName != null and customerName != ""

# Check if blank (is null or empty):
customerName = null or customerName = ""
```

---

## List Primitives

```feel
# Does a list contain a value?
"fragile" in tags

# List literal in outputEntry:
["incomeInfo", "employmentStatus"]

# Count list:
count(items)

# First item:
items[1]
```

---

## Object Lists

```feel
# Some item matches a condition:
some item in items satisfies item.type = "fragile"

# Every item matches a condition:
every item in items satisfies item.weight < 10

# Filter list to matching items:
items[type = "fragile"]

# Access field on first item:
items[1].type
```

---

## Engine Compatibility Notes

| Pattern | Level | Status |
|---|---|---|
| `!= null` | L0 | supported |
| `!= ""` | L0 | supported |
| `"fragile" in tags` | L2 | unknown — test before use |
| `count(items)` | L2 | unknown — test before use |
| `some item in items satisfies ...` | L3 | unknown — test before use |
| `items[type = "fragile"]` (filter) | L3 | unknown — test before use |
