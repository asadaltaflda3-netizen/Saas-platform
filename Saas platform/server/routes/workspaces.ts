import { Router, Request, Response } from 'express';
import { WorkspaceModel } from '../models/Workspace';
import { authenticateToken, AuthenticatedRequest, requireWorkspaceAccess } from '../middleware/auth';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

interface CreateWorkspaceRequest {
  name: string;
  slug: string;
  description?: string;
  avatar_url?: string;
  settings?: Record<string, any>;
}

interface UpdateWorkspaceRequest {
  name?: string;
  description?: string;
  avatar_url?: string;
  settings?: Record<string, any>;
}

interface InviteMemberRequest {
  email: string;
  role: 'admin' | 'editor' | 'viewer';
}

// Get all workspaces for the current user
router.get('/', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const workspaces = await WorkspaceModel.findByUserId(req.user!.id);
  
  res.json({
    workspaces: workspaces.map(workspace => ({
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      description: workspace.description,
      avatar_url: workspace.avatar_url,
      settings: workspace.settings,
      created_at: workspace.created_at,
      updated_at: workspace.updated_at
    }))
  });
}));

// Create a new workspace
router.post('/', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { name, slug, description, avatar_url, settings }: CreateWorkspaceRequest = req.body;

  if (!name || !slug) {
    throw createError('Name and slug are required', 400);
  }

  // Validate slug format
  if (!slug.match(/^[a-z0-9-]+$/)) {
    throw createError('Slug must contain only lowercase letters, numbers, and hyphens', 400);
  }

  // Check if slug already exists
  const existingWorkspace = await WorkspaceModel.findBySlug(slug);
  if (existingWorkspace) {
    throw createError('Workspace with this slug already exists', 409);
  }

  const workspace = await WorkspaceModel.create({
    name,
    slug,
    description,
    avatar_url,
    settings,
    created_by: req.user!.id
  });

  logger.info('Workspace created', { workspaceId: workspace.id, userId: req.user!.id });

  res.status(201).json({
    message: 'Workspace created successfully',
    workspace
  });
}));

// Get a specific workspace
router.get('/:workspaceId', authenticateToken, requireWorkspaceAccess('viewer'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const workspace = await WorkspaceModel.findById(req.params.workspaceId);
  
  if (!workspace) {
    throw createError('Workspace not found', 404);
  }

  const members = await WorkspaceModel.getMembers(workspace.id);

  res.json({
    workspace: {
      ...workspace,
      members: members.map(member => ({
        id: member.id,
        user_id: member.user_id,
        role: member.role,
        joined_at: member.joined_at,
        email: member.email,
        first_name: member.first_name,
        last_name: member.last_name,
        avatar_url: member.avatar_url
      }))
    }
  });
}));

// Update a workspace
router.put('/:workspaceId', authenticateToken, requireWorkspaceAccess('admin'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { name, description, avatar_url, settings }: UpdateWorkspaceRequest = req.body;

  const workspace = await WorkspaceModel.update(req.params.workspaceId, {
    name,
    description,
    avatar_url,
    settings
  });

  if (!workspace) {
    throw createError('Workspace not found', 404);
  }

  logger.info('Workspace updated', { workspaceId: workspace.id, userId: req.user!.id });

  res.json({
    message: 'Workspace updated successfully',
    workspace
  });
}));

// Delete a workspace
router.delete('/:workspaceId', authenticateToken, requireWorkspaceAccess('owner'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const success = await WorkspaceModel.delete(req.params.workspaceId);
  
  if (!success) {
    throw createError('Workspace not found', 404);
  }

  logger.info('Workspace deleted', { workspaceId: req.params.workspaceId, userId: req.user!.id });

  res.json({
    message: 'Workspace deleted successfully'
  });
}));

// Get workspace members
router.get('/:workspaceId/members', authenticateToken, requireWorkspaceAccess('viewer'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const members = await WorkspaceModel.getMembers(req.params.workspaceId);

  res.json({
    members: members.map(member => ({
      id: member.id,
      user_id: member.user_id,
      role: member.role,
      joined_at: member.joined_at,
      email: member.email,
      first_name: member.first_name,
      last_name: member.last_name,
      avatar_url: member.avatar_url
    }))
  });
}));

// Add member to workspace (simplified - in production, you'd want to send invitations)
router.post('/:workspaceId/members', authenticateToken, requireWorkspaceAccess('admin'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { email, role }: InviteMemberRequest = req.body;

  if (!email || !role) {
    throw createError('Email and role are required', 400);
  }

  // In a real implementation, you would:
  // 1. Check if user exists by email
  // 2. Send invitation email
  // 3. Create invitation record
  // 4. Handle invitation acceptance

  // For now, we'll assume the user exists and add them directly
  // This is a simplified version for demonstration
  
  throw createError('Invitation system not implemented in this demo', 501);
}));

// Update member role
router.put('/:workspaceId/members/:userId', authenticateToken, requireWorkspaceAccess('owner'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { role }: { role: 'owner' | 'admin' | 'editor' | 'viewer' } = req.body;

  if (!role) {
    throw createError('Role is required', 400);
  }

  // Prevent owners from removing their own owner role
  if (req.params.userId === req.user!.id && role !== 'owner') {
    throw createError('Cannot change your own owner role', 400);
  }

  const success = await WorkspaceModel.updateMemberRole(req.params.workspaceId, req.params.userId, role);
  
  if (!success) {
    throw createError('Member not found', 404);
  }

  logger.info('Member role updated', { 
    workspaceId: req.params.workspaceId, 
    userId: req.params.userId, 
    newRole: role,
    updatedBy: req.user!.id 
  });

  res.json({
    message: 'Member role updated successfully'
  });
}));

// Remove member from workspace
router.delete('/:workspaceId/members/:userId', authenticateToken, requireWorkspaceAccess('admin'), asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  // Prevent owners from removing themselves
  if (req.params.userId === req.user!.id) {
    throw createError('Cannot remove yourself from workspace', 400);
  }

  const success = await WorkspaceModel.removeMember(req.params.workspaceId, req.params.userId);
  
  if (!success) {
    throw createError('Member not found', 404);
  }

  logger.info('Member removed from workspace', { 
    workspaceId: req.params.workspaceId, 
    userId: req.params.userId,
    removedBy: req.user!.id 
  });

  res.json({
    message: 'Member removed successfully'
  });
}));

export { router as workspaceRoutes };
