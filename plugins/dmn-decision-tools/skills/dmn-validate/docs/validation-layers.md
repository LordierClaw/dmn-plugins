# Validation Layers

DMN validation has multiple layers. Each layer checks a different aspect of correctness.

---

## Layer 1: IR Schema Validation

**Command**: `dmn-validator validate-ir out/dmn-ir.json`

Checks that the DMN IR JSON conforms to the expected schema:
- All required fields present
- Correct types (string, number, array)
- No unexpected keys in strict mode

**Blocks**: Everything. IR must be valid before other steps.

---

## Layer 2: FEEL Syntax Validation

**Command**: `dmn-validator validate-feel out/dmn-ir.json`

Checks that all FEEL expressions in the DMN IR have valid syntax:
- inputExpression values are parseable FEEL
- inputEntry values are valid unary-tests
- outputEntry values are valid literal expressions
- literalExpression values are parseable FEEL

**Common errors**:
- `INPUT_ENTRY_IS_FULL_EXPRESSION` — full expression used where unary-test expected
- `FEEL_SYNTAX_ERROR` — unparseable FEEL

---

## Layer 3: Type / Schema Validation

**Command**: `dmn-validator validate-ir out/dmn-ir.json` (includes type checks in strict mode)

Checks that output values match declared output types:
- If outputType is `string`, outputEntry should produce a string
- If outputType is `string[]`, outputEntry should produce a list of strings

---

## Layer 4: Decision Table Overlap/Gap Subset

**Command**: `dmn-validator validate-graph out/dmn-ir.json`

Partial coverage analysis:
- Detects rules that can never fire (overlap)
- Detects inputs that match no rule (gap → `NO_MATCH`)

**Note**: Full overlap/gap checking requires hit-policy-aware analysis. Current implementation checks basic graph consistency.

---

## Layer 5: Graph / Orchestration Validation

**Command**: `dmn-validator validate-graph out/dmn-ir.json`

Checks the decision dependency graph:
- All `nextDecision` references point to known decisions
- No circular dependencies (unless explicitly allowed)
- All referenced decisions are defined

**Common errors**:
- `UNKNOWN_NEXT_DECISION`

---

## Layer 6: XML Import Validation

**Command**: `dmn-validator validate-xml out/generated.dmn`

Checks the generated DMN XML:
- Valid DMN 1.3 XML schema
- All IDs are unique
- dmn-js can import without error

---

## Layer 7: XLSX Import Validation

**Command**: `dmn-validator validate-xlsx out/generated.xlsx`

Checks the generated XLSX:
- All sheets are present and correctly named
- Column headers match decision table definitions
- Data types match expected formats

---

## Layer 8: Smoke Test

**Command**: `dmn-validator smoke-test out/generated.xlsx --cases out/test-cases.json`

Runs a set of predefined test cases against the generated XLSX:
- Confirms that known-good inputs produce expected outputs
- Detects regressions after changes
