import { Command } from 'commander';
import * as fs from 'fs';
import { validateGraph } from '../graph/validator';
import { DmnIR, makeReport } from '../types';

export function validateGraphCommand(): Command {
  return new Command('validate-graph')
    .description('Validate the decision graph in a DMN IR (cycles, orphans, nextDecision refs)')
    .argument('<input>', 'DMN IR JSON path')
    .action((input: string) => {
      try {
        const ir = JSON.parse(fs.readFileSync(input, 'utf-8')) as DmnIR;
        const issues = validateGraph(ir);
        const report = makeReport(issues, `dmn-builder validate-graph ${input}`);
        console.log(JSON.stringify(report, null, 2));
        process.exit(report.status === 'FAILED' ? 1 : 0);
      } catch (e: unknown) {
        console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
        process.exit(1);
      }
    });
}
