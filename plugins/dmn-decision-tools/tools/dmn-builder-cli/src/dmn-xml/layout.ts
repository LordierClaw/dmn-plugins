import { DmnIR, InputDataDef, DecisionDef } from '../types';

export interface NodeBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

const INPUT_DATA_WIDTH = 125;
const INPUT_DATA_HEIGHT = 45;
const DECISION_WIDTH = 180;
const DECISION_HEIGHT = 80;
const HORIZONTAL_GAP = 320;
const VERTICAL_GAP = 160;
const INPUT_DATA_X = 80;
const DECISION_BASE_X = 380;
const BASE_Y = 80;

/**
 * Computes auto-grid layout positions for all DMN elements.
 * Returns a Map<elementId, NodeBounds>.
 */
export function computeLayout(ir: DmnIR): Map<string, NodeBounds> {
  const bounds = new Map<string, NodeBounds>();

  // Build adjacency for depth computation (upstream → downstream)
  // Here we use requiredDecisions: dec depends on its requiredDecisions
  // So depth = max(depth of any requiredDecision) + 1
  // Root decisions have depth 0

  const decisionMap = new Map(ir.decisions.map(d => [d.id, d]));
  const decisionKeyToId = new Map(ir.decisions.map(d => [d.key, d.id]));
  const rootIds = new Set<string>();

  const rootKeys = ir.graph?.rootDecisions ?? [];
  for (const key of rootKeys) {
    const id = decisionKeyToId.get(key);
    if (id) rootIds.add(id);
  }

  // If no roots defined, find decisions with no requiredDecisions
  if (rootIds.size === 0) {
    for (const dec of ir.decisions) {
      if ((dec.requiredDecisions ?? []).length === 0) rootIds.add(dec.id);
    }
  }

  // BFS from roots to compute depth
  const depth = new Map<string, number>();
  const queue: Array<{ id: string; d: number }> = [];

  // For layout, we go upstream → downstream (roots first)
  // requiredDecisions[A] = [B] means B feeds into A, so B is upstream (lower depth)
  // We need reverse edges: B → A
  const downstreamEdges = new Map<string, string[]>();
  for (const dec of ir.decisions) {
    for (const reqId of dec.requiredDecisions ?? []) {
      if (!downstreamEdges.has(reqId)) downstreamEdges.set(reqId, []);
      downstreamEdges.get(reqId)!.push(dec.id);
    }
  }

  // Initialize roots at depth 0
  for (const id of rootIds) {
    depth.set(id, 0);
    queue.push({ id, d: 0 });
  }

  // BFS
  while (queue.length > 0) {
    const { id, d } = queue.shift()!;
    for (const downId of downstreamEdges.get(id) ?? []) {
      const current = depth.get(downId) ?? -1;
      if (d + 1 > current) {
        depth.set(downId, d + 1);
        queue.push({ id: downId, d: d + 1 });
      }
    }
  }

  // Assign depths to unvisited decisions (orphans → depth 0)
  for (const dec of ir.decisions) {
    if (!depth.has(dec.id)) depth.set(dec.id, 0);
  }

  // Group by depth, sort within each depth by key (deterministic)
  const byDepth = new Map<number, DecisionDef[]>();
  for (const dec of ir.decisions) {
    const d = depth.get(dec.id) ?? 0;
    if (!byDepth.has(d)) byDepth.set(d, []);
    byDepth.get(d)!.push(dec);
  }
  for (const [, decs] of byDepth) {
    decs.sort((a, b) => a.key.localeCompare(b.key));
  }

  // Assign positions to decisions
  for (const [d, decs] of byDepth) {
    const x = DECISION_BASE_X + d * HORIZONTAL_GAP;
    decs.forEach((dec, row) => {
      bounds.set(dec.id, {
        x,
        y: BASE_Y + row * VERTICAL_GAP,
        width: DECISION_WIDTH,
        height: DECISION_HEIGHT,
      });
    });
  }

  // Assign positions to inputData nodes
  (ir.inputData ?? []).forEach((id, row) => {
    bounds.set(id.id, {
      x: INPUT_DATA_X,
      y: BASE_Y + row * VERTICAL_GAP,
      width: INPUT_DATA_WIDTH,
      height: INPUT_DATA_HEIGHT,
    });
  });

  return bounds;
}
