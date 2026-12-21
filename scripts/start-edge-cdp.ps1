# Start local Microsoft Edge with CDP for Playwright.
# Uses the existing authenticated automation profile by default.

param(
  [string]$Port = '9222',
  [string]$ProfileDir = '',
  [string]$IntranetUrl = 'https://dev-intranetweb.syncfusion.com'
)

$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
if (-not $ProfileDir) {
  $ProfileDir = Join-Path $repoRoot 'Downloads\TemporaryDownloads\BrowserProfile'
}

$endpoint = "http://127.0.0.1:$Port"

try {
  $version = Invoke-RestMethod -Uri "$endpoint/json/version" -TimeoutSec 3
  Write-Host "Edge is already available at $endpoint ($($version.Browser))."
  Write-Host 'If this is not the authenticated automation profile, close it and rerun.'
  exit 0
} catch {
  # Expected when Edge has not been started with remote debugging yet.
}

$existing = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($existing) {
  $owner = Get-Process -Id $existing[0].OwningProcess -ErrorAction SilentlyContinue
  throw "Port $Port is already in use by process '$($owner.ProcessName)' (PID $($owner.Id)). Close that process or rerun with a free port: -Port <port>."
}

$candidates = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe"
)
$edge = $candidates | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $edge) {
  $command = Get-Command msedge -ErrorAction SilentlyContinue
  if ($command) { $edge = $command.Source }
}
if (-not $edge) {
  throw 'Microsoft Edge was not found. Install Edge or update this script with its path.'
}

$profilePath = [System.IO.Path]::GetFullPath($ProfileDir)
New-Item -ItemType Directory -Force -Path $profilePath | Out-Null

Write-Host "Starting Edge with profile: $profilePath"
Write-Host "CDP endpoint: $endpoint"

Start-Process -FilePath $edge -ArgumentList @(
  "--remote-debugging-port=$Port",
  "--user-data-dir=$profilePath",
  '--no-first-run',
  '--no-default-browser-check',
  $IntranetUrl
)

for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep -Milliseconds 500
  try {
    $version = Invoke-RestMethod -Uri "$endpoint/json/version" -TimeoutSec 2
    Write-Host "Edge ready: $($version.Browser)"
    Write-Host 'Complete Microsoft SSO in the Edge window if prompted, then run: npm run test:edge-cdp'
    exit 0
  } catch {
    # Wait for Edge to start.
  }
}

throw "Edge started but the CDP endpoint $endpoint did not become ready."
