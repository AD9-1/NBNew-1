// HIPAA Compliance Middleware for NeuroBridge
import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { CloudWatchLogs } from '@aws-sdk/client-cloudwatch-logs';
import { createHash } from 'crypto';

// AWS CloudWatch client for HIPAA audit logging
const cloudWatchLogs = new CloudWatchLogs({
  region: process.env.AWS_REGION || 'us-east-1',
});

// HIPAA-required audit events
export enum HIPAAAuditEvent {
  DATA_ACCESS = 'DATA_ACCESS',
  DATA_CREATION = 'DATA_CREATION', 
  DATA_MODIFICATION = 'DATA_MODIFICATION',
  DATA_DELETION = 'DATA_DELETION',
  LOGIN_SUCCESS = 'LOGIN_SUCCESS',
  LOGIN_FAILURE = 'LOGIN_FAILURE',
  LOGOUT = 'LOGOUT',
  EMERGENCY_ACCESS = 'EMERGENCY_ACCESS',
  SYSTEM_ACCESS = 'SYSTEM_ACCESS',
  CONFIGURATION_CHANGE = 'CONFIGURATION_CHANGE'
}

// PHI (Protected Health Information) patterns
const PHI_PATTERNS = [
  /\/api\/assessments/,
  /\/api\/chat/,
  /\/api\/users\/\w+/,
  /\/api\/medical/,
  /\/api\/therapy/,
  /\/api\/wellness/,
  /\/api\/mood/,
  /\/api\/stress/,
  /\/api\/meditation/,
  /\/api\/wearable/,
  /\/api\/risk-assessment/
];

// Sensitive data fields requiring encryption
const SENSITIVE_FIELDS = [
  'email',
  'firstName', 
  'lastName',
  'emergencyContactName',
  'emergencyContactEmail',
  'emergencyContactPhone',
  'medicalHistory',
  'notes',
  'content', // chat messages
  'responses' // assessment responses
];

interface AuditLogEntry {
  timestamp: string;
  eventType: HIPAAAuditEvent;
  userId?: string;
  sessionId?: string;
  ipAddress: string;
  userAgent: string;
  resource: string;
  action: string;
  result: 'SUCCESS' | 'FAILURE' | 'UNAUTHORIZED';
  dataElements?: string[];
  requestId: string;
  sourceIp: string;
  location?: string;
  riskScore?: number;
}

/**
 * HIPAA Audit Logging Middleware
 * Logs all access to Protected Health Information (PHI)
 */
export const hipaaAuditMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const requestId = crypto.randomUUID();
  
  // Attach request ID for tracing
  req.headers['x-request-id'] = requestId;
  
  // Check if this request involves PHI
  const involvesPHI = PHI_PATTERNS.some(pattern => pattern.test(req.path));
  
  if (involvesPHI) {
    const auditEntry: AuditLogEntry = {
      timestamp: new Date().toISOString(),
      eventType: getEventType(req.method, req.path),
      userId: (req as any).user?.id,
      sessionId: req.sessionID,
      ipAddress: getClientIP(req),
      userAgent: req.get('User-Agent') || 'Unknown',
      resource: req.path,
      action: req.method,
      result: 'SUCCESS', // Will be updated if error occurs
      requestId,
      sourceIp: getClientIP(req),
      dataElements: extractDataElements(req.body),
      riskScore: calculateRiskScore(req)
    };

    // Store audit entry for later logging
    (req as any).auditEntry = auditEntry;

    // Log completion when response finishes
    res.on('finish', async () => {
      auditEntry.result = res.statusCode >= 400 ? 'FAILURE' : 'SUCCESS';
      await logHIPAAAudit(auditEntry);
    });
  }

  next();
};

/**
 * Data Encryption Middleware
 * Encrypts sensitive data fields in responses
 */
export const dataEncryptionMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const originalJson = res.json;
  
  res.json = function(data: any) {
    if (data && typeof data === 'object') {
      const encryptedData = encryptSensitiveFields(data);
      return originalJson.call(this, encryptedData);
    }
    return originalJson.call(this, data);
  };
  
  next();
};

/**
 * Data Anonymization Middleware
 * Removes or hashes PII for analytics and logging
 */
export const dataAnonymizationMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Anonymize request body for logging
  if (req.body && typeof req.body === 'object') {
    (req as any).anonymizedBody = anonymizeData(req.body);
  }
  
  next();
};

/**
 * HIPAA Access Control Middleware
 * Enforces role-based access to sensitive endpoints
 */
export const hipaaAccessControlMiddleware = (requiredRole: string = 'user') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Authentication required for PHI access'
      });
    }

    // Check role-based access
    if (requiredRole === 'clinician' && user.role !== 'clinician' && user.role !== 'admin') {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Clinician access required'
      });
    }

    // Check if user is accessing their own data
    const userId = req.params.userId || req.query.userId;
    if (userId && userId !== user.id && user.role !== 'clinician' && user.role !== 'admin') {
      return res.status(403).json({
        error: 'Forbidden', 
        message: 'Access to other user data prohibited'
      });
    }

    next();
  };
};

/**
 * Emergency Access Override Middleware
 * Allows emergency access with enhanced logging
 */
