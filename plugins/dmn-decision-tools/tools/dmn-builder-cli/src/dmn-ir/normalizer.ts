import * as yaml from 'js-yaml';
import { DmnIR, InputClause, OutputClause, Rule, DecisionDef, HitPolicy } from '../types';

// ── Slug helper ───────────────────────────────────────────────────────────────

function slugify(s: string): string {
  return s.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'item';
}

// ── Parse input shorthand: { label: 'expr:typeRef' } ─────────────────────────

function parseInputShorthand(obj: Record<string, string>, decisionKey: string, idx: number): InputClause {
  const label = Object.keys(obj)[0];
  const value = obj[label];
  const colonIdx = value.lastIndexOf(':');
  let expression = value;
  let typeRef: string | undefined;
  if (colonIdx > 0) {
    expression = value.slice(0, colonIdx);
    typeRef = value.slice(colonIdx + 1);
  }
  return {
    id: `Input_${decisionKey}_${idx}`,
    label,
    expression,
    typeRef,
  };
}

// ── Parse output shorthand: 'name:typeRef' ────────────────────────────────────

function parseOutputShorthand(s: string, decisionKey: string): OutputClause {
  const colonIdx = s.indexOf(':');
  let name = s;
  let typeRef: string | undefined;
  if (colonIdx > 0) {
    name = s.slice(0, colonIdx);
    typeRef = s.slice(colonIdx + 1);
  }
  return {
    id: `Output_${decisionKey}_${name}`,
    name,
    typeRef,
  };
}

// ── Parse graph shorthand: ['D1 -> D2: condition'] ───────────────────────────

function parseGraphEdges(graph: unknown): { from: string; to: string; type: 'NEXT'; condition?: string }[] {
  if (!graph) return [];
  if (Array.isArray(graph)) {
    return (graph as unknown[]).map(item => {
      // YAML may parse 'D1 -> D2: condition' as a string
      // or as an object { 'D1 -> D2': 'condition' } depending on quoting
      let s: string;
      if (typeof item === 'string') {
        s = item;
      } else if (typeof item === 'object' && item !== null) {
        const keys = Object.keys(item as object);
        if (keys.length === 1) {
          s = `${keys[0]}: ${(item as Record<string, unknown>)[keys[0]]}`;
        } else {
          throw new Error(`Invalid graph edge format: ${JSON.stringify(item)}`);
        }
      } else {
        throw new Error(`Invalid graph edge item: ${JSON.stringify(item)}`);
      }
      const arrowIdx = s.indexOf('->');
      if (arrowIdx < 0) throw new Error(`Invalid graph edge format: '${s}'. Expected 'FROM -> TO: condition'`);
      const from = s.slice(0, arrowIdx).trim();
      const rest = s.slice(arrowIdx + 2);
      const colonIdx = rest.indexOf(':');
      let to: string;
      let condition: string | undefined;
      if (colonIdx >= 0) {
        to = rest.slice(0, colonIdx).trim();
        condition = rest.slice(colonIdx + 1).trim();
      } else {
        to = rest.trim();
      }
      return { from, to, type: 'NEXT' as const, condition };
    });
  }
  if (typeof graph === 'object' && graph !== null && 'edges' in graph) {
    return ((graph as { edges: unknown[] }).edges ?? []) as { from: string; to: string; type: 'NEXT'; condition?: string }[];
  }
  return [];
}

// ── Main normalizer ───────────────────────────────────────────────────────────

/**
 * Parses a Simple DMN Structure (YAML or JSON string) or an already-parsed object,
 * and normalizes it into a strict DMN IR.
 */
