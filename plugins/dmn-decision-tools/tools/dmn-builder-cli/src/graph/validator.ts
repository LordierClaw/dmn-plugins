import { DmnIR, ValidationIssue } from '../types';

/**
 * Validates the decision graph:
 * - All nextDecision references (in output values) point to known keys
 * - Cycle detection
 * - Orphan detection
 * - GATHER with empty requiredData
 * - FINAL with non-empty nextDecision
 */
export function validateGraph(ir: DmnIR): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const decisionKeys = new Set(ir.decisions.map(d => d.key));
  const rootDecisions = new Set(ir.graph?.rootDecisions ?? []);
  const allKeys = Array.from(decisionKeys);

  // Build adjacency from graph edges
  const edgeMap = new Map<string, string[]>();
  for (const key of allKeys) edgeMap.set(key, []);
  for (const edge of ir.graph?.edges ?? []) {
    if (!edgeMap.has(edge.from)) edgeMap.set(edge.from, []);
    edgeMap.get(edge.from)!.push(edge.to);
  }

  // Also build adjacency from requiredDecisions
  for (const dec of ir.decisions) {
    for (const req of dec.requiredDecisions ?? []) {
      const reqDec = ir.decisions.find(d => d.id === req);
      if (reqDec) {
        if (!edgeMap.has(reqDec.key)) edgeMap.set(reqDec.key, []);
        edgeMap.get(reqDec.key)!.push(dec.key);
      }
    }
  }

  // Cycle detection (DFS)
  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(node: string): boolean {
    if (inStack.has(node)) return true; // cycle
    if (visited.has(node)) return false;
    visited.add(node);
    inStack.add(node);
    for (const neighbor of edgeMap.get(node) ?? []) {
      if (dfs(neighbor)) {
        issues.push({
          severity: 'ERROR',
          code: 'GRAPH_CYCLE_DETECTED',
          path: `graph.edges`,
          message: `Cycle detected involving decision key: '${node}'`,
          suggestedFix: 'Remove the circular dependency between decisions.',
        });
        return true;
      }
    }
    inStack.delete(node);
    return false;
  }

  for (const key of allKeys) {
    if (!visited.has(key)) dfs(key);
  }

  // Orphan detection (not reachable from any root)
  if (rootDecisions.size > 0) {
    const reachable = new Set<string>();
    const queue = Array.from(rootDecisions);
    while (queue.length > 0) {
      const node = queue.shift()!;
      if (reachable.has(node)) continue;
      reachable.add(node);
      for (const neighbor of edgeMap.get(node) ?? []) {
        queue.push(neighbor);
      }
    }
    for (const key of allKeys) {
      if (!reachable.has(key) && !rootDecisions.has(key)) {
        issues.push({
          severity: 'WARNING',
          code: 'ORPHAN_DECISION',
          decisionKey: key,
          path: `decisions[${key}]`,
          message: `Decision '${key}' is not reachable from any root decision.`,
          suggestedFix: `Add '${key}' to graph.rootDecisions or connect it via a graph edge.`,
        });
      }
    }
  }

  // Validate nextDecision output values
  const nextDecisionOutputName = 'nextDecision';
  for (const dec of ir.decisions) {
    const nextDecIdx = dec.outputs.findIndex(o => o.name === nextDecisionOutputName);
    if (nextDecIdx < 0) continue;

    const resultCodeIdx = dec.outputs.findIndex(o => o.name === 'resultCode');
    const requiredDataIdx = dec.outputs.findIndex(o => o.name === 'requiredData');

    for (const rule of dec.rules) {
      const nextDecValue = rule.outputs[nextDecIdx]?.trim();
      if (!nextDecValue || nextDecValue === 'null' || nextDecValue === '""') continue;

      // Strip surrounding quotes
      const key = nextDecValue.replace(/^"(.+)"$/, '$1');
      if (!decisionKeys.has(key)) {
        issues.push({
          severity: 'ERROR',
          code: 'UNKNOWN_NEXT_DECISION',
          decisionKey: dec.key,
          ruleId: rule.id,
          path: `decisions[${dec.key}].rules[${rule.id}].outputs[${nextDecIdx}]`,
          message: `nextDecision '${key}' does not exist in the DMN IR.`,
          suggestedFix: `Add a decision with key='${key}' or fix the nextDecision value.`,
        });
      }

      // FINAL with nextDecision
      if (resultCodeIdx >= 0) {
        const resultCode = rule.outputs[resultCodeIdx]?.replace(/^"(.+)"$/, '$1');
        if (resultCode === 'FINAL' && key) {
          issues.push({
            severity: 'WARNING',
            code: 'FINAL_WITH_NEXT_DECISION',
            decisionKey: dec.key,
            ruleId: rule.id,
            message: `Rule has resultCode='FINAL' but also sets nextDecision='${key}'. FINAL decisions should not point to another decision.`,
          });
        }
      }

      // GATHER with empty requiredData
      if (resultCodeIdx >= 0 && requiredDataIdx >= 0) {
        const resultCode = rule.outputs[resultCodeIdx]?.replace(/^"(.+)"$/, '$1');
        const requiredData = rule.outputs[requiredDataIdx]?.trim();
        if (resultCode === 'GATHER' && (requiredData === '[]' || requiredData === 'null' || !requiredData)) {
          issues.push({
            severity: 'ERROR',
            code: 'GATHER_WITH_EMPTY_REQUIRED_DATA',
            decisionKey: dec.key,
            ruleId: rule.id,
            message: `Rule has resultCode='GATHER' but requiredData is empty or null.`,
            suggestedFix: `Set requiredData to a non-empty list, e.g. '["incomeInfo"]'.`,
          });
        }
      }
    }
  }

  return issues;
}
