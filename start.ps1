$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ProjectRoot

if (-not (Test-Path 'server/.env')) {
  if (Test-Path 'server/.env.example') {
    Copy-Item 'server/.env.example' 'server/.env'
    Write-Host 'Created server/.env from the example.' -ForegroundColor Yellow
  } else {
    throw 'server/.env is missing. Run .\setup.ps1 first.'
  }
}
if (-not (Test-Path '.env')) {
  Copy-Item '.env.example' '.env'
  Write-Host 'Created frontend .env from the example.' -ForegroundColor Yellow
}

Write-Host "`nStarting Malabak API + React frontend..." -ForegroundColor Cyan
Write-Host 'Frontend: http://localhost:5173'
Write-Host 'API health: http://localhost:5000/api/health'
Write-Host 'Press Ctrl+C to stop both processes.' -ForegroundColor DarkGray
npm run dev:all
if ($LASTEXITCODE -ne 0) {
  Write-Host "`nThe app stopped with an error. Read the API/WEB terminal output above." -ForegroundColor Red
}
