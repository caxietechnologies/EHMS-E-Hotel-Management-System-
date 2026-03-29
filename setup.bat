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

set "BACKEND_DIR=src\backend"
if not exist "%BACKEND_DIR%\" (
    echo [ERROR] Backend directory not found at %BACKEND_DIR%
    pause
    exit /b 1
)

echo.
echo [INFO] Installing frontend dependencies...
call npm install

if %ERRORLEVEL% neq 0 (
    echo [ERROR] npm install failed. Check your internet connection.
    pause
    exit /b 1
)

pushd "%BACKEND_DIR%"
echo.
echo [INFO] Installing backend dependencies...
call npm install

if %ERRORLEVEL% neq 0 (
    echo [ERROR] backend npm install failed. Check your internet connection.
    popd
    pause
    exit /b 1
)
popd

echo.
echo ╔══════════════════════════════════════════════════╗
echo ║   Setup complete!                                ║
echo ║                                                  ║
echo ║   To start:  double-click start.bat             ║
echo ║         OR:  npm run dev                         ║
echo ║                                                  ║
echo ║   Frontend: http://localhost:5175                ║
echo ║   Backend : http://localhost:3001                ║
echo ╚══════════════════════════════════════════════════╝
echo.
pause
