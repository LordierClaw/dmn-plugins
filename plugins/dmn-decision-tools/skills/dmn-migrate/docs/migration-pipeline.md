# Migration Pipeline

The DMN migration pipeline consists of six phases.

---

## Phase 0: Scope & Discovery

**Goal**: Identify all Java/SQL/DB components that contain business decision logic.

**Steps**:
1. List all Java classes and methods that make business decisions (not just API routing)
2. Identify SQL queries with CASE WHEN or complex WHERE clauses
3. Find existing business rule documentation (Confluence, Excel, specs)
4. Identify existing unit tests
5. Collect production logs or samples if available

**Output**: List of candidate components to analyze.

---

## Phase 1: Evidence Extraction

**Goal**: Extract and classify all business rules from the source material.

**Steps**:
1. Read each Java file/method carefully
2. For each `if/else`, `switch`, conditional → classify as should-move-to-DMN or stay-in-Java
3. For each API call or DB query → classify as data-gathering
4. For each transform/format → classify as orchestration

**Output**: Migration report (`migration-report.json`) following the evidence contract.

---

## Phase 2: DMN IR Proposal

**Goal**: Translate classified business rules into a DMN IR JSON structure.

**Steps**:
1. Group related rules into decision tables
2. Define input expressions, input entries, output columns
3. Propose `resultCode`, `nextDecision`, `requiredData` per rule
4. Cross-check against decision-output-contract.md

**Output**: `out/dmn-ir.json` (DRAFT — not validated yet)

> **Plan 1 constraint**: This step produces a DRAFT IR. Actual generation of DMN XML/XLSX requires the `dmn-builder-cli` from Plan 2.

---

## Phase 3: DMN IR Validation

**Goal**: Validate the proposed DMN IR using deterministic tools.

**Commands**:
```bash
dmn-validator validate-ir out/dmn-ir.json
dmn-validator validate-feel out/dmn-ir.json
dmn-validator validate-graph out/dmn-ir.json
```

---

## Phase 4: DMN Artifact Generation (Plan 2)

> **BLOCKED in Plan 1.** The `dmn-builder-cli` (Plan 2) generates the XML and XLSX from the DMN IR.

---

## Phase 5: Testing

**Goal**: Run differential tests and smoke tests.

**Steps**:
1. Generate test cases from existing unit tests and production samples
2. Run JUnit differential test suite (LegacyService vs DmnBasedService)
3. Run smoke tests against generated XLSX
4. Fix any mismatches or get explicit approval

---

## Phase 6: Review & Deployment

**Goal**: Get team sign-off and deploy.

**Steps**:
1. Review all open questions from evidence extraction
2. Team approves the migration report
3. Deploy to staging and run smoke tests
4. Deploy to production
