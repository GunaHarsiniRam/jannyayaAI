# JanNyaya AI — PowerShell Quick Start Script
# Run from the project root: .\deployment\scripts\start.ps1

$ErrorActionPreference = "Stop"
$ROOT = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  JanNyaya AI - PowerShell Quick Start" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host ""

# ── Step 1: Backend venv + install ───────────────────────────────────────────
Write-Host "[1/4] Setting up Python virtual environment..." -ForegroundColor Yellow
Set-Location "$ROOT\backend"

if (-not (Test-Path "venv")) {
    python -m venv venv
}

& ".\venv\Scripts\Activate.ps1"
pip install -r requirements.txt

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "  .env created from .env.example — edit it with your API keys!" -ForegroundColor Magenta
}

# ── Step 2: Frontend install ──────────────────────────────────────────────────
Write-Host ""
Write-Host "[2/4] Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location "$ROOT\frontend"

if (-not (Test-Path "node_modules")) {
    npm install --legacy-peer-deps
} else {
    Write-Host "  node_modules already exists, skipping install." -ForegroundColor Green
}

# ── Step 3: Start backend ─────────────────────────────────────────────────────
Write-Host ""
Write-Host "[3/4] Starting FastAPI backend on http://localhost:8000 ..." -ForegroundColor Yellow
Set-Location "$ROOT\backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '.\venv\Scripts\Activate.ps1'; uvicorn main:app --reload --port 8000" -WindowStyle Normal

Start-Sleep -Seconds 3

# ── Step 4: Start frontend ────────────────────────────────────────────────────
Write-Host "[4/4] Starting React frontend on http://localhost:3000 ..." -ForegroundColor Yellow
Set-Location "$ROOT\frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Green
Write-Host "  JanNyaya AI is starting!" -ForegroundColor Green
Write-Host "  Frontend : http://localhost:3000" -ForegroundColor White
Write-Host "  Backend  : http://localhost:8000" -ForegroundColor White
Write-Host "  API Docs : http://localhost:8000/docs" -ForegroundColor White
Write-Host "=====================================================" -ForegroundColor Green
Write-Host ""
Write-Host "NOTE: Make sure backend\.env has your OPENAI_API_KEY and MONGODB_URL set." -ForegroundColor Magenta
