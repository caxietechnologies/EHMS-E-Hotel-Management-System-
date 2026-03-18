@echo off
REM ─────────────────────────────────────────────────────────────────────────────
REM  Elite BOT  –  One-click setup for Windows
REM  Double-click this file, or run:  setup.bat
REM ─────────────────────────────────────────────────────────────────────────────

echo.
echo ╔══════════════════════════════════════════════════╗
echo ║          Elite BOT  -  Setup Script             ║
echo ╚══════════════════════════════════════════════════╝
echo.

REM Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js is not installed.
    echo         Please download and install from: https://nodejs.org
    echo         Choose the LTS version.
    pause
    exit /b 1
)

FOR /F "tokens=*" %%i IN ('node -v') DO SET NODE_VER=%%i
echo [OK] Node.js %NODE_VER% found

echo.
echo [INFO] Installing dependencies...
call npm install

if %ERRORLEVEL% neq 0 (
    echo [ERROR] npm install failed. Check your internet connection.
    pause
    exit /b 1
)

echo.
echo ╔══════════════════════════════════════════════════╗
echo ║   Setup complete!                                ║
echo ║                                                  ║
echo ║   To start:  double-click start.bat             ║
echo ║         OR:  npm start                           ║
echo ║                                                  ║
echo ║   Then open: http://localhost:3000               ║
echo ╚══════════════════════════════════════════════════╝
echo.
pause
