# DMN / dmn-js / FEEL Source Map

> Research notes for Plan 2. Read before implementing the converter toolchain.

---

## 1. DMN Specification

| Source | URL | Key findings |
|---|---|---|
| OMG DMN 1.3 spec | https://www.omg.org/spec/DMN/20191111/ | DMN 1.3 namespace: `https://www.omg.org/spec/DMN/20191111/MODEL/` |
| OMG DMNDI | https://www.omg.org/spec/DMN/20191111/DMNDI/ | DMNDI namespace: `https://www.omg.org/spec/DMN/20191111/DMNDI/` |
| OMG DC | | DC namespace: `http://www.omg.org/spec/DMN/20180521/DC/` |
| OMG DI | | DI namespace: `http://www.omg.org/spec/DMN/20180521/DI/` |

### Required XML Namespaces (dmn-js compatible)
```xml
xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/"
xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/"
xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/"
xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/"
```

---

## 2. DMN XML Structure (dmn-js compatible)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<definitions
  xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/"
  xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/"
  xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/"
  xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/"
  id="Definitions_LoanApproval"
  name="Loan Approval"
  namespace="https://example.local/dmn/loan-approval">

  <!-- Input Data nodes -->
  <inputData id="InputData_Customer" name="Customer"/>

  <!-- Decision nodes (upstream before downstream) -->
  <decision id="Decision_D1" name="Check Required Data">
    <!-- Information requirements (dependencies) -->
    <informationRequirement id="InfReq_D1_Customer">
      <requiredInput href="#InputData_Customer"/>
    </informationRequirement>

    <!-- Decision table -->
    <decisionTable id="DecisionTable_D1" hitPolicy="FIRST">
      <input id="InputClause_Amount" label="amount">
        <inputExpression id="InputExpression_Amount" typeRef="number">
          <text>amount</text>
        </inputExpression>
      </input>
      <output id="OutputClause_ResultCode" name="resultCode" typeRef="string"/>
      <output id="OutputClause_RequiredData" name="requiredData" typeRef="string"/>
      <output id="OutputClause_NextDecision" name="nextDecision" typeRef="string"/>

      <rule id="Rule_D1_R1">
        <description>Need income info for large amount</description>
        <inputEntry id="InputEntry_D1_R1_0"><text>&gt; 50000000</text></inputEntry>
        <outputEntry id="OutputEntry_D1_R1_0"><text>"GATHER"</text></outputEntry>
        <outputEntry id="OutputEntry_D1_R1_1"><text>["incomeInfo"]</text></outputEntry>
        <outputEntry id="OutputEntry_D1_R1_2"><text>"D2_FINAL_DECISION"</text></outputEntry>
      </rule>
    </decisionTable>
  </decision>

  <!-- DMNDI layout -->
  <dmndi:DMNDI>
    <dmndi:DMNDiagram id="DMNDiagram_1">
      <dmndi:DMNShape id="DMNShape_InputData_Customer" dmnElementRef="InputData_Customer">
        <dc:Bounds x="80" y="80" width="125" height="45"/>
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_Decision_D1" dmnElementRef="Decision_D1">
        <dc:Bounds x="380" y="60" width="180" height="80"/>
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_InfReq_D1_Customer" dmnElementRef="InfReq_D1_Customer">
        <di:waypoint x="205" y="102"/>
        <di:waypoint x="380" y="100"/>
      </dmndi:DMNEdge>
    </dmndi:DMNDiagram>
  </dmndi:DMNDI>
