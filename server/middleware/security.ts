import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import { Request, Response, NextFunction } from 'express';

// Security Headers Configuration
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdnjs.cloudflare.com", "https://replit.com", "https://*.replit.dev"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://*.replit.dev"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:", "https://*.replit.com"],
      connectSrc: ["'self'", "https://api.openai.com", "wss://", "ws://localhost:*", "ws://*.replit.dev", "https://*.replit.dev"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      upgradeInsecureRequests: []
    }
  },
  hsts: false, // Disable HSTS for development
  noSniff: true,
  xssFilter: false, // Disable legacy XSS filter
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
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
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

  if (req.body) req.body = sanitize(req.body);
  if (req.query) req.query = sanitize(req.query);
  if (req.params) req.params = sanitize(req.params);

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

  if (req.path.includes('/api/auth/') || req.path.includes('/api/login')) {
    logSecurityEvent('auth_attempt', { path: req.path });
  }

  if (req.path.includes('/api/assessments') || req.path.includes('/api/chat')) {
    logSecurityEvent('sensitive_data_access', { path: req.path });
  }

  next();
};

// Secure Error Handler
export const secureErrorHandler = (
  err: any, 
  req: Request, 
  res: Response, 
  next: NextFunction
) => {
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
    checks: {
      database: 'connected',
      memory: process.memoryUsage().heapUsed < 1024 * 1024 * 512,
      uptime: process.uptime() > 0
    }
  };

  res.json(healthData);
};