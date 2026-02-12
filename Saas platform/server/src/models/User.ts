import { db } from '../database/connection';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
}

export interface UpdateUserData {
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  email_verified?: boolean;
}

export class UserModel {
  static async create(userData: CreateUserData): Promise<User> {
    const password_hash = await bcrypt.hash(userData.password, 12);
    const query = `
      INSERT INTO users (email, password_hash, first_name, last_name, avatar_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const result = await db.query(query, [
      userData.email,
      password_hash,
      userData.first_name,
      userData.last_name,
      userData.avatar_url
    ]);
    
    return result.rows[0];
  }

  static async findById(id: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await db.query(query, [email]);
    return result.rows[0] || null;
  }

  static async update(id: string, userData: UpdateUserData): Promise<User | null> {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (userData.first_name !== undefined) {
      fields.push(`first_name = $${paramIndex++}`);
      values.push(userData.first_name);
    }
    if (userData.last_name !== undefined) {
      fields.push(`last_name = $${paramIndex++}`);
      values.push(userData.last_name);
    }
    if (userData.avatar_url !== undefined) {
      fields.push(`avatar_url = $${paramIndex++}`);
      values.push(userData.avatar_url);
    }
    if (userData.email_verified !== undefined) {
      fields.push(`email_verified = $${paramIndex++}`);
      values.push(userData.email_verified);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    const query = `
      UPDATE users 
      SET ${fields.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;
    
    values.push(id);
    const result = await db.query(query, values);
    return result.rows[0] || null;
  }

  static async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM users WHERE id = $1';
    const result = await db.query(query, [id]);
    return result.rowCount > 0;
  }

  static async verifyPassword(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;

    const isValid = await bcrypt.compare(password, user.password_hash);
    return isValid ? user : null;
  }

  static async changePassword(id: string, newPassword: string): Promise<boolean> {
    const password_hash = await bcrypt.hash(newPassword, 12);
    const query = `
      UPDATE users 
      SET password_hash = $1
      WHERE id = $2
    `;
    
    const result = await db.query(query, [password_hash, id]);
    return result.rowCount > 0;
  }
}
