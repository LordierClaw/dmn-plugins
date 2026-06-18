import { Command } from 'commander';
import { roundtripXml } from '../dmn-xml/roundtrip';

export function roundtripXmlCommand(): Command {
  return new Command('roundtrip-xml')
    .description('Parse a generated DMN XML file back (roundtrip validation via dmn-moddle or basic checks)')
    .argument('<input>', 'DMN XML file path')
    .action(async (input: string) => {
      try {
        const result = await roundtripXml(input);
        if (result.success) {
          console.log(JSON.stringify({ status: 'OK', warnings: result.warnings }));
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
}
