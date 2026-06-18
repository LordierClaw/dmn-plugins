import { DmnIR, DecisionDef, InputDataDef } from '../types';
import { computeLayout, NodeBounds } from './layout.js';

// ── XML escaping ──────────────────────────────────────────────────────────────

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function attr(name: string, value: string): string {
  return `${name}="${value.replace(/"/g, '&quot;')}"`;
}

// ── ID helpers ────────────────────────────────────────────────────────────────

function slugify(s: string): string {
  return s.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'item';
}

function infReqId(decisionId: string, depId: string): string {
  return `InfReq_${slugify(decisionId)}_${slugify(depId)}`;
}

// ── Topological sort ──────────────────────────────────────────────────────────

function topoSort(decisions: DecisionDef[]): DecisionDef[] {
  const map = new Map(decisions.map(d => [d.id, d]));
  const result: DecisionDef[] = [];
  const visited = new Set<string>();

  function visit(id: string) {
    if (visited.has(id)) return;
    visited.add(id);
    const dec = map.get(id);
    if (!dec) return;
    for (const req of dec.requiredDecisions ?? []) visit(req);
    result.push(dec);
  }

  for (const dec of decisions) visit(dec.id);
  return result;
}

// ── Decision table XML ────────────────────────────────────────────────────────

function renderDecision(dec: DecisionDef, defaultHitPolicy: string): string {
  const hitPolicy = dec.hitPolicy ?? defaultHitPolicy;
  const lines: string[] = [];

  // Information requirements
  for (const reqId of dec.requiredInputs ?? []) {
    const irId = infReqId(dec.id, reqId);
    lines.push(`    <informationRequirement ${attr('id', irId)}>`);
    lines.push(`      <requiredInput ${attr('href', `#${reqId}`)}/>`);
    lines.push(`    </informationRequirement>`);
  }
  for (const reqId of dec.requiredDecisions ?? []) {
    const irId = infReqId(dec.id, reqId);
    lines.push(`    <informationRequirement ${attr('id', irId)}>`);
    lines.push(`      <requiredDecision ${attr('href', `#${reqId}`)}/>`);
    lines.push(`    </informationRequirement>`);
  }

  // Decision table
  const dtId = `DecisionTable_${slugify(dec.key)}`;
  lines.push(`    <decisionTable ${attr('id', dtId)} ${attr('hitPolicy', hitPolicy)}>`);

  // Input columns
  for (let i = 0; i < dec.inputs.length; i++) {
    const inp = dec.inputs[i];
    const exprId = `InputExpression_${slugify(dec.key)}_${i}`;
    lines.push(`      <input ${attr('id', inp.id)} ${attr('label', inp.label)}>`);
    lines.push(`        <inputExpression ${attr('id', exprId)}${inp.typeRef ? ` ${attr('typeRef', inp.typeRef)}` : ''}>`);
    lines.push(`          <text>${xmlEscape(inp.expression)}</text>`);
    lines.push(`        </inputExpression>`);
    lines.push(`      </input>`);
  }

  // Output columns
  for (const out of dec.outputs) {
    const outAttrs = [attr('id', out.id), attr('name', out.name)];
    if (out.typeRef) outAttrs.push(attr('typeRef', out.typeRef));
    lines.push(`      <output ${outAttrs.join(' ')}/>`);
  }

  // Rules
  for (const rule of dec.rules) {
    const ruleId = `Rule_${slugify(dec.key)}_${rule.id}`;
    lines.push(`      <rule ${attr('id', ruleId)}>`);
    if (rule.description) {
      lines.push(`        <description>${xmlEscape(rule.description)}</description>`);
    }
    rule.conditions.forEach((cond, ci) => {
      const entryId = `InputEntry_${ruleId}_${ci}`;
      lines.push(`        <inputEntry ${attr('id', entryId)}><text>${xmlEscape(cond)}</text></inputEntry>`);
    });
    rule.outputs.forEach((out, oi) => {
      const entryId = `OutputEntry_${ruleId}_${oi}`;
      lines.push(`        <outputEntry ${attr('id', entryId)}><text>${xmlEscape(out)}</text></outputEntry>`);
    });
    lines.push(`      </rule>`);
  }

  lines.push(`    </decisionTable>`);
  return lines.join('\n');
}

// ── DMNDI ─────────────────────────────────────────────────────────────────────

function renderDMNDI(
  ir: DmnIR,
  bounds: Map<string, NodeBounds>,
): string {
  const lines: string[] = [];
  lines.push(`  <dmndi:DMNDI>`);
  lines.push(`    <dmndi:DMNDiagram ${attr('id', 'DMNDiagram_1')}>`);

  // Shapes
  for (const [elementId, b] of bounds.entries()) {
    const shapeId = `DMNShape_${slugify(elementId)}`;
    lines.push(`      <dmndi:DMNShape ${attr('id', shapeId)} ${attr('dmnElementRef', elementId)}>`);
    lines.push(`        <dc:Bounds ${attr('x', String(b.x))} ${attr('y', String(b.y))} ${attr('width', String(b.width))} ${attr('height', String(b.height))}/>`);
    lines.push(`      </dmndi:DMNShape>`);
  }

  // Edges for every informationRequirement
  for (const dec of ir.decisions) {
    const decBounds = bounds.get(dec.id);
    for (const reqId of dec.requiredInputs ?? []) {
      const irId = infReqId(dec.id, reqId);
      const srcBounds = bounds.get(reqId);
      if (decBounds && srcBounds) {
        const sx = Math.round(srcBounds.x + srcBounds.width / 2);
        const sy = Math.round(srcBounds.y + srcBounds.height / 2);
        const tx = Math.round(decBounds.x);
        const ty = Math.round(decBounds.y + decBounds.height / 2);
        lines.push(`      <dmndi:DMNEdge ${attr('id', `DMNEdge_${slugify(irId)}`)} ${attr('dmnElementRef', irId)}>`);
        lines.push(`        <di:waypoint ${attr('x', String(sx))} ${attr('y', String(sy))}/>`);
        lines.push(`        <di:waypoint ${attr('x', String(tx))} ${attr('y', String(ty))}/>`);
        lines.push(`      </dmndi:DMNEdge>`);
      }
    }
    for (const reqId of dec.requiredDecisions ?? []) {
      const irId = infReqId(dec.id, reqId);
      const srcBounds = bounds.get(reqId);
      if (decBounds && srcBounds) {
        const sx = Math.round(srcBounds.x + srcBounds.width);
        const sy = Math.round(srcBounds.y + srcBounds.height / 2);
        const tx = Math.round(decBounds.x);
        const ty = Math.round(decBounds.y + decBounds.height / 2);
        lines.push(`      <dmndi:DMNEdge ${attr('id', `DMNEdge_${slugify(irId)}`)} ${attr('dmnElementRef', irId)}>`);
        lines.push(`        <di:waypoint ${attr('x', String(sx))} ${attr('y', String(sy))}/>`);
        lines.push(`        <di:waypoint ${attr('x', String(tx))} ${attr('y', String(ty))}/>`);
        lines.push(`      </dmndi:DMNEdge>`);
      }
    }
  }

  lines.push(`    </dmndi:DMNDiagram>`);
  lines.push(`  </dmndi:DMNDI>`);
  return lines.join('\n');
}

// ── Main generator ────────────────────────────────────────────────────────────

/**
 * Generates DMN 1.3 XML from a DMN IR.
 * Returns the XML string.
 */
export function generateDmnXml(ir: DmnIR): string {
  const meta = ir.metadata;
  const settings = ir.settings ?? {};
  const defaultHitPolicy = settings.defaultHitPolicy ?? 'FIRST';
  const defId = meta.id ?? `Definitions_${slugify(meta.name)}`;

  const bounds = computeLayout(ir);
  const sorted = topoSort(ir.decisions);

  const lines: string[] = [];
  lines.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  lines.push(`<definitions`);
  lines.push(`  xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/"`);
  lines.push(`  xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/"`);
  lines.push(`  xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/"`);
  lines.push(`  xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/"`);
  lines.push(`  ${attr('id', defId)}`);
  lines.push(`  ${attr('name', meta.name)}`);
  lines.push(`  ${attr('namespace', meta.namespace)}>`);
  lines.push(``);

  // InputData elements
  for (const id of ir.inputData ?? []) {
    lines.push(`  <inputData ${attr('id', id.id)} ${attr('name', id.name)}/>`);
  }
  if ((ir.inputData ?? []).length > 0) lines.push(``);

  // Decision elements (topological order)
  for (const dec of sorted) {
    lines.push(`  <decision ${attr('id', dec.id)} ${attr('name', dec.name)}>`);
    lines.push(renderDecision(dec, defaultHitPolicy));
    lines.push(`  </decision>`);
    lines.push(``);
  }

  // DMNDI
  lines.push(renderDMNDI(ir, bounds));
  lines.push(`</definitions>`);

  return lines.join('\n');
}
