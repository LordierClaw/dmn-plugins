#!/usr/bin/env bash
# End-to-end test for the dmn-builder pipeline
# Usage: cd plugins/dmn-decision-tools && bash tools/test-e2e.sh

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLUGIN_DIR="$(dirname "$SCRIPT_DIR")"
CLI="node $SCRIPT_DIR/dmn-builder-cli/dist/src/index.js"
EXAMPLES="$PLUGIN_DIR/examples/simple-structure"
OUT="$PLUGIN_DIR/examples/generated-dmn"

mkdir -p "$OUT"

PASS=0
FAIL=0

run_example() {
  local name="$1"
  echo ""
  echo "═══ $name ═══"

  # 1. Normalize
  if ! $CLI normalize "$EXAMPLES/${name}.yaml" --out "$OUT/${name}-ir.json" > /dev/null; then
    echo "  ✗ normalize FAILED"
    FAIL=$((FAIL + 1)); return
  fi
  echo "  ✓ normalize OK"

  # 2. Validate IR
  if ! $CLI validate-ir "$OUT/${name}-ir.json" | grep -q '"status".*"PASSED"'; then
    echo "  ✗ validate-ir FAILED"
    FAIL=$((FAIL + 1)); return
  fi
  echo "  ✓ validate-ir PASSED"

  # 3. Generate XML
  if ! $CLI generate-xml "$OUT/${name}-ir.json" --out "$OUT/${name}.dmn" | grep -q '"status".*"OK"'; then
    echo "  ✗ generate-xml FAILED"
    FAIL=$((FAIL + 1)); return
  fi
  echo "  ✓ generate-xml OK"

  # 4. Roundtrip XML
  if ! $CLI roundtrip-xml "$OUT/${name}.dmn" | grep -q '"status".*"OK"'; then
    echo "  ✗ roundtrip-xml FAILED"
    FAIL=$((FAIL + 1)); return
  fi
  echo "  ✓ roundtrip-xml OK"

  # 5. Preview markdown
  if ! $CLI preview-md "$OUT/${name}-ir.json" --out "$OUT/${name}-preview.md" | grep -q '"status".*"OK"'; then
    echo "  ✗ preview-md FAILED"
    FAIL=$((FAIL + 1)); return
  fi
  echo "  ✓ preview-md OK"

  echo "  ✅ $name COMPLETE"
  PASS=$((PASS + 1))
}

echo "dmn-builder E2E Test Suite"
echo "=========================="

for ex in single-table gather-final-flow multi-decision-root multiple-roots feel-heavy-table; do
  run_example "$ex"
done

echo ""
echo "══════════════════════════════"
echo "Results: $PASS passed, $FAIL failed out of $((PASS + FAIL)) examples"
echo ""

if [ "$FAIL" -gt 0 ]; then
  echo "❌ E2E FAILED"
  exit 1
else
  echo "✅ All E2E tests passed"
  echo ""
  echo "Manual step: Open generated DMN files in https://demo.bpmn.io/dmn to verify DRD rendering"
  exit 0
fi
