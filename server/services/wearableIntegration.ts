import { db } from "../db";
import { wearableDevices, wearableData, wearableDataSync, stressLevels } from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import type { 
  WearableDevice, 
  InsertWearableDevice, 
  InsertWearableData,
  InsertWearableDataSync,
  InsertStressLevel 
} from "@shared/schema";

// Supported wearable device types
export const DEVICE_TYPES = {
  FITBIT: 'fitbit',
  APPLE_WATCH: 'apple_watch',
  GOOGLE_FIT: 'google_fit',
  SAMSUNG_HEALTH: 'samsung_health',
  GARMIN: 'garmin',
  POLAR: 'polar',
} as const;

export type DeviceType = typeof DEVICE_TYPES[keyof typeof DEVICE_TYPES];

// Device-specific API configurations
interface DeviceConfig {
  name: string;
  authUrl: string;
  scopes: string[];
  dataTypes: string[];
  rateLimit: number; // requests per hour
}

export const DEVICE_CONFIGS: Record<DeviceType, DeviceConfig> = {
  [DEVICE_TYPES.FITBIT]: {
    name: 'Fitbit',
    authUrl: 'https://www.fitbit.com/oauth2/authorize',
    scopes: ['activity', 'heartrate', 'sleep', 'profile'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'calories', 'distance'],
    rateLimit: 150,
  },
  [DEVICE_TYPES.APPLE_WATCH]: {
    name: 'Apple Watch',
    authUrl: 'https://developer.apple.com/healthkit',
    scopes: ['heart_rate', 'steps', 'sleep', 'stress', 'respiratory_rate'],
    dataTypes: ['heart_rate', 'heart_rate_variability', 'steps', 'sleep', 'respiratory_rate'],
    rateLimit: 300,
  },
  [DEVICE_TYPES.GOOGLE_FIT]: {
    name: 'Google Fit',
    authUrl: 'https://developers.google.com/fit/rest/v1/get-started',
    scopes: ['fitness.activity.read', 'fitness.body.read', 'fitness.sleep.read'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'weight', 'body_temperature'],
    rateLimit: 100,
  },
  [DEVICE_TYPES.SAMSUNG_HEALTH]: {
    name: 'Samsung Health',
    authUrl: 'https://developer.samsung.com/health',
    scopes: ['shealth.step_count.read', 'shealth.heart_rate.read', 'shealth.sleep.read'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'stress', 'blood_pressure'],
    rateLimit: 200,
  },
  [DEVICE_TYPES.GARMIN]: {
    name: 'Garmin',
    authUrl: 'https://developer.garmin.com/health-api',
    scopes: ['activities', 'sleep', 'stress', 'heart_rate'],
    dataTypes: ['heart_rate', 'heart_rate_variability', 'steps', 'sleep', 'stress', 'respiration'],
    rateLimit: 200,
  },
  [DEVICE_TYPES.POLAR]: {
    name: 'Polar',
    authUrl: 'https://www.polar.com/accesslink-api',
    scopes: ['training-data', 'physical-information', 'sleep'],
    dataTypes: ['heart_rate', 'heart_rate_variability', 'training_load', 'sleep'],
    rateLimit: 100,
  },
};

export class WearableIntegrationService {
  
