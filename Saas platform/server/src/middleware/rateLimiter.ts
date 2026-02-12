import { RateLimiterMemory } from 'rate-limiter-flexible';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

// General API rate limiter
const apiRateLimiter = new RateLimiterMemory({
  keyGenerator: (req: Request) => req.ip,
  points: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  duration: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000') / 1000, // Convert to seconds
});

// Authentication rate limiter (stricter)
const authRateLimiter = new RateLimiterMemory({
  keyGenerator: (req: Request) => req.ip,
  points: 5,
  duration: 900, // 15 minutes
  blockDuration: 900, // Block for 15 minutes
});

// Password reset rate limiter
const passwordResetRateLimiter = new RateLimiterMemory({
  keyGenerator: (req: Request) => req.ip,
  points: 3,
  duration: 3600, // 1 hour
  blockDuration: 3600, // Block for 1 hour
});

export const rateLimiter = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Use stricter rate limiting for auth endpoints
    if (req.path.includes('/auth/login') || req.path.includes('/auth/register')) {
      await authRateLimiter.consume(req.ip);
    } else if (req.path.includes('/auth/reset-password')) {
      await passwordResetRateLimiter.consume(req.ip);
    } else {
      await apiRateLimiter.consume(req.ip);
    }
    
    next();
  } catch (rejRes: any) {
    const secs = Math.round(rejRes.msBeforeNext / 1000) || 1;
    
    logger.warn('Rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      userAgent: req.get('User-Agent'),
      retryAfter: secs
    });

    res.set('Retry-After', String(secs));
    res.status(429).json({
      error: 'Too many requests',
      retryAfter: secs
    });
  }
};

export const createCustomRateLimiter = (options: {
  points?: number;
  duration?: number;
  blockDuration?: number;
}) => {
  return new RateLimiterMemory({
    keyGenerator: (req: Request) => req.ip,
    points: options.points || 100,
    duration: options.duration || 900,
    blockDuration: options.blockDuration || 900,
  });
};
