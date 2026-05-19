# BwuCarrerHub Quick Start Script (PowerShell)
# This script will open terminals and start both backend and frontend servers

Write-Host ""
Write-Host "======================================"
Write-Host "   BwuCarrerHub - Quick Start Script"
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB is running
Write-Host "Checking MongoDB connection..." -ForegroundColor Yellow
try {
    $mongoCheck = mongosh --eval "db.runCommand('ping')" --quiet 2>$null
    Write-Host "✓ MongoDB is running" -ForegroundColor Green
}
catch {
    Write-Host "⚠ WARNING: MongoDB may not be running!" -ForegroundColor Red
    Write-Host "Please ensure MongoDB is started:" -ForegroundColor Yellow
    Write-Host "  - Windows Service should auto-start" -ForegroundColor Yellow
    Write-Host "  - Or run: mongod --dbpath 'C:\data\db'" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Press Enter to continue..."
}

# Set project root
$projectRoot = "d:\DEBARGHA BISWAS\BRAINWARE\SEM 5\BwuCarrerHub\BwuCarrerHub"
Set-Location $projectRoot

Write-Host ""
Write-Host "Starting Backend Server..." -ForegroundColor Cyan
Write-Host "Opening Terminal 1 (Express Server)" -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\app-server'; pnpm dev"

Start-Sleep -Seconds 3

Write-Host "Starting Frontend Server..." -ForegroundColor Cyan
Write-Host "Opening Terminal 2 (Vite Dev Server)" -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\careersathi-spark'; pnpm dev"

Write-Host ""
Write-Host "======================================"
Write-Host "   Servers Starting..." -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backend (Express):  http://localhost:5000" -ForegroundColor Green
Write-Host "Frontend (Vite):    http://localhost:5173" -ForegroundColor Green
Write-Host "API Docs:          http://localhost:5000/api-docs" -ForegroundColor Green
Write-Host ""

Write-Host "Waiting 5 seconds for servers to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "Opening browser to http://localhost:5173..." -ForegroundColor Yellow
Start-Process "http://localhost:5173/"

Write-Host ""
Write-Host "✓ All servers should now be running!" -ForegroundColor Green
Write-Host "Check the terminal windows for any errors." -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to close this window"
