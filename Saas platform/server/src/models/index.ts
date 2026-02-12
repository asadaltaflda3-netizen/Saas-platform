export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  slug: string;
  ownerId: string;
  isActive: boolean;
  settings: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  role?: 'owner' | 'admin' | 'editor' | 'viewer';
  isOwner?: boolean;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  invitedBy?: string;
  joinedAt: Date;
  user?: User;
}

export interface App {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  slug: string;
  config: Record<string, any>;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  versions?: AppVersion[];
  currentVersion?: AppVersion;
}

export interface AppVersion {
  id: string;
  appId: string;
  versionNumber: number;
  config: Record<string, any>;
  diffSummary?: {
    added: string[];
    removed: string[];
    modified: Record<string, { old: any; new: any }>;
  };
  createdBy: string;
  createdAt: Date;
  metadata: Record<string, any>;
  createdByUser?: User;
}

export interface AppSnapshot {
  id: string;
  appId: string;
  name: string;
  description?: string;
  versionId: string;
  createdBy: string;
  createdAt: Date;
  version?: AppVersion;
  createdByUser?: User;
}

export interface AppBranch {
  id: string;
  appId: string;
  name: string;
  baseVersionId: string;
  currentVersionId?: string;
  createdBy: string;
  createdAt: Date;
  isActive: boolean;
  baseVersion?: AppVersion;
  currentVersion?: AppVersion;
  createdByUser?: User;
}

export interface UserSession {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  lastAccessedAt: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface AuditLog {
  id: string;
  userId?: string;
  workspaceId?: string;
  appId?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  createdAt: Date;
  ipAddress?: string;
  userAgent?: string;
  user?: User;
}

// API Request/Response Types
export interface CreateWorkspaceRequest {
  name: string;
  description?: string;
  settings?: Record<string, any>;
}

export interface UpdateWorkspaceRequest {
  name?: string;
  description?: string;
  settings?: Record<string, any>;
}

export interface CreateAppRequest {
  name: string;
  description?: string;
  config?: Record<string, any>;
}

export interface UpdateAppRequest {
  name?: string;
  description?: string;
  config?: Record<string, any>;
}

export interface CreateVersionRequest {
  config: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface CreateSnapshotRequest {
  name: string;
  description?: string;
  versionId: string;
}

export interface CreateBranchRequest {
  name: string;
  baseVersionId: string;
}

export interface InviteMemberRequest {
  email: string;
  role: 'admin' | 'editor' | 'viewer';
}

export interface UpdateMemberRoleRequest {
  role: 'admin' | 'editor' | 'viewer';
}

// Authentication Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresIn: number;
}

export interface JwtPayload {
  userId: string;
  email: string;
  sessionId: string;
  iat: number;
  exp: number;
}

// State Management Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface WorkspaceState {
  currentWorkspace: Workspace | null;
  workspaces: Workspace[];
  members: WorkspaceMember[];
  apps: App[];
  isLoading: boolean;
  error: string | null;
}

export interface AppState {
  currentApp: App | null;
  versions: AppVersion[];
  snapshots: AppSnapshot[];
  branches: AppBranch[];
  currentVersion: AppVersion | null;
  undoStack: AppVersion[];
  redoStack: AppVersion[];
  isLoading: boolean;
  error: string | null;
}

export interface VersionHistoryState {
  versions: AppVersion[];
  snapshots: AppSnapshot[];
  branches: AppBranch[];
  selectedVersion: AppVersion | null;
  compareVersion: AppVersion | null;
  isLoading: boolean;
  error: string | null;
}

// UI State Types
export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  notifications: Notification[];
  modals: {
    createWorkspace: boolean;
    inviteMember: boolean;
    createApp: boolean;
    versionHistory: boolean;
    createSnapshot: boolean;
    createBranch: boolean;
  };
  loading: {
    workspaces: boolean;
    apps: boolean;
    versions: boolean;
  };
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  autoClose?: boolean;
  duration?: number;
}

// Diff Types
export interface ConfigDiff {
  added: Record<string, any>;
  removed: Record<string, any>;
  modified: Record<string, { old: any; new: any }>;
  unchanged: Record<string, any>;
}

// Command Pattern Types
export interface Command {
  id: string;
  type: 'create' | 'update' | 'delete';
  entityType: 'app' | 'workspace' | 'version';
  entityId: string;
  data: Record<string, any>;
  previousData?: Record<string, any>;
  timestamp: Date;
  userId: string;
}

export interface CommandStack {
  past: Command[];
  present: Command | null;
  future: Command[];
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Query Keys for React Query
export const queryKeys = {
  // Auth
  auth: ['auth'] as const,
  user: ['user'] as const,
  
  // Workspaces
  workspaces: ['workspaces'] as const,
  workspace: (id: string) => ['workspaces', id] as const,
  workspaceMembers: (id: string) => ['workspaces', id, 'members'] as const,
  
  // Apps
  apps: (workspaceId: string) => ['workspaces', workspaceId, 'apps'] as const,
  app: (workspaceId: string, appId: string) => ['workspaces', workspaceId, 'apps', appId] as const,
  
  // Versions
  versions: (appId: string) => ['apps', appId, 'versions'] as const,
  version: (appId: string, versionId: string) => ['apps', appId, 'versions', versionId] as const,
  
  // Snapshots
  snapshots: (appId: string) => ['apps', appId, 'snapshots'] as const,
  
  // Branches
  branches: (appId: string) => ['apps', appId, 'branches'] as const,
  
  // Audit Logs
  auditLogs: (workspaceId: string) => ['workspaces', workspaceId, 'audit-logs'] as const,
} as const;

// Error Types
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, public field?: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends ApiError {
  constructor(message: string = 'Authentication failed') {
    super(message, 401, 'AUTHENTICATION_ERROR');
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends ApiError {
  constructor(message: string = 'Access denied') {
    super(message, 403, 'AUTHORIZATION_ERROR');
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = 'Resource not found') {
    super(message, 404, 'NOT_FOUND_ERROR');
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends ApiError {
  constructor(message: string = 'Resource conflict') {
    super(message, 409, 'CONFLICT_ERROR');
    this.name = 'ConflictError';
  }
}
