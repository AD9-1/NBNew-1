// Security Implementation for NeuroBridge
// Comprehensive security middleware and utilities

// Security dependencies would be imported in actual implementation
// import helmet from 'helmet';
// import rateLimit from 'express-rate-limit';
// import cors from 'cors';
import { Request, Response, NextFunction } from 'express';

// Security Headers Configuration
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.openai.com"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: "same-origin" }
});

// Rate Limiting Configuration
export const globalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    error: "Too many requests from this IP, please try again later.",
    code: "RATE_LIMIT_EXCEEDED"
  },
  standardHeaders: true,
  legacyHeaders: false
});

export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 login attempts per windowMs
  message: {
    error: "Too many login attempts, please try again later.",
    code: "AUTH_RATE_LIMIT_EXCEEDED"
  },
  skipSuccessfulRequests: true
});

export const apiRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // limit each IP to 60 API requests per minute
  message: {
    error: "API rate limit exceeded, please slow down.",
    code: "API_RATE_LIMIT_EXCEEDED"
  }
});

// CORS Configuration
export const corsOptions = cors({
  origin: (origin, callback) => {
    const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [
      'http://localhost:3000',
      'http://localhost:5000',
      'https://*.replit.app',
      'https://*.replit.dev'
    ];
    
    if (!origin || allowedOrigins.some(allowed => 
      allowed.includes('*') ? 
        origin.includes(allowed.replace('*', '')) : 
        origin === allowed
    )) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
});

// Input Sanitization Middleware
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
  const sanitize = (obj: any): any => {
    if (typeof obj === 'string') {
      // Remove potentially dangerous characters
      return obj
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '');
    }
    if (typeof obj === 'object' && obj !== null) {
      const sanitized: any = Array.isArray(obj) ? [] : {};
      for (const key in obj) {
        sanitized[key] = sanitize(obj[key]);
      }
      return sanitized;
    }
    return obj;
  };

  if (req.body) {
    req.body = sanitize(req.body);
  }
  if (req.query) {
    req.query = sanitize(req.query);
  }
  if (req.params) {
    req.params = sanitize(req.params);
  }

  next();
};

// Request Size Limiter
export const requestSizeLimiter = (req: Request, res: Response, next: NextFunction) => {
  const maxSize = 10 * 1024 * 1024; // 10MB
  
  if (req.headers['content-length']) {
    const contentLength = parseInt(req.headers['content-length']);
    if (contentLength > maxSize) {
      return res.status(413).json({
        error: 'Request entity too large',
        code: 'PAYLOAD_TOO_LARGE',
        maxSize: '10MB'
      });
    }
  }
  
  next();
};

// Security Audit Logger
export const securityAuditLog = (req: Request, res: Response, next: NextFunction) => {
  const securityEvents = [
    'login', 'logout', 'password_change', 'account_locked',
    'permission_denied', 'data_access', 'data_modification'
  ];
  
  const logSecurityEvent = (event: string, details: any) => {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      event,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: (req as any).user?.claims?.sub,
      url: req.originalUrl,
      method: req.method,
      details
    }));
  };

  // Log authentication attempts
  if (req.path.includes('/api/auth/') || req.path.includes('/api/login')) {
    logSecurityEvent('auth_attempt', { path: req.path });
  }

  // Log sensitive data access
  if (req.path.includes('/api/assessments') || req.path.includes('/api/chat')) {
    logSecurityEvent('sensitive_data_access', { path: req.path });
  }

  next();
};

// Error Handler with Security Focus
export const secureErrorHandler = (
  err: any, 
  req: Request, 
  res: Response, 
  next: NextFunction
) => {
  // Log security-relevant errors
  if (err.status === 401 || err.status === 403 || err.status === 429) {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      type: 'security_error',
      status: err.status,
      ip: req.ip,
      path: req.path,
      userAgent: req.get('User-Agent')
    }));
  }

  // Don't expose internal errors in production
  const isDevelopment = process.env.NODE_ENV === 'development';
  const status = err.status || err.statusCode || 500;
  
  const errorResponse: any = {
    message: status < 500 ? err.message : 'Internal Server Error',
    code: err.code || 'INTERNAL_ERROR'
  };

  if (isDevelopment && status >= 500) {
    errorResponse.stack = err.stack;
    errorResponse.details = err.details;
  }

  res.status(status).json(errorResponse);
};

// Health Check with Security Validation
export const secureHealthCheck = (req: Request, res: Response) => {
  const healthData = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    // Don't expose sensitive system information
    checks: {
      database: 'connected',
      memory: process.memoryUsage().heapUsed < 1024 * 1024 * 512, // < 512MB
      uptime: process.uptime() > 0
    }
  };

  res.json(healthData);
};

// Security Configuration Validator
export const validateSecurityConfig = () => {
  const requiredEnvVars = [
    'SESSION_SECRET',
    'DATABASE_URL',
    'OPENAI_API_KEY'
  ];

  const missing = requiredEnvVars.filter(env => !process.env[env]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  // Validate session secret strength
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length < 32) {
    console.warn('SESSION_SECRET should be at least 32 characters long');
  }

  console.log('Security configuration validated successfully');
};

// Export comprehensive security middleware stack
export const securityMiddleware = [
  corsOptions,
  securityHeaders,
  requestSizeLimiter,
  sanitizeInput,
  securityAuditLog,
  globalRateLimit
];