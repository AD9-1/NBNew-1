import { db } from "../db";
import { wearableDevices, deviceSyncLogs, wearableData } from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

export interface WearableIntegrationConfig {
  deviceType: string;
  platform: string;
  apiEndpoint?: string;
  authMethod: 'oauth2' | 'api_key' | 'sdk';
  requiredScopes: string[];
  dataTypes: string[];
}

// Platform-specific integration configurations
export const WEARABLE_INTEGRATIONS: Record<string, WearableIntegrationConfig> = {
  bluetooth_heart_rate: {
    deviceType: 'bluetooth_heart_rate',
    platform: 'bluetooth',
    authMethod: 'sdk',
    requiredScopes: ['heart_rate_measurement'],
    dataTypes: ['heart_rate', 'battery_level']
  },
  bluetooth_fitness: {
    deviceType: 'bluetooth_fitness',
    platform: 'bluetooth',
    authMethod: 'sdk',
    requiredScopes: ['heart_rate_measurement', 'step_count', 'battery_level'],
    dataTypes: ['heart_rate', 'steps', 'calories', 'distance', 'battery_level']
  },
  bluetooth_watch: {
    deviceType: 'bluetooth_watch',
    platform: 'bluetooth',
    authMethod: 'sdk',
    requiredScopes: ['heart_rate_measurement', 'device_information'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'battery_level', 'device_info']
  },
  apple_watch: {
    deviceType: 'apple_watch',
    platform: 'ios',
    authMethod: 'sdk',
    requiredScopes: ['HKQuantityTypeIdentifierHeartRate', 'HKQuantityTypeIdentifierStepCount', 'HKCategoryTypeIdentifierSleepAnalysis'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'activity', 'stress']
  },
  iphone_health: {
    deviceType: 'iphone_health',
    platform: 'ios',
    authMethod: 'sdk',
    requiredScopes: ['HKQuantityTypeIdentifierStepCount', 'HKQuantityTypeIdentifierDistanceWalkingRunning'],
    dataTypes: ['steps', 'distance', 'flights_climbed']
  },
  fitbit: {
    deviceType: 'fitbit',
    platform: 'web',
    apiEndpoint: 'https://api.fitbit.com',
    authMethod: 'oauth2',
    requiredScopes: ['activity', 'heartrate', 'location', 'nutrition', 'profile', 'settings', 'sleep', 'social', 'weight'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'calories', 'distance', 'stress']
  },
  google_fit: {
    deviceType: 'google_fit',
    platform: 'android',
    apiEndpoint: 'https://www.googleapis.com/fitness/v1',
    authMethod: 'oauth2',
    requiredScopes: ['https://www.googleapis.com/auth/fitness.activity.read', 'https://www.googleapis.com/auth/fitness.heart_rate.read'],
    dataTypes: ['heart_rate', 'steps', 'calories', 'distance', 'activity']
  },
  wear_os: {
    deviceType: 'wear_os',
    platform: 'android',
    apiEndpoint: 'https://www.googleapis.com/fitness/v1',
    authMethod: 'oauth2',
    requiredScopes: ['https://www.googleapis.com/auth/fitness.activity.read', 'https://www.googleapis.com/auth/fitness.heart_rate.read'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'activity', 'stress']
  },
  garmin: {
    deviceType: 'garmin',
    platform: 'web',
    apiEndpoint: 'https://apis.garmin.com',
    authMethod: 'oauth2',
    requiredScopes: ['read:activities', 'read:sleep', 'read:stress'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'stress', 'activity', 'recovery']
  },
  samsung_health: {
    deviceType: 'samsung_health',
    platform: 'android',
    apiEndpoint: 'https://shealth.samsung.com',
    authMethod: 'oauth2',
    requiredScopes: ['shealth:read'],
    dataTypes: ['heart_rate', 'steps', 'sleep', 'stress', 'activity']
  }
};

export class WearableService {
  async getConnectedDevices(userId: string) {
    return await db
      .select()
      .from(wearableDevices)
      .where(eq(wearableDevices.userId, userId))
      .orderBy(desc(wearableDevices.createdAt));
  }

  async connectDevice(userId: string, deviceData: {
    deviceType: string;
    deviceName: string;
    deviceId: string;
    platform: string;
    accessToken?: string;
    refreshToken?: string;
    settings?: any;
  }) {
    const [device] = await db
      .insert(wearableDevices)
      .values({
        userId,
        deviceType: deviceData.deviceType,
        deviceName: deviceData.deviceName,
        deviceId: deviceData.deviceId,
        platform: deviceData.platform,
        isConnected: true,
        lastSyncAt: new Date(),
        accessToken: deviceData.accessToken,
        refreshToken: deviceData.refreshToken,
        settings: deviceData.settings || {},
        updatedAt: new Date()
      })
      .returning();

    await this.logSync(device.id.toString(), 'manual', 'success', 'Device connected successfully');
    return device;
  }

  async disconnectDevice(userId: string, deviceId: string) {
    await db
      .update(wearableDevices)
      .set({
        isConnected: false,
        accessToken: null,
        refreshToken: null,
        updatedAt: new Date()
      })
      .where(and(
        eq(wearableDevices.id, parseInt(deviceId)),
        eq(wearableDevices.userId, userId)
      ));

    await this.logSync(deviceId, 'manual', 'success', 'Device disconnected');
  }

