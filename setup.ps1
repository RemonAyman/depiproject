$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectRoot

Write-Host "`n=== Malabak setup ===" -ForegroundColor Cyan

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw 'Node.js is not installed. Install Node.js 20.19+ or 22.12+, then reopen VS Code.'
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw 'npm was not found. Reinstall Node.js and make sure npm is added to PATH.'
}

$nodeVersion = (& node -p "process.versions.node").Trim()
Write-Host "Node.js: $nodeVersion"

if (-not (Test-Path '.env')) {
  Copy-Item '.env.example' '.env'
  Write-Host 'Created frontend .env'
}
if (-not (Test-Path 'server/.env')) {
  Copy-Item 'server/.env.example' 'server/.env'
  Write-Host 'Created server/.env'
}

Write-Host "`nChecking MongoDB configuration..." -ForegroundColor Yellow
$mongoLine = Get-Content 'server/.env' | Where-Object { $_ -match '^\s*MONGODB_URI\s*=' } | Select-Object -First 1
$mongoUri = if ($mongoLine) { ($mongoLine -split '=', 2)[1].Trim().Trim('"').Trim("'") } else { '' }
if ($mongoUri -match 'localhost|127\.0\.0\.1') {
  $mongoService = Get-Service -Name 'MongoDB' -ErrorAction SilentlyContinue
  if ($mongoService) {
    if ($mongoService.Status -ne 'Running') {
      try {
        Start-Service -Name 'MongoDB'
        Start-Sleep -Seconds 2
      } catch {
        Write-Warning 'MongoDB service exists but could not be started. Reopen PowerShell as Administrator and run: Start-Service MongoDB'
      }
    }
    Write-Host "MongoDB service status: $((Get-Service -Name 'MongoDB').Status)"
  } else {
    Write-Warning 'No Windows service named MongoDB was found. Checking port 27017...'
    $mongoPort = Test-NetConnection -ComputerName '127.0.0.1' -Port 27017 -InformationLevel Quiet
    if (-not $mongoPort) {
      Write-Warning 'MongoDB is not listening on 127.0.0.1:27017. Install MongoDB Community Server and start it, or change MONGODB_URI in server/.env to your MongoDB Atlas connection string.'
    } else {
      Write-Host 'MongoDB is responding on port 27017.' -ForegroundColor Green
    }
  }
} elseif ($mongoUri -match '^mongodb(\+srv)?://') {
  Write-Host 'A remote MongoDB URI is configured; no local MongoDB Windows service is needed.' -ForegroundColor Green
} else {
  Write-Warning 'MONGODB_URI is missing or invalid. Check server/.env.'
}

Write-Host "`nInstalling frontend dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) { throw 'Frontend npm install failed.' }

Write-Host "`nInstalling backend dependencies..." -ForegroundColor Yellow
npm --prefix server install
if ($LASTEXITCODE -ne 0) { throw 'Backend npm install failed.' }

Write-Host "`nSetup finished." -ForegroundColor Green
Write-Host 'Next: run .\start.ps1 to start the API and React app.' -ForegroundColor Cyan
