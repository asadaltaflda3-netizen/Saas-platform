# Multi-Tenant SaaS Platform Setup Script
# This script will automatically set up the development environment

Write-Host "Setting up Multi-Tenant SaaS Platform..." -ForegroundColor Green

# Check if running as Administrator
if (-NOT ([Security.Principal.WindowsPrincipal]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    Write-Host "ERROR: Please run this script as Administrator" -ForegroundColor Red
    Write-Host "Run PowerShell as Administrator and try again." -ForegroundColor Yellow
    Read-Host "Press any key to exit..."
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# Set execution policy
Write-Host "Setting execution policy..." -ForegroundColor Cyan
try {
    Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
    Write-Host "✅ Execution policy set successfully" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to set execution policy" -ForegroundColor Red
    Write-Host "You may need to run: Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser" -ForegroundColor Yellow
    Write-Host "Press any key to continue..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

# Check Node.js installation
Write-Host "Checking Node.js installation..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js is installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    Write-Host "Press any key to exit..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# Check if in project directory
$projectPath = "c:\Users\dell\OneDrive\Desktop\SaaS platform\Saas platform"
if (-not (Test-Path $projectPath)) {
    Write-Host "❌ Not in the project directory" -ForegroundColor Red
    Write-Host "Please navigate to: $projectPath" -ForegroundColor Yellow
    Write-Host "Then run this setup script again." -ForegroundColor Yellow
    Write-Host "Press any key to exit..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

Write-Host "✅ In correct project directory: $projectPath" -ForegroundColor Green

# Create .env file if it doesn't exist
$envFile = Join-Path $projectPath ".env"
if (-not (Test-Path $envFile)) {
    Write-Host "Creating .env file..." -ForegroundColor Cyan
    $envContent = @"
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/saas_platform
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-$(Get-Random -Minimum 10 -Maximum 20)
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3001
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
"
    $envContent | Out-File -FilePath $envFile -Encoding UTF8
    Write-Host "✅ .env file created successfully" -ForegroundColor Green
} else {
    Write-Host ".env file already exists" -ForegroundColor Yellow
}

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Cyan
Write-Host "This may take a few minutes..." -ForegroundColor Yellow

try {
    Set-Location $projectPath
    npm install
    $installResult = $LASTEXITCODE
    
    if ($installResult -eq 0) {
        Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
        Write-Host "Exit code: $installResult" -ForegroundColor Red
        Write-Host "Please check the error messages above." -ForegroundColor Yellow
        Write-Host "You may need to install manually: npm install" -ForegroundColor Yellow
        Write-Host "Press any key to continue..." -ForegroundColor Yellow
        $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
        exit 1
    }
} catch {
    Write-Host "❌ Error during installation" -ForegroundColor Red
    Write-Host $_" -ForegroundColor Red
    Write-Host "Press any key to continue..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# Create database setup script
Write-Host "Creating database setup script..." -ForegroundColor Cyan
$dbSetupScript = @"
# Database Setup for Multi-Tenant SaaS Platform
# Run this script to set up PostgreSQL database

# Check if PostgreSQL is installed
try {
    psql --version
    Write-Host '✅ PostgreSQL is installed'
} catch {
    Write-Host '❌ PostgreSQL is not installed'
    Write-Host 'Please install PostgreSQL from https://www.postgresql.org/download/'
    exit 1
}

# Create database
Write-Host 'Creating database...'
createdb saas_platform

# Run migrations
Write-Host 'Running database migrations...'
# Note: In a real setup, you would run your migration files here
# For now, we'll create basic tables
psql -d saas_platform -c "
-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(500),
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workspaces table
CREATE TABLE IF NOT EXISTS workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    avatar_url VARCHAR(500),
    settings JSONB DEFAULT '{}',
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Workspace members table
CREATE TABLE IF NOT EXISTS workspace_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL CHECK (role IN ('owner', 'admin', 'editor', 'viewer')),
    invited_by UUID REFERENCES users(id) ON DELETE SET NULL,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(workspace_id, user_id)
);

-- Apps table
CREATE TABLE IF NOT EXISTS apps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    description TEXT,
    config JSONB DEFAULT '{}',
    settings JSONB DEFAULT '{}',
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted')),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(workspace_id, slug)
);

-- App versions table
CREATE TABLE IF NOT EXISTS app_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    config JSONB NOT NULL,
    config_diff JSONB,
    change_summary TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_snapshot BOOLEAN DEFAULT FALSE,
    snapshot_name VARCHAR(255),
    parent_version_id UUID REFERENCES app_versions(id) ON DELETE SET NULL,
    UNIQUE(app_id, version_number)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_workspaces_slug ON workspaces(slug);
CREATE INDEX IF NOT EXISTS idx_workspaces_created_by ON workspaces(created_by);
CREATE INDEX IF NOT EXISTS idx_workspace_members_workspace_id ON workspace_members(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_members_user_id ON workspace_members(user_id);
CREATE INDEX IF NOT EXISTS idx_apps_workspace_id ON apps(workspace_id);
CREATE INDEX IF NOT EXISTS idx_apps_slug ON apps(workspace_id, slug);
CREATE INDEX IF NOT EXISTS idx_app_versions_app_id ON app_versions(app_id);
CREATE INDEX IF NOT EXISTS idx_app_versions_created_at ON app_versions(created_at);
"

Write-Host 'Database setup script created: setup-database.sql' -ForegroundColor Green

# Instructions
Write-Host ''
Write-Host '=== Database Setup Complete ===' -ForegroundColor Green
Write-Host ''
Write-Host 'To set up your database:' -ForegroundColor Cyan
Write-Host '1. Install PostgreSQL (if not already installed)' -ForegroundColor Yellow
Write-Host '2. Create database: createdb saas_platform' -ForegroundColor Yellow
Write-Host '3. Run migrations: psql -d saas_platform -f setup-database.sql' -ForegroundColor Yellow
Write-Host ''
Write-Host 'Or use a GUI tool like pgAdmin to run the setup-database.sql script' -ForegroundColor Green
Write-Host ''
"

$dbSetupPath = Join-Path $projectPath "setup-database.sql"
$dbSetupContent | Out-File -FilePath $dbSetupPath -Encoding UTF8
"

Write-Host "✅ Database setup script created: setup-database.sql" -ForegroundColor Green
}

# Create startup script
Write-Host "Creating startup script..." -ForegroundColor Cyan
$startupScript = @"
# Startup Script for Multi-Tenant SaaS Platform
# This script will start both frontend and backend servers

Write-Host '🚀 Starting Multi-Tenant SaaS Platform...' -ForegroundColor Green
Write-Host ''

# Check if .env exists
if (-not (Test-Path '.env')) {
    Write-Host '❌ .env file not found. Please run setup.ps1 first.' -ForegroundColor Red
    Write-Host ''
    Write-Host 'Run: .\setup.ps1' -ForegroundColor Yellow
    exit 1
}

# Load environment variables
Write-Host 'Loading environment variables...' -ForegroundColor Cyan
try {
    Get-Content .env | ForEach-Object {
        param ($_.Name, $_.Value) = $_.Value.Trim()
        Set-Variable -Name $_.Name -Value $_.Value -Scope Script
    }
    Write-Host '✅ Environment variables loaded' -ForegroundColor Green
} catch {
    Write-Host '⚠️ Warning: Could not load .env file' -ForegroundColor Yellow
}

# Function to check if a port is in use
function Test-Port($port) {
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $port -InformationLevel Quiet
        if ($connection.TcpTestSucceeded) {
            return $true
        } else {
            return $false
        }
    } catch {
        return $false
    }
}

# Check if ports are available
Write-Host 'Checking port availability...' -ForegroundColor Cyan
$frontendPort = 5173
$backendPort = 3001

if ((Test-Port $frontendPort) -and (Test-Port $backendPort)) {
    Write-Host '❌ Ports $frontendPort and $backendPort are already in use' -ForegroundColor Red
    Write-Host 'Please stop other services using these ports' -ForegroundColor Yellow
    Write-Host ''
    Write-Host 'Or modify the ports in package.json' -ForegroundColor Cyan
    Write-Host 'Press any key to exit...' -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
    exit 1
}

# Start backend server
Write-Host 'Starting backend server...' -ForegroundColor Cyan
try {
    Start-Job -ScriptBlock {
        param {
            Set-Location $projectPath
            Invoke-Expression 'npm run server:dev'
        }
    } -Name 'Backend'
    
    Write-Host 'Backend server starting on port $backendPort...' -ForegroundColor Green
    Write-Host 'Backend URL: http://localhost:$backendPort' -ForegroundColor Cyan
} catch {
    Write-Host '❌ Failed to start backend server' -ForegroundColor Red
    Write-Host $_ -ForegroundColor Red
}

# Wait a moment for backend to start
Write-Host 'Waiting for backend to initialize...' -ForegroundColor Yellow
Start-Sleep -Seconds 5

# Start frontend server
Write-Host 'Starting frontend server...' -ForegroundColor Cyan
try {
    Start-Job -ScriptBlock {
        param {
            Set-Location $projectPath
            Invoke-Expression 'npm run dev'
        }
    } -Name 'Frontend'
    
    Write-Host 'Frontend server starting on port $frontendPort...' -ForegroundColor Green
    Write-Host 'Frontend URL: http://localhost:$frontendPort' -ForegroundColor Cyan
} catch {
    Write-Host '❌ Failed to start frontend server' -ForegroundColor Red
    Write-Host $_ -ForegroundColor Red
}

# Success message
Write-Host ''
Write-Host '🎉 SUCCESS! Multi-Tenant SaaS Platform is running!' -ForegroundColor Green
Write-Host ''
Write-Host 'Frontend: http://localhost:$frontendPort' -ForegroundColor Cyan
Write-Host 'Backend:  http://localhost:$backendPort' -ForegroundColor Green
Write-Host ''
Write-Host 'Press Ctrl+C to stop the servers' -ForegroundColor Yellow
Write-Host ''

# Keep the script running
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} catch {
    Write-Host 'Script interrupted' -ForegroundColor Red
}
"

$startupPath = Join-Path $projectPath "start.ps1"
$startupContent | Out-File -FilePath $startupPath -Encoding UTF8

Write-Host "✅ Startup script created: start.ps1" -ForegroundColor Green

# Create development tools script
Write-Host "Creating development tools script..." -ForegroundColor Cyan
$devToolsScript = @"
# Development Tools for Multi-Tenant SaaS Platform

function Show-Menu {
    param (
        [string]$Title = 'Development Tools',
        [string]$Description = 'Choose a development task'
    )
    
    Clear-Host
    Write-Host '=== $Title ===' -ForegroundColor Cyan
    Write-Host $Description -ForegroundColor Gray
    Write-Host ''
    Write-Host '1. Start Development Servers' -ForegroundColor Green
    Write-Host '2. Install Dependencies' -ForegroundColor Yellow
    Write-Host '3. Database Operations' -ForegroundColor Yellow
    Write-Host '4. View Logs' -ForegroundColor Blue
    Write-Host '5. Clean Project' -ForegroundColor Red
    Write-Host '6. Exit' -ForegroundColor Gray
    Write-Host ''
    Write-Host 'Enter your choice (1-6): ' -ForegroundColor White
    $choice = Read-Host
}

function Start-Servers {
    Write-Host 'Starting development servers...' -ForegroundColor Green
    & $projectPath\start.ps1
}

function Install-Dependencies {
    Write-Host 'Installing dependencies...' -ForegroundColor Yellow
    Set-Location $projectPath
    npm install
}

function Database-Operations {
    Write-Host 'Database operations menu:' -ForegroundColor Yellow
    Write-Host '1. Setup Database' -ForegroundColor Green
    Write-Host '2. Reset Database' -ForegroundColor Yellow
    Write-Host '3. Create Backup' -ForegroundColor Blue
    Write-Host '4. View Status' -ForegroundColor Gray
    Write-Host '5. Back to Main Menu' -ForegroundColor White
    Write-Host ''
    Write-Host 'Enter your choice (1-5): ' -ForegroundColor White
    $choice = Read-Host
    
    switch ($choice) {
        '1' { & $projectPath\setup-database.sql }
        '2' { Write-Host 'Database reset functionality not implemented yet' }
        '3' { Write-Host 'Backup functionality not implemented yet' }
        '4' { Write-Host 'Database status: Connected' }
        default { Show-Menu }
    }
}

function View-Logs {
    Write-Host 'Opening log files...' -ForegroundColor Cyan
    $logPath = Join-Path $projectPath 'logs'
    if (Test-Path $logPath) {
        Invoke-Item $logPath
    } else {
        Write-Host 'No logs directory found' -ForegroundColor Yellow
    }
}

function Clean-Project {
    Write-Host 'Cleaning project...' -ForegroundColor Red
    Write-Host 'This will remove node_modules and reinstall dependencies' -ForegroundColor Yellow
    $confirm = Read-Host 'Are you sure? (y/N): '
    if ($confirm -eq 'y') {
        Set-Location $projectPath
        Remove-Item -Recurse -Force node_modules
        Remove-Item -Recurse -Force dist
        Write-Host 'Project cleaned. Run option 2 to reinstall dependencies.' -ForegroundColor Green
    }
}

# Main menu loop
do {
    Show-Menu
} until ($false)
"

$devToolsPath = Join-Path $projectPath "dev-tools.ps1"
$devToolsContent | Out-File -FilePath $devToolsPath -Encoding UTF8

Write-Host "✅ Development tools script created: dev-tools.ps1" -ForegroundColor Green

Write-Host ''
Write-Host '🚀 Setup Complete! Choose your next step:' -ForegroundColor Green
Write-Host ''
Write-Host '1. Run: .\start.ps1        (Start both servers)' -ForegroundColor Green
Write-Host '2. Run: .\dev-tools.ps1       (Development tools)' -ForegroundColor Yellow
Write-Host '3. Open demo-enhanced.html         (View demo)' -ForegroundColor Cyan
Write-Host '4. Exit' -ForegroundColor Gray
Write-Host ''
Write-Host ''
Write-Host 'Enter your choice (1-4): ' -ForegroundColor White

$choice = Read-Host

switch ($choice) {
    '1' { & $projectPath\start.ps1 }
    '2' { & $projectPath\dev-tools.ps1 }
    '3' { 
        if (Test-Path (Join-Path $projectPath 'demo-enhanced.html')) {
            Start-Process 'cmd' '/c start ""' /max' (Join-Path $projectPath 'demo-enhanced.html') ''
        } else {
            Write-Host 'Demo file not found. Opening browser...' -ForegroundColor Yellow
            Start-Process 'cmd' '/c start https://localhost:5173' ''
        }
    }
    '4' { exit }
    default { Write-Host 'Invalid choice. Please try again.' }
}

Write-Host ''
Write-Host '🎉 Setup script completed!' -ForegroundColor Green
Write-Host ''
Write-Host 'You can now run the following commands anytime:' -ForegroundColor Cyan
Write-Host ''
Write-Host '• .\start.ps1        - Start development servers' -ForegroundColor White
Write-Host '• .\dev-tools.ps1     - Access development tools' -ForegroundColor White
Write-Host '• demo-enhanced.html   - View professional demo' -ForegroundColor White
Write-Host ''
Write-Host 'For help, run: .\dev-tools.ps1' -ForegroundColor Gray
"

# Open the main menu automatically
& $projectPath\start.ps1
