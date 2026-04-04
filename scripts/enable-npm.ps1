$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$shim = Join-Path $root 'npm.cmd'

if (-not (Test-Path $shim)) {
  throw "npm shim not found: $shim"
}

Set-Alias -Name npm -Value $shim -Scope Global
Write-Host "Enabled npm shim for this session. You can now run: npm run dev"

