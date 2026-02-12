# 🚀 Quick Start Guide

Get your Multi-Tenant SaaS Platform running in minutes with our automated setup!

## 📋 Prerequisites

- **Windows 10/11** with PowerShell 5.1+
- **Node.js** (v18 or later)
- **PostgreSQL** (v14 or later) - Optional for full functionality

## ⚡ Quick Setup (3 Commands)

### Method 1: Automated Setup (Recommended)
```powershell
# Run as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
.\setup.ps1
```

### Method 2: Manual Setup
```bash
# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development servers
npm run dev
```

### Method 3: One-Click Setup
```powershell
# Run the development tools script
.\dev-tools.ps1
```

## 🛠️ Troubleshooting

### PowerShell Execution Policy Issues
```powershell
# Check current policy
Get-ExecutionPolicy -List

# Set for current user (run as Administrator)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Set for all users (requires admin rights)
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope LocalMachine
```

### Port Conflicts
```bash
# Check what's using ports
netstat -ano | findstr :5173
netstat -ano | findstr :3001

# Kill processes if needed
taskkill /F /IM node.exe /T
```

### Dependency Issues
```bash
# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules
npm install

# Use specific version
npm install react@19.2.0 react-dom@19.2.0
```

### Database Connection Issues
```sql
-- Test PostgreSQL connection
psql -h localhost -U postgres -d saas_platform

-- Check if database exists
\l saas_platform

-- Create database
createdb saas_platform

-- Run setup script
psql -d saas_platform -f setup-database.sql
```

## 📁 Project Structure

```
multi-tenant-saas-platform/
├── 📄 README.md                 # Main documentation
├── 📄 README-SETUP.md           # This file
├── 📄 package.json              # Dependencies and scripts
├── 📄 .env.example              # Environment template
├── 🔧 setup.ps1               # Automated setup script
├── 🛠️ dev-tools.ps1           # Development tools
├── 📄 setup-database.sql       # Database setup
├── 🎨 demo-enhanced.html      # Professional demo
├── 📁 src/                  # Source code
│   ├── components/            # UI components
│   │   ├── ui/            # Reusable UI elements
│   ├── pages/            # Page components
│   ├── store/            # Redux store
│   ├── lib/              # Utilities
│   └── hooks/             # Custom hooks
├── 🖥️ server/               # Backend API
│   ├── src/
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   └── database/
└── 📦 logs/                  # Application logs
```

## 🚀 Development Workflow

### 1. Initial Setup
```powershell
# Run automated setup
.\setup.ps1
```

### 2. Development Mode
```bash
# Start both servers
npm run dev
```

### 3. Access Points
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Enhanced Demo**: Open `demo-enhanced.html` in browser

### 4. Production Build
```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🔧 Configuration

### Environment Variables
```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/saas_platform

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Servers
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173
```

### Development Scripts
```json
{
  "scripts": {
    "dev": "concurrently \"npm run server:dev\" \"vite\"",
    "server:dev": "nodemon server/index.ts",
    "build": "tsc && vite build",
    "start": "node dist/server/index.js",
    "setup": ".\\setup.ps1",
    "tools": ".\\dev-tools.ps1"
  }
}
```

## 🎯 Key Features

### ✅ **Multi-Tenancy**
- Complete workspace isolation
- Role-based access control
- Member management
- Workspace switching

### ✅ **Version Control**
- Immutable version history
- Diff tracking
- Snapshot management
- Branch support

### ✅ **Professional UI**
- Modern React components
- Tailwind CSS styling
- Smooth animations
- Responsive design
- Glass morphism effects

### ✅ **Enterprise Features**
- JWT authentication
- Rate limiting
- Input validation
- Error handling
- Performance optimization
- Security headers

## 📊 Monitoring

### Development Tools
- Automated setup scripts
- Database management
- Server status monitoring
- Log viewing

### Performance Metrics
- Bundle optimization
- Code splitting
- Lazy loading
- Smart caching

## 🤝 Support

### Common Issues & Solutions
1. **Port conflicts** → Kill conflicting processes
2. **Permission errors** → Run as Administrator
3. **Missing dependencies** → Run `npm install`
4. **Database connection** → Check PostgreSQL service
5. **Build failures** → Clear cache and reinstall

### Getting Help
1. Check this README-SETUP.md file
2. Review error messages in setup script
3. Check logs in `/logs` directory
4. Run development tools for diagnostics

---

## 🎉 Ready to Build!

Your professional multi-tenant SaaS platform is ready for development and deployment. Follow the quick setup above to get started in minutes!
