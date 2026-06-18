import { DmnIR, ValidationIssue } from '../types';

export type FEELCellType = 'inputExpression' | 'inputEntry' | 'outputEntry' | 'literalExpression' | 'UNKNOWN';
export type FEELCompatLevel = 'L0' | 'L1' | 'L2' | 'L3' | 'L4' | 'UNKNOWN';

export interface FEELClassification {
  feel: string;
  cellType: FEELCellType;
  compatLevel: FEELCompatLevel;
  issues: string[];
}

/**
 * Classifies the FEEL cell type of an inputEntry (unary-test) statically.
 * Heuristics only — not a full FEEL parser.
 */
export function classifyInputEntry(feel: string): FEELClassification {
  const trimmed = feel.trim();
  const issues: string[] = [];

  // Wildcard
  if (trimmed === '-') {
    return { feel, cellType: 'inputEntry', compatLevel: 'L0', issues: [] };
  }

  // Null check
  if (trimmed === 'null' || trimmed === '!= null' || trimmed === '= null') {
    return { feel, cellType: 'inputEntry', compatLevel: 'L0', issues: [] };
  }

  // Simple range operators
  if (/^[<>]=?\s*\d/.test(trimmed)) {
    return { feel, cellType: 'inputEntry', compatLevel: 'L1', issues: [] };
  }

  // Range [a..b] or (a..b)
  if (/^[\[(].+\.\..+[\])]$/.test(trimmed)) {
    return { feel, cellType: 'inputEntry', compatLevel: 'L1', issues: [] };
  }

  // not(...) negation
  if (trimmed.startsWith('not(')) {
    return { feel, cellType: 'inputEntry', compatLevel: 'L1', issues: [] };
  }

  // Quoted string (possibly disjunction: "A", "B")
  if (/^"[^"]*"(,\s*"[^"]*")*$/.test(trimmed)) {
    return { feel, cellType: 'inputEntry', compatLevel: 'L0', issues: [] };
  }

  // Blank/empty check
  if (trimmed === '!= ""' || trimmed === '= ""') {
    return { feel, cellType: 'inputEntry', compatLevel: 'L0', issues: [] };
  }

  // Boolean
  if (trimmed === 'true' || trimmed === 'false') {
    return { feel, cellType: 'inputEntry', compatLevel: 'L0', issues: [] };
  }

  // Looks like a full FEEL expression in wrong context
  const fullExprPatterns = [
    /\s+and\s+/, /\s+or\s+/, /\s+=\s+/, /satisfies/, /in\s+\[/
  ];
  for (const p of fullExprPatterns) {
    if (p.test(trimmed)) {
      issues.push(
        `WARNING: Input entry '${trimmed}' looks like a full FEEL expression rather than a unary-test. ` +
        `Use '-' for wildcard or a range/comparison operator.`
      );
      return { feel, cellType: 'UNKNOWN', compatLevel: 'UNKNOWN', issues };
    }
  }

  // Unknown but non-blocking
  return { feel, cellType: 'inputEntry', compatLevel: 'UNKNOWN', issues: [`COMPLEX_EXPRESSION_NOT_ANALYZED: '${trimmed}'`] };
}

/**
 * Classifies the FEEL type of an outputEntry (literal expression).
 */
export function classifyOutputEntry(feel: string): FEELClassification {
  const trimmed = feel.trim();
  const issues: string[] = [];

  // Quoted string
  if (/^"[^"]*"$/.test(trimmed)) {
    return { feel, cellType: 'outputEntry', compatLevel: 'L0', issues: [] };
  }

  // List literal
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    return { feel, cellType: 'outputEntry', compatLevel: 'L2', issues: [] };
  }

  // Number
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return { feel, cellType: 'outputEntry', compatLevel: 'L0', issues: [] };
  }

  // Boolean
  if (trimmed === 'true' || trimmed === 'false') {
    return { feel, cellType: 'outputEntry', compatLevel: 'L0', issues: [] };
  }

  // Null
  if (trimmed === 'null') {
    return { feel, cellType: 'outputEntry', compatLevel: 'L0', issues: [] };
  }

  // Context literal
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return { feel, cellType: 'outputEntry', compatLevel: 'L2', issues: [] };
  }

  // Potentially unquoted string — warn
  if (!trimmed.includes('(') && !trimmed.includes('[')) {
    issues.push(`WARNING: Output entry '${trimmed}' looks like an unquoted string. Did you mean '"${trimmed}"'?`);
  }

  return { feel, cellType: 'outputEntry', compatLevel: 'UNKNOWN', issues };
}

/**
 * Runs FEEL classification on all cells in a DMN IR.
 * Returns ValidationIssues for any WARNING/ERROR patterns found.
 */
export function classifyAllFEEL(ir: DmnIR): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const dec of ir.decisions) {
    for (const rule of dec.rules) {
      // Check input entries
      rule.conditions.forEach((cond, idx) => {
        const cls = classifyInputEntry(cond);
        for (const msg of cls.issues) {
          issues.push({
            severity: msg.startsWith('WARNING') ? 'WARNING' : 'INFO',
            code: 'FEEL_INPUT_ENTRY_SUSPECT',
            decisionKey: dec.key,
            ruleId: rule.id,
            path: `decisions[${dec.key}].rules[${rule.id}].conditions[${idx}]`,
            message: msg,
          });
        }
      });

      // Check output entries
      rule.outputs.forEach((out, idx) => {
        const cls = classifyOutputEntry(out);
        for (const msg of cls.issues) {
          issues.push({
            severity: msg.startsWith('WARNING') ? 'WARNING' : 'INFO',
            code: 'FEEL_OUTPUT_ENTRY_SUSPECT',
            decisionKey: dec.key,
            ruleId: rule.id,
            path: `decisions[${dec.key}].rules[${rule.id}].outputs[${idx}]`,
            message: msg,
          });
        }
      });
    }
  }

  return issues;
}
