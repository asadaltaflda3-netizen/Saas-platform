@echo off
title Multi-Tenant SaaS Platform - Quick Start
color 0A

echo.
echo ========================================
echo    🚀 MULTI-TENANT SAAS PLATFORM
echo ========================================
echo.
echo  📋 QUICK START GUIDE
echo ========================================
echo.
echo  Choose your setup option:
echo.
echo  1. Automated Setup (Recommended)
echo 2. Manual Setup
echo 3. View Demo
echo 4. Exit
echo.
echo ========================================
set /p choice=

:menu
if "%choice%"=="" set choice=1
if "%choice%"=="1" goto automated
if "%choice%"=="2" goto manual
if "%choice%"=="3" goto demo
if "%choice%"=="4" goto end

:automated
echo.
echo 🔧 Starting automated setup...
echo.
echo  This will:
echo  ✓ Set execution policy
echo  ✓ Install dependencies
echo  ✓ Configure environment
echo  ✓ Start development servers
echo.
echo  Press any key to continue...
pause >nul
call powershell -ExecutionPolicy Bypass -File "%~dp0\setup.ps1"
goto end

:manual
echo.
echo 📚 Manual Setup Instructions:
echo.
echo  1. Open PowerShell as Administrator
echo 2. Run: Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
echo 3. Run: npm install
echo 4. Run: npm run dev
echo.
echo  Press any key to return to menu...
pause >nul
goto menu

:demo
echo.
echo 🎨 Opening Professional Demo...
echo.
echo  Opening demo-enhanced.html in your default browser...
echo.
echo  Press any key to return to menu...
start "" "c:\Users\dell\OneDrive\Desktop\SaaS platform\Saas platform\demo-enhanced.html"
goto menu

:end
echo.
echo ✅ Setup Complete!
echo.
echo  Your platform is ready for development.
echo.
echo  Frontend: http://localhost:5173
echo  Backend:  http://localhost:3001
echo  Demo: Open in browser
echo.
echo  ========================================
echo.
pause >nul
goto menu