export const emergencyAccessMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const isEmergencyAccess = req.headers['x-emergency-access'] === 'true';
  
  if (isEmergencyAccess) {
    // Log emergency access
    const auditEntry: AuditLogEntry = {
      timestamp: new Date().toISOString(),
      eventType: HIPAAAuditEvent.EMERGENCY_ACCESS,
      userId: (req as any).user?.id || 'EMERGENCY_USER',
      sessionId: req.sessionID,
      ipAddress: getClientIP(req),
      userAgent: req.get('User-Agent') || 'Unknown',
      resource: req.path,
      action: 'EMERGENCY_ACCESS',
      result: 'SUCCESS',
      requestId: crypto.randomUUID(),
      sourceIp: getClientIP(req),
      riskScore: 10 // Maximum risk for emergency access
    };

    logHIPAAAudit(auditEntry);
  }
  
  next();
};

// Helper Functions

function getEventType(method: string, path: string): HIPAAAuditEvent {
  if (method === 'GET') return HIPAAAuditEvent.DATA_ACCESS;
  if (method === 'POST') return HIPAAAuditEvent.DATA_CREATION;
  if (method === 'PUT' || method === 'PATCH') return HIPAAAuditEvent.DATA_MODIFICATION;
  if (method === 'DELETE') return HIPAAAuditEvent.DATA_DELETION;
  return HIPAAAuditEvent.SYSTEM_ACCESS;
}

function getClientIP(req: Request): string {
  return req.ip || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req as any).connection.socket?.remoteAddress ||
         req.headers['x-forwarded-for'] as string ||
         'Unknown';
}

function extractDataElements(body: any): string[] {
  if (!body || typeof body !== 'object') return [];
  
  const elements: string[] = [];
  
  for (const key of Object.keys(body)) {
    if (SENSITIVE_FIELDS.includes(key)) {
      elements.push(key);
    }
  }
  
  return elements;
}

function calculateRiskScore(req: Request): number {
  let score = 0;
  
  // IP-based risk
  const ip = getClientIP(req);
  if (ip.includes('::1') || ip.includes('127.0.0.1')) score += 0; // Local
  else score += 2; // External
  
  // Time-based risk (higher score for unusual hours)
  const hour = new Date().getHours();
  if (hour < 6 || hour > 22) score += 3;
  
  // Method-based risk
  if (req.method === 'DELETE') score += 5;
  if (req.method === 'PUT' || req.method === 'PATCH') score += 3;
  
  // Bulk operation risk
  if (req.body && Array.isArray(req.body) && req.body.length > 10) score += 4;
  
  return Math.min(score, 10); // Cap at 10
}

function encryptSensitiveFields(data: any): any {
  if (!data || typeof data !== 'object') return data;
  
  const encrypted = { ...data };
  
  for (const field of SENSITIVE_FIELDS) {
    if (encrypted[field] && typeof encrypted[field] === 'string') {
      encrypted[field] = encryptPHI(encrypted[field]);
    }
  }
  
  // Handle arrays
  if (Array.isArray(encrypted)) {
    return encrypted.map(item => encryptSensitiveFields(item));
  }
  
  // Handle nested objects
  for (const key of Object.keys(encrypted)) {
    if (typeof encrypted[key] === 'object') {
      encrypted[key] = encryptSensitiveFields(encrypted[key]);
    }
  }
  
  return encrypted;
}

function anonymizeData(data: any): any {
  if (!data || typeof data !== 'object') return data;
  
  const anonymized = { ...data };
  
  for (const field of SENSITIVE_FIELDS) {
    if (anonymized[field]) {
      // Replace with hash for analytics while preserving data patterns
      anonymized[field] = createHash('sha256')
        .update(anonymized[field].toString())
        .digest('hex')
        .substring(0, 8);
    }
  }
  
  return anonymized;
}

function encryptPHI(data: string): string {
  try {
    const algorithm = 'aes-256-gcm';
    const key = Buffer.from(process.env.ENCRYPTION_KEY!, 'base64');
    const iv = crypto.randomBytes(16);
    
    const cipher = crypto.createCipher(algorithm, key);
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Include IV for decryption
    return iv.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('Encryption failed:', error);
    return '[ENCRYPTED]'; // Fallback
  }
}

function decryptPHI(encryptedData: string): string {
  try {
    const algorithm = 'aes-256-gcm';
    const key = Buffer.from(process.env.ENCRYPTION_KEY!, 'base64');
    
    const [ivHex, encrypted] = encryptedData.split(':');
    const iv = Buffer.from(ivHex, 'hex');
    
    const decipher = crypto.createDecipher(algorithm, key);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Decryption failed:', error);
    return '[DECRYPTION_FAILED]';
  }
}

async function logHIPAAAudit(auditEntry: AuditLogEntry): Promise<void> {
  try {
    // Local logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('HIPAA_AUDIT:', JSON.stringify(auditEntry, null, 2));
      return;
    }

    // CloudWatch logging for production
    const logGroupName = process.env.AWS_LOG_GROUP || '/ecs/neurobridge';
    const logStreamName = `hipaa-audit-${new Date().toISOString().split('T')[0]}`;

    await cloudWatchLogs.putLogEvents({
      logGroupName,
      logStreamName,
      logEvents: [
        {
          timestamp: Date.now(),
          message: JSON.stringify(auditEntry)
        }
      ]
    });
  } catch (error) {
    console.error('Failed to log HIPAA audit entry:', error);
    // Always log locally as backup
    console.log('HIPAA_AUDIT_BACKUP:', JSON.stringify(auditEntry));
  }
}

// Export utility functions for manual auditing
export { encryptPHI, decryptPHI, logHIPAAAudit, HIPAAAuditEvent };