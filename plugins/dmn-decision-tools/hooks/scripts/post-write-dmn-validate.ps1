# post-write-dmn-validate.ps1
#
# PowerShell post-write hook for dmn-decision-tools plugin (Windows).
# Runs after Write/Edit/MultiEdit on any file.
#
# ENVIRONMENT VARIABLES:
#   DMN_PLUGIN_STRICT_VALIDATE=1  — enables strict mode
#
# Requires: CLAUDE_CODE_USE_POWERSHELL_TOOL=1

param()

# ── Read stdin ────────────────────────────────────────────────────────────────
$InputJson = [Console]::In.ReadToEnd()
try {
    $Parsed = $InputJson | ConvertFrom-Json
    $FilePath = $Parsed.tool_input.file_path
} catch {
    exit 0
}

if (-not $FilePath) { exit 0 }

# ── Exit early for non-DMN files ─────────────────────────────────────────────
$IsTarget = ($FilePath -match '\.(json|dmn|xlsx)$') -and
            ($FilePath -match '[/\\](out|output|dmn-ir|generated)[/\\]')

if (-not $IsTarget) { exit 0 }

$Strict = $env:DMN_PLUGIN_STRICT_VALIDATE -eq "1"

# ── Check dmn-validator ────────────────────────────────────────────────────────
if (-not (Get-Command dmn-validator -ErrorAction SilentlyContinue)) {
    if ($Strict) {
        Write-Error "❌ [dmn-validate hook] dmn-validator not found."
        exit 1
    } else {
        Write-Host "⚠️  [dmn-validate hook] dmn-validator not installed. Skipping." -ForegroundColor Yellow
        exit 0
    }
}

# ── Run validation ────────────────────────────────────────────────────────────
$Cmd = switch -Wildcard ($FilePath) {
    "*.json"  { "validate-ir" }
    "*.dmn"   { "validate-xml" }
    "*.xlsx"  { "validate-xlsx" }
    default   { exit 0 }
}

Write-Host "🔍 [dmn-validate hook] Running: dmn-validator $Cmd $FilePath" -ForegroundColor Cyan
& dmn-validator $Cmd $FilePath
if ($LASTEXITCODE -ne 0) {
    if ($Strict) {
        exit $LASTEXITCODE
    } else {
        Write-Warning "⚠️  [dmn-validate hook] Issues found (non-blocking). Run: dmn-validator $Cmd $FilePath"
        exit 0
    }
}

Write-Host "✅ [dmn-validate hook] Validation passed: $FilePath" -ForegroundColor Green
exit 0
