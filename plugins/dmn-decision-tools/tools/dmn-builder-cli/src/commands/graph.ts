import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { generateGraphJson } from '../preview/markdown';
import { DmnIR } from '../types';

export function graphCommand(): Command {
  return new Command('graph')
    .description('Output the decision graph as JSON')
    .argument('<input>', 'DMN IR JSON path')
    .option('--out <path>', 'Output graph JSON path', 'out/graph.json')
    .action((input: string, opts: { out: string }) => {
      try {
        const ir = JSON.parse(fs.readFileSync(input, 'utf-8')) as DmnIR;
        const graph = generateGraphJson(ir);

        const outPath = opts.out;
        fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
        fs.writeFileSync(outPath, JSON.stringify(graph, null, 2), 'utf-8');

        console.log(JSON.stringify({ status: 'OK', output: outPath }));
        process.exit(0);
      } catch (e: unknown) {
        console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
        process.exit(1);
      }
    });
}
