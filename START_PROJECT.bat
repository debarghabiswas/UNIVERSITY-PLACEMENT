@echo off
REM Quick Start Script for BwuCarrerHub Project
REM This script will open two terminals and start both backend and frontend servers

echo.
echo ======================================
echo   BwuCarrerHub - Quick Start Script
echo ======================================
echo.

REM Check if MongoDB is running
echo Checking MongoDB connection...
mongosh --eval "db.runCommand('ping')" >nul 2>&1
if errorlevel 1 (
    echo.
    echo WARNING: MongoDB may not be running!
    echo Please ensure MongoDB is started:
    echo   - Windows Service should auto-start
    echo   - Or run: mongod --dbpath "C:\data\db"
    echo.
    pause
)

REM Get the project root directory
cd /d "d:\DEBARGHA BISWAS\BRAINWARE\SEM 5\BwuCarrerHub\BwuCarrerHub"

echo.
echo Starting Backend Server (Terminal 1)...
echo Please wait...
start cmd /k "cd app-server && pnpm dev"

timeout /t 3 /nobreak

echo.
echo Starting Frontend Server (Terminal 2)...
echo Please wait...
start cmd /k "cd careersathi-spark && pnpm dev"

echo.
echo ======================================
echo   Servers Starting...
echo ======================================
echo.
echo Backend (Express):  http://localhost:5000
echo Frontend (Vite):    http://localhost:5173
echo API Docs:          http://localhost:5000/api-docs
echo.
echo Waiting for servers to start...
timeout /t 5 /nobreak

REM Open browser
start http://localhost:5173/

echo.
echo All servers should now be running!
echo Check the terminal windows for any errors.
echo.
pause
