# Logic Classification Guide

Use this guide to classify Java/SQL/business logic into the correct migration category.

---

## Categories

### `DMN` (should-move-to-DMN)

Business decision rules based on input attributes. Pure conditional logic with no side effects.

**Pattern**: `if/else if/else` or `switch` based on business domain attributes.

```java
// ✅ → DMN
if (customerType.equals("VIP") && amount <= limit) {
    return "APPROVE";
} else if (amount > limit) {
    return "REJECT";
} else {
    return "GATHER";
}
```

**Questions to ask**:
- Is this pure logic (same input → same output)?
- Is it based on business domain attributes (customerType, riskLevel, productCode)?
- Could a business analyst understand and maintain this as a decision table?

---

### `Java` (should-stay-in-Java)

Orchestration, data transformation, error handling, calculations.

```java
// ❌ → Stay in Java (DB call)
Customer customer = customerRepository.findById(customerId);

// ❌ → Stay in Java (API call)
CreditHistory credit = creditService.getHistory(customerId);

// ❌ → Stay in Java (complex math)
double risk = Math.sqrt(score / weight) * riskFactor;

// ❌ → Stay in Java (retry logic)
for (int i = 0; i < 3; i++) {
    try { return apiCall(); }
    catch (Exception e) { /* retry */ }
}
```

---

### `data-gathering`

Reads data from DB, API, or external system. Must run **before** DMN decision is evaluated.

```java
// Fetch customer data before decision:
CustomerContext ctx = CustomerContext.builder()
    .customer(customerRepo.findById(id))
    .credit(creditApi.getScore(id))
    .build();
// Then: dmnEngine.evaluate("LoanApproval", ctx);
```

---

### `input-validation`

Checks that required fields are present and in valid format.

```java
// Nullable input validation:
if (customerType == null || customerType.isBlank()) {
    throw new ValidationException("customerType required");
}
```

May stay in Java (pre-DMN validation) or move to DMN if it's a business rule.

---

### `orchestration`

Routing between services, workflow management, DMN result handling.

```java
DecisionResult result = dmnEngine.evaluate("LoanApproval", input);
switch (result.getResultCode()) {
    case "FINAL" → approveAndNotify(result);
    case "GATHER" → collectMoreData(result.getRequiredData());
    case "REJECT" → rejectAndNotify(result);
}
```

This orchestration must stay in Java. DMN only produces the result code.

---

### `unclear`

Logic that doesn't fit cleanly. Flag for team review.

```java
// Unclear: is this a business rule or a technical constraint?
if (processingDate.getDayOfWeek() == SATURDAY || processingDate.getDayOfWeek() == SUNDAY) {
    return "DEFERRED";
}
```

→ Ask: Is this a business rule (weekend → defer) or a system constraint (batch processing)?
