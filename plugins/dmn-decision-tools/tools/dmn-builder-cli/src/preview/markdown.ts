import { DmnIR, DecisionDef } from '../types';

/**
 * Generates a markdown preview of a DMN IR.
 * Shows all decisions as markdown tables.
 */
export function generatePreviewMarkdown(ir: DmnIR): string {
  const lines: string[] = [];
  lines.push(`# DMN Preview: ${ir.metadata.name}`);
  lines.push(``);
  lines.push(`> Namespace: \`${ir.metadata.namespace}\``);
  if (ir.metadata.description) lines.push(`> ${ir.metadata.description}`);
  lines.push(``);

  // Graph summary
  const roots = ir.graph?.rootDecisions ?? [];
  if (roots.length > 0) {
    lines.push(`## Decision Graph`);
    lines.push(``);
    lines.push(`**Root decisions**: ${roots.join(', ')}`);
    lines.push(``);
    if ((ir.graph?.edges ?? []).length > 0) {
      lines.push(`**Flow edges**:`);
      for (const edge of ir.graph!.edges!) {
        const cond = edge.condition ? ` — when \`${edge.condition}\`` : '';
        lines.push(`- \`${edge.from}\` → \`${edge.to}\`${cond}`);
      }
      lines.push(``);
    }
  }

  // Decision tables
  for (const dec of ir.decisions) {
    lines.push(`---`);
    lines.push(``);
    lines.push(`## Decision: ${dec.name}`);
    lines.push(``);
    lines.push(`| Property | Value |`);
    lines.push(`|---|---|`);
    lines.push(`| Key | \`${dec.key}\` |`);
    lines.push(`| Hit Policy | ${dec.hitPolicy ?? ir.settings?.defaultHitPolicy ?? 'FIRST'} |`);
    lines.push(`| Type | ${dec.type} |`);
    if ((dec.requiredDecisions ?? []).length > 0) {
      lines.push(`| Requires Decisions | ${dec.requiredDecisions!.join(', ')} |`);
    }
    if ((dec.requiredInputs ?? []).length > 0) {
      lines.push(`| Requires InputData | ${dec.requiredInputs!.join(', ')} |`);
    }
    lines.push(``);

    // Build table header
    const inputHeaders = dec.inputs.map(i => `**${i.label}** (\`${i.expression}\`${i.typeRef ? `:${i.typeRef}` : ''})`);
    const outputHeaders = dec.outputs.map(o => `**${o.name}**${o.typeRef ? ` (:${o.typeRef})` : ''}`);
    const allHeaders = [...inputHeaders, ...outputHeaders];

    lines.push(`| ${allHeaders.join(' | ')} |`);
    lines.push(`| ${allHeaders.map(() => '---').join(' | ')} |`);

    for (const rule of dec.rules) {
      const cells = [...rule.conditions, ...rule.outputs];
      const row = cells.map(c => `\`${c}\``).join(' | ');
      const desc = rule.description ? ` <!-- ${rule.description} -->` : '';
      lines.push(`| ${row} |${desc}`);
    }

    lines.push(``);
  }

  return lines.join('\n');
}

/**
 * Generates a plain graph adjacency summary (JSON).
 */
export function generateGraphJson(ir: DmnIR): object {
  const nodes = ir.decisions.map(d => ({
    id: d.id,
    key: d.key,
    name: d.name,
    hitPolicy: d.hitPolicy ?? ir.settings?.defaultHitPolicy ?? 'FIRST',
    requiredDecisions: d.requiredDecisions ?? [],
    requiredInputs: d.requiredInputs ?? [],
    ruleCount: d.rules.length,
  }));

  const inputDataNodes = (ir.inputData ?? []).map(id => ({
    id: id.id,
    name: id.name,
    type: 'inputData',
  }));

  return {
    rootDecisions: ir.graph?.rootDecisions ?? [],
    edges: ir.graph?.edges ?? [],
    decisions: nodes,
    inputData: inputDataNodes,
  };
}
