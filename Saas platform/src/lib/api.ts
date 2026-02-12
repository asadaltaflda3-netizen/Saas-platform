import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, 
  Workspace, 
  App, 
  AppVersion, 
  VersionBranch,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  CreateWorkspaceRequest,
  CreateAppRequest,
  CreateVersionRequest,
  CreateSnapshotRequest,
  PaginatedResponse,
  VersionComparison,
  WorkspaceStats
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle auth errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  private async request<T>(method: string, url: string, data?: any): Promise<T> {
    try {
      const response: AxiosResponse<T> = await this.client.request({
        method,
        url,
        data,
      });
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.error || error.message || 'An error occurred';
      throw new Error(message);
    }
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    return this.request('POST', '/auth/login', credentials);
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    return this.request('POST', '/auth/register', userData);
  }

  async getCurrentUser(): Promise<{ user: User }> {
    return this.request('GET', '/auth/me');
  }

  async updateProfile(userData: Partial<User>): Promise<{ user: User }> {
    return this.request('PUT', '/auth/me', userData);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    return this.request('PUT', '/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  }

  async logout(): Promise<{ message: string }> {
    return this.request('POST', '/auth/logout');
  }

  // Workspace endpoints
  async getWorkspaces(): Promise<{ workspaces: Workspace[] }> {
    return this.request('GET', '/workspaces');
  }

  async getWorkspace(workspaceId: string): Promise<{ workspace: Workspace }> {
    return this.request('GET', `/workspaces/${workspaceId}`);
  }

  async createWorkspace(workspaceData: CreateWorkspaceRequest): Promise<{ workspace: Workspace }> {
    return this.request('POST', '/workspaces', workspaceData);
  }

  async updateWorkspace(workspaceId: string, workspaceData: Partial<Workspace>): Promise<{ workspace: Workspace }> {
    return this.request('PUT', `/workspaces/${workspaceId}`, workspaceData);
  }

  async deleteWorkspace(workspaceId: string): Promise<{ message: string }> {
    return this.request('DELETE', `/workspaces/${workspaceId}`);
  }

  async getWorkspaceMembers(workspaceId: string): Promise<{ members: Workspace[] }> {
    return this.request('GET', `/workspaces/${workspaceId}/members`);
  }

  async updateMemberRole(workspaceId: string, userId: string, role: string): Promise<{ message: string }> {
    return this.request('PUT', `/workspaces/${workspaceId}/members/${userId}`, { role });
  }

  async removeMember(workspaceId: string, userId: string): Promise<{ message: string }> {
    return this.request('DELETE', `/workspaces/${workspaceId}/members/${userId}`);
  }

  // App endpoints
  async getApps(workspaceId: string, status?: string): Promise<{ apps: App[] }> {
    const params = status ? `?status=${status}` : '';
    return this.request('GET', `/apps/workspace/${workspaceId}${params}`);
  }

  async getApp(appId: string): Promise<{ app: App }> {
    return this.request('GET', `/apps/${appId}`);
  }

  async createApp(appData: CreateAppRequest): Promise<{ app: App }> {
    return this.request('POST', '/apps', appData);
  }

  async updateApp(appId: string, appData: Partial<App>): Promise<{ app: App }> {
    return this.request('PUT', `/apps/${appId}`, appData);
  }

  async deleteApp(appId: string): Promise<{ message: string }> {
    return this.request('DELETE', `/apps/${appId}`);
  }

  async archiveApp(appId: string): Promise<{ message: string }> {
    return this.request('POST', `/apps/${appId}/archive`);
  }

  async restoreApp(appId: string): Promise<{ message: string }> {
    return this.request('POST', `/apps/${appId}/restore`);
  }

  async searchApps(workspaceId: string, query: string): Promise<{ apps: App[] }> {
    return this.request('GET', `/apps/workspace/${workspaceId}/search?q=${encodeURIComponent(query)}`);
  }

  async getWorkspaceStats(workspaceId: string): Promise<{ stats: WorkspaceStats }> {
    return this.request('GET', `/apps/workspace/${workspaceId}/stats`);
  }

  // Version endpoints
  async getVersions(appId: string, limit = 20, offset = 0): Promise<PaginatedResponse<AppVersion>> {
    return this.request('GET', `/versions/app/${appId}?limit=${limit}&offset=${offset}`);
  }

  async getVersion(versionId: string): Promise<{ version: AppVersion }> {
    return this.request('GET', `/versions/${versionId}`);
  }

  async getLatestVersion(appId: string): Promise<{ version: AppVersion }> {
    return this.request('GET', `/versions/latest/app/${appId}`);
  }

  async createVersion(versionData: CreateVersionRequest): Promise<{ version: AppVersion }> {
    return this.request('POST', '/versions', versionData);
  }

  async createSnapshot(snapshotData: CreateSnapshotRequest): Promise<{ version: AppVersion }> {
    return this.request('POST', '/versions/snapshot', snapshotData);
  }

  async getSnapshots(appId: string): Promise<{ snapshots: AppVersion[] }> {
    return this.request('GET', `/versions/snapshots/app/${appId}`);
  }

  async restoreFromSnapshot(versionId: string): Promise<{ version: AppVersion }> {
    return this.request('POST', `/versions/restore/${versionId}`);
  }

  async compareVersions(versionId1: string, versionId2: string): Promise<VersionComparison> {
    return this.request('GET', `/versions/compare/${versionId1}/${versionId2}`);
  }

  // Branch endpoints
  async getBranches(appId: string): Promise<{ branches: VersionBranch[] }> {
    return this.request('GET', `/versions/branches/app/${appId}`);
  }

  async createBranch(branchData: { app_id: string; branch_name: string; head_version_id: string }): Promise<{ branch: VersionBranch }> {
    return this.request('POST', '/versions/branches', branchData);
  }

  async updateBranchHead(branchId: string, versionId: string): Promise<{ message: string }> {
    return this.request('PUT', `/versions/branches/${branchId}/head`, { version_id: versionId });
  }

  async deleteBranch(branchId: string): Promise<{ message: string }> {
    return this.request('DELETE', `/versions/branches/${branchId}`);
  }
}

export const api = new ApiClient();
