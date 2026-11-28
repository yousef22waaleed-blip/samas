@echo off
setlocal EnableExtensions
title SAMAS — Smart Airport Automation

cd /d "%~dp0"

echo.
echo ========================================================
echo   SAMAS - AI-Driven Smart Airport Management System
echo ========================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    for /d %%D in ("%LOCALAPPDATA%\node-portable\node-*") do (
        if exist "%%~fD\node.exe" set "PATH=%%~fD;%PATH%"
    )
)

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed on this computer.
    echo.
    echo Please install Node.js LTS ^(v22.12+^) from:
    echo   https://nodejs.org/
    echo.
    echo Or run in PowerShell:
    echo   winget install -e --id OpenJS.NodeJS.LTS
    echo.
    echo After installing, double-click start.bat again.
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%V in ('node -v') do set "NODE_VER=%%V"
echo [OK] Found Node.js %NODE_VER%

node -e "const [maj,min]=process.versions.node.split('.').map(Number); if(maj<22||(maj===22&&min<12)) process.exit(1)"
if errorlevel 1 (
    echo.
    echo [WARNING] SAMAS requires Node.js v22.12.0 or newer ^(found %NODE_VER%^).
    echo Please update Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo.
    echo [1/2] Installing dependencies ^(first run only^)...
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed. Check your internet connection and try again.
        pause
        exit /b 1
    )
) else (
    echo [1/2] Dependencies already installed.
)

echo.
echo [2/2] Starting SAMAS and opening your browser...
echo       Press Ctrl+C to stop the server.
echo.
call npm run dev
if errorlevel 1 (
    echo.
    echo [ERROR] Server exited with an error.
    pause
    exit /b 1
)
