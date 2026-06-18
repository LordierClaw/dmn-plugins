import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import * as fs from 'fs';
import * as path from 'path';
import { DmnIR, ValidationIssue } from '../types';

let _ajv: Ajv | null = null;
let _validate: ReturnType<Ajv['compile']> | null = null;

function getValidator() {
  if (_validate) return _validate;
  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);

  // The schema is at <projectRoot>/schemas/dmn-ir.schema.json
  // When compiled: dist/src/dmn-ir/schema-validator.js → go up 3 levels from __dirname
  // Then look for schemas/ at that level or the package root
  const candidates = [
    path.resolve(__dirname, '../../../schemas/dmn-ir.schema.json'),  // dist/src/dmn-ir → dist/src → dist → project root
    path.resolve(__dirname, '../../schemas/dmn-ir.schema.json'),     // from src/dmn-ir
    path.resolve(process.cwd(), 'schemas/dmn-ir.schema.json'),       // cwd fallback
  ];

  let schemaPath: string | undefined;
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) { schemaPath = candidate; break; }
  }
  if (!schemaPath) {
    throw new Error(`Cannot find dmn-ir.schema.json. Tried:\n${candidates.join('\n')}`);
  }

  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf-8'));
  _validate = ajv.compile(schema);
  return _validate;
}

/**
 * Validates a raw object against the DMN IR JSON schema.
 * Returns a list of ValidationIssues (empty = valid).
 */
export function validateIRSchema(data: unknown): ValidationIssue[] {
  const validate = getValidator();
  const valid = validate(data);
  if (valid) return [];

  return (validate.errors ?? []).map(err => ({
    severity: 'ERROR' as const,
    code: 'IR_SCHEMA_ERROR',
    path: err.instancePath || err.schemaPath,
    message: `${err.instancePath} ${err.message}`.trim(),
    suggestedFix: 'Check the DMN IR schema at schemas/dmn-ir.schema.json',
  }));
}

/**
 * Validates semantic constraints NOT covered by JSON schema:
 * - conditions.length === inputs.length per rule
 * - outputs.length === decision.outputs.length per rule
 * - unique IDs (inputData, decisions, keys)
 * - requiredDecisions/requiredInputs reference known IDs
 */
export function validateIRSemantics(ir: DmnIR): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const inputDataIds = new Set((ir.inputData ?? []).map(i => i.id));
  const decisionIds = new Set(ir.decisions.map(d => d.id));
  const decisionKeys = new Set(ir.decisions.map(d => d.key));

  // Unique inputData IDs
  const seenInputDataIds = new Set<string>();
  for (const id of (ir.inputData ?? [])) {
    if (seenInputDataIds.has(id.id)) {
      issues.push({ severity: 'ERROR', code: 'DUPLICATE_INPUT_DATA_ID', path: `inputData[${id.id}]`, message: `Duplicate inputData id: '${id.id}'` });
    }
    seenInputDataIds.add(id.id);
  }

  // Unique decision IDs and keys
  const seenDecIds = new Set<string>();
  const seenDecKeys = new Set<string>();
  for (const dec of ir.decisions) {
    if (seenDecIds.has(dec.id)) {
      issues.push({ severity: 'ERROR', code: 'DUPLICATE_DECISION_ID', path: `decisions[${dec.key}].id`, message: `Duplicate decision id: '${dec.id}'` });
    }
    if (seenDecKeys.has(dec.key)) {
      issues.push({ severity: 'ERROR', code: 'DUPLICATE_DECISION_KEY', path: `decisions[${dec.key}].key`, message: `Duplicate decision key: '${dec.key}'` });
    }
    seenDecIds.add(dec.id);
    seenDecKeys.add(dec.key);

    // requiredInputs references
    for (const ref of dec.requiredInputs ?? []) {
      if (!inputDataIds.has(ref)) {
        issues.push({
          severity: 'ERROR',
          code: 'UNKNOWN_REQUIRED_INPUT',
          decisionKey: dec.key,
          path: `decisions[${dec.key}].requiredInputs`,
          message: `requiredInputs references unknown inputData id: '${ref}'`,
          suggestedFix: `Add an inputData with id='${ref}' or remove the reference.`,
        });
      }
    }

    // requiredDecisions references
    for (const ref of dec.requiredDecisions ?? []) {
      if (!decisionIds.has(ref)) {
        issues.push({
          severity: 'ERROR',
          code: 'UNKNOWN_REQUIRED_DECISION',
          decisionKey: dec.key,
          path: `decisions[${dec.key}].requiredDecisions`,
          message: `requiredDecisions references unknown decision id: '${ref}'`,
          suggestedFix: `Add a decision with id='${ref}' or remove the reference.`,
        });
      }
    }

    // Rule cell counts
    for (const rule of dec.rules) {
      if (rule.conditions.length !== dec.inputs.length) {
        issues.push({
          severity: 'ERROR',
          code: 'CONDITION_COUNT_MISMATCH',
          decisionKey: dec.key,
          ruleId: rule.id,
          path: `decisions[${dec.key}].rules[${rule.id}].conditions`,
          message: `Rule '${rule.id}' has ${rule.conditions.length} conditions but decision has ${dec.inputs.length} input columns.`,
          suggestedFix: `Add or remove conditions to match the ${dec.inputs.length} input column(s).`,
        });
      }
      if (rule.outputs.length !== dec.outputs.length) {
        issues.push({
          severity: 'ERROR',
          code: 'OUTPUT_COUNT_MISMATCH',
          decisionKey: dec.key,
          ruleId: rule.id,
          path: `decisions[${dec.key}].rules[${rule.id}].outputs`,
          message: `Rule '${rule.id}' has ${rule.outputs.length} outputs but decision has ${dec.outputs.length} output columns.`,
          suggestedFix: `Add or remove outputs to match the ${dec.outputs.length} output column(s).`,
        });
      }
    }
  }

  // Graph edge references
  for (const edge of ir.graph?.edges ?? []) {
    if (!decisionKeys.has(edge.from)) {
      issues.push({ severity: 'ERROR', code: 'UNKNOWN_GRAPH_EDGE_FROM', path: `graph.edges`, message: `Graph edge 'from' references unknown key: '${edge.from}'` });
    }
    if (!decisionKeys.has(edge.to)) {
      issues.push({ severity: 'ERROR', code: 'UNKNOWN_GRAPH_EDGE_TO', path: `graph.edges`, message: `Graph edge 'to' references unknown key: '${edge.to}'` });
    }
  }

  return issues;
}
