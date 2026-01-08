@echo off
setlocal
echo ========================================
echo   Starting ElectroMart (Robust Mode)
echo ========================================

:: 1. Ensure we are in the correct directory (where this file is)
cd /d "%~dp0"
echo Working Directory set to: %CD%

:: 2. Check if backend folder exists
if not exist "backend" (
    echo ERROR: 'backend' folder not found!
    echo Current dir: %CD%
    pause
    exit /b 1
)

:: 3. Open Frontend
echo.
echo 1. Opening Frontend in Browser...
if exist "index.html" (
    start index.html
) else (
    echo WARNING: index.html not found!
)

:: 4. Start Backend
echo.
echo 2. Starting Backend Server...
cd backend
if not exist "venv\Scripts\python.exe" (
    echo ERROR: Virtual environment python.exe not found!
    echo path checked: %CD%\venv\Scripts\python.exe
    pause
    exit /b 1
)

echo    Using Python: venv\Scripts\python.exe
echo    (Press Ctrl+C to stop the server)
echo.

venv\Scripts\python.exe manage.py runserver

if errorlevel 1 (
    echo.
    echo !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    echo   ERROR: Server failed to start!
    echo !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
    echo.
)

pause
