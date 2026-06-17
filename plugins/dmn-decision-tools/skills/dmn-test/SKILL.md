---
description: Design and generate DMN test cases, smoke tests, boundary tests, and Java differential tests comparing legacy Java logic with new DMN-engine behavior.
allowed-tools: Bash(dmn-test-harness *), Bash(mvn *), Bash(gradle *), Bash(node *), Bash(npm *), Read, Grep, Glob
---

# DMN Test Skill

**User-facing output MUST be Vietnamese by default.** Follow the user if they request another language.

---

## Core Rules

1. **Prioritize differential testing**: legacy Java service vs new Java service + DMN engine, using the same input and normalized outputs.

2. **Never treat AI-generated cases as sufficient.** Prefer in this order:
   1. Existing unit tests / branch analysis
   2. Boundary values (min, max, edge conditions)
   3. Production samples / known-good inputs
   4. AI-generated edge cases (last resort)

3. **Separate test types clearly**: smoke tests vs regression tests vs differential tests.

4. **Include boundary cases and null/default cases** in every test plan.

5. **Provide Vietnamese explanation** and **English code artifacts** (test code stays in English).

---

## Test Levels

See [docs/test-levels.md](docs/test-levels.md) for details on:
- FEEL unit tests
- Decision table unit tests
- Decision flow tests
- Legacy-vs-DMN differential tests

---

## JUnit Differential Test Template

```java
@ParameterizedTest(name = "{0}")
@MethodSource("cases")
void legacy_and_dmn_should_return_same_result(String name, Map<String, Object> input) {
    DecisionResult legacyResult = legacyService.evaluate(input);
    DecisionResult dmnResult = dmnBasedService.evaluate(input);

    assertEquals(
        normalize(legacyResult),
        normalize(dmnResult),
        "Mismatch for case: " + name
    );
}
```

See [docs/junit-template.md](docs/junit-template.md) for the full template with normalization logic.

---

## Response Format

```
## Kế hoạch kiểm thử (Test Plan)

### Phạm vi
[What decisions/rules are being tested]

### Phân loại test
1. Smoke tests: [list]
2. Regression tests: [list]
3. Differential tests: [Java class and method names]

### Test cases

| # | Tên | Input | Expected Output | Loại |
|---|---|---|---|---|
...

### Boundary cases
[Null inputs, min/max values, missing fields]

## Tóm tắt
...
## Trạng thái kiểm tra
MANUAL REVIEW (test cases chưa được chạy)
## Cảnh báo
...
## Bước tiếp theo
...
```

---

## Additional Resources

- [Test levels](docs/test-levels.md)
- [JUnit template](docs/junit-template.md)
- [Test case schema](schemas/test-case.schema.json)
- [Java differential test example](examples/java-differential-test.md)
- [Example test cases](examples/test-cases.json)
