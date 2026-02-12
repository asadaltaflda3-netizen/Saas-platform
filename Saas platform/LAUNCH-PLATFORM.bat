@echo off
title 🚀 Launch Multi-Tenant SaaS Platform
color 0A

echo.
echo ╔════════════════════════════════════════════════════════════════════╗
echo ║                    🚀 MULTI-TENANT SAAS PLATFORM LAUNCHER                    ║
echo ╚═══════════════════════════════════════════════════════════════════╝
echo.

echo 🎯 Choose Launch Option:
echo.
echo    1. 🚀 Quick Start (Recommended)
echo    2. 🧰 Automated Setup
echo    3. 🎨 View Professional Demo
echo    4. 🛠️ Development Tools
echo    5. 📚 Documentation
echo    6. 🧹 Clean & Reset
echo    7. ❌ Exit
echo.

set /p choice=
if "%choice%"=="" set choice=1

:menu
if "%choice%"=="1" goto quickstart
if "%choice%"=="2" goto setup
if "%choice%"=="3" goto demo
if "%choice%"=="4" goto tools
if "%choice%"=="5" goto docs
if "%choice%"=="6" goto clean
if "%choice%"=="7" goto exit

:quickstart
echo.
echo 🚀 Starting Quick Start...
echo.
echo This will:
echo ✓ Check prerequisites
echo ✓ Install dependencies  
echo ✓ Start development servers
echo ✓ Open browser to application
echo.
echo Press any key to continue...
pause >nul
call powershell -ExecutionPolicy Bypass -File "npm install && npm run dev"
goto menu

:setup
echo.
echo 🧰 Starting Automated Setup...
echo.
echo This will:
echo ✓ Set execution policy
echo ✓ Create environment file
echo ✓ Install all dependencies
echo ✓ Configure database
echo ✓ Start services
echo.
echo Press any key to continue...
pause >nul
call powershell -ExecutionPolicy Bypass -File ".\setup.ps1"
goto menu

:demo
echo.
echo 🎨 Launching Professional Demo...
echo.
echo Opening enhanced demo in your default browser...
echo.
echo Features to explore:
echo • Interactive dashboard showcase
echo • Version control demonstration
echo • Professional UI components
echo • Animated statistics
echo.
if exist "demo-enhanced.html" (
    start "" "demo-enhanced.html"
    echo ✅ Demo launched successfully!
) else (
    echo ❌ Demo file not found
    echo Opening browser to localhost:5173...
    start http://localhost:5173
)
echo.
echo Press any key to return to menu...
pause >nul
goto menu

:tools
echo.
echo 🛠️ Development Tools Menu:
echo.
echo 1. 📊 View Application Status
echo 2. 📝 View Logs
echo 3. 🗄️ Database Operations
echo 4. 🧹 Clean Project
echo 5. 🔧 Environment Configuration
echo 6. ⚙️ Package Management
echo 7. 📈 Performance Monitor
echo 8. 🔙 Back to Main Menu
echo.
set /p toolchoice=
if "%toolchoice%"=="" set toolchoice=1

:tools_menu
if "%toolchoice%"=="1" goto status
if "%toolchoice%"=="2" goto logs
if "%toolchoice%"=="3" goto database
if "%toolchoice%"=="4" goto clean
if "%toolchoice%"=="5" goto env
if "%toolchoice%"=="6" goto packages
if "%toolchoice%"=="7" goto monitor
if "%toolchoice%"=="8" goto menu

:status
echo.
echo 📊 Application Status Check
echo ══════════════════════════════════════════════════════════════
echo.
echo Checking services...
echo.
netstat -ano | findstr :5173 >nul 2>&1 && echo ✅ Frontend running on port 5173 || echo ❌ Frontend not running
netstat -ano | findstr :3001 >nul 2>&1 && echo ✅ Backend running on port 3001 || echo ❌ Backend not running
echo.
echo Checking processes...
tasklist | findstr node.exe >nul 2>&1 && echo ✅ Node.js processes running || echo ❌ No Node.js processes
echo.
echo ══════════════════════════════════════════════════════════════
echo.
echo Press any key to continue...
pause >nul
goto tools_menu

:logs
echo.
echo 📝 Recent Logs
echo ════════════════════════════════════════════════════════════
echo.
if exist "logs\server.log" (
    echo 📄 Server Logs (last 20 lines):
    echo ----------------------------------------
    powershell "Get-Content 'logs\server.log' | Select-Object -Last 20"
    echo ----------------------------------------
) else (
    echo ❌ No log files found
)
echo.
echo Press any key to continue...
pause >nul
goto tools_menu

