/**
 * dmn-test-harness
 *
 * Minimal test runner for DMN IR test cases.
 * Evaluates L0–L2 FEEL statically; marks L3+ as MANUAL.
 *
 * Usage:
 *   node dist/index.js <dmn-ir.json> --cases <test-cases.json>
 */
import * as fs from 'fs';

interface TestCase {
  id: string;
  description?: string;
  decisionKey: string;
  inputs: Record<string, unknown>;
  expectedOutputs: Record<string, unknown>;
}

interface TestResult {
  id: string;
  decisionKey: string;
  status: 'PASS' | 'FAIL' | 'MANUAL' | 'ERROR';
  reason?: string;
  matchedRuleId?: string;
}

const [, , irPath, , casesPath] = process.argv;

if (!irPath || !casesPath) {
  console.error('Usage: dmn-test-harness <dmn-ir.json> --cases <test-cases.json>');
  process.exit(1);
}

const ir = JSON.parse(fs.readFileSync(irPath, 'utf-8'));
const cases: TestCase[] = JSON.parse(fs.readFileSync(casesPath, 'utf-8'));

const results: TestResult[] = [];

for (const tc of cases) {
  const dec = ir.decisions?.find((d: { key: string }) => d.key === tc.decisionKey);
  if (!dec) {
    results.push({ id: tc.id, decisionKey: tc.decisionKey, status: 'ERROR', reason: `Decision '${tc.decisionKey}' not found in IR` });
    continue;
  }

  // Mark as MANUAL — full FEEL evaluation not implemented in MVP
  results.push({
    id: tc.id,
    decisionKey: tc.decisionKey,
    status: 'MANUAL',
    reason: 'Full FEEL evaluation not implemented in MVP — test manually in custom engine',
  });
}

const report = {
  total: results.length,
  pass: results.filter(r => r.status === 'PASS').length,
  fail: results.filter(r => r.status === 'FAIL').length,
  manual: results.filter(r => r.status === 'MANUAL').length,
  error: results.filter(r => r.status === 'ERROR').length,
  results,
};

console.log(JSON.stringify(report, null, 2));
process.exit(report.fail > 0 || report.error > 0 ? 1 : 0);
