/**
 * DMN IR types matching dmn-ir.schema.json v1.0
 */

export interface DmnIRMetadata {
  id?: string;
  name: string;
  namespace: string;
  description?: string;
}

export interface DmnIRSettings {
  dmnVersion?: '1.3';
  defaultHitPolicy?: HitPolicy;
  feelDialect?: string;
  outputLanguage?: string;
}

export type HitPolicy = 'FIRST' | 'UNIQUE' | 'ANY' | 'COLLECT' | 'RULE ORDER';

export interface InputDataDef {
  id: string;
  name: string;
  variable?: string;
  type?: string;
}

export interface InputClause {
  id: string;
  label: string;
  expression: string;
  typeRef?: string;
}

export interface OutputClause {
  id: string;
  name: string;
  typeRef?: string;
}

export interface Rule {
  id: string;
  description?: string;
  conditions: string[];
  outputs: string[];
}

export interface DecisionDef {
  id: string;
  key: string;
  name: string;
  type: 'decisionTable' | 'literalExpression';
  hitPolicy?: HitPolicy;
  requiredInputs: string[];
  requiredDecisions: string[];
  inputs: InputClause[];
  outputs: OutputClause[];
  rules: Rule[];
}

export interface GraphEdge {
  from: string;
  to: string;
  type?: 'NEXT';
  condition?: string;
}

export interface DmnGraph {
  rootDecisions?: string[];
  edges?: GraphEdge[];
}

export interface DmnLayout {
  strategy?: 'auto-grid';
  direction?: 'LR' | 'TB';
}

export interface DmnIR {
  kind: 'DMN_IR';
  version: '1.0';
  metadata: DmnIRMetadata;
  settings?: DmnIRSettings;
  inputData?: InputDataDef[];
  decisions: DecisionDef[];
  graph?: DmnGraph;
  layout?: DmnLayout;
  tests?: unknown[];
}

// ── Report types ──────────────────────────────────────────────────────────────

export type IssueSeverity = 'ERROR' | 'WARNING' | 'INFO';

export interface ValidationIssue {
  severity: IssueSeverity;
  code: string;
  decisionKey?: string;
  ruleId?: string;
  path?: string;
  message: string;
  suggestedFix?: string;
}

export interface ValidationReport {
  status: 'PASSED' | 'FAILED' | 'MANUAL_REVIEW';
  tool?: string;
  summary: { errors: number; warnings: number; infos: number };
  issues: ValidationIssue[];
}

export function makeReport(issues: ValidationIssue[], tool?: string): ValidationReport {
  const errors = issues.filter(i => i.severity === 'ERROR').length;
  const warnings = issues.filter(i => i.severity === 'WARNING').length;
  const infos = issues.filter(i => i.severity === 'INFO').length;
  return {
    status: errors > 0 ? 'FAILED' : 'PASSED',
    tool,
    summary: { errors, warnings, infos },
    issues,
  };
}
