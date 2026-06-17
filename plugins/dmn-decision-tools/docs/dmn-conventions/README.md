# DMN Conventions — Overview

All DMN skills in this plugin **must** follow the conventions defined in this directory.

---

## Principle

> **AI proposes; validators/tools judge; custom DMN engine is runtime source of truth.**

Skills are allowed to suggest, draft, and explain DMN constructs. They are **not allowed** to claim that:
- A FEEL expression is supported by the custom engine — unless confirmed in [`engine-compatibility.md`](engine-compatibility.md)
- A DMN IR, XML, or XLSX is valid — unless a deterministic tool or command has actually passed

---

## Conventions Index

| File | Description |
|---|---|
| [`vietnamese-output-contract.md`](vietnamese-output-contract.md) | Default output language rules |
| [`feel-style-guide.md`](feel-style-guide.md) | FEEL expression authoring rules by cell context |
| [`engine-compatibility.md`](engine-compatibility.md) | Custom FEEL engine compatibility levels |
| [`decision-output-contract.md`](decision-output-contract.md) | Standard decision table output columns and result codes |
| [`validation-severity.md`](validation-severity.md) | Validation severity levels and issue schema |
| [`evidence-contract.md`](evidence-contract.md) | Evidence citation rules for migration skills |
| [`migration-definition-of-done.md`](migration-definition-of-done.md) | Migration completion criteria |

---

## Golden Rules for All Skills

1. **Vietnamese first.** Final user-facing responses are Vietnamese by default. Follow the user if they explicitly request another language.
2. **No false validation claims.** Never say "valid", "passed", or "correct" unless a deterministic tool confirmed it.
3. **Cite evidence.** For migration, every proposed rule must include a source reference (Java file, SQL, docs). If evidence is missing, mark as assumption.
4. **Respect cell context.** Always distinguish inputExpression, inputEntry, outputEntry, and literalExpression — they have different FEEL semantics.
5. **Engine compatibility.** Always warn when using FEEL features not confirmed as supported by the custom engine.
