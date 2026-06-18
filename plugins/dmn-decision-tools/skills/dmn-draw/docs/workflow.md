# Workflow: DMN Draw Skill

## Step-by-step workflow diagram

```
User request
  │
  ▼
[Understand business decision]
  │ Ask about: decisions, inputs, outputs, rules, flow
  │
  ▼
[Write out/dmn.simple.yaml]
  │ Use Simple DMN Structure authoring format
  │ Reference: simple-structure-authoring-guide.md
  │
  ▼
[dmn-builder normalize] → out/dmn-ir.json
  │ Converts YAML → strict DMN IR
  │ Error? Fix YAML syntax / field names
  │
  ▼
[dmn-builder validate-ir] → report
  │ Checks schema, semantics, graph
  │ Error? Fix IR before continuing
  │
  ▼
[dmn-builder generate-xml] → out/generated.dmn
  │ Generates DMN 1.3 XML deterministically
  │ Error? File a bug — should not happen after validate-ir passes
  │
  ▼
[dmn-builder roundtrip-xml] → OK / FAILED
  │ Parses XML back with dmn-moddle
  │ Failed? Check for duplicate IDs, invalid namespaces
  │
  ▼
[dmn-builder preview-md] → out/preview.md
  │ Generates markdown tables for review
  │
  ▼
[Vietnamese Report]
  │ Files created, validation status, assumptions, warnings
  │
  ▼
[User reviews in dmn-js]
  └─ https://demo.bpmn.io/dmn
```

---

## Decision Tree for Missing Tools

```
Are dmn-builder-cli tools installed?
├── YES → Run full workflow
└── NO
    ├── Can we run npm install?
    │   ├── YES → Install then run
    │   │   cd plugins/dmn-decision-tools/tools/dmn-builder-cli && npm install && npm run build
    │   └── NO → Stop at dmn.simple.yaml
    │       Report: "XML generation was NOT executed — please install dmn-builder-cli"
    └── ...
```

---

## When to Stop Early

| Situation | Action |
|---|---|
| validate-ir returns ERROR | Fix errors before generating XML — never generate from invalid IR |
| roundtrip-xml returns FAILED with duplicate ID | The generator has a bug — report with the failing DMN file |
| validate-feel returns WARNING for L4 | Add L4 warning to Vietnamese report — do not block generation |
| User only needs to see the decision table | Stop at preview-md — no XML needed |

---

## Output Directory Convention

Always write to the `out/` directory in the current working project directory:

```
out/
├── dmn.simple.yaml      # AI-authored Simple DMN Structure
├── dmn-ir.json          # Normalized DMN IR
├── generated.dmn        # Generated DMN XML
└── preview.md           # Markdown preview
```

Do not write to the plugin directory itself.
