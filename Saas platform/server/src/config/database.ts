import { Pool, PoolConfig } from 'pg';
import { logger } from './logger';

// Database configuration
const dbConfig: PoolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'saas_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20, // Maximum number of connections
  idleTimeoutMillis: 30000, // How long a client is allowed to remain idle before being closed
  connectionTimeoutMillis: 2000, // How long to wait when connecting a new client
  ssl: process.env.NODE_ENV === 'production' ? {
    rejectUnauthorized: false
  } : false,
};

// Create connection pool
const pool = new Pool(dbConfig);

// Handle pool errors
pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Database helper class
export class Database {
  private static instance: Database;
  private pool: Pool;

  constructor() {
    this.pool = pool;
  }

  static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  // Execute a query with parameters
  async query<T = any>(text: string, params?: any[]): Promise<T[]> {
    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      logger.debug('Executed query', { text, duration, rows: result.rowCount });
      return result.rows;
    } catch (error) {
      const duration = Date.now() - start;
      logger.error('Query error', { text, duration, error });
      throw error;
    }
  }

  // Execute a single query (returns first row or null)
  async queryOne<T = any>(text: string, params?: any[]): Promise<T | null> {
    const rows = await this.query<T>(text, params);
    return rows.length > 0 ? rows[0] : null;
  }

  // Execute a transaction
  async transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Test database connection
  async testConnection(): Promise<boolean> {
    try {
      await this.query('SELECT 1');
      return true;
    } catch (error) {
      logger.error('Database connection test failed', error);
      return false;
    }
  }

  // Get pool stats
  getPoolStats() {
    return {
      totalCount: this.pool.totalCount,
      idleCount: this.pool.idleCount,
      waitingCount: this.pool.waitingCount,
    };
  }

  // Close all connections
  async close(): Promise<void> {
    await this.pool.end();
  }
}

// Export singleton instance
export const db = Database.getInstance();

// Helper functions for common operations
export const sql = {
  // Insert helper
  insert: (table: string, data: Record<string, any>) => {
    const columns = Object.keys(data).join(', ');
    const values = Object.values(data);
    const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');
    return {
      text: `INSERT INTO ${table} (${columns}) VALUES (${placeholders}) RETURNING *`,
      values,
    };
  },

  // Update helper
  update: (table: string, data: Record<string, any>, where: string, whereParams: any[] = []) => {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const setClause = columns.map((col, index) => `${col} = $${index + 1}`).join(', ');
    const allParams = [...values, ...whereParams];
    const whereClause = whereParams.length > 0 
      ? `WHERE ${where.split('?').map((_, index) => `$${values.length + index + 1}`).join('')}`
      : '';
    
    return {
      text: `UPDATE ${table} SET ${setClause} ${whereClause} RETURNING *`,
      values: allParams,
    };
  },

  // Delete helper
  delete: (table: string, where: string, params: any[] = []) => {
    const whereClause = params.length > 0 
      ? `WHERE ${where.split('?').map((_, index) => `$${index + 1}`).join('')}`
      : '';
    
    return {
      text: `DELETE FROM ${table} ${whereClause} RETURNING *`,
      values: params,
    };
  },

  // Select helper
  select: (table: string, columns: string = '*', where?: string, params: any[] = [], orderBy?: string, limit?: number) => {
    let query = `SELECT ${columns} FROM ${table}`;
    const allParams: any[] = [];
    
    if (where && params.length > 0) {
      query += ` WHERE ${where.split('?').map((_, index) => `$${index + 1}`).join('')}`;
      allParams.push(...params);
    }
    
    if (orderBy) {
      query += ` ORDER BY ${orderBy}`;
    }
    
    if (limit) {
      query += ` LIMIT $${allParams.length + 1}`;
      allParams.push(limit);
    }
    
    return {
      text: query,
      values: allParams,
    };
  },
};

// Migration helper
export class Migration {
  static async runMigrations(): Promise<void> {
    try {
      // Create migrations table if it doesn't exist
      await db.query(`
        CREATE TABLE IF NOT EXISTS migrations (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) UNIQUE NOT NULL,
          executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Get executed migrations
      const executedMigrations = await db.query<{ name: string }>(
        'SELECT name FROM migrations ORDER BY name'
      );
      const executed = new Set(executedMigrations.map(m => m.name));

      // Run pending migrations
      const migrations = [
        '001_initial_schema',
        // Add more migrations here
      ];

      for (const migration of migrations) {
        if (!executed.has(migration)) {
          logger.info(`Running migration: ${migration}`);
          // Execute migration logic here
          await db.query('INSERT INTO migrations (name) VALUES ($1)', [migration]);
          logger.info(`Migration completed: ${migration}`);
        }
      }
    } catch (error) {
      logger.error('Migration failed', error);
      throw error;
    }
  }
}

// Initialize database
export async function initializeDatabase(): Promise<void> {
  try {
    const isConnected = await db.testConnection();
    if (!isConnected) {
      throw new Error('Failed to connect to database');
    }
    
    await Migration.runMigrations();
    logger.info('Database initialized successfully');
  } catch (error) {
    logger.error('Database initialization failed', error);
    throw error;
  }
}

export default db;