  // Connect a new wearable device
  async connectDevice(userId: string, deviceData: InsertWearableDevice): Promise<WearableDevice> {
    // Validate device type
    if (!Object.values(DEVICE_TYPES).includes(deviceData.deviceType as DeviceType)) {
      throw new Error(`Unsupported device type: ${deviceData.deviceType}`);
    }

    const [device] = await db
      .insert(wearableDevices)
      .values({
        ...deviceData,
        userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return device;
  }

  // Get user's connected devices
  async getUserDevices(userId: string): Promise<WearableDevice[]> {
    return await db
      .select()
      .from(wearableDevices)
      .where(eq(wearableDevices.userId, userId))
      .orderBy(desc(wearableDevices.createdAt));
  }

  // Update device status
  async updateDeviceStatus(deviceId: number, status: string, batteryLevel?: number): Promise<void> {
    await db
      .update(wearableDevices)
      .set({
        syncStatus: status,
        batteryLevel,
        lastSync: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(wearableDevices.id, deviceId));
  }

  // Store wearable data
  async storeWearableData(dataEntries: InsertWearableData[]): Promise<void> {
    if (dataEntries.length === 0) return;

    await db.insert(wearableData).values(dataEntries);
  }

  // Sync stress data from wearable to stress levels
  async syncStressData(userId: string, deviceId: number): Promise<void> {
    // Get recent stress-related data from wearables
    const stressData = await db
      .select()
      .from(wearableData)
      .where(eq(wearableData.userId, userId))
      .orderBy(desc(wearableData.recordedAt));

    // Calculate stress level based on wearable metrics
    for (const data of stressData) {
      const stressLevel = await this.calculateStressFromBiometrics(data);
      
      if (stressLevel !== null) {
        await this.createStressEntry(userId, stressLevel, data);
      }
    }
  }

  // Calculate stress level from biometric data
  private async calculateStressFromBiometrics(data: any): Promise<number | null> {
    let stressScore = 5; // baseline neutral stress

    // Heart rate analysis
    if (data.dataType === 'heart_rate') {
      const heartRate = parseFloat(data.value);
      if (heartRate > 100) stressScore += 2;
      else if (heartRate > 85) stressScore += 1;
      else if (heartRate < 60) stressScore -= 1;
    }

    // Heart rate variability analysis (lower HRV = higher stress)
    if (data.dataType === 'hrv') {
      const hrv = parseFloat(data.value);
      if (hrv < 20) stressScore += 3;
      else if (hrv < 30) stressScore += 2;
      else if (hrv < 40) stressScore += 1;
      else if (hrv > 60) stressScore -= 1;
    }

    // Sleep quality analysis
    if (data.dataType === 'sleep') {
      const sleepHours = parseFloat(data.value);
      if (sleepHours < 5) stressScore += 2;
      else if (sleepHours < 6.5) stressScore += 1;
      else if (sleepHours > 9) stressScore += 1;
    }

    // Activity level analysis
    if (data.dataType === 'activity') {
      const steps = parseFloat(data.value);
      if (steps < 3000) stressScore += 1;
      else if (steps > 12000) stressScore -= 1;
    }

    // Clamp stress level between 1-10
    return Math.max(1, Math.min(10, Math.round(stressScore)));
  }

  // Create stress level entry with wearable context
  private async createStressEntry(userId: string, level: number, wearableData: any): Promise<void> {
    const deviceInfo = await db
      .select()
      .from(wearableDevices)
      .where(eq(wearableDevices.id, wearableData.deviceId))
      .limit(1);

    const device = deviceInfo[0];
    if (!device) return;

    const stressEntry: InsertStressLevel = {
      userId,
      level,
      source: device.deviceType,
      heartRate: wearableData.dataType === 'heart_rate' ? parseInt(wearableData.value) : null,
      heartRateVariability: wearableData.dataType === 'hrv' ? parseInt(wearableData.value) : null,
      sleepHours: wearableData.dataType === 'sleep' ? parseFloat(wearableData.value) : null,
      note: `Automatically calculated from ${DEVICE_CONFIGS[device.deviceType as DeviceType]?.name} data`,
    };

    await db.insert(stressLevels).values(stressEntry);
  }

  // Start data sync for a device
  async startDataSync(deviceId: number, userId: string, syncType: string): Promise<void> {
    const syncLog: InsertWearableDataSync = {
      deviceId,
      userId,
      syncType,
      syncStatus: 'pending',
    };

    await db.insert(wearableDataSync).values(syncLog);
  }

  // Complete data sync
  async completeDataSync(
    syncId: number,
    status: 'completed' | 'failed' | 'partial',
    recordsProcessed: number = 0,
    recordsSuccess: number = 0,
    errors?: string
  ): Promise<void> {
    await db
      .update(wearableDataSync)
      .set({
        syncStatus: status,
        recordsProcessed,
        recordsSuccess,
        recordsErrors: recordsProcessed - recordsSuccess,
        errors,
        syncCompleted: new Date(),
      })
      .where(eq(wearableDataSync.id, syncId));
  }

  // Get supported device types
  getSupportedDevices(): Array<{ type: DeviceType; config: DeviceConfig }> {
    return Object.entries(DEVICE_CONFIGS).map(([type, config]) => ({
      type: type as DeviceType,
      config,
    }));
  }

  // Generate OAuth URL for device connection
  generateAuthUrl(deviceType: DeviceType, userId: string, redirectUri: string): string {
    const config = DEVICE_CONFIGS[deviceType];
    if (!config) {
      throw new Error(`Unsupported device type: ${deviceType}`);
    }

    const params = new URLSearchParams({
      client_id: process.env[`${deviceType.toUpperCase()}_CLIENT_ID`] || '',
      response_type: 'code',
      scope: config.scopes.join(' '),
      redirect_uri: redirectUri,
      state: `${userId}:${deviceType}:${Date.now()}`, // Include timestamp for security
    });

    return `${config.authUrl}?${params.toString()}`;
  }

  // Mock data generation for development/testing
  async generateMockData(userId: string, deviceType: DeviceType): Promise<void> {
    // Create mock device if not exists
    const existingDevices = await this.getUserDevices(userId);
    let device = existingDevices.find(d => d.deviceType === deviceType);

    if (!device) {
      device = await this.connectDevice(userId, {
        userId,
        deviceType,
        deviceName: `Mock ${DEVICE_CONFIGS[deviceType].name}`,
        isActive: true,
        syncStatus: 'connected',
        permissionsGranted: DEVICE_CONFIGS[deviceType].scopes,
      });
    }

    // Generate mock biometric data for the last 7 days
    const mockDataEntries: InsertWearableData[] = [];
    const now = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
      
      // Heart rate data
      mockDataEntries.push({
        userId,
        deviceId: device.id,
        dataType: 'heart_rate',
        value: (Math.random() * 40 + 60).toString(), // 60-100 BPM
        unit: 'bpm',
        confidence: '0.95',
        recordedAt: date,
      });

      // HRV data
      mockDataEntries.push({
        userId,
        deviceId: device.id,
        dataType: 'hrv',
        value: (Math.random() * 30 + 25).toString(), // 25-55 ms
        unit: 'ms',
        confidence: '0.92',
        recordedAt: date,
      });

      // Steps data
      mockDataEntries.push({
        userId,
        deviceId: device.id,
        dataType: 'steps',
        value: (Math.random() * 8000 + 4000).toString(), // 4000-12000 steps
        unit: 'steps',
        confidence: '0.98',
        recordedAt: date,
      });

      // Sleep data
      mockDataEntries.push({
        userId,
        deviceId: device.id,
        dataType: 'sleep',
        value: (Math.random() * 3 + 6).toString(), // 6-9 hours
        unit: 'hours',
        confidence: '0.88',
        recordedAt: date,
      });
    }

    await this.storeWearableData(mockDataEntries);
    await this.syncStressData(userId, device.id);
  }
}

export const wearableIntegration = new WearableIntegrationService();