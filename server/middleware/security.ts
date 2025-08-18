import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { db } from '../db';
import { users } from '@shared/schema';
import { eq, and, lt } from 'drizzle-orm';
import { PrivacyComplianceService } from '../services/encryption';

// Enhanced security middleware for clinical dashboard and PII compliance
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: string;
    claims?: any;
    licenseNumber?: string;
  };
  securityLevel?: 'standard' | 'clinical' | 'admin';
}

// Role-based access control
export const requireRole = (allowedRoles: string[]) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          message: "Authentication required",
          code: "AUTH_REQUIRED" 
        });
      }

      const userId = req.user.claims?.sub || req.user.id;
      const [user] = await db.select().from(users).where(eq(users.id, userId));

      if (!user) {
        return res.status(401).json({ 
          message: "User not found",
          code: "USER_NOT_FOUND" 
        });
      }

      // Check account security
      if (user.accountLocked) {
        return res.status(423).json({ 
          message: "Account locked due to security violations",
          code: "ACCOUNT_LOCKED" 
        });
      }

      // Verify role authorization
      if (!allowedRoles.includes(user.role || 'user')) {
        await logSecurityEvent(userId, 'UNAUTHORIZED_ACCESS_ATTEMPT', req);
        return res.status(403).json({ 
          message: "Insufficient privileges",
          code: "INSUFFICIENT_PRIVILEGES" 
        });
      }

      // Verify privacy consent for PII access
      if (!PrivacyComplianceService.hasValidConsent(user)) {
        return res.status(403).json({ 
          message: "Privacy consent required",
          code: "PRIVACY_CONSENT_REQUIRED" 
        });
      }

      // Enhanced validation for clinical role
      if (user.role === 'clinician' && !user.licenseNumber) {
        return res.status(403).json({ 
          message: "Valid license required for clinical access",
          code: "LICENSE_REQUIRED" 
        });
      }

      // Set security context
      req.user = {
        id: userId,
        role: user.role || 'user',
        claims: req.user.claims,
        licenseNumber: user.licenseNumber
      };

      req.securityLevel = user.role === 'admin' ? 'admin' : 
                         user.role === 'clinician' ? 'clinical' : 'standard';

      // Update security audit timestamp
      await db.update(users)
        .set({ lastSecurityAudit: new Date() })
        .where(eq(users.id, userId));

      next();
    } catch (error) {
      console.error('Authorization error:', error);
      return res.status(500).json({ 
        message: "Security validation failed",
        code: "SECURITY_ERROR" 
      });
    }
  };
};

// Rate limiting for API endpoints
export const clinicalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    message: "Too many requests, please try again later",
    code: "RATE_LIMIT_EXCEEDED"
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Enhanced rate limiting for authentication
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 login attempts per windowMs
  message: {
    message: "Too many login attempts, please try again later",
    code: "LOGIN_RATE_LIMIT"
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Account lockout middleware
export const checkAccountLockout = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user?.id) {
      return next();
    }

    const [user] = await db.select().from(users).where(eq(users.id, req.user.id));
    
    if (user?.accountLocked) {
      const lockoutExpiry = new Date(user.lockoutTimestamp!);
      lockoutExpiry.setMinutes(lockoutExpiry.getMinutes() + 30); // 30 minute lockout

      if (new Date() < lockoutExpiry) {
        return res.status(423).json({
          message: "Account temporarily locked due to security violations",
          code: "ACCOUNT_LOCKED",
          unlockTime: lockoutExpiry.toISOString()
        });
      } else {
        // Unlock account after expiry
        await db.update(users)
          .set({ 
            accountLocked: false, 
            failedLoginAttempts: 0, 
            lockoutTimestamp: null 
          })
          .where(eq(users.id, req.user.id));
      }
    }

    next();
  } catch (error) {
    console.error('Account lockout check failed:', error);
    next();
  }
};

// PII access logging middleware
export const logPIIAccess = (dataType: string) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const securityLevel = req.securityLevel;

      await logSecurityEvent(userId, 'PII_ACCESS', req, {
        dataType,
        securityLevel,
        endpoint: req.path
      });

      next();
    } catch (error) {
      console.error('PII access logging failed:', error);
      next();
    }
  };
};

// Security event logging
async function logSecurityEvent(userId: string, eventType: string, req: Request, metadata?: any) {
  try {
    // In production, this would go to a secure audit log service
    console.log({
      timestamp: new Date().toISOString(),
      userId,
      eventType,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      endpoint: req.path,
      method: req.method,
      metadata
    });

    // Could also store in dedicated audit_logs table
  } catch (error) {
    console.error('Security logging failed:', error);
  }
}

// GDPR compliance headers
export const setPrivacyHeaders = (req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'");
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  next();
};

// Data retention check
export const checkDataRetention = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (req.user?.id) {
      const [user] = await db.select().from(users).where(eq(users.id, req.user.id));
      
      if (user?.dataRetentionExpiry && new Date() > user.dataRetentionExpiry) {
        return res.status(403).json({
          message: "Data retention period expired. Please contact support.",
          code: "DATA_RETENTION_EXPIRED"
        });
      }
    }
    
    next();
  } catch (error) {
    console.error('Data retention check failed:', error);
    next();
  }
};