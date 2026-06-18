import { Command } from 'commander';
import * as fs from 'fs';
import { validateIRSchema, validateIRSemantics } from '../dmn-ir/schema-validator';
import { validateGraph } from '../graph/validator';
import { DmnIR, makeReport } from '../types';

export function validateIrCommand(): Command {
  return new Command('validate-ir')
    .description('Validate a DMN IR JSON file (schema + semantics + graph)')
    .argument('<input>', 'DMN IR JSON path')
    .action((input: string) => {
      try {
        const raw = JSON.parse(fs.readFileSync(input, 'utf-8'));
        const schemaIssues = validateIRSchema(raw);
        const semanticIssues = schemaIssues.length === 0 ? validateIRSemantics(raw as DmnIR) : [];
        const graphIssues = schemaIssues.length === 0 ? validateGraph(raw as DmnIR) : [];
        const all = [...schemaIssues, ...semanticIssues, ...graphIssues];
        const report = makeReport(all, `dmn-builder validate-ir ${input}`);
        console.log(JSON.stringify(report, null, 2));
        process.exit(report.status === 'FAILED' ? 1 : 0);
      } catch (e: unknown) {
        console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
        process.exit(1);
      }
    });
}