export function normalizeSimpleDmn(input: string | unknown, format: 'yaml' | 'json' | 'auto' = 'auto'): DmnIR {
  let raw: Record<string, unknown>;
  if (typeof input === 'string') {
    if (format === 'auto') {
      try {
        raw = JSON.parse(input) as Record<string, unknown>;
      } catch {
        raw = yaml.load(input) as Record<string, unknown>;
      }
    } else if (format === 'yaml') {
      raw = yaml.load(input) as Record<string, unknown>;
    } else {
      raw = JSON.parse(input) as Record<string, unknown>;
    }
  } else {
    raw = input as Record<string, unknown>;
  }

  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid input: expected an object or YAML/JSON string');
  }

  const name = raw['name'] as string;
  const namespace = raw['namespace'] as string;
  if (!name) throw new Error("Missing required field: 'name'");
  if (!namespace) throw new Error("Missing required field: 'namespace'");

  const defaultHitPolicy = (raw['defaultHitPolicy'] as HitPolicy) ?? 'FIRST';
  const feelDialect = (raw['feelDialect'] as string) ?? 'camunda-like';

  // Compute root decisions from 'root' or 'roots'
  const rootDecisions: string[] = [];
  if (raw['root']) rootDecisions.push(raw['root'] as string);
  if (Array.isArray(raw['roots'])) rootDecisions.push(...(raw['roots'] as string[]));

  // Parse decisions
  const rawDecisions = raw['decisions'] as Record<string, unknown>;
  if (!rawDecisions || typeof rawDecisions !== 'object') {
    throw new Error("Missing required field: 'decisions'");
  }

  const decisions: DecisionDef[] = [];

  for (const [key, rawDec] of Object.entries(rawDecisions)) {
    const dec = rawDec as Record<string, unknown>;
    const decName = (dec['name'] as string) ?? key;
    const hitPolicy = (dec['hitPolicy'] as HitPolicy) ?? defaultHitPolicy;

    // Parse inputs
    const rawInputs = dec['inputs'] as unknown[];
    if (!Array.isArray(rawInputs) || rawInputs.length === 0) {
      throw new Error(`Decision '${key}': 'inputs' must be a non-empty array`);
    }
    const inputs: InputClause[] = rawInputs.map((inp, idx) => {
      if (typeof inp === 'string') {
        return parseOutputShorthand(inp, key) as unknown as InputClause; // shouldn't happen
      }
      if (typeof inp === 'object' && inp !== null) {
        const keys = Object.keys(inp as object);
        if (keys.length === 1 && typeof (inp as Record<string, unknown>)[keys[0]] === 'string') {
          return parseInputShorthand(inp as Record<string, string>, key, idx);
        }
        // Expanded
        const e = inp as Record<string, string>;
        return {
          id: e['id'] ?? `Input_${key}_${idx}`,
          label: e['label'],
          expression: e['expression'],
          typeRef: e['typeRef'],
        };
      }
      throw new Error(`Decision '${key}': invalid input at index ${idx}`);
    });

    // Parse outputs
    const rawOutputs = dec['outputs'] as unknown[];
    if (!Array.isArray(rawOutputs) || rawOutputs.length === 0) {
      throw new Error(`Decision '${key}': 'outputs' must be a non-empty array`);
    }
    const outputs: OutputClause[] = rawOutputs.map(out => {
      if (typeof out === 'string') return parseOutputShorthand(out, key);
      const e = out as Record<string, string>;
      return { id: e['id'] ?? `Output_${key}_${e['name']}`, name: e['name'], typeRef: e['typeRef'] };
    });

    // Parse rules
    const rawRules = dec['rules'] as Record<string, unknown>[];
    if (!Array.isArray(rawRules)) {
      throw new Error(`Decision '${key}': 'rules' must be an array`);
    }
    const rules: Rule[] = rawRules.map(r => {
      const when = r['when'] as Record<string, string>;
      const then = r['then'] as Record<string, string>;
      // Build conditions in input column order
      const conditions = inputs.map(inp => when[inp.label] ?? '-');
      const ruleOutputs = outputs.map(out => then[out.name] ?? '""');
      return {
        id: r['id'] as string ?? `R_${slugify(decName)}_${Math.random().toString(36).slice(2, 6)}`,
        description: r['description'] as string | undefined,
        conditions,
        outputs: ruleOutputs,
      };
    });

    decisions.push({
      id: `Decision_${key}`,
      key,
      name: decName,
      type: 'decisionTable',
      hitPolicy,
      requiredInputs: [],
      requiredDecisions: [],
      inputs,
      outputs,
      rules,
    });
  }

  // Parse graph edges
  const graphEdges = parseGraphEdges(raw['graph']);

  // Infer root decisions if not specified
  const allKeys = new Set(decisions.map(d => d.key));
  const referencedAsDownstream = new Set(graphEdges.map(e => e.to));
  if (rootDecisions.length === 0) {
    for (const dec of decisions) {
      if (!referencedAsDownstream.has(dec.key)) rootDecisions.push(dec.key);
    }
  }

  const ir: DmnIR = {
    kind: 'DMN_IR',
    version: '1.0',
    metadata: {
      id: `Definitions_${slugify(name)}`,
      name,
      namespace,
    },
    settings: {
      dmnVersion: '1.3',
      defaultHitPolicy,
      feelDialect,
      outputLanguage: 'vi',
    },
    inputData: [],
    decisions,
    graph: {
      rootDecisions,
      edges: graphEdges,
    },
    layout: { strategy: 'auto-grid', direction: 'LR' },
    tests: [],
  };

  return ir;
}
