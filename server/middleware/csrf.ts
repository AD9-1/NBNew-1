import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

// CSRF Protection Middleware
export function csrfProtection(req: Request, res: Response, next: NextFunction) {
  // Skip CSRF for development environment or specific conditions
  if (process.env.NODE_ENV === 'development' || req.method === 'GET' || req.path.includes('/api/auth/')) {
    return next();
  }

  const token = req.headers['x-csrf-token'] as string;
  const sessionToken = (req as any).session?.csrfToken;

  if (!token || !sessionToken || token !== sessionToken) {
    return res.status(403).json({
      error: 'Invalid CSRF token',
      code: 'CSRF_TOKEN_INVALID'
    });
  }

  next();
}

// Generate CSRF token for session
export function generateCSRFToken(req: Request, res: Response, next: NextFunction) {
  if (!(req as any).session.csrfToken) {
    (req as any).session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  next();
}

// Provide CSRF token to client
export function provideCSRFToken(req: Request, res: Response) {
  res.json({
    csrfToken: (req as any).session.csrfToken
  });
}