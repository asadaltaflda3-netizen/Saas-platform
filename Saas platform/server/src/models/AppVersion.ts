import { db } from '../database/connection';
import { v4 as uuidv4 } from 'uuid';

export interface AppVersion {
  id: string;
  app_id: string;
  version_number: number;
  config: Record<string, any>;
  config_diff?: Record<string, any>;
  change_summary?: string;
  created_by: string;
  created_at: Date;
  is_snapshot: boolean;
  snapshot_name?: string;
  parent_version_id?: string;
}

export interface CreateAppVersionData {
  app_id: string;
  config: Record<string, any>;
  config_diff?: Record<string, any>;
  change_summary?: string;
  created_by: string;
  is_snapshot?: boolean;
  snapshot_name?: string;
  parent_version_id?: string;
}

export interface VersionBranch {
  id: string;
  app_id: string;
  name: string;
  head_version_id?: string;
  created_by: string;
  created_at: Date;
}

export class AppVersionModel {
  static async create(versionData: CreateAppVersionData): Promise<AppVersion> {
    // Get the next version number
    const versionNumber = await this.getNextVersionNumber(versionData.app_id);
    
    const query = `
      INSERT INTO app_versions (
        app_id, version_number, config, config_diff, change_summary, 
        created_by, is_snapshot, snapshot_name, parent_version_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const result = await db.query(query, [
      versionData.app_id,
      versionNumber,
      JSON.stringify(versionData.config),
      versionData.config_diff ? JSON.stringify(versionData.config_diff) : null,
      versionData.change_summary,
      versionData.created_by,
      versionData.is_snapshot || false,
      versionData.snapshot_name,
      versionData.parent_version_id
    ]);
    
    return result.rows[0];
  }

  static async getNextVersionNumber(appId: string): Promise<number> {
    const query = `
      SELECT COALESCE(MAX(version_number), 0) + 1 as next_version
      FROM app_versions
      WHERE app_id = $1
    `;
    const result = await db.query(query, [appId]);
    return result.rows[0].next_version;
  }

  static async findById(id: string): Promise<AppVersion | null> {
    const query = 'SELECT * FROM app_versions WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findByApp(appId: string, limit = 50, offset = 0): Promise<AppVersion[]> {
    const query = `
      SELECT av.*, u.first_name, u.last_name, u.email
      FROM app_versions av
      LEFT JOIN users u ON av.created_by = u.id
      WHERE av.app_id = $1
      ORDER BY av.version_number DESC
      LIMIT $2 OFFSET $3
    `;
    const result = await db.query(query, [appId, limit, offset]);
    return result.rows;
  }

  static async findByVersionNumber(appId: string, versionNumber: number): Promise<AppVersion | null> {
    const query = 'SELECT * FROM app_versions WHERE app_id = $1 AND version_number = $2';
    const result = await db.query(query, [appId, versionNumber]);
    return result.rows[0] || null;
  }

  static async getLatestVersion(appId: string): Promise<AppVersion | null> {
    const query = `
      SELECT * FROM app_versions 
      WHERE app_id = $1 
      ORDER BY version_number DESC 
      LIMIT 1
    `;
    const result = await db.query(query, [appId]);
    return result.rows[0] || null;
  }

  static async getSnapshots(appId: string): Promise<AppVersion[]> {
    const query = `
      SELECT av.*, u.first_name, u.last_name, u.email
      FROM app_versions av
      LEFT JOIN users u ON av.created_by = u.id
      WHERE av.app_id = $1 AND av.is_snapshot = true
      ORDER BY av.created_at DESC
    `;
    const result = await db.query(query, [appId]);
    return result.rows;
  }

  static async createSnapshot(
    appId: string, 
    snapshotName: string, 
    createdBy: string
  ): Promise<AppVersion> {
    // Get the latest version to create snapshot from
    const latestVersion = await this.getLatestVersion(appId);
    if (!latestVersion) {
      throw new Error('No versions found for this app');
    }

    return this.create({
      app_id: appId,
      config: latestVersion.config,
      change_summary: `Created snapshot: ${snapshotName}`,
      created_by: createdBy,
      is_snapshot: true,
      snapshot_name: snapshotName,
      parent_version_id: latestVersion.id
    });
  }

  static async restoreFromSnapshot(versionId: string, restoredBy: string): Promise<AppVersion> {
    const snapshot = await this.findById(versionId);
    if (!snapshot || !snapshot.is_snapshot) {
      throw new Error('Snapshot not found');
    }

    return this.create({
      app_id: snapshot.app_id,
      config: snapshot.config,
      config_diff: this.calculateDiff(snapshot.config, snapshot.config),
      change_summary: `Restored from snapshot: ${snapshot.snapshot_name}`,
      created_by: restoredBy,
      parent_version_id: versionId
    });
  }

  static async compareVersions(versionId1: string, versionId2: string): Promise<{
    version1: AppVersion;
    version2: AppVersion;
    diff: Record<string, any>;
  }> {
    const [version1, version2] = await Promise.all([
      this.findById(versionId1),
      this.findById(versionId2)
    ]);

    if (!version1 || !version2) {
      throw new Error('One or both versions not found');
    }

    const diff = this.calculateDiff(version1.config, version2.config);

    return { version1, version2, diff };
  }

  static calculateDiff(oldConfig: Record<string, any>, newConfig: Record<string, any>): Record<string, any> {
    const diff: Record<string, any> = {};
    
    // Simple diff implementation - in production, use a more sophisticated diff library
    const allKeys = new Set([...Object.keys(oldConfig), ...Object.keys(newConfig)]);
    
    for (const key of allKeys) {
      const oldValue = oldConfig[key];
      const newValue = newConfig[key];
      
      if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        diff[key] = {
          old: oldValue,
          new: newValue
        };
      }
    }
    
    return diff;
  }

  static async getVersionHistory(appId: string, limit = 20): Promise<{
    versions: AppVersion[];
    total: number;
  }> {
    const countQuery = 'SELECT COUNT(*) as total FROM app_versions WHERE app_id = $1';
    const countResult = await db.query(countQuery, [appId]);
    const total = parseInt(countResult.rows[0].total);

    const versionsQuery = `
      SELECT av.*, u.first_name, u.last_name, u.email
      FROM app_versions av
      LEFT JOIN users u ON av.created_by = u.id
      WHERE av.app_id = $1
      ORDER BY av.version_number DESC
      LIMIT $2
    `;
    const versionsResult = await db.query(versionsQuery, [appId, limit]);
    
    return {
      versions: versionsResult.rows,
      total
    };
  }

  // Branch management
  static async createBranch(
    appId: string, 
    branchName: string, 
    headVersionId: string,
    createdBy: string
  ): Promise<VersionBranch> {
    const query = `
      INSERT INTO version_branches (app_id, name, head_version_id, created_by)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    
    const result = await db.query(query, [appId, branchName, headVersionId, createdBy]);
    return result.rows[0];
  }

  static async getBranches(appId: string): Promise<VersionBranch[]> {
    const query = `
      SELECT vb.*, u.first_name, u.last_name, u.email
      FROM version_branches vb
      LEFT JOIN users u ON vb.created_by = u.id
      WHERE vb.app_id = $1
      ORDER BY vb.created_at DESC
    `;
    const result = await db.query(query, [appId]);
    return result.rows;
  }

  static async updateBranchHead(branchId: string, versionId: string): Promise<boolean> {
    const query = `
      UPDATE version_branches
      SET head_version_id = $1
      WHERE id = $2
    `;
    const result = await db.query(query, [versionId, branchId]);
    return result.rowCount > 0;
  }

  static async deleteBranch(branchId: string): Promise<boolean> {
    const query = 'DELETE FROM version_branches WHERE id = $1';
    const result = await db.query(query, [branchId]);
    return result.rowCount > 0;
  }
}
