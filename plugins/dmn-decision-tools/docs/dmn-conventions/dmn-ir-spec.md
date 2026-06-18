# DMN IR v1.0 Specification

The **DMN IR** (DMN Intermediate Representation) is the normalized internal format used by the `dmn-builder-cli` toolchain. AI tools produce Simple DMN Structure (YAML/JSON), which is normalized into DMN IR, which is then used to generate DMN XML.

---

## Overview

```
dmn.simple.yaml / dmn.simple.json
  → dmn-builder normalize
  → dmn-ir.json (this format)
  → dmn-builder validate-ir
  → dmn-builder generate-xml
  → generated.dmn
```

---

## Top-level shape

```json
{
  "kind": "DMN_IR",
  "version": "1.0",
  "metadata": { ... },
  "settings": { ... },
  "inputData": [ ... ],
  "decisions": [ ... ],
  "graph": { ... },
  "layout": { ... },
  "tests": []
}
```

---

## Fields

### `kind` (required)
Must be `"DMN_IR"`.

### `version` (required)
Must be `"1.0"` for this spec version.

### `metadata` (required)

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | No | Definitions element ID. Auto-generated if absent: `Definitions_<slug>` |
| `name` | string | **Yes** | Human-readable DMN model name |
| `namespace` | string | **Yes** | Unique namespace URI (used in `<definitions namespace="...">`) |
| `description` | string | No | Optional description |

### `settings` (optional)

| Field | Type | Default | Description |
|---|---|---|---|
| `dmnVersion` | `"1.3"` | `"1.3"` | DMN XML version to generate |
| `defaultHitPolicy` | string | `"FIRST"` | Hit policy used when decision omits it |
| `feelDialect` | string | `"camunda-like"` | FEEL dialect annotation |
| `outputLanguage` | string | `"vi"` | Skill output language |

### `inputData` (optional, array)

Each entry:

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | **Yes** | Unique element ID |
| `name` | string | **Yes** | Display name in DRD |
| `variable` | string | No | Variable name in FEEL (defaults to camelCase of name) |
| `type` | string | No | Type annotation (informational only) |

### `decisions` (required, array, min 1)

Each entry:

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | **Yes** | Unique element ID |
| `key` | string | **Yes** | Unique business key (used in `nextDecision` references and graph edges) |
| `name` | string | **Yes** | Display name |
| `type` | `"decisionTable"` | **Yes** | Decision type (MVP: only `decisionTable`) |
| `hitPolicy` | string | No | Overrides `settings.defaultHitPolicy` |
| `requiredInputs` | string[] | No | IDs of `inputData` this decision depends on |
| `requiredDecisions` | string[] | No | IDs of other `decisions` this decision depends on |
| `inputs` | InputClause[] | **Yes** | Input column definitions |
| `outputs` | OutputClause[] | **Yes** | Output column definitions |
| `rules` | Rule[] | **Yes** | Decision rules |

#### InputClause

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | **Yes** | Unique ID |
| `label` | string | **Yes** | Column display label |
| `expression` | string | **Yes** | FEEL input expression (full expression, e.g. `amount`, `customer.type`) |
| `typeRef` | string | No | Type: `string`, `number`, `boolean`, `context`, `list` |

#### OutputClause

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | **Yes** | Unique ID |
| `name` | string | **Yes** | Output variable name |
| `typeRef` | string | No | Type: `string`, `number`, `boolean`, `list` |

#### Rule

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | string | **Yes** | Unique rule ID |
| `description` | string | No | Rule annotation (shown in dmn-js) |
| `conditions` | string[] | **Yes** | One unary-test per input column (use `"-"` for wildcard) |
| `outputs` | string[] | **Yes** | One literal expression per output column |

**Constraint**: `conditions.length === decision.inputs.length`  
**Constraint**: `outputs.length === decision.outputs.length`

### `graph` (optional)

| Field | Type | Description |
|---|---|---|
| `rootDecisions` | string[] | Keys of decisions with no upstream dependencies |
| `edges` | GraphEdge[] | Logical flow edges (for documentation/preview, not DMN informationRequirement) |

#### GraphEdge

| Field | Type | Description |
|---|---|---|
| `from` | string | Source decision key |
| `to` | string | Target decision key |
| `type` | `"NEXT"` | Edge type |
| `condition` | string | FEEL condition under which to follow this edge |

### `layout` (optional)

| Field | Type | Default | Description |
|---|---|---|---|
| `strategy` | `"auto-grid"` | `"auto-grid"` | Layout algorithm |
| `direction` | `"LR"` \| `"TB"` | `"LR"` | Left-right or top-bottom |

### `tests` (optional, array)
Array of test case objects (see `test-case.schema.json` from Plan 1).

---

## Unique ID constraints

- All `inputData[*].id` values must be globally unique within the document.
- All `decisions[*].id` values must be globally unique.
- All `decisions[*].key` values must be globally unique.
- All `inputs[*].id`, `outputs[*].id`, `rules[*].id` within a decision must be unique (not necessarily globally).
- `requiredDecisions` values must reference a known `decisions[*].id`.
- `requiredInputs` values must reference a known `inputData[*].id`.

---

## Auto-ID generation

If `id` fields are absent, the normalizer generates them deterministically:
```
InputData_<slug(name)>
Decision_<key>
InputClause_<decisionKey>_<index>
OutputClause_<decisionKey>_<name>
Rule_<decisionKey>_<index>
InputEntry_<ruleId>_<index>
OutputEntry_<ruleId>_<index>
InfReq_<decisionId>_<depId>
```

---

## Example (full)

See `examples/simple-structure/gather-final-flow.yaml` for the canonical example.
