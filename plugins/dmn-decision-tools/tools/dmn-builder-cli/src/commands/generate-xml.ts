import { Command } from 'commander';
import * as fs from 'fs';
import * as path from 'path';
import { generateDmnXml } from '../dmn-xml/generator';
import { DmnIR } from '../types';

export function generateXmlCommand(): Command {
  return new Command('generate-xml')
    .description('Generate DMN 1.3 XML from a DMN IR JSON file')
    .argument('<input>', 'DMN IR JSON path')
    .option('--out <path>', 'Output XML path', 'out/generated.dmn')
    .action((input: string, opts: { out: string }) => {
      try {
        const ir = JSON.parse(fs.readFileSync(input, 'utf-8')) as DmnIR;
        const xml = generateDmnXml(ir);

        const outPath = opts.out;
        fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
        fs.writeFileSync(outPath, xml, 'utf-8');

        console.log(JSON.stringify({ status: 'OK', output: outPath, bytes: xml.length }));
        process.exit(0);
      } catch (e: unknown) {
        console.error(JSON.stringify({ status: 'ERROR', message: (e as Error).message }));
        process.exit(1);
      }
    });
}
