import { Command } from 'commander';
import * as fs from 'fs';
import {
  validateIRSchema,
  validateIRSemantics,
  validateGraph,
  classifyAllFEEL,
  roundtripXml,
  makeReport,
} from 'dmn-builder-cli';
import type { DmnIR } from 'dmn-builder-cli';

const program = new Command();
program
  .name('dmn-validator')
  .description('Validate DMN IR, FEEL, graph, and XML artifacts')
  .version('0.1.0');

// validate-ir
program
  .command('validate-ir <input>')
  .description('Validate a DMN IR JSON file (schema + semantics + graph)')
  .action((input: string) => {
    try {
      const raw = JSON.parse(fs.readFileSync(input, 'utf-8'));
      const schemaIssues = validateIRSchema(raw);
      const semanticIssues = schemaIssues.length === 0 ? validateIRSemantics(raw as DmnIR) : [];
      const graphIssues = schemaIssues.length === 0 ? validateGraph(raw as DmnIR) : [];
      const all = [...schemaIssues, ...semanticIssues, ...graphIssues];
      const report = makeReport(all, `dmn-validator validate-ir ${input}`);
      console.log(JSON.stringify(report, null, 2));
      process.exit(report.status === 'FAILED' ? 1 : 0);
    } catch (e: unknown) {
      console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
      process.exit(1);
    }
  });

// validate-feel
program
  .command('validate-feel <input>')
  .description('Classify and check FEEL expressions in a DMN IR')
  .action((input: string) => {
    try {
      const ir = JSON.parse(fs.readFileSync(input, 'utf-8')) as DmnIR;
      const issues = classifyAllFEEL(ir);
      const report = makeReport(issues, `dmn-validator validate-feel ${input}`);
      console.log(JSON.stringify(report, null, 2));
      process.exit(report.status === 'FAILED' ? 1 : 0);
    } catch (e: unknown) {
      console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
      process.exit(1);
    }
  });

// validate-graph
program
  .command('validate-graph <input>')
  .description('Validate the decision graph in a DMN IR')
  .action((input: string) => {
    try {
      const ir = JSON.parse(fs.readFileSync(input, 'utf-8')) as DmnIR;
      const issues = validateGraph(ir);
      const report = makeReport(issues, `dmn-validator validate-graph ${input}`);
      console.log(JSON.stringify(report, null, 2));
      process.exit(report.status === 'FAILED' ? 1 : 0);
    } catch (e: unknown) {
      console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
      process.exit(1);
    }
  });

// validate-xml
program
  .command('validate-xml <input>')
  .description('Roundtrip-validate a generated DMN XML file')
  .action(async (input: string) => {
    try {
      const result = await roundtripXml(input);
      if (result.success) {
        console.log(JSON.stringify({ status: 'PASSED', warnings: result.warnings }));
        process.exit(0);
      } else {
        console.log(JSON.stringify({ status: 'FAILED', warnings: result.warnings, error: result.error }));
        process.exit(1);
      }
    } catch (e: unknown) {
      console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
      process.exit(1);
    }
  });

program.parse(process.argv);
