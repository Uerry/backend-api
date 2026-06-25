@echo off
REM Smart Convenience Store - Startup Script for Windows
REM This script starts all services: Backend API, Web Admin, Flutter App

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  Smart Convenience Store - Multi-Service Launcher          ║
echo ║  Backend API + Web Admin + Flutter Mobile App              ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Get the directory where this script is located
cd /d "%~dp0"

REM Colors for output
set "SUCCESS=[SUCCESS]"
set "ERROR=[ERROR]"
set "INFO=[INFO]"

echo %INFO% Starting all services...
echo.

REM ==================== Start Backend API ====================
echo %INFO% 1/3 Starting Backend API on port 5000...
cd backend_api

REM Check if node_modules exists
if not exist "node_modules" (
    echo %INFO% Installing backend dependencies...
    call npm install
    if errorlevel 1 (
        echo %ERROR% Failed to install backend dependencies
        pause
        exit /b 1
    )
)

REM Start backend in a new window
start "Smart Store Backend API" cmd /k "echo. && npm start && pause"
timeout /t 3 /nobreak

REM ==================== Start Web Admin ====================
echo %INFO% 2/3 Starting Web Admin on port 5173...
cd ..\web_admin

REM Check if node_modules exists
if not exist "node_modules" (
    echo %INFO% Installing web admin dependencies...
    call npm install
    if errorlevel 1 (
        echo %ERROR% Failed to install web admin dependencies
        pause
        exit /b 1
    )
)

REM Start web admin in a new window
start "Smart Store Web Admin" cmd /k "echo. && npm run dev && pause"
timeout /t 3 /nobreak

REM ==================== Flutter App ====================
echo %INFO% 3/3 Starting Flutter App...
cd ..\store_manage

REM Check if Flutter is installed
flutter --version >nul 2>&1
if errorlevel 1 (
    echo %ERROR% Flutter is not installed or not in PATH
    echo. Please install Flutter from: https://flutter.dev/docs/get-started/install
    pause
    exit /b 1
)

REM Get available devices
echo %INFO% Detecting available devices/emulators...
for /f "tokens=1" %%A in ('flutter devices ^| findstr /V "devices" ^| findstr /V "----"') do (
    set FIRST_DEVICE=%%A
    goto :start_flutter
)

:start_flutter
if "%FIRST_DEVICE%"=="" (
    echo %INFO% No devices/emulators running. Please start an Android emulator or connect a device.
    echo.
    echo Options:
    echo 1. Start Android Emulator:
    echo    - Open Android Studio ^> Device Manager ^> Create/Select Emulator ^> Play
    echo 2. Or connect a physical device via USB
    echo.
    pause
    exit /b 1
)

REM Start Flutter app in a new window
start "Smart Store Flutter App" cmd /k "echo. && flutter run && pause"

echo.
echo %SUCCESS% All services are starting!
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  Services Status:                                          ║
echo ║  - Backend API:   http://localhost:5000                    ║
echo ║  - Web Admin:     http://localhost:5173                    ║
echo ║  - Flutter App:   Running on device/emulator               ║
echo ║  - Firebase:      Connected (Cloud)                        ║
echo ║                                                            ║
echo ║  Test Endpoints:                                           ║
echo ║  - Backend:  curl http://localhost:5000                    ║
echo ║  - Products: curl http://localhost:5000/api/products       ║
echo ║  - Orders:   curl http://localhost:5000/api/orders         ║
echo ║                                                            ║
echo ║  Troubleshooting:                                          ║
echo ║  - Backend: Check .env Firebase credentials                ║
echo ║  - Web: Check browser console (F12) for errors             ║
echo ║  - Flutter: Check 'flutter logs' output                    ║
echo ║                                                            ║
echo ║  Press Ctrl+C in any window to stop that service           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

pause
