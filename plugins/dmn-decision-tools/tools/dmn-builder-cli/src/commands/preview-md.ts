import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { generatePreviewMarkdown } from '../preview/markdown';
import { DmnIR } from '../types';

export function previewMdCommand(): Command {
  return new Command('preview-md')
    .description('Generate a markdown preview of a DMN IR as decision tables')
    .argument('<input>', 'DMN IR JSON path')
    .option('--out <path>', 'Output markdown path', 'out/preview.md')
    .action((input: string, opts: { out: string }) => {
      try {
        const ir = JSON.parse(fs.readFileSync(input, 'utf-8')) as DmnIR;
        const md = generatePreviewMarkdown(ir);

        const outPath = opts.out;
        fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
        fs.writeFileSync(outPath, md, 'utf-8');

        console.log(JSON.stringify({ status: 'OK', output: outPath }));
        process.exit(0);
      } catch (e: unknown) {
        console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
        process.exit(1);
      }
    });
}
