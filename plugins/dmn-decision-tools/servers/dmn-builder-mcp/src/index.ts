import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import {
  normalizeSimpleDmn,
  validateIRSchema,
  validateIRSemantics,
  validateGraph,
  classifyAllFEEL,
  generateDmnXml,
  roundtripXml,
  generatePreviewMarkdown,
  generateGraphJson,
  makeReport,
} from 'dmn-builder-cli';
import type { DmnIR } from 'dmn-builder-cli';

const server = new Server(
  { name: 'dmn-builder', version: '0.1.0' },
  { capabilities: { tools: {} } }
);

// ── Tool definitions ──────────────────────────────────────────────────────────

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'normalize_simple_dmn',
      description: 'Normalize a Simple DMN Structure (YAML or JSON string) into strict DMN IR JSON.',
      inputSchema: {
        type: 'object',
        required: ['content'],
        properties: {
          content: { type: 'string', description: 'YAML or JSON string of Simple DMN Structure' },
          format: { type: 'string', enum: ['yaml', 'json', 'auto'], description: 'Input format (default: auto)' },
        },
      },
    },
    {
      name: 'validate_dmn_ir',
      description: 'Validate a DMN IR JSON object (schema + semantics + graph).',
      inputSchema: {
        type: 'object',
        required: ['ir'],
        properties: {
          ir: { type: 'object', description: 'DMN IR object' },
        },
      },
    },
    {
      name: 'validate_feel_expression',
      description: 'Classify and check all FEEL expressions in a DMN IR.',
      inputSchema: {
        type: 'object',
        required: ['ir'],
        properties: {
          ir: { type: 'object', description: 'DMN IR object' },
        },
      },
    },
    {
      name: 'validate_dmn_graph',
      description: 'Validate the decision graph (cycles, orphans, nextDecision references).',
      inputSchema: {
        type: 'object',
        required: ['ir'],
        properties: {
          ir: { type: 'object', description: 'DMN IR object' },
        },
      },
    },
    {
      name: 'generate_dmn_xml',
      description: 'Generate DMN 1.3 XML from a DMN IR object. Returns the XML string.',
      inputSchema: {
        type: 'object',
        required: ['ir'],
        properties: {
          ir: { type: 'object', description: 'DMN IR object' },
        },
      },
    },
    {
      name: 'roundtrip_dmn_xml',
      description: 'Validate a DMN XML string by parsing it back (roundtrip check).',
      inputSchema: {
        type: 'object',
        required: ['xml'],
        properties: {
          xml: { type: 'string', description: 'DMN XML string to validate' },
        },
      },
    },
    {
      name: 'preview_decision_table_markdown',
      description: 'Generate a markdown preview of a DMN IR as decision tables.',
      inputSchema: {
        type: 'object',
        required: ['ir'],
        properties: {
          ir: { type: 'object', description: 'DMN IR object' },
        },
      },
    },
    {
      name: 'preview_decision_graph',
      description: 'Generate a JSON graph summary of a DMN IR.',
      inputSchema: {
        type: 'object',
        required: ['ir'],
        properties: {
          ir: { type: 'object', description: 'DMN IR object' },
        },
      },
    },
  ],
}));

// ── Tool handlers ─────────────────────────────────────────────────────────────

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'normalize_simple_dmn': {
        const ir = normalizeSimpleDmn(args!['content'] as string, (args!['format'] as 'yaml' | 'json' | 'auto') ?? 'auto');
        return { content: [{ type: 'text', text: JSON.stringify(ir, null, 2) }] };
      }

      case 'validate_dmn_ir': {
        const ir = args!['ir'] as unknown;
        const schemaIssues = validateIRSchema(ir);
        const semanticIssues = schemaIssues.length === 0 ? validateIRSemantics(ir as DmnIR) : [];
        const graphIssues = schemaIssues.length === 0 ? validateGraph(ir as DmnIR) : [];
        const report = makeReport([...schemaIssues, ...semanticIssues, ...graphIssues], 'validate_dmn_ir');
        return { content: [{ type: 'text', text: JSON.stringify(report, null, 2) }] };
      }

      case 'validate_feel_expression': {
        const ir = args!['ir'] as DmnIR;
        const issues = classifyAllFEEL(ir);
        const report = makeReport(issues, 'validate_feel_expression');
        return { content: [{ type: 'text', text: JSON.stringify(report, null, 2) }] };
      }

      case 'validate_dmn_graph': {
        const ir = args!['ir'] as DmnIR;
        const issues = validateGraph(ir);
        const report = makeReport(issues, 'validate_dmn_graph');
        return { content: [{ type: 'text', text: JSON.stringify(report, null, 2) }] };
      }

      case 'generate_dmn_xml': {
        const ir = args!['ir'] as DmnIR;
        const xml = generateDmnXml(ir);
        return { content: [{ type: 'text', text: xml }] };
      }

      case 'roundtrip_dmn_xml': {
        const xml = args!['xml'] as string;
        // Write to temp file and run roundtrip
        const tmpFile = path.join(os.tmpdir(), `dmn-roundtrip-${Date.now()}.dmn`);
        fs.writeFileSync(tmpFile, xml, 'utf-8');
        const result = await roundtripXml(tmpFile);
        fs.unlinkSync(tmpFile);
        return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
      }

      case 'preview_decision_table_markdown': {
        const ir = args!['ir'] as DmnIR;
        const md = generatePreviewMarkdown(ir);
        return { content: [{ type: 'text', text: md }] };
      }

      case 'preview_decision_graph': {
        const ir = args!['ir'] as DmnIR;
        const graph = generateGraphJson(ir);
        return { content: [{ type: 'text', text: JSON.stringify(graph, null, 2) }] };
      }

      default:
        return { content: [{ type: 'text', text: JSON.stringify({ error: `Unknown tool: ${name}` }) }], isError: true };
    }
  } catch (e: unknown) {
    return {
      content: [{ type: 'text', text: JSON.stringify({ error: (e as Error).message, code: 'TOOL_ERROR' }) }],
      isError: true,
    };
  }
});

// ── Start ──────────────────────────────────────────────────────────────────────

const transport = new StdioServerTransport();
server.connect(transport);
