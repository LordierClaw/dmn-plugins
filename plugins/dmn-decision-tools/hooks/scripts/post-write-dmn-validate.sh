#!/usr/bin/env bash
# post-write-dmn-validate.sh
#
# Post-write hook for dmn-decision-tools plugin.
# Runs after Write/Edit/MultiEdit on any file.
#
# BEHAVIOR:
#   - Reads the written file path from stdin (JSON from Claude Code)
#   - If the file is a .json or .dmn file under recognized DMN paths, runs dmn-validator
#   - Exits 0 (non-blocking) unless DMN_PLUGIN_STRICT_VALIDATE=1
#   - If dmn-validator is not installed, prints a non-blocking warning and exits 0
#
# ENVIRONMENT VARIABLES:
#   DMN_PLUGIN_STRICT_VALIDATE=1  — enables strict mode (non-zero exit on validator missing or failure)
#
# INPUT (stdin): JSON from Claude Code, e.g.:
#   {"tool_name":"Write","tool_input":{"file_path":"/path/to/file.json",...}}

set -euo pipefail

# ── Read file path from stdin ─────────────────────────────────────────────────
INPUT=$(cat)

# Try jq first (preferred), fallback to grep/sed
if command -v jq &>/dev/null; then
  FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')
else
  FILE_PATH=$(echo "$INPUT" | grep -o '"file_path"[[:space:]]*:[[:space:]]*"[^"]*"' | sed 's/.*"\([^"]*\)"/\1/' | head -1)
fi

# ── Exit early for non-DMN files ─────────────────────────────────────────────
if [[ -z "$FILE_PATH" ]]; then
  exit 0
fi

# Only validate .json and .dmn files in known DMN output directories
case "$FILE_PATH" in
  *.json|*.dmn|*.xlsx)
    # Only check if in common output directories
    case "$FILE_PATH" in
      */out/*|*/output/*|*/dmn-ir*|*/generated*)
        # Fall through to validation
        ;;
      *)
        exit 0
        ;;
    esac
    ;;
  *)
    exit 0
    ;;
esac

# ── Check if dmn-validator is installed ───────────────────────────────────────
STRICT="${DMN_PLUGIN_STRICT_VALIDATE:-0}"

if ! command -v dmn-validator &>/dev/null; then
  if [[ "$STRICT" == "1" ]]; then
    echo "❌ [dmn-validate hook] dmn-validator not found. Set DMN_PLUGIN_STRICT_VALIDATE=0 to disable strict mode." >&2
    exit 1
  else
    echo "⚠️  [dmn-validate hook] dmn-validator not installed. Skipping post-write validation." >&2
    echo "   Cài đặt: npm install -g @dmn-platform/dmn-validator (Plan 2)" >&2
    exit 0
  fi
fi

# ── Run appropriate validation based on file extension ───────────────────────
case "$FILE_PATH" in
  *.json)
    echo "🔍 [dmn-validate hook] Validating DMN IR: $FILE_PATH" >&2
    dmn-validator validate-ir "$FILE_PATH" || {
      EXIT_CODE=$?
      if [[ "$STRICT" == "1" ]]; then
        exit $EXIT_CODE
      else
        echo "⚠️  [dmn-validate hook] Validation found issues (non-blocking). Run manually: dmn-validator validate-ir $FILE_PATH" >&2
        exit 0
      fi
    }
    ;;
  *.dmn)
    echo "🔍 [dmn-validate hook] Validating DMN XML: $FILE_PATH" >&2
    dmn-validator validate-xml "$FILE_PATH" || {
      EXIT_CODE=$?
      if [[ "$STRICT" == "1" ]]; then
        exit $EXIT_CODE
      else
        echo "⚠️  [dmn-validate hook] Validation found issues (non-blocking). Run manually: dmn-validator validate-xml $FILE_PATH" >&2
        exit 0
      fi
    }
    ;;
  *.xlsx)
    echo "🔍 [dmn-validate hook] Validating XLSX: $FILE_PATH" >&2
    dmn-validator validate-xlsx "$FILE_PATH" || {
      EXIT_CODE=$?
      if [[ "$STRICT" == "1" ]]; then
        exit $EXIT_CODE
      else
        echo "⚠️  [dmn-validate hook] Validation found issues (non-blocking). Run manually: dmn-validator validate-xlsx $FILE_PATH" >&2
        exit 0
      fi
    }
    ;;
esac

echo "✅ [dmn-validate hook] Validation passed: $FILE_PATH" >&2
exit 0
