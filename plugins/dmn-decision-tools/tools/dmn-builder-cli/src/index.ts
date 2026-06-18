import { Command } from 'commander';
import { normalizeCommand } from './commands/normalize';
import { validateIrCommand } from './commands/validate-ir';
import { validateFeelCommand } from './commands/validate-feel';
import { validateGraphCommand } from './commands/validate-graph';
import { generateXmlCommand } from './commands/generate-xml';
import { roundtripXmlCommand } from './commands/roundtrip-xml';
import { previewMdCommand } from './commands/preview-md';
import { graphCommand } from './commands/graph';

const program = new Command();

program
  .name('dmn-builder')
  .description('Deterministic DMN IR → DMN XML converter and validator')
  .version('0.1.0');

program.addCommand(normalizeCommand());
program.addCommand(validateIrCommand());
program.addCommand(validateFeelCommand());
program.addCommand(validateGraphCommand());
program.addCommand(generateXmlCommand());
program.addCommand(roundtripXmlCommand());
program.addCommand(previewMdCommand());
program.addCommand(graphCommand());

program.parse(process.argv);
