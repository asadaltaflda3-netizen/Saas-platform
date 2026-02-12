import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

// Generate JWT token
const generateToken = (userId: string): string => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Register new user
router.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const { email, password, first_name, last_name }: RegisterRequest = req.body;

  // Validation
  if (!email || !password || !first_name || !last_name) {
    throw createError('All fields are required', 400);
  }

  if (password.length < 8) {
    throw createError('Password must be at least 8 characters long', 400);
  }

  if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    throw createError('Invalid email format', 400);
  }

  // Check if user already exists
  const existingUser = await UserModel.findByEmail(email);
  if (existingUser) {
    throw createError('User with this email already exists', 409);
  }

  // Create user
  const user = await UserModel.create({
    email,
    password,
    first_name,
    last_name
  });

  logger.info('User registered', { userId: user.id, email });

  // Generate token
  const token = generateToken(user.id);

  res.status(201).json({
    message: 'User registered successfully',
    user: {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      avatar_url: user.avatar_url,
      email_verified: user.email_verified
    },
    token
  });
}));

// Login user
router.post('/login', asyncHandler(async (req: Request, res: Response) => {
  const { email, password }: LoginRequest = req.body;

  if (!email || !password) {
    throw createError('Email and password are required', 400);
  }

  // Verify credentials
  const user = await UserModel.verifyPassword(email, password);
  if (!user) {
    throw createError('Invalid email or password', 401);
  }

  logger.info('User logged in', { userId: user.id, email });

  // Generate token
  const token = generateToken(user.id);

  res.json({
    message: 'Login successful',
    user: {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      avatar_url: user.avatar_url,
      email_verified: user.email_verified
    },
    token
  });
}));

// Get current user info
router.get('/me', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user = await UserModel.findById(req.user!.id);
  if (!user) {
    throw createError('User not found', 404);
  }

  res.json({
    user: {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      avatar_url: user.avatar_url,
      email_verified: user.email_verified,
      created_at: user.created_at
    }
  });
}));

// Update user profile
router.put('/me', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { first_name, last_name, avatar_url } = req.body;
  
  const user = await UserModel.update(req.user!.id, {
    first_name,
    last_name,
    avatar_url
  });

  if (!user) {
    throw createError('User not found', 404);
  }

  logger.info('User profile updated', { userId: user.id });

  res.json({
    message: 'Profile updated successfully',
    user: {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      avatar_url: user.avatar_url,
      email_verified: user.email_verified
    }
  });
}));

// Change password
router.put('/change-password', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    throw createError('Current password and new password are required', 400);
  }

  if (new_password.length < 8) {
    throw createError('New password must be at least 8 characters long', 400);
  }

  // Verify current password
  const user = await UserModel.findById(req.user!.id);
  if (!user) {
    throw createError('User not found', 404);
  }

  const isValid = await UserModel.verifyPassword(user.email, current_password);
  if (!isValid) {
    throw createError('Current password is incorrect', 401);
  }

  // Update password
  await UserModel.changePassword(req.user!.id, new_password);

  logger.info('Password changed', { userId: user.id });

  res.json({
    message: 'Password changed successfully'
  });
}));

// Logout (client-side token removal, but we can track it server-side if needed)
router.post('/logout', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  logger.info('User logged out', { userId: req.user!.id });
  
  res.json({
    message: 'Logout successful'
  });
}));

export { router as authRoutes };
