@echo off
REM Smart Convenience Store - Start Web Admin Only
REM Runs on port 5173

echo.
echo ╔═══════════════════════════════════════════════╗
echo ║  Starting Web Admin Panel                     ║
echo ║  Port: 5173                                   ║
echo ║  URL: http://localhost:5173                   ║
echo ╚═══════════════════════════════════════════════╝
echo.

cd /d "%~dp0web_admin"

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

echo Starting development server...
npm run dev
pause
