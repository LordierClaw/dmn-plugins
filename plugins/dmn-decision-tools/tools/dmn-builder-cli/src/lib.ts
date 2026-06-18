/**
 * Public library API for dmn-builder-cli.
 * Import this in the MCP server and validator CLI.
 */
export { normalizeSimpleDmn } from './dmn-ir/normalizer';
export { validateIRSchema, validateIRSemantics } from './dmn-ir/schema-validator';
export { classifyAllFEEL, classifyInputEntry, classifyOutputEntry } from './feel/classifier';
export { validateGraph } from './graph/validator';
export { generateDmnXml } from './dmn-xml/generator';
export { computeLayout } from './dmn-xml/layout';
export { roundtripXml } from './dmn-xml/roundtrip';
export { generatePreviewMarkdown, generateGraphJson } from './preview/markdown';
export { makeReport } from './types';
export type { DmnIR, ValidationIssue, ValidationReport, HitPolicy } from './types';
