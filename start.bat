@echo off
REM ─────────────────────────────────────────────────────────────────────────────
REM  Elite BOT  –  Start the server (Windows)
REM  Double-click this file to launch Elite BOT
REM ─────────────────────────────────────────────────────────────────────────────

echo.
echo Starting Elite BOT Hotel Management System...
echo.

set "BACKEND_DIR=src\backend"

if not exist "%BACKEND_DIR%\" (
    echo [ERROR] Backend directory not found at %BACKEND_DIR%
    pause
    exit /b 1
)

echo ╔══════════════════════════════════════════════════╗
echo ║         Elite BOT  -  Starting...                ║
echo ║  Opening http://localhost:5175 in your browser   ║
echo ╚══════════════════════════════════════════════════╝
echo.

REM Open browser after a short delay
start "" timeout /t 3 /nobreak > nul & start "" "http://localhost:5175"

REM Install deps if needed
if not exist "node_modules\" (
    echo [INFO] First run detected - installing frontend dependencies...
    call npm install
    echo.
)
if not exist "%BACKEND_DIR%\node_modules\" (
    echo [INFO] First run detected - installing backend dependencies...
    pushd "%BACKEND_DIR%"
    call npm install
    popd
    echo.
)

REM Start frontend + backend (dev)
npm run dev

pause
