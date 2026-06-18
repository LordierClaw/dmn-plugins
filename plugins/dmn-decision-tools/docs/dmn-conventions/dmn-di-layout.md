# DMNDI Auto-Grid Layout

This document defines the auto-grid layout algorithm used by `dmn-builder` when generating DMNDI coordinates.

---

## Node Dimensions

| Element | Width | Height |
|---|---|---|
| `inputData` | 125 | 45 |
| `decision` | 180 | 80 |

---

## Position Formula

```
InputData nodes:
  x = 80
  y = 80 + (rowIndex * 160)

Decision nodes (by graph depth):
  depth = BFS depth from rootDecisions (root = depth 0)
  x = 380 + (depth * 320)
  y = 80 + (rowIndex * 160)
```

### Column x values by depth

| Depth | x |
|---|---|
| 0 (root) | 380 |
| 1 | 700 |
| 2 | 1020 |
| 3 | 1340 |

---

## Layout Algorithm

1. **Build depth map**: BFS from rootDecisions. Each node gets a depth value.
2. **Sort nodes at same depth** by key (alphabetical, deterministic).
3. **Assign row index** to each decision at same depth (0-indexed).
4. **Assign InputData positions** in a separate column at x=80, sorted by name.
5. **Detect orphan decisions** (not reachable from any root): place in a separate row at depth 0, y below other depth-0 decisions, emit WARNING.
6. **Detect cycles**: DFS with visited set. If cycle found, emit ERROR and skip layout for cycle nodes.

---

## DMNDI Shape

```xml
<dmndi:DMNShape id="DMNShape_{elementId}" dmnElementRef="{elementId}">
  <dc:Bounds x="{x}" y="{y}" width="{width}" height="{height}"/>
</dmndi:DMNShape>
```

---

## DMNDI Edge

Edges connect center points of source and target bounds.

```
Source center: (x + width/2, y + height/2)
Target center: (x + width/2, y + height/2)
```

```xml
<dmndi:DMNEdge id="DMNEdge_{infReqId}" dmnElementRef="{infReqId}">
  <di:waypoint x="{sourceCenter.x}" y="{sourceCenter.y}"/>
  <di:waypoint x="{targetCenter.x}" y="{targetCenter.y}"/>
</dmndi:DMNEdge>
```

---

## Acceptance Criteria

- dmn-js can import the DMN file and show a DRD view
- Each decision node is clickable and shows its decision table
- Multi-decision diagrams are readable without overlap (assuming ≤ 8 decisions per depth level)
- Layout is deterministic (same IR → same positions every time)

---

## Known Limitations (MVP)

- No automatic collision avoidance for large diagrams
- Does not support manual position overrides (use `layout.positions` in a future IR version)
- The `direction: TB` (top-bottom) is not implemented; only LR is supported in MVP
