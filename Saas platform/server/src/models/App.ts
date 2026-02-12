import { db } from '../database/connection';
import { v4 as uuidv4 } from 'uuid';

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
  created_at: Date;
  updated_at: Date;
}

export interface CreateAppData {
  workspace_id: string;
  name: string;
  slug: string;
  description?: string;
  config?: Record<string, any>;
  settings?: Record<string, any>;
  created_by: string;
}

export interface UpdateAppData {
  name?: string;
  description?: string;
  config?: Record<string, any>;
  settings?: Record<string, any>;
  status?: 'active' | 'archived' | 'deleted';
}

export class AppModel {
  static async create(appData: CreateAppData): Promise<App> {
    const query = `
      INSERT INTO apps (workspace_id, name, slug, description, config, settings, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const result = await db.query(query, [
      appData.workspace_id,
      appData.name,
      appData.slug,
      appData.description,
      JSON.stringify(appData.config || {}),
      JSON.stringify(appData.settings || {}),
      appData.created_by
    ]);
    
    return result.rows[0];
  }

  static async findById(id: string): Promise<App | null> {
    const query = 'SELECT * FROM apps WHERE id = $1 AND status != \'deleted\'';
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findBySlug(workspaceId: string, slug: string): Promise<App | null> {
    const query = 'SELECT * FROM apps WHERE workspace_id = $1 AND slug = $2 AND status != \'deleted\'';
    const result = await db.query(query, [workspaceId, slug]);
    return result.rows[0] || null;
  }

  static async findByWorkspace(workspaceId: string): Promise<App[]> {
    const query = `
      SELECT * FROM apps 
      WHERE workspace_id = $1 AND status != 'deleted'
      ORDER BY created_at DESC
    `;
    const result = await db.query(query, [workspaceId]);
    return result.rows;
  }

  static async update(id: string, appData: UpdateAppData): Promise<App | null> {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (appData.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(appData.name);
    }
    if (appData.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      values.push(appData.description);
    }
    if (appData.config !== undefined) {
      fields.push(`config = $${paramIndex++}`);
      values.push(JSON.stringify(appData.config));
    }
    if (appData.settings !== undefined) {
      fields.push(`settings = $${paramIndex++}`);
      values.push(JSON.stringify(appData.settings));
    }
    if (appData.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      values.push(appData.status);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    const query = `
      UPDATE apps 
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
    
    values.push(id);
    const result = await db.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const query = 'UPDATE apps SET status = \'deleted\' WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rowCount > 0;
  }

  static async archive(id: string): Promise<boolean> {
    const query = 'UPDATE apps SET status = \'archived\' WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rowCount > 0;
  }

  static async restore(id: string): Promise<boolean> {
    const query = 'UPDATE apps SET status = \'active\' WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rowCount > 0;
  }

  static async search(workspaceId: string, query: string): Promise<App[]> {
    const searchQuery = `
      SELECT * FROM apps 
      WHERE workspace_id = $1 
        AND status != 'deleted'
        AND (name ILIKE $2 OR description ILIKE $2)
      ORDER BY created_at DESC
    `;
    const result = await db.query(searchQuery, [workspaceId, `%${query}%`]);
    return result.rows;
  }

  static async getStats(workspaceId: string): Promise<{
    total: number;
    active: number;
    archived: number;
  }> {
    const query = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'active' THEN 1 END) as active,
        COUNT(CASE WHEN status = 'archived' THEN 1 END) as archived
      FROM apps 
      WHERE workspace_id = $1
    `;
    const result = await db.query(query, [workspaceId]);
    return result.rows[0];
  }
}