:database
echo.
echo 🗄️ Database Operations
echo ══════════════════════════════════════════════════════════
echo.
echo 1. 📊 Check Database Status
echo 2. 🗄️ Setup Database
echo 3. 🔄 Reset Database
echo 4. 💾 Backup Database
echo 5. 📥 Restore Database
echo 6. 🔙 Back to Tools Menu
echo.
set /p dbchoice=
if "%dbchoice%"=="" set dbchoice=1

:db_menu
if "%dbchoice%"=="1" goto db_status
if "%dbchoice%"=="2" goto db_setup
if "%dbchoice%"=="3" goto db_reset
if "%dbchoice%"=="4" goto db_backup
if "%dbchoice%"=="5" goto db_restore
if "%dbchoice%"=="6" goto tools_menu

:db_status
echo.
echo 📊 Checking database connection...
echo.
powershell -Command "try { psql -h localhost -U postgres -d saas_platform -c 'SELECT 1;' -q; Write-Host '✅ Database connected' -ForegroundColor Green } catch { Write-Host '❌ Database connection failed' -ForegroundColor Red }" -NoProfile
echo.
echo Press any key to continue...
pause >nul
goto db_menu

:db_setup
echo.
echo 🗄️ Setting up database...
echo.
npm run db:setup
echo.
echo Press any key to continue...
pause >nul
goto db_menu

:db_reset
echo.
echo 🔄 Resetting database...
echo ⚠️ This will delete all data!
set /p confirm=Are you sure? (y/N): 
if /i "%confirm%"=="y" (
    npm run db:reset
    echo ✅ Database reset complete
) else (
    echo ❌ Operation cancelled
)
echo.
echo Press any key to continue...
pause >nul
goto db_menu

:db_backup
echo.
echo 💾 Creating database backup...
echo.
npm run db:backup
echo.
echo Press any key to continue...
pause >nul
goto db_menu

:db_restore
echo.
echo 📥 Restoring database from backup...
echo.
echo ⚠️ This will overwrite current data!
set /p confirm=Are you sure? (y/N): 
if /i "%confirm%"=="y" (
    npm run db:restore
    echo ✅ Database restore complete
) else (
    echo ❌ Operation cancelled
)
echo.
echo Press any key to continue...
pause >nul
goto db_menu

:clean
echo.
echo 🧹 Clean & Reset Options
echo ══════════════════════════════════════════════════════════
echo.
echo 1. 🗑️ Clean node_modules
echo 2. 🗑️ Clean build artifacts
echo 3. 🗑️ Clean logs
echo 4. 🗑️ Full clean (all above)
echo 5. 🔄 Fresh install (clean + reinstall)
echo 6. 🔙 Back to Main Menu
echo.
set /p cleanchoice=
if "%cleanchoice%"=="" set cleanchoice=1

:clean_menu
if "%cleanchoice%"=="1" goto clean_modules
if "%cleanchoice%"=="2" goto clean_build
if "%cleanchoice%"=="3" goto clean_logs
if "%cleanchoice%"=="4" goto clean_all
if "%cleanchoice%"=="5" goto clean_fresh
if "%cleanchoice%"=="6" goto menu

:clean_modules
echo.
echo 🗑️ Cleaning node_modules...
rmdir /s /q node_modules
echo ✅ node_modules cleaned
echo.
echo Press any key to continue...
pause >nul
goto clean_menu

:clean_build
echo.
echo 🗑️ Cleaning build artifacts...
rmdir /s /q dist build
echo ✅ Build artifacts cleaned
echo.
echo Press any key to continue...
pause >nul
goto clean_menu

:clean_logs
echo.
echo 🗑️ Cleaning logs...
rmdir /s /q logs
echo ✅ Logs cleaned
echo.
echo Press any key to continue...
pause >nul
goto clean_menu

:clean_all
echo.
echo 🗑️ Full clean in progress...
rmdir /s /q node_modules dist build logs
echo ✅ Full clean complete
echo.
echo Press any key to continue...
pause >nul
goto clean_menu

:clean_fresh
echo.
echo 🔄 Fresh install (clean + reinstall)...
rmdir /s /q node_modules dist build logs
echo Installing fresh dependencies...
call npm install
echo ✅ Fresh install complete
echo.
echo Press any key to continue...
pause >nul
goto clean_menu

:env
echo.
echo 🔧 Environment Configuration
echo ════════════════════════════════════════════════════════════
echo.
if exist ".env" (
    echo ✅ .env file exists
    echo 📄 Current configuration:
    powershell "Get-Content '.env' | Select-Object -First 10"
) else (
    echo ❌ .env file not found
    echo 📝 Creating from template...
    if exist ".env.example" (
        copy ".env.example" ".env"
        echo ✅ .env created from template
    ) else (
        echo ❌ .env.example not found
    )
)
echo.
echo Press any key to continue...
pause >nul
goto tools_menu

