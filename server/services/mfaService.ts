import { db } from "../db";
import { 
  userMFA, 
  type InsertUserMFA,
  type UserMFA,
  users
} from "../../shared/schema";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";

// Simple TOTP implementation (simplified for now until otplib is available)
class SimpleAuthenticator {
  generateSecret(): string {
    return crypto.randomBytes(20).toString('base64');
  }
  
  keyuri(account: string, service: string, secret: string): string {
    return `otpauth://totp/${service}:${account}?secret=${secret}&issuer=${service}`;
  }
  
  check(token: string, secret: string): boolean {
    // Simplified TOTP check - in production, use proper TOTP implementation
    const currentTime = Math.floor(Date.now() / 30000);
    const expectedToken = this.generateTOTP(secret, currentTime);
    const previousToken = this.generateTOTP(secret, currentTime - 1);
    
    return token === expectedToken || token === previousToken;
  }
  
  private generateTOTP(secret: string, timeSlot: number): string {
    const secretBuffer = Buffer.from(secret, 'base64');
    const timeBuffer = Buffer.alloc(8);
    timeBuffer.writeUInt32BE(timeSlot, 4);
    
    const hmac = crypto.createHmac('sha1', secretBuffer);
    hmac.update(timeBuffer);
    const hash = hmac.digest();
    
    const offset = hash[hash.length - 1] & 0xf;
    const code = ((hash[offset] & 0x7f) << 24) |
                 ((hash[offset + 1] & 0xff) << 16) |
                 ((hash[offset + 2] & 0xff) << 8) |
                 (hash[offset + 3] & 0xff);
    
    return (code % 1000000).toString().padStart(6, '0');
  }
}

const authenticator = new SimpleAuthenticator();

export class MFAService {
  /**
   * Enable 2FA for a user with TOTP
   */
  async enableTOTP(userId: string): Promise<{
    secret: string;
    qrCodeUrl: string;
    backupCodes: string[];
  }> {
    // Generate TOTP secret
    const secret = authenticator.generateSecret();
    
    // Generate backup codes
    const backupCodes = this.generateBackupCodes();
    
    // Get user for QR code
    const [user] = await db
      .select({ email: users.email, firstName: users.firstName })
      .from(users)
      .where(eq(users.id, userId));
    
    if (!user) {
      throw new Error('User not found');
    }
    
    // Create QR code URL
    const appName = 'NeuroBridge';
    const qrCodeUrl = authenticator.keyuri(
      user.email || 'user',
      appName,
      secret
    );
    
    // Store MFA configuration (not yet enabled)
    await db.insert(userMFA).values({
      userId,
      method: 'totp',
      secret: this.encryptSecret(secret),
      backupCodes: backupCodes,
      enabled: false,
      verified: false
    }).onConflictDoUpdate({
      target: userMFA.userId,
      set: {
        method: 'totp',
        secret: this.encryptSecret(secret),
        backupCodes: backupCodes,
        enabled: false,
        verified: false,
        updatedAt: new Date()
      }
    });
    
    return {
      secret,
      qrCodeUrl,
      backupCodes
    };
  }

  /**
   * Verify TOTP token and enable 2FA
   */
  async verifyAndEnableTOTP(userId: string, token: string): Promise<boolean> {
    const [mfaConfig] = await db
      .select()
      .from(userMFA)
      .where(eq(userMFA.userId, userId));
    
    if (!mfaConfig || mfaConfig.method !== 'totp') {
      throw new Error('TOTP not configured for this user');
    }
    
    const decryptedSecret = this.decryptSecret(mfaConfig.secret!);
    const isValid = authenticator.check(token, decryptedSecret);
    
    if (isValid) {
      // Enable and verify MFA
      await db
        .update(userMFA)
        .set({
          enabled: true,
          verified: true,
          lastUsed: new Date(),
          failedAttempts: 0,
          updatedAt: new Date()
        })
        .where(eq(userMFA.userId, userId));
      
      return true;
    } else {
      // Increment failed attempts
      await this.incrementFailedAttempts(userId);
      return false;
    }
  }

  /**
   * Verify TOTP token for login
   */
  async verifyTOTP(userId: string, token: string): Promise<boolean> {
    const [mfaConfig] = await db
      .select()
      .from(userMFA)
      .where(and(
        eq(userMFA.userId, userId),
        eq(userMFA.enabled, true),
        eq(userMFA.verified, true)
      ));
    
    if (!mfaConfig) {
      throw new Error('2FA not enabled for this user');
    }
    
    // Check if account is locked
    if (mfaConfig.lockedUntil && mfaConfig.lockedUntil > new Date()) {
      throw new Error('Account temporarily locked due to failed attempts');
    }
    
    const decryptedSecret = this.decryptSecret(mfaConfig.secret!);
    const isValid = authenticator.check(token, decryptedSecret);
    
    if (isValid) {
      // Reset failed attempts and update last used
      await db
        .update(userMFA)
        .set({
          lastUsed: new Date(),
          failedAttempts: 0,
          lockedUntil: null,
          updatedAt: new Date()
        })
        .where(eq(userMFA.userId, userId));
      
      return true;
    } else {
      // Increment failed attempts
      await this.incrementFailedAttempts(userId);
      return false;
    }
  }

