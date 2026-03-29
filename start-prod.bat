@echo off
REM Elite BOT — build frontend + serve API + static (port 3001)
echo.
echo Building and starting production server (http://localhost:3001^)...
echo.
call npm run start:prod
pause
