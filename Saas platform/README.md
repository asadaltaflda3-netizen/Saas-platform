# Multi-Tenant SaaS Platform

A professional, feature-rich multi-tenant SaaS platform built with React, TypeScript, and Node.js. This platform demonstrates enterprise-grade architecture with workspace management, versioning, and role-based access control.

## 🚀 Features

### Core Functionality
- **Multi-Tenancy**: Complete workspace isolation with data separation
- **Authentication**: JWT-based auth with secure session management
- **Role-Based Access Control**: Owner, Admin, Editor, Viewer permissions
- **Workspace Management**: Create, manage, and switch between workspaces
- **Application Management**: Deploy and manage multiple apps per workspace
- **Advanced Versioning**: Immutable state engine with diff tracking
- **Undo/Redo System**: Command pattern implementation with memory optimization
- **Visual Timeline**: Interactive version history with comparison tools
- **Optimistic UI**: Instant feedback with React Query synchronization

### Technical Features
- **TypeScript**: Full type safety across frontend and backend
- **React 19**: Modern React with hooks and concurrent features
- **Redux Toolkit**: Efficient state management with workspace isolation
- **React Query**: Server state management with caching and synchronization
- **Tailwind CSS**: Professional, responsive design system
- **PostgreSQL**: Robust relational database with normalized schema
- **Express.js**: RESTful API with comprehensive error handling

## 🏗️ Architecture

### Data Model
```
User → Workspaces → Apps → Versions
```

### Database Schema
- **Users**: Authentication and profile management
- **Workspaces**: Multi-tenant containers with member management
- **Apps**: Application instances with configuration
- **Versions**: Immutable version history with diff tracking
- **Branches**: Parallel development streams
- **Members**: Role-based workspace access

### Frontend Architecture
- **Components**: Reusable UI components with TypeScript
- **Pages**: Route-based page components
- **Store**: Redux Toolkit with workspace-level isolation
- **Hooks**: Custom hooks for API integration and state management
- **Services**: API client with error handling and caching

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **React Query** - Server state
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **React Hook Form** - Forms
- **Zod** - Validation

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **Winston** - Logging
- **Rate Limiting** - Security

## 📦 Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Setup
1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd multi-tenant-saas-platform
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   # Configure your database and JWT settings
   ```

4. **Database setup**
   ```bash
   # Create PostgreSQL database
   createdb saas_platform
   
   # Run migrations
   npm run db:migrate
   ```

5. **Start development servers**
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start individually
   npm run client:dev  # Frontend on :5173
   npm run server:dev # Backend on :3001
   ```

## 🔧 Configuration

### Environment Variables
```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/saas_platform
REDIS_URL=redis://localhost:6379

# Authentication
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# Server
PORT=3001
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update profile
- `POST /api/auth/logout` - User logout

### Workspace Endpoints
- `GET /api/workspaces` - List user workspaces
- `POST /api/workspaces` - Create workspace
- `GET /api/workspaces/:id` - Get workspace details
- `PUT /api/workspaces/:id` - Update workspace
- `DELETE /api/workspaces/:id` - Delete workspace

### Application Endpoints
- `GET /api/apps/workspace/:workspaceId` - List workspace apps
- `POST /api/apps` - Create application
- `GET /api/apps/:id` - Get app details
- `PUT /api/apps/:id` - Update application
- `DELETE /api/apps/:id` - Delete application

### Version Endpoints
- `GET /api/versions/app/:appId` - Get version history
- `POST /api/versions` - Create new version
- `GET /api/versions/snapshots/app/:appId` - Get snapshots
- `POST /api/versions/snapshot` - Create snapshot
- `GET /api/versions/compare/:v1/:v2` - Compare versions

## 🎯 Usage Examples

### Creating a Workspace
```typescript
const workspace = await api.createWorkspace({
  name: 'Marketing Team',
  slug: 'marketing-team',
  description: 'Marketing campaigns and analytics',
  settings: { theme: 'dark' }
});
```

### Managing App Versions
```typescript
// Create new version
const version = await api.createVersion({
  app_id: 'app-123',
  config: { feature: 'new-dashboard' },
  change_summary: 'Added new dashboard feature'
});

// Compare versions
const comparison = await api.compareVersions('v1', 'v2');
console.log(comparison.diff);
```

### Role-Based Access
```typescript
// Check workspace permissions
const hasAccess = await api.checkWorkspaceAccess(
  workspaceId, 
  userId, 
  'admin' // required role
);
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: API protection against abuse
- **Input Validation**: Comprehensive request validation
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Input sanitization
- **CORS Configuration**: Proper cross-origin setup
- **Password Encryption**: bcrypt hashing with salt

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run integration tests
npm run test:integration

# Run with coverage
npm run test:coverage
```

## 📊 Performance

### Optimizations
- **Code Splitting**: Lazy loading for routes
- **State Optimization**: Efficient Redux patterns
- **Database Indexing**: Optimized queries
- **Caching**: React Query with intelligent caching
- **Bundle Optimization**: Tree shaking and minification

### Monitoring
- **Error Tracking**: Comprehensive error handling
- **Performance Metrics**: Request timing and optimization
- **Logging**: Structured logging with Winston

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Docker Deployment
```dockerfile
# Build the application
docker build -t saas-platform .

# Run with docker-compose
docker-compose up -d
```

### Environment Setup
- **Development**: Local development with hot reload
- **Staging**: Production-like environment for testing
- **Production**: Optimized build with security headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

### Code Standards
- Use TypeScript for all new code
- Follow ESLint configuration
- Write comprehensive tests
- Document public APIs

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Redux Toolkit for state management
- Tailwind CSS for the utility-first CSS framework
- PostgreSQL team for the robust database
- Open source community for inspiration and tools

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API examples

---

**Built with ❤️ using modern web technologies**
