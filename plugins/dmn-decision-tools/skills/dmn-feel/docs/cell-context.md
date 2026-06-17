# Cell Context Guide

Understanding which FEEL "mode" applies to each cell is the most important rule for writing correct FEEL expressions.

---

## The Four Contexts

### 1. Input Expression (`inputExpression`)

**Where**: Column header (the expression above the rule cells)

**Semantics**: Full FEEL expression. Claude Code evaluates this against the input variables.

**Examples**:
- `customerType`
- `order.totalAmount`
- `count(items)`

---

### 2. Input Entry (`inputEntry`)

**Where**: Cell values in an input column (the rule conditions)

**Semantics**: Unary-test. The input expression value is "substituted" into the unary-test.

**Examples**:
- `"VIP"` — matches if `customerType = "VIP"`
- `< 100` — matches if the input expression value is `< 100`
- `"A", "B"` — matches if value is `"A"` or `"B"` (disjunction)
- `-` — wildcard, matches anything
- `not("VIP")` — matches if not VIP
- `[10..100]` — range

**Common Mistake**: Writing a full expression like `customerType = "VIP"` in an inputEntry. This is **wrong**.

---

### 3. Output Entry (`outputEntry`)

**Where**: Cell values in an output column (the rule results)

**Semantics**: Literal expression. The value produced when the rule fires.

**Examples**:
- `"APPROVE"` — string literal
- `42` — number
- `true` — boolean
- `["incomeInfo", "employmentStatus"]` — list literal

**Common Mistake**: Using a unary-test or conditional in an outputEntry. This is **wrong**.

---

### 4. Literal Expression (`literalExpression`)

**Where**: BKM (Business Knowledge Model) body, context values, or decision service outputs

**Semantics**: Full FEEL expression.

**Examples**:
- `customerType = "VIP" and amount <= limit`
- `if count(items) > 0 then "NON_EMPTY" else "EMPTY"`
