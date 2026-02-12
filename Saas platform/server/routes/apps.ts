import { Router, Request, Response } from 'express';
import { AppModel } from '../models/App';
import { authenticateToken, AuthenticatedRequest, requireWorkspaceAccess } from '../middleware/auth';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

interface CreateAppRequest {
  workspace_id: string;
  name: string;
  slug: string;
  description?: string;
  config?: Record<string, any>;
  settings?: Record<string, any>;
}

interface UpdateAppRequest {
  name?: string;
  description?: string;
  config?: Record<string, any>;
  settings?: Record<string, any>;
  status?: 'active' | 'archived' | 'deleted';
}

// Get all apps for a workspace
router.get('/workspace/:workspaceId', authenticateToken, requireWorkspaceAccess('viewer'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { workspaceId } = req.params;
  const { status } = req.query;

  let apps = await AppModel.findByWorkspace(workspaceId);
  
  if (status && typeof status === 'string') {
    apps = apps.filter(app => app.status === status);
  }

  res.json({
    apps: apps.map(app => ({
      id: app.id,
      workspace_id: app.workspace_id,
      name: app.name,
      slug: app.slug,
      description: app.description,
      config: app.config,
      settings: app.settings,
      status: app.status,
      created_at: app.created_at,
      updated_at: app.updated_at
    }))
  });
}));

// Create a new app
router.post('/', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { workspace_id, name, slug, description, config, settings }: CreateAppRequest = req.body;

  if (!workspace_id || !name || !slug) {
    throw createError('Workspace ID, name, and slug are required', 400);
  }

  // Check workspace access
  const hasAccess = await requireWorkspaceAccess('editor')(req, res, () => {});
  if (!hasAccess) {
    return;
  }

  // Validate slug format
  if (!slug.match(/^[a-z0-9-]+$/)) {
    throw createError('Slug must contain only lowercase letters, numbers, and hyphens', 400);
  }

  // Check if slug already exists in the workspace
  const existingApp = await AppModel.findBySlug(workspace_id, slug);
  if (existingApp) {
    throw createError('App with this slug already exists in this workspace', 409);
  }

  const app = await AppModel.create({
    workspace_id,
    name,
    slug,
    description,
    config,
    settings,
    created_by: req.user!.id
  });

  logger.info('App created', { appId: app.id, workspaceId, userId: req.user!.id });

  res.status(201).json({
    message: 'App created successfully',
    app
  });
}));

// Get a specific app
router.get('/:appId', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const app = await AppModel.findById(req.params.appId);
  
  if (!app) {
    throw createError('App not found', 404);
  }

  // Check workspace access
  const hasAccess = await requireWorkspaceAccess('viewer')(req, res, () => {});
  if (!hasAccess) {
    return;
  }

  res.json({
    app
  });
}));

// Update an app
router.put('/:appId', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { name, description, config, settings, status }: UpdateAppRequest = req.body;

  const app = await AppModel.findById(req.params.appId);
  
  if (!app) {
    throw createError('App not found', 404);
  }

  // Check workspace access
  const hasAccess = await requireWorkspaceAccess('editor')(req, res, () => {});
  if (!hasAccess) {
    return;
  }

  const updatedApp = await AppModel.update(req.params.appId, {
    name,
    description,
    config,
    settings,
    status
  });

  if (!updatedApp) {
    throw createError('Failed to update app', 500);
  }

  logger.info('App updated', { appId: req.params.appId, userId: req.user!.id });

  res.json({
    message: 'App updated successfully',
    app: updatedApp
  });
}));

// Delete an app (soft delete)
router.delete('/:appId', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const app = await AppModel.findById(req.params.appId);
  
  if (!app) {
    throw createError('App not found', 404);
  }

  // Check workspace access
  const hasAccess = await requireWorkspaceAccess('admin')(req, res, () => {});
  if (!hasAccess) {
    return;
  }

  const success = await AppModel.delete(req.params.appId);
  
  if (!success) {
    throw createError('Failed to delete app', 500);
  }

  logger.info('App deleted', { appId: req.params.appId, userId: req.user!.id });

  res.json({
    message: 'App deleted successfully'
  });
}));

// Archive an app
router.post('/:appId/archive', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const app = await AppModel.findById(req.params.appId);
  
  if (!app) {
    throw createError('App not found', 404);
  }

  // Check workspace access
  const hasAccess = await requireWorkspaceAccess('editor')(req, res, () => {});
  if (!hasAccess) {
    return;
  }

  const success = await AppModel.archive(req.params.appId);
  
  if (!success) {
    throw createError('Failed to archive app', 500);
  }

  logger.info('App archived', { appId: req.params.appId, userId: req.user!.id });

  res.json({
    message: 'App archived successfully'
  });
}));

// Restore an archived app
router.post('/:appId/restore', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const app = await AppModel.findById(req.params.appId);
  
  if (!app) {
    throw createError('App not found', 404);
  }

  // Check workspace access
  const hasAccess = await requireWorkspaceAccess('editor')(req, res, () => {});
  if (!hasAccess) {
    return;
  }

  const success = await AppModel.restore(req.params.appId);
  
  if (!success) {
    throw createError('Failed to restore app', 500);
  }

  logger.info('App restored', { appId: req.params.appId, userId: req.user!.id });

  res.json({
    message: 'App restored successfully'
  });
}));

// Search apps in a workspace
router.get('/workspace/:workspaceId/search', authenticateToken, requireWorkspaceAccess('viewer'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { workspaceId } = req.params;
  const { q } = req.query;

  if (!q || typeof q !== 'string') {
    throw createError('Search query is required', 400);
  }

  const apps = await AppModel.search(workspaceId, q);

  res.json({
    apps: apps.map(app => ({
      id: app.id,
      workspace_id: app.workspace_id,
      name: app.name,
      slug: app.slug,
      description: app.description,
      config: app.config,
      settings: app.settings,
      status: app.status,
      created_at: app.created_at,
      updated_at: app.updated_at
    }))
  });
}));

// Get workspace app statistics
router.get('/workspace/:workspaceId/stats', authenticateToken, requireWorkspaceAccess('viewer'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { workspaceId } = req.params;

  const stats = await AppModel.getStats(workspaceId);

  res.json({
    stats
  });
}));

export { router as appRoutes };
