# DMN XML Generation Rules

This document defines how `dmn-builder generate-xml` converts a DMN IR into DMN 1.3 XML.

---

## Target Format

DMN 1.3 XML compatible with:
- dmn-js (bpmn.io toolkit)
- Camunda-like custom engine

---

## Namespaces (required, exact)

```xml
xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/"
xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/"
xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/"
xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/"
```

---

## Element Mapping: IR → XML

| IR field | XML element / attribute |
|---|---|
| `metadata.id` | `<definitions id="...">` |
| `metadata.name` | `<definitions name="...">` |
| `metadata.namespace` | `<definitions namespace="...">` |
| `inputData[*]` | `<inputData id="..." name="..."/>` |
| `decisions[*]` | `<decision id="..." name="...">` |
| `decisions[*].requiredInputs` | `<informationRequirement><requiredInput href="#id"/></informationRequirement>` |
| `decisions[*].requiredDecisions` | `<informationRequirement><requiredDecision href="#id"/></informationRequirement>` |
| `decisions[*].type = decisionTable` | `<decisionTable id="..." hitPolicy="...">` |
| `inputs[*]` | `<input id="..." label="..."><inputExpression typeRef="..."><text>expr</text></inputExpression></input>` |
| `outputs[*]` | `<output id="..." name="..." typeRef="..."/>` |
| `rules[*]` | `<rule id="..."><description>...</description>...entries...</rule>` |
| `rules[*].conditions[i]` | `<inputEntry id="..."><text>FEEL</text></inputEntry>` |
| `rules[*].outputs[i]` | `<outputEntry id="..."><text>FEEL</text></outputEntry>` |

---

## ID Generation (deterministic)

If IR already has explicit IDs, use them verbatim.

If auto-generating:
```
Definitions ID:        Definitions_<slugify(name)>
InputData ID:          InputData_<slugify(name)>
Decision ID:           Decision_<key>
DecisionTable ID:      DecisionTable_<key>
InputClause ID:        Input_<key>_<index>
InputExpression ID:    InputExpression_<key>_<index>
OutputClause ID:       Output_<key>_<name>
Rule ID:               Rule_<key>_<ruleId>
InputEntry ID:         InputEntry_<ruleId>_<colIndex>
OutputEntry ID:        OutputEntry_<ruleId>_<colIndex>
InformationReq ID:     InfReq_<decisionId>_<depId>
```

`slugify(s)` = replace non-alphanumeric with `_`, trim leading/trailing `_`.

---

## FEEL XML Escaping

Apply standard XML text escaping to FEEL strings when writing to `<text>` elements:

| Character | Escaped |
|---|---|
| `<` | `&lt;` |
| `>` | `&gt;` |
| `&` | `&amp;` |

Do NOT escape `"` or `'` in text nodes. Do NOT double-escape.

Example:
- FEEL: `> 50000000` → XML: `<text>&gt; 50000000</text>`
- FEEL: `"GATHER"` → XML: `<text>"GATHER"</text>` (no escaping needed)
- FEEL: `amount >= 0 && amount <= 100` → XML: `<text>amount &gt;= 0 &amp;&amp; amount &lt;= 100</text>`

---

## DMNDI Layout (auto-grid)

See [dmn-di-layout.md](dmn-di-layout.md) for position formulas.

DMNDI elements map to:
- `<dmndi:DMNShape dmnElementRef="..." >` for each inputData and decision
- `<dmndi:DMNEdge dmnElementRef="...">` for each informationRequirement

---

## Output Order

Elements must appear in this order in the XML:
1. `<definitions ...>`
2. All `<inputData .../>` elements
3. All `<decision ...>` elements (topological order: upstream first)
4. `<dmndi:DMNDI>` with shapes and edges

---

## Roundtrip Validation

After generation, run:
```bash
dmn-builder roundtrip-xml out/generated.dmn
```

This parses the generated XML using `dmn-moddle`. If parse succeeds with no errors, the XML is valid.

---

## What is NOT generated in MVP

- XLSX / Excel format (Plan 3)
- Full FEEL interpreter
- Complex annotation fields beyond description
- Custom engine-specific extensions