:packages
echo.
echo ⚙️ Package Management
echo ══════════════════════════════════════════════════════════════
echo.
echo 1. 📦 List installed packages
echo 2. 📦 Check for updates
echo 3. 📦 Install specific package
echo 4. 📦 Update packages
echo 5. 📦 Audit packages
echo 6. 🔙 Back to Tools Menu
echo.
set /p pkgchoice=
if "%pkgchoice%"=="" set pkgchoice=1

:pkg_menu
if "%pkgchoice%"=="1" goto pkg_list
if "%pkgchoice%"=="2" goto pkg_check
if "%pkgchoice%"=="3" goto pkg_install
if "%pkgchoice%"=="4" goto pkg_update
if "%pkgchoice%"=="5" goto pkg_audit
if "%pkgchoice%"=="6" goto tools_menu

:pkg_list
echo.
echo 📦 Installed packages:
npm list --depth=0
echo.
echo Press any key to continue...
pause >nul
goto pkg_menu

:pkg_check
echo.
echo 📦 Checking for package updates...
npm outdated
echo.
echo Press any key to continue...
pause >nul
goto pkg_menu

:pkg_install
echo.
echo 📦 Install package:
set /p packagename=Enter package name: 
npm install %packagename%
echo.
echo Press any key to continue...
pause >nul
goto pkg_menu

:pkg_update
echo.
echo 📦 Updating packages...
npm update
echo.
echo Press any key to continue...
pause >nul
goto pkg_menu

:pkg_audit
echo.
echo 📦 Auditing packages for security issues...
npm audit
echo.
echo Press any key to continue...
pause >nul
goto pkg_menu

:monitor
echo.
echo 📈 Performance Monitor
echo ══════════════════════════════════════════════════════════════
echo.
echo Monitoring system resources...
echo.
echo 🖥️ CPU Usage:
wmic cpu get loadpercentage /value
echo.
echo 💾 Memory Usage:
wmic OS get TotalVisibleMemorySize,FreePhysicalMemory /format:table
echo.
echo 💿 Disk Usage:
wmic logicaldisk get size,freespace /format:table
echo.
echo 🌐 Network Status:
ping -n 1 localhost | find "TTL="
echo.
echo Press any key to continue...
pause >nul
goto tools_menu

:docs
echo.
echo 📚 Documentation
echo ══════════════════════════════════════════════════════════════════
echo.
echo 1. 📖 View README
echo 2. 🚀 View Setup Guide
echo 3. 📋 View API Documentation
echo 4. 🎨 View Component Documentation
echo 5. 🔧 View Troubleshooting Guide
echo 6. 🔙 Back to Main Menu
echo.
set /p docschoice=
if "%docschoice%"=="" set docschoice=1

:docs_menu
if "%docschoice%"=="1" goto docs_readme
if "%docschoice%"=="2" goto docs_setup
if "%docschoice%"=="3" goto docs_api
if "%docschoice%"=="4" goto docs_components
if "%docschoice%"=="5" goto docs_troubleshoot
if "%docschoice%"=="6" goto menu

:docs_readme
echo.
echo 📖 Opening README.md...
if exist "README.md" (
    start "" "README.md"
    echo ✅ README.md opened
) else (
    echo ❌ README.md not found
)
echo.
echo Press any key to continue...
pause >nul
goto docs_menu

:docs_setup
echo.
echo 🚀 Opening Setup Guide...
if exist "README-SETUP.md" (
    start "" "README-SETUP.md"
    echo ✅ Setup guide opened
) else (
    echo ❌ Setup guide not found
)
echo.
echo Press any key to continue...
pause >nul
goto docs_menu

:docs_api
echo.
echo 📋 Opening API Documentation...
echo Opening browser to API docs...
start http://localhost:3001/api-docs
echo.
echo Press any key to continue...
pause >nul
goto docs_menu

:docs_components
echo.
echo 🎨 Opening Component Documentation...
echo Opening browser to component docs...
start http://localhost:5173/components
echo.
echo Press any key to continue...
pause >nul
goto docs_menu

:docs_troubleshoot
echo.
echo 🔧 Opening Troubleshooting Guide...
if exist "README-SETUP.md" (
    start "" "README-SETUP.md#troubleshooting"
    echo ✅ Troubleshooting guide opened
) else (
    echo ❌ Troubleshooting guide not found
)
echo.
echo Press any key to continue...
pause >nul
goto docs_menu

:exit
echo.
echo 🎉 Thank you for using Multi-Tenant SaaS Platform!
echo.
echo Your enterprise-grade platform is ready for development.
echo.
echo Access points:
echo • Frontend: http://localhost:5173
echo • Backend:  http://localhost:3001
echo • Demo:     demo-enhanced.html
echo.
echo Press any key to exit...
pause >nul
exit
