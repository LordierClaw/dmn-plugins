# JUnit Differential Test Template

Full JUnit 5 template for legacy-vs-DMN differential testing.

---

## Template

```java
package com.example.dmn.test;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import java.util.Map;
import java.util.stream.Stream;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Differential test: legacy Java service vs new DMN-based service.
 * Every mismatch must be reviewed and approved before closing the migration.
 */
class LoanApprovalDifferentialTest {

    // Inject both services via Spring or constructor
    private final LegacyLoanService legacyService = new LegacyLoanService();
    private final DmnLoanService dmnService = new DmnLoanService();

    static Stream<Object[]> cases() {
        return Stream.of(
            new Object[]{"VIP customer within limit",
                Map.of("customerType", "VIP", "amount", 50000, "limit", 100000)},
            new Object[]{"Standard customer exceeds limit",
                Map.of("customerType", "STANDARD", "amount", 200000, "limit", 100000)},
            new Object[]{"Null customerType",
                Map.of("amount", 50000, "limit", 100000)},
            new Object[]{"Zero amount",
                Map.of("customerType", "VIP", "amount", 0, "limit", 100000)}
        );
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("cases")
    void legacy_and_dmn_should_return_same_result(String name, Map<String, Object> input) {
        DecisionResult legacyResult = legacyService.evaluate(input);
        DecisionResult dmnResult = dmnService.evaluate(input);

        assertEquals(
            normalize(legacyResult),
            normalize(dmnResult),
            "Mismatch for case: " + name
        );
    }

    /**
     * Normalize results before comparison.
     * Handles minor formatting differences (e.g., null vs empty list).
     */
    private Map<String, Object> normalize(DecisionResult result) {
        return Map.of(
            "resultCode", result.getResultCode(),
            "nextDecision", result.getNextDecision() != null ? result.getNextDecision() : "",
            "requiredData", result.getRequiredData() != null ? result.getRequiredData() : List.of()
        );
    }
}
```

---

## Notes

- **`normalize()`**: Always normalize before comparison to avoid false failures due to null vs empty list, etc.
- **`cases()`**: Add as many cases as possible from existing unit tests and production samples.
- **Approved mismatches**: If a mismatch is a known legacy bug, add `@Disabled("Known legacy bug: #123")` and document in PR.
