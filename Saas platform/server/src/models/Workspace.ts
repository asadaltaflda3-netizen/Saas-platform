import { db } from '../database/connection';
import { v4 as uuidv4 } from 'uuid';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description?: string;
  avatar_url?: string;
  settings: Record<string, any>;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateWorkspaceData {
  name: string;
  slug: string;
  description?: string;
  avatar_url?: string;
  settings?: Record<string, any>;
  created_by: string;
}

export interface UpdateWorkspaceData {
  name?: string;
  description?: string;
  avatar_url?: string;
  settings?: Record<string, any>;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  invited_by?: string;
  joined_at: Date;
}

export class WorkspaceModel {
  static async create(workspaceData: CreateWorkspaceData): Promise<Workspace> {
    const query = `
      INSERT INTO workspaces (name, slug, description, avatar_url, settings, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const result = await db.query(query, [
      workspaceData.name,
      workspaceData.slug,
      workspaceData.description,
      workspaceData.avatar_url,
      JSON.stringify(workspaceData.settings || {}),
      workspaceData.created_by
    ]);
    
    const workspace = result.rows[0];
    
    // Add creator as owner
    await this.addMember(workspace.id, workspaceData.created_by, 'owner', workspaceData.created_by);
    
    return workspace;
  }

  static async findById(id: string): Promise<Workspace | null> {
    const query = 'SELECT * FROM workspaces WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findBySlug(slug: string): Promise<Workspace | null> {
    const query = 'SELECT * FROM workspaces WHERE slug = $1';
    const result = await db.query(query, [slug]);
    return result.rows[0] || null;
  }

  static async findByUserId(userId: string): Promise<Workspace[]> {
    const query = `
      SELECT w.* FROM workspaces w
      INNER JOIN workspace_members wm ON w.id = wm.workspace_id
      WHERE wm.user_id = $1
      ORDER BY w.created_at DESC
    `;
    const result = await db.query(query, [userId]);
    return result.rows;
  }

  static async update(id: string, workspaceData: UpdateWorkspaceData): Promise<Workspace | null> {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (workspaceData.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(workspaceData.name);
    }
    if (workspaceData.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      values.push(workspaceData.description);
    }
    if (workspaceData.avatar_url !== undefined) {
      fields.push(`avatar_url = $${paramIndex++}`);
      values.push(workspaceData.avatar_url);
    }
    if (workspaceData.settings !== undefined) {
      fields.push(`settings = $${paramIndex++}`);
      values.push(JSON.stringify(workspaceData.settings));
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    const query = `
      UPDATE workspaces 
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
    
    values.push(id);
    const result = await db.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM workspaces WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rowCount > 0;
  }

  static async addMember(
    workspaceId: string, 
    userId: string, 
    role: 'owner' | 'admin' | 'editor' | 'viewer',
    invitedBy?: string
  ): Promise<WorkspaceMember> {
    const query = `
      INSERT INTO workspace_members (workspace_id, user_id, role, invited_by)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const result = await db.query(query, [workspaceId, userId, role, invitedBy]);
    return result.rows[0];
  }

  static async getMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    const query = `
      SELECT wm.*, u.email, u.first_name, u.last_name, u.avatar_url
      FROM workspace_members wm
      INNER JOIN users u ON wm.user_id = u.id
      WHERE wm.workspace_id = $1
      ORDER BY wm.joined_at ASC
    `;
    const result = await db.query(query, [workspaceId]);
    return result.rows;
  }

  static async getMemberRole(workspaceId: string, userId: string): Promise<string | null> {
    const query = `
      SELECT role FROM workspace_members
      WHERE workspace_id = $1 AND user_id = $2
    `;
    const result = await db.query(query, [workspaceId, userId]);
    return result.rows[0]?.role || null;
  }

  static async updateMemberRole(
    workspaceId: string, 
    userId: string, 
    role: 'owner' | 'admin' | 'editor' | 'viewer'
  ): Promise<boolean> {
    const query = `
      UPDATE workspace_members
      SET role = $1
      WHERE workspace_id = $2 AND user_id = $3
    `;
    const result = await db.query(query, [role, workspaceId, userId]);
    return result.rowCount > 0;
  }

  static async removeMember(workspaceId: string, userId: string): Promise<boolean> {
    const query = `
      DELETE FROM workspace_members
      WHERE workspace_id = $1 AND user_id = $2
    `;
    const result = await db.query(query, [workspaceId, userId]);
    return result.rowCount > 0;
  }

  static async isMember(workspaceId: string, userId: string): Promise<boolean> {
    const role = await this.getMemberRole(workspaceId, userId);
    return role !== null;
  }

  static async hasPermission(
    workspaceId: string, 
    userId: string, 
    requiredRole: 'owner' | 'admin' | 'editor' | 'viewer'
  ): Promise<boolean> {
    const role = await this.getMemberRole(workspaceId, userId);
    if (!role) return false;

    const roleHierarchy = {
      'viewer': 1,
      'editor': 2,
      'admin': 3,
      'owner': 4
    };

    return roleHierarchy[role] >= roleHierarchy[requiredRole];
  }
}
