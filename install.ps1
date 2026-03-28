param(
  [string]$AppDir = "$env:ProgramData\openclaw-model-switcher",
  [int]$Port = 17888,
  [string]$Host = "0.0.0.0",
  [Parameter(Mandatory = $true)]
  [string]$Password
)

$ErrorActionPreference = 'Stop'

function Write-Info($msg) { Write-Host "[openclaw-model-switcher] $msg" -ForegroundColor Cyan }
function Write-Err($msg) { Write-Host "[openclaw-model-switcher][ERR] $msg" -ForegroundColor Red }

if ($Password.Length -lt 8) {
  throw "Password must be at least 8 chars"
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "node not found in PATH"
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw "npm not found in PATH"
}

if (-not (Test-Path $AppDir)) {
  throw "AppDir not found: $AppDir"
}

New-Item -ItemType Directory -Force -Path (Join-Path $AppDir 'data') | Out-Null

Write-Info "Installing npm dependencies..."
Push-Location $AppDir
npm install --omit=dev
Pop-Location

$taskName = 'OpenClawModelSwitcher'
$nodePath = (Get-Command node).Source
$serverPath = Join-Path $AppDir 'server.js'

$action = New-ScheduledTaskAction -Execute $nodePath -Argument "`"$serverPath`""
$trigger = New-ScheduledTaskTrigger -AtStartup
$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Highest

$envLine = "set PORT=$Port && set HOST=$Host && set MODEL_SWITCHER_PASSWORD=$Password && `"$nodePath`" `"$serverPath`""
$action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c $envLine"

try {
  Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue | Out-Null
} catch {}

Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Principal $principal | Out-Null
Start-ScheduledTask -TaskName $taskName

Start-Sleep -Seconds 2
try {
  $health = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/health" -Method Get -TimeoutSec 3
  if ($health.ok -ne $true) { throw "Health check response invalid" }
  Write-Info "OK: http://127.0.0.1:$Port"
} catch {
  Write-Err "Health check failed: $($_.Exception.Message)"
  throw
}

Write-Info "Done."
Write-Info "If OpenClaw runs in Docker, set config path to mounted volume and use container restart flow."
