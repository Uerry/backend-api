@echo off
REM Smart Convenience Store - Start Backend API Only
REM Runs on port 5000

echo.
echo ╔═══════════════════════════════════════════════╗
echo ║  Starting Backend API Server                  ║
echo ║  Port: 5000                                   ║
echo ║  URL: http://localhost:5000                   ║
echo ╚═══════════════════════════════════════════════╝
echo.

cd /d "%~dp0backend_api"

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Error: Failed to install dependencies
        pause
        exit /b 1
    )
)

REM Check .env file
if not exist ".env" (
    echo Error: .env file not found!
    echo Please create .env file with Firebase credentials
    echo See INTEGRATION_GUIDE.md for instructions
    pause
    exit /b 1
)

echo Starting server...
npm start
pause
