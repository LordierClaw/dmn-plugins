import { Command } from 'commander';
import * as fs from 'fs';
import { classifyAllFEEL } from '../feel/classifier';
import { DmnIR, makeReport } from '../types';

export function validateFeelCommand(): Command {
  return new Command('validate-feel')
    .description('Classify and statically check FEEL expressions in a DMN IR')
    .argument('<input>', 'DMN IR JSON path')
    .action((input: string) => {
      try {
        const ir = JSON.parse(fs.readFileSync(input, 'utf-8')) as DmnIR;
        const issues = classifyAllFEEL(ir);
        const report = makeReport(issues, `dmn-builder validate-feel ${input}`);
        console.log(JSON.stringify(report, null, 2));
        process.exit(report.status === 'FAILED' ? 1 : 0);
      } catch (e: unknown) {
        console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
        process.exit(1);
      }
    });
}