  /**
   * Verify backup code
   */
  async verifyBackupCode(userId: string, code: string): Promise<boolean> {
    const [mfaConfig] = await db
      .select()
      .from(userMFA)
      .where(and(
        eq(userMFA.userId, userId),
        eq(userMFA.enabled, true)
      ));
    
    if (!mfaConfig || !mfaConfig.backupCodes) {
      return false;
    }
    
    const backupCodes = mfaConfig.backupCodes as string[];
    const codeIndex = backupCodes.indexOf(code);
    
    if (codeIndex !== -1) {
      // Remove used backup code
      const updatedCodes = backupCodes.filter((_, index) => index !== codeIndex);
      
      await db
        .update(userMFA)
        .set({
          backupCodes: updatedCodes,
          lastUsed: new Date(),
          failedAttempts: 0,
          lockedUntil: null,
          updatedAt: new Date()
        })
        .where(eq(userMFA.userId, userId));
      
      return true;
    }
    
    await this.incrementFailedAttempts(userId);
    return false;
  }

  /**
   * Disable 2FA for a user
   */
  async disable2FA(userId: string): Promise<void> {
    await db
      .update(userMFA)
      .set({
        enabled: false,
        verified: false,
        secret: null,
        backupCodes: null,
        failedAttempts: 0,
        lockedUntil: null,
        updatedAt: new Date()
      })
      .where(eq(userMFA.userId, userId));
  }

  /**
   * Check if user has 2FA enabled
   */
  async is2FAEnabled(userId: string): Promise<boolean> {
    const [mfaConfig] = await db
      .select({ enabled: userMFA.enabled, verified: userMFA.verified })
      .from(userMFA)
      .where(eq(userMFA.userId, userId));
    
    return mfaConfig?.enabled && mfaConfig?.verified || false;
  }

  /**
   * Get user's 2FA configuration
   */
  async get2FAConfig(userId: string): Promise<Partial<UserMFA> | null> {
    const [mfaConfig] = await db
      .select({
        method: userMFA.method,
        enabled: userMFA.enabled,
        verified: userMFA.verified,
        lastUsed: userMFA.lastUsed,
        failedAttempts: userMFA.failedAttempts,
        lockedUntil: userMFA.lockedUntil
      })
      .from(userMFA)
      .where(eq(userMFA.userId, userId));
    
    return mfaConfig || null;
  }

  /**
   * Generate new backup codes
   */
  async generateNewBackupCodes(userId: string): Promise<string[]> {
    const backupCodes = this.generateBackupCodes();
    
    await db
      .update(userMFA)
      .set({
        backupCodes: backupCodes,
        updatedAt: new Date()
      })
      .where(eq(userMFA.userId, userId));
    
    return backupCodes;
  }

  /**
   * Get remaining backup codes count
   */
  async getRemainingBackupCodes(userId: string): Promise<number> {
    const [mfaConfig] = await db
      .select({ backupCodes: userMFA.backupCodes })
      .from(userMFA)
      .where(eq(userMFA.userId, userId));
    
    if (!mfaConfig?.backupCodes) {
      return 0;
    }
    
    return (mfaConfig.backupCodes as string[]).length;
  }

  /**
   * Private helper methods
   */
  private generateBackupCodes(count: number = 10): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      // Generate 8-character alphanumeric codes
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      codes.push(code);
    }
    return codes;
  }

  private encryptSecret(secret: string): string {
    // In production, use proper encryption with environment variables
    const algorithm = 'aes-256-gcm';
    const key = process.env.MFA_ENCRYPTION_KEY || 'default-key-change-in-production';
    const keyBuffer = crypto.scryptSync(key, 'salt', 32);
    
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(algorithm, keyBuffer);
    
    let encrypted = cipher.update(secret, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    return iv.toString('hex') + ':' + encrypted;
  }

  private decryptSecret(encryptedSecret: string): string {
    const algorithm = 'aes-256-gcm';
    const key = process.env.MFA_ENCRYPTION_KEY || 'default-key-change-in-production';
    const keyBuffer = crypto.scryptSync(key, 'salt', 32);
    
    const parts = encryptedSecret.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    
    const decipher = crypto.createDecipher(algorithm, keyBuffer);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  private async incrementFailedAttempts(userId: string): Promise<void> {
    const [mfaConfig] = await db
      .select({ failedAttempts: userMFA.failedAttempts })
      .from(userMFA)
      .where(eq(userMFA.userId, userId));
    
    const newFailedAttempts = (mfaConfig?.failedAttempts || 0) + 1;
    const lockUntil = newFailedAttempts >= 5 
      ? new Date(Date.now() + 15 * 60 * 1000) // Lock for 15 minutes
      : null;
    
    await db
      .update(userMFA)
      .set({
        failedAttempts: newFailedAttempts,
        lockedUntil: lockUntil,
        updatedAt: new Date()
      })
      .where(eq(userMFA.userId, userId));
  }
}

export const mfaService = new MFAService();