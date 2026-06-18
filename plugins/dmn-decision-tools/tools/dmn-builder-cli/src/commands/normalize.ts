import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { normalizeSimpleDmn } from '../dmn-ir/normalizer';

export function normalizeCommand(): Command {
  return new Command('normalize')
    .description('Normalize a Simple DMN Structure (YAML/JSON) into strict DMN IR')
    .argument('<input>', 'Input file path (.yaml, .json, .dmn.simple.yaml)')
    .option('--out <path>', 'Output DMN IR path', 'out/dmn-ir.json')
    .action(async (input: string, opts: { out: string }) => {
      try {
        const content = fs.readFileSync(input, 'utf-8');
        const format = input.endsWith('.json') ? 'json' : 'yaml';
        const ir = normalizeSimpleDmn(content, format);

        const outPath = opts.out;
        fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
        fs.writeFileSync(outPath, JSON.stringify(ir, null, 2), 'utf-8');

        console.log(JSON.stringify({ status: 'OK', output: outPath, decisions: ir.decisions.length }));
        process.exit(0);
      } catch (e: unknown) {
        console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
        process.exit(1);
      }
    });
}