  async syncDeviceData(deviceId: string, data: {
    dataType: string;
    value: any;
    recordedAt: Date;
    source?: string;
  }) {
    const device = await db
      .select()
      .from(wearableDevices)
      .where(eq(wearableDevices.id, parseInt(deviceId)))
      .limit(1);

    if (!device.length || !device[0].isConnected) {
      throw new Error('Device not found or not connected');
    }

    const [dataRecord] = await db
      .insert(wearableData)
      .values({
        userId: device[0].userId,
        dataType: data.dataType,
        value: data.value.toString(),
        unit: data.source || 'unit',
        recordedAt: data.recordedAt
      })
      .returning();

    // Update device last sync time
    await db
      .update(wearableDevices)
      .set({ lastSyncAt: new Date() })
      .where(eq(wearableDevices.id, parseInt(deviceId)));

    return dataRecord;
  }

  async getDeviceData(userId: string, options: {
    deviceId?: string;
    dataType?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  } = {}) {
    let query = db
      .select()
      .from(wearableData)
      .where(eq(wearableData.userId, userId));

    if (options.dataType) {
      query = query.where(eq(wearableData.dataType, options.dataType));
    }

    query = query.orderBy(desc(wearableData.recordedAt));

    if (options.limit) {
      query = query.limit(options.limit);
    }

    return await query;
  }

  private async logSync(deviceId: string, syncType: string, status: string, message?: string, recordsSync: number = 0, duration?: number) {
    await db
      .insert(deviceSyncLogs)
      .values({
        deviceId: parseInt(deviceId),
        syncType,
        status,
        recordsSync,
        errorMessage: status === 'failed' ? message : null,
        syncDuration: duration
      });
  }

  async getSyncLogs(deviceId: string, limit: number = 10) {
    return await db
      .select()
      .from(deviceSyncLogs)
      .where(eq(deviceSyncLogs.deviceId, parseInt(deviceId)))
      .orderBy(desc(deviceSyncLogs.createdAt))
      .limit(limit);
  }

  // Platform-specific integration methods
  async initializeFitbitAuth() {
    const config = WEARABLE_INTEGRATIONS.fitbit;
    return {
      authUrl: `https://www.fitbit.com/oauth2/authorize?client_id=${process.env.FITBIT_CLIENT_ID}&response_type=code&scope=${config.requiredScopes.join('%20')}&redirect_uri=${process.env.FITBIT_REDIRECT_URI}`,
      scopes: config.requiredScopes
    };
  }

  async initializeGoogleFitAuth() {
    const config = WEARABLE_INTEGRATIONS.google_fit;
    return {
      authUrl: `https://accounts.google.com/o/oauth2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&response_type=code&scope=${config.requiredScopes.join('%20')}&redirect_uri=${process.env.GOOGLE_REDIRECT_URI}`,
      scopes: config.requiredScopes
    };
  }

  async initializeGarminAuth() {
    const config = WEARABLE_INTEGRATIONS.garmin;
    return {
      authUrl: `https://connect.garmin.com/oauthConfirm?oauth_callback=${process.env.GARMIN_CALLBACK_URL}`,
      scopes: config.requiredScopes
    };
  }

  // Data processing for mental health insights
  async processHeartRateVariability(userId: string, days: number = 7) {
    const heartRateData = await this.getDeviceData(userId, {
      dataType: 'heart_rate',
      startDate: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    });

    // Calculate HRV trends for stress assessment
    const hrvTrends = this.calculateHRVTrends(heartRateData);
    return {
      averageHRV: hrvTrends.average,
      stressTrend: hrvTrends.stressTrend,
      recommendation: this.getHRVRecommendation(hrvTrends)
    };
  }

  async processSleepPatterns(userId: string, days: number = 14) {
    const sleepData = await this.getDeviceData(userId, {
      dataType: 'sleep',
      startDate: new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    });

    const sleepAnalysis = this.analyzeSleepPatterns(sleepData);
    return {
      averageSleepDuration: sleepAnalysis.avgDuration,
      sleepQualityScore: sleepAnalysis.qualityScore,
      moodCorrelation: sleepAnalysis.moodImpact,
      recommendation: this.getSleepRecommendation(sleepAnalysis)
    };
  }

  private calculateHRVTrends(heartRateData: any[]) {
    // Implement HRV calculation logic
    const values = heartRateData.map(d => d.value.heartRate || 0);
    const average = values.reduce((a, b) => a + b, 0) / values.length;
    
    return {
      average,
      stressTrend: average > 70 ? 'high' : average > 60 ? 'moderate' : 'low'
    };
  }

  private analyzeSleepPatterns(sleepData: any[]) {
    // Implement sleep pattern analysis
    const durations = sleepData.map(d => d.value.duration || 0);
    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    
    return {
      avgDuration,
      qualityScore: avgDuration >= 7 ? 85 : avgDuration >= 6 ? 70 : 50,
      moodImpact: avgDuration >= 7 ? 'positive' : 'negative'
    };
  }

  private getHRVRecommendation(trends: any) {
    if (trends.stressTrend === 'high') {
      return 'Consider stress reduction techniques like meditation or deep breathing exercises.';
    }
    return 'Your heart rate variability indicates good stress management.';
  }

  private getSleepRecommendation(analysis: any) {
    if (analysis.avgDuration < 7) {
      return 'Aim for 7-9 hours of sleep nightly to improve mental health outcomes.';
    }
    return 'Your sleep patterns support good mental health.';
  }
}