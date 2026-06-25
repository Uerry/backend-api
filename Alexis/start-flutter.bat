@echo off
REM Smart Convenience Store - Start Flutter Mobile App
REM Requires Flutter SDK and either Android emulator or connected device

echo.
echo ╔════════════════════════════════════════════════════╗
echo ║  Starting Flutter Mobile App                       ║
echo ║  Make sure Android emulator or device is connected ║
echo ╚════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0store_manage"

REM Check if Flutter is installed
flutter --version >nul 2>&1
if errorlevel 1 (
    echo Error: Flutter is not installed or not in PATH
    echo.
    echo Install Flutter from: https://flutter.dev/docs/get-started/install
    echo Then add Flutter bin to your system PATH
    pause
    exit /b 1
)

REM Get Flutter version
echo Flutter version:
flutter --version
echo.

REM Check for available devices
echo Looking for devices/emulators...
flutter devices

echo.
echo Ensure you have:
echo 1. Android emulator running (via Android Studio Device Manager)
echo    OR
echo 2. Physical device connected via USB
echo.

REM Get dependencies
echo.
echo Fetching dependencies...
call flutter pub get
if errorlevel 1 (
    echo Error: Failed to fetch dependencies
    pause
    exit /b 1
)

echo.
echo Starting app...
echo.
flutter run

pause
