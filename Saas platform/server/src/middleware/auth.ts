import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';
import { WorkspaceModel } from '../models/Workspace';
import { logger } from '../utils/logger';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  workspace?: {
    id: string;
    role: string;
  };
}

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({ error: 'Access token required' });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const user = await UserModel.findById(decoded.userId);

    if (!user) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name
    };

    next();
  } catch (error) {
    logger.error('Authentication error', { error });
    res.status(401).json({ error: 'Invalid token' });
  }
};

export const requireWorkspaceAccess = (requiredRole: 'owner' | 'admin' | 'editor' | 'viewer' = 'viewer') => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const workspaceId = req.params.workspaceId || req.params.id || req.body.workspace_id;
      
      if (!workspaceId) {
        res.status(400).json({ error: 'Workspace ID required' });
        return;
      }

      const hasPermission = await WorkspaceModel.hasPermission(workspaceId, req.user.id, requiredRole);
      
      if (!hasPermission) {
        res.status(403).json({ error: 'Insufficient permissions' });
        return;
      }

      const role = await WorkspaceModel.getMemberRole(workspaceId, req.user.id);
      req.workspace = {
        id: workspaceId,
        role: role!
      };

      next();
    } catch (error) {
      logger.error('Workspace access check error', { error });
      res.status(500).json({ error: 'Internal server error' });
    }
  };
};

export const optionalWorkspaceAccess = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      next();
      return;
    }

    const workspaceId = req.params.workspaceId || req.params.id || req.body.workspace_id;
    
    if (!workspaceId) {
      next();
      return;
    }

    const role = await WorkspaceModel.getMemberRole(workspaceId, req.user.id);
    
    if (role) {
      req.workspace = {
        id: workspaceId,
        role
      };
    }

    next();
  } catch (error) {
    logger.error('Optional workspace access check error', { error });
    next();
  }
};