</definitions>
```

---

## 3. Hit Policies (supported by dmn-js and Camunda-like engine)

| Policy | Code | Description |
|---|---|---|
| First | `FIRST` | Returns first matching rule |
| Unique | `UNIQUE` | Only one rule may match |
| Any | `ANY` | All matching rules must have same output |
| Collect | `COLLECT` | Returns all matching rules (list) |
| Rule Order | `RULE ORDER` | Returns all matching rules in order |

**MVP target**: `FIRST` and `UNIQUE`. Others supported by schema but not deeply tested.

---

## 4. FEEL Cell Categories

| Context | FEEL Mode | Example |
|---|---|---|
| `inputExpression` (column header) | Full expression | `amount`, `customer.type` |
| `inputEntry` (rule condition) | Unary-test | `> 50000000`, `"VIP"`, `-`, `not("A")` |
| `outputEntry` (rule result) | Literal expression | `"GATHER"`, `["incomeInfo"]`, `true` |
| `literalExpression` (BKM body) | Full expression | `amount * 1.1` |

### Static classifier heuristics (MVP):
- Starts with `>`, `<`, `>=`, `<=`, `[` (range), `not(`, quoted string → **unary-test**
- `-` alone → **wildcard** (valid unary-test)
- Ends with `)` or has `satisfies`, `in ` → **full expression**
- Quoted string followed by comma → **disjunction unary-test**
- Otherwise → **UNKNOWN** (warn, do not reject)

---

## 5. dmn-moddle

| Repo | https://github.com/bpmn-io/dmn-moddle |
|---|---|
| npm | `dmn-moddle` |
| API | `new DmnModdle(); moddle.fromXML(xml, 'dmn:Definitions')` |
| Use | Roundtrip validation only (parse back generated XML) |
| Note | Not used for generation in MVP — pure string template instead |

```js
import DmnModdle from 'dmn-moddle';
const moddle = new DmnModdle();
const { rootElement, warnings } = await moddle.fromXML(xmlString, 'dmn:Definitions');
// If no error thrown → XML is dmn-moddle parseable
```

---

## 6. dmn-js Smoke Test

| Method | URL |
|---|---|
| Online demo | https://demo.bpmn.io/dmn |
| Headless | Requires browser/jsdom — skipped in MVP, documented as manual |

**Manual test procedure**: Open generated `.dmn` file in https://demo.bpmn.io/dmn → verify DRD renders → click each decision → verify decision table loads.

---

## 7. FEEL Built-in Functions (L2–L3, confirmed supported)

| Function | Example | Level |
|---|---|---|
| `list contains` | `list contains(tags, "fragile")` | L2 |
| `count` | `count(items) > 0` | L2 |
| `sum` | `sum(items.price) > 1000000` | L3 |
| `some/satisfies` | `some item in items satisfies item.type = "fragile"` | L3 |
| `every/satisfies` | `every item in items satisfies item.price > 0` | L3 |
| List filter | `items[item.type = "fragile"][1]` | L3 |

---

## 8. XML Escaping Rules

| Character | XML escape | FEEL context |
|---|---|---|
| `&` | `&amp;` | Rare in FEEL |
| `<` | `&lt;` | Common: `< 100`, `<= 50` |
| `>` | `&gt;` | Common: `> 50000000` |
| `"` | `&quot;` | In XML attributes only |
| `'` | `&apos;` | In XML attributes only |

**Rule**: Escape only when serializing to XML text nodes. Never pre-escape in the IR.

---

## 9. DMNDI Layout Constants (MVP auto-grid)

```
InputData: width=125, height=45
Decision: width=180, height=80
Horizontal gap between depth levels: 320
Vertical gap between rows: 160
InputData column x: 80
Decision depth-0 x: 380
Decision depth-N x: 380 + N * 320
```

---

## 10. Custom Engine Gaps

| Feature | Status | Note |
|---|---|---|
| L0–L3 FEEL | supported | Confirmed (Plan 1 update) |
| Hit policy FIRST | supported | Primary use case |
| Hit policy UNIQUE | supported | Standard |
| Multiple outputs | supported | resultCode + requiredData + nextDecision |
| List output `["a", "b"]` | supported | Used for requiredData |
| Temporal L4 | not-supported-yet | date(), duration() |
| Context merge L4 | not-supported-yet | context merge() |
