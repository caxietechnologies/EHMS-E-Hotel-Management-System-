@echo off
REM ─────────────────────────────────────────────────────────────────────────────
REM  Elite BOT  –  Start the server (Windows)
REM  Double-click this file to launch Elite BOT
REM ─────────────────────────────────────────────────────────────────────────────

echo.
echo Starting Elite BOT Hotel Management System...
echo.

REM Check if node_modules exists
if not exist "node_modules\" (
    echo [INFO] First run detected - installing dependencies...
    call npm install
    echo.
)

echo ╔══════════════════════════════════════════════════╗
echo ║         Elite BOT  -  Starting...               ║
echo ║  Opening http://localhost:3000 in your browser   ║
echo ╚══════════════════════════════════════════════════╝
echo.

REM Open browser after a short delay
start "" timeout /t 3 /nobreak > nul & start "" "http://localhost:3000"

REM Start the server
npm start

pause
