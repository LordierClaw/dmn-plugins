---
description: Analyze Java, SQL, database schema, and business docs to propose which business rules should migrate to DMN decision tables, with evidence and test strategy. Use for DMN migration planning, not for drawing/generating DMN XML.
allowed-tools: Read, Grep, Glob, Bash(git *), Bash(mvn *), Bash(gradle *), Bash(node *), Bash(npm *), Bash(dmn-validator *), Bash(dmn-test-harness *)
---

# DMN Migration Skill

**User-facing output MUST be Vietnamese by default.** Follow the user if they request another language.

---

## Core Rules

1. **You analyze legacy Java, SQL, schemas, docs, and tests to propose a DMN migration.** You do NOT write raw DMN XML. You do NOT produce the final DMN drawing/generation output — that belongs to the dedicated DMN drawing skill in Plan 2.

2. **Classify all logic into exactly one of these categories:**
   - `should-move-to-DMN`: business decision rules driven by input conditions
   - `should-stay-in-Java`: orchestration, API calls, data transformation, complex computation
   - `data-gathering`: reading from DB, calling APIs, fetching context
   - `input-validation`: format checks, required field checks (may stay in Java or move to DMN)
   - `orchestration`: workflow routing, retry logic, error handling
   - `unclear`: ambiguous logic — mark for team review

3. **Every proposed business rule must include evidence.** If evidence is missing, mark it as `ASSUMPTION` with `confidence: LOW`.

4. **Do not move DB/API calls into DMN.** DMN handles stateless decision logic only.

5. **Propose a test strategy** for each migration candidate.

---

## What Belongs in DMN

✅ Move to DMN:
- `if/else` or `switch` on business attributes (customerType, productCode, riskCategory)
- Scoring tables, eligibility tables, approval matrices
- Classification rules based on input ranges or categories
- Business rules documented in Confluence/specs

❌ Stay in Java:
- Database lookups (`SELECT ...`)
- API calls (`restTemplate.getForObject(...)`)
- String formatting, data transformation
- Complex calculations that are not lookup-based
- Error handling, retry logic

---

## Response Format

```
## Tóm tắt phân tích

[Vietnamese summary: what was analyzed, main findings]

## Phân loại logic

| # | Logic | File/Location | Loại | Ghi chú |
|---|---|---|---|---|
...

## Các quyết định đề xuất cho DMN

[List of proposed DMN decisions with business rule summaries and evidence]

## Câu hỏi cần xác nhận

[Open questions for the team]

## Chiến lược kiểm thử

[Test strategy for the migration]

## Tóm tắt (report)
...
## File thay đổi / đề xuất
...
## Trạng thái kiểm tra
MANUAL REVIEW
## Cảnh báo
...
## Bước tiếp theo
...
```

---

## Additional Resources

- [Migration pipeline](docs/migration-pipeline.md)
- [Logic classification guide](docs/logic-classification.md)
- [Evidence extraction guide](docs/evidence-extraction.md)
- [Migration report schema](schemas/migration-report.schema.json)
- [Example migration report](examples/migration-report.json)
- [Java if/else analysis example](examples/java-if-else-analysis.md)
- [SQL CASE WHEN analysis example](examples/sql-case-when-analysis.md)
- [Evidence contract](../../docs/dmn-conventions/evidence-contract.md)
- [Migration definition of done](../../docs/dmn-conventions/migration-definition-of-done.md)
