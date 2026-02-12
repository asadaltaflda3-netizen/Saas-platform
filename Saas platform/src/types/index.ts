export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
  email_verified: boolean;
  created_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description?: string;
  avatar_url?: string;
  settings: Record<string, any>;
  created_by: string;
  created_at: string;
  updated_at: string;
  members?: WorkspaceMember[];
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  joined_at: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
}

export interface App {
  id: string;
  workspace_id: string;
  name: string;
  slug: string;
  description?: string;
  config: Record<string, any>;
  settings: Record<string, any>;
  status: 'active' | 'archived' | 'deleted';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface AppVersion {
  id: string;
  app_id: string;
  version_number: number;
  config: Record<string, any>;
  config_diff?: Record<string, any>;
  change_summary?: string;
  created_by: string;
  created_at: string;
  is_snapshot: boolean;
  snapshot_name?: string;
  parent_version_id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

export interface VersionBranch {
  id: string;
  app_id: string;
  name: string;
  head_version_id?: string;
  created_by: string;
  created_at: string;
  first_name?: string;
  last_name?: string;
  email?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export interface CreateWorkspaceRequest {
  name: string;
  slug: string;
  description?: string;
  avatar_url?: string;
  settings?: Record<string, any>;
}

export interface CreateAppRequest {
  workspace_id: string;
  name: string;
  slug: string;
  description?: string;
  config?: Record<string, any>;
  settings?: Record<string, any>;
}

export interface CreateVersionRequest {
  app_id: string;
  config: Record<string, any>;
  change_summary?: string;
}

export interface CreateSnapshotRequest {
  app_id: string;
  snapshot_name: string;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export interface VersionComparison {
  version1: AppVersion;
  version2: AppVersion;
  diff: Record<string, any>;
}

export interface WorkspaceStats {
  total: number;
  active: number;
  archived: number;
}

export type UserRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type AppStatus = 'active' | 'archived' | 'deleted';
