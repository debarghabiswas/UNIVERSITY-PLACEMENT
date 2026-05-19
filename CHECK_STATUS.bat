@echo off
REM BwuCarrerHub Pre-Flight Checklist (Windows Batch)

setlocal enabledelayedexpansion

echo.
echo ======================================
echo   BwuCarrerHub Pre-Flight Checklist
echo ======================================
echo.

set /a checks_passed=0
set /a checks_failed=0

echo 1. Checking Required Tools...
echo ======================================

REM Check Node.js
node --version >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] Node.js is installed
    set /a checks_passed+=1
) else (
    echo [FAIL] Node.js is NOT installed
    set /a checks_failed+=1
)

REM Check pnpm
pnpm --version >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] pnpm is installed
    set /a checks_passed+=1
) else (
    echo [FAIL] pnpm is NOT installed (try: npm install -g pnpm)
    set /a checks_failed+=1
)

REM Check MongoDB
mongosh --version >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] MongoDB Shell is installed
    set /a checks_passed+=1
) else (
    echo [WARN] MongoDB Shell not found
    set /a checks_failed+=1
)

echo.
echo 2. Checking MongoDB Service...
echo ======================================

REM Try to connect to MongoDB
mongosh --eval "db.runCommand('ping')" >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] MongoDB is running
    set /a checks_passed+=1
) else (
    echo [WARN] MongoDB may not be running
    echo        Start it: mongod --dbpath "C:\data\db"
    set /a checks_failed+=1
)

echo.
echo 3. Checking Project Structure...
echo ======================================

if exist "app-server\" (
    echo [OK] Backend folder exists
    set /a checks_passed+=1
) else (
    echo [FAIL] Backend folder missing
    set /a checks_failed+=1
)

if exist "careersathi-spark\" (
    echo [OK] Frontend folder exists
    set /a checks_passed+=1
) else (
    echo [FAIL] Frontend folder missing
    set /a checks_failed+=1
)

if exist "app-server\.env" (
    echo [OK] Backend .env file exists
    set /a checks_passed+=1
) else (
    echo [FAIL] Backend .env missing
    set /a checks_failed+=1
)

if exist "careersathi-spark\.env" (
    echo [OK] Frontend .env file exists
    set /a checks_passed+=1
) else (
    echo [FAIL] Frontend .env missing
    set /a checks_failed+=1
)

echo.
echo 4. Checking Dependencies...
echo ======================================

if exist "app-server\node_modules\" (
    echo [OK] Backend dependencies installed
    set /a checks_passed+=1
) else (
    echo [WARN] Backend dependencies not installed
    echo        Run: cd app-server ^&^& pnpm install
    set /a checks_failed+=1
)

if exist "careersathi-spark\node_modules\" (
    echo [OK] Frontend dependencies installed
    set /a checks_passed+=1
) else (
    echo [WARN] Frontend dependencies not installed
    echo        Run: cd careersathi-spark ^&^& pnpm install
    set /a checks_failed+=1
)

echo.
echo 5. Checking Environment Variables...
echo ======================================

findstr /M "mongodb://localhost:27017" app-server\.env >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] Backend MongoDB: Configured for Local
    set /a checks_passed+=1
) else (
    echo [FAIL] Backend MongoDB not configured
    set /a checks_failed+=1
)

findstr /M "http://localhost:5000" careersathi-spark\.env >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] Frontend API URL: Correct
    set /a checks_passed+=1
) else (
    echo [FAIL] Frontend API URL not configured
    set /a checks_failed+=1
)

echo.
echo 6. Checking Ports...
echo ======================================

netstat -ano | findstr :5000 >nul 2>&1
if errorlevel 1 (
    echo [OK] Port 5000 is available
    set /a checks_passed+=1
) else (
    echo [WARN] Port 5000 might be in use
    set /a checks_failed+=1
)

netstat -ano | findstr :5173 >nul 2>&1
if errorlevel 1 (
    echo [OK] Port 5173 is available
    set /a checks_passed+=1
) else (
    echo [WARN] Port 5173 might be in use
    set /a checks_failed+=1
)

netstat -ano | findstr :27017 >nul 2>&1
if !errorlevel! equ 0 (
    echo [OK] Port 27017 (MongoDB) is listening
    set /a checks_passed+=1
) else (
    echo [WARN] Port 27017 (MongoDB) may not be available
    set /a checks_failed+=1
)

echo.
echo ======================================
echo   Summary
echo ======================================
echo Checks Passed: %checks_passed%
echo Checks Failed: %checks_failed%
echo.

if %checks_failed% equ 0 (
    echo SUCCESS! All checks passed. You're ready to start.
    echo.
    echo Next Steps:
    echo 1. Run: START_PROJECT.bat
    echo    OR
    echo 2. Manual start in two terminals:
    echo    - Terminal 1: cd app-server ^&^& pnpm dev
    echo    - Terminal 2: cd careersathi-spark ^&^& pnpm dev
) else (
    echo WARNING: Some checks failed. Fix issues above before starting.
)

echo.
pause
