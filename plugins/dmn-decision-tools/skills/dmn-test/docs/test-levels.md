# DMN Test Levels

---

## Level 1: FEEL Unit Tests

Test individual FEEL expressions in isolation.

**Goal**: Verify that a specific FEEL expression returns the expected result for given inputs.

**Scope**: Single expression (inputEntry, outputEntry, literalExpression).

**Tool**: Node.js FEEL evaluator, or dmn-validator feel-eval (future).

**Example**:
```js
// Test: "some item in items satisfies item.type = 'fragile'"
const items = [{ type: "fragile" }, { type: "standard" }];
const result = feelEval("some item in items satisfies item.type = \"fragile\"", { items });
assert(result === true);
```

---

## Level 2: Decision Table Unit Tests

Test a single decision table with a set of input/output pairs.

**Goal**: Verify that each rule fires correctly for its intended inputs.

**Scope**: One decision table (one `<decision>` element in DMN).

**Tool**: `dmn-test-harness` or JUnit with DMN engine.

**Example**:
```json
{
  "decisionKey": "LoanApproval",
  "cases": [
    {
      "name": "VIP customer within limit",
      "input": { "customerType": "VIP", "amount": 50000, "limit": 100000 },
      "expected": { "resultCode": "FINAL", "reason": "Approved" }
    },
    {
      "name": "Standard customer exceeds limit",
      "input": { "customerType": "STANDARD", "amount": 200000, "limit": 100000 },
      "expected": { "resultCode": "REJECT" }
    }
  ]
}
```

---

## Level 3: Decision Flow Tests

Test the full orchestration of multiple decisions.

**Goal**: Verify that decisions chain correctly — `nextDecision` is followed, `requiredData` is gathered, etc.

**Scope**: Full decision graph from root to leaf.

**Tool**: Integration test with full DMN engine.

---

## Level 4: Legacy-vs-DMN Differential Tests

Compare the behavior of the old Java implementation vs the new DMN-based implementation.

**Goal**: Ensure that the new DMN implementation produces the same outcomes as the legacy system for all known inputs.

**Scope**: Full business logic path.

**Tool**: JUnit parameterized tests with both services injected.

**Priority**: This is the MOST IMPORTANT test level for migration. Any mismatch must be reviewed.

**When mismatches are acceptable**:
- Known bugs in the legacy system that the DMN version intentionally fixes
- Edge cases that the legacy system handled incorrectly
- Must be explicitly documented and approved by the team

See [JUnit template](junit-template.md) for the test skeleton.
