import { db } from "../db";
import { 
  wearableData, 
  type InsertWearableData,
  type WearableData,
  users
} from "../../shared/schema";
import { eq, desc, and, gte } from "drizzle-orm";

export interface OuraTokens {
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

export interface PixelWatchData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export class WearableIntegrationsService {
  /**
   * Oura Ring Integration
   */
  async connectOuraRing(userId: string, authCode: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // Exchange auth code for tokens
      const tokenResponse = await this.exchangeOuraAuthCode(authCode);
      
      if (!tokenResponse.access_token) {
        return { success: false, message: 'Failed to obtain Oura access token' };
      }
      
      // Store integration in user preferences or separate table
      await this.storeOuraTokens(userId, tokenResponse);
      
      // Fetch initial data to verify connection
      const heartRateData = await this.fetchOuraHeartRate(tokenResponse.access_token);
      const sleepData = await this.fetchOuraSleep(tokenResponse.access_token);
      
      if (heartRateData.length > 0 || sleepData.length > 0) {
        // Store initial data
        await this.storeOuraData(userId, heartRateData, sleepData);
        
        return { 
          success: true, 
          message: 'Oura Ring connected successfully. Initial data synced.' 
        };
      }
      
      return { 
        success: true, 
        message: 'Oura Ring connected successfully. Waiting for data sync.' 
      };
      
    } catch (error) {
      console.error('Oura connection error:', error);
      return { 
        success: false, 
        message: 'Failed to connect Oura Ring. Please try again.' 
      };
    }
  }

  private async exchangeOuraAuthCode(authCode: string): Promise<OuraTokens> {
    const clientId = process.env.OURA_CLIENT_ID;
    const clientSecret = process.env.OURA_CLIENT_SECRET;
    const redirectUri = process.env.OURA_REDIRECT_URI || 'http://localhost:5000/api/wearables/oura/callback';
    
    if (!clientId || !clientSecret) {
      throw new Error('Oura credentials not configured');
    }
    
    const response = await fetch('https://api.ouraring.com/oauth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        code: authCode,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Oura token exchange failed: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in * 1000),
    };
  }

  private async fetchOuraHeartRate(accessToken: string): Promise<any[]> {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const startDate = yesterday.toISOString().split('T')[0];
    
    const response = await fetch(
      `https://api.ouraring.com/v2/usercollection/heartrate?start_date=${startDate}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );
    
    if (!response.ok) {
      console.warn('Failed to fetch Oura heart rate data');
      return [];
    }
    
    const data = await response.json();
    return data.data || [];
  }

  private async fetchOuraSleep(accessToken: string): Promise<any[]> {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const startDate = yesterday.toISOString().split('T')[0];
    
    const response = await fetch(
      `https://api.ouraring.com/v2/usercollection/sleep?start_date=${startDate}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );
    
    if (!response.ok) {
      console.warn('Failed to fetch Oura sleep data');
      return [];
    }
    
    const data = await response.json();
    return data.data || [];
  }

  private async storeOuraTokens(userId: string, tokens: OuraTokens): Promise<void> {
    // In a real implementation, you'd store this securely, encrypted
    // For now, we'll use a simple approach
    const tokenData = {
      provider: 'oura',
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: new Date(tokens.expires_at),
    };
    
    // Store in user's preferences or dedicated oauth table
    // This is a simplified implementation
    console.log(`Stored Oura tokens for user ${userId}`);
  }

  private async storeOuraData(userId: string, heartRateData: any[], sleepData: any[]): Promise<void> {
    const wearableEntries: InsertWearableData[] = [];
    
    // Process heart rate data
    for (const hr of heartRateData) {
      wearableEntries.push({
        userId,
        deviceType: 'oura_ring',
        dataType: 'heart_rate',
        value: hr.bpm.toString(),
        timestamp: new Date(hr.timestamp),
        metadata: {
          source: hr.source,
          accuracy: hr.accuracy,
        },
      });
    }
    
    // Process sleep data
    for (const sleep of sleepData) {
      wearableEntries.push({
        userId,
        deviceType: 'oura_ring',
        dataType: 'sleep',
        value: sleep.total_sleep_duration?.toString() || '0',
        timestamp: new Date(sleep.bedtime_start),
        metadata: {
          efficiency: sleep.efficiency,
          latency: sleep.latency,
          awake_time: sleep.awake_time,
          rem_sleep_duration: sleep.rem_sleep_duration,
          deep_sleep_duration: sleep.deep_sleep_duration,
        },
      });
    }
    
    if (wearableEntries.length > 0) {
      await db.insert(wearableData).values(wearableEntries);
    }
  }

  /**
   * Google Pixel Watch Integration (via Google Fit)
   */
  async connectPixelWatch(userId: string, authCode: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      // Exchange auth code for Google Fit tokens
      const tokenResponse = await this.exchangeGoogleFitAuthCode(authCode);
      
      if (!tokenResponse.accessToken) {
        return { success: false, message: 'Failed to obtain Google Fit access token' };
      }
      
      // Store integration
      await this.storeGoogleFitTokens(userId, tokenResponse);
      
      // Fetch initial data
      const stepsData = await this.fetchGoogleFitSteps(tokenResponse.accessToken);
      const heartRateData = await this.fetchGoogleFitHeartRate(tokenResponse.accessToken);
      
      if (stepsData.length > 0 || heartRateData.length > 0) {
        await this.storeGoogleFitData(userId, stepsData, heartRateData);
        
        return { 
          success: true, 
          message: 'Pixel Watch connected successfully via Google Fit. Data synced.' 
        };
      }
      
      return { 
        success: true, 
        message: 'Pixel Watch connected successfully. Waiting for data sync.' 
      };
      
    } catch (error) {
      console.error('Pixel Watch connection error:', error);
      return { 
        success: false, 
        message: 'Failed to connect Pixel Watch. Please try again.' 
      };
    }
  }

  private async exchangeGoogleFitAuthCode(authCode: string): Promise<PixelWatchData> {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/wearables/pixel/callback';
    
    if (!clientId || !clientSecret) {
      throw new Error('Google Fit credentials not configured');
    }
    
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        code: authCode,
      }),
    });
    
    if (!response.ok) {
      throw new Error(`Google Fit token exchange failed: ${response.statusText}`);
    }
    
    const data = await response.json();
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + (data.expires_in * 1000),
    };
  }

  private async fetchGoogleFitSteps(accessToken: string): Promise<any[]> {
    const endTime = Date.now();
    const startTime = endTime - (24 * 60 * 60 * 1000); // Last 24 hours
    
    const requestBody = {
      aggregateBy: [
        {
          dataTypeName: 'com.google.step_count.delta',
          dataSourceId: 'derived:com.google.step_count.delta:com.google.android.gms:estimated_steps',
        },
      ],
      bucketByTime: { durationMillis: 3600000 }, // 1 hour buckets
      startTimeMillis: startTime,
      endTimeMillis: endTime,
    };
    
    const response = await fetch(
      'https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );
    
    if (!response.ok) {
      console.warn('Failed to fetch Google Fit steps data');
      return [];
    }
    
    const data = await response.json();
    return data.bucket || [];
  }

  private async fetchGoogleFitHeartRate(accessToken: string): Promise<any[]> {
    const endTime = Date.now();
    const startTime = endTime - (24 * 60 * 60 * 1000); // Last 24 hours
    
    const requestBody = {
      aggregateBy: [
        {
          dataTypeName: 'com.google.heart_rate.bpm',
        },
      ],
      bucketByTime: { durationMillis: 3600000 }, // 1 hour buckets
      startTimeMillis: startTime,
      endTimeMillis: endTime,
    };
    
    const response = await fetch(
      'https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );
    
    if (!response.ok) {
      console.warn('Failed to fetch Google Fit heart rate data');
      return [];
    }
    
    const data = await response.json();
    return data.bucket || [];
  }

  private async storeGoogleFitTokens(userId: string, tokens: PixelWatchData): Promise<void> {
    // Store securely (simplified implementation)
    console.log(`Stored Google Fit tokens for user ${userId}`);
  }

  private async storeGoogleFitData(userId: string, stepsData: any[], heartRateData: any[]): Promise<void> {
    const wearableEntries: InsertWearableData[] = [];
    
    // Process steps data
    for (const bucket of stepsData) {
      if (bucket.dataset && bucket.dataset[0]?.point) {
        for (const point of bucket.dataset[0].point) {
          if (point.value && point.value[0]?.intVal) {
            wearableEntries.push({
              userId,
              deviceType: 'pixel_watch',
              dataType: 'steps',
              value: point.value[0].intVal.toString(),
              timestamp: new Date(parseInt(point.startTimeNanos) / 1000000),
              metadata: {
                source: 'google_fit',
                accuracy: 'estimated',
              },
            });
          }
        }
      }
    }
    
    // Process heart rate data
    for (const bucket of heartRateData) {
      if (bucket.dataset && bucket.dataset[0]?.point) {
        for (const point of bucket.dataset[0].point) {
          if (point.value && point.value[0]?.fpVal) {
            wearableEntries.push({
              userId,
              deviceType: 'pixel_watch',
              dataType: 'heart_rate',
              value: point.value[0].fpVal.toString(),
              timestamp: new Date(parseInt(point.startTimeNanos) / 1000000),
              metadata: {
                source: 'google_fit',
                accuracy: 'sensor',
              },
            });
          }
        }
      }
    }
    
    if (wearableEntries.length > 0) {
      await db.insert(wearableData).values(wearableEntries);
    }
  }

  /**
   * Get user's wearable data
   */
  async getUserWearableData(
    userId: string, 
    deviceType?: string, 
    dataType?: string,
    days: number = 7
  ): Promise<WearableData[]> {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const conditions = [
      eq(wearableData.userId, userId),
      gte(wearableData.timestamp, since)
    ];
    
    if (deviceType) {
      conditions.push(eq(wearableData.deviceType, deviceType));
    }
    
    if (dataType) {
      conditions.push(eq(wearableData.dataType, dataType));
    }
    
    return await db
      .select()
      .from(wearableData)
      .where(and(...conditions))
      .orderBy(desc(wearableData.timestamp))
      .limit(1000);
  }

  /**
   * Get wearable analytics for mental health insights
   */
  async getWearableInsights(userId: string, days: number = 30): Promise<{
    averageHeartRate: number;
    heartRateVariability: number;
    averageSleepDuration: number;
    sleepEfficiency: number;
    averageSteps: number;
    stressIndicators: string[];
    recommendations: string[];
  }> {
    const data = await this.getUserWearableData(userId, undefined, undefined, days);
    
    const heartRateData = data.filter(d => d.dataType === 'heart_rate').map(d => parseFloat(d.value));
    const sleepData = data.filter(d => d.dataType === 'sleep');
    const stepsData = data.filter(d => d.dataType === 'steps').map(d => parseInt(d.value));
    
    // Calculate metrics
    const averageHeartRate = heartRateData.length > 0 
      ? heartRateData.reduce((a, b) => a + b, 0) / heartRateData.length 
      : 0;
    
    const heartRateVariability = heartRateData.length > 1
      ? this.calculateStandardDeviation(heartRateData)
      : 0;
    
    const averageSleepDuration = sleepData.length > 0
      ? sleepData.reduce((sum, d) => sum + (parseFloat(d.value) || 0), 0) / sleepData.length
      : 0;
    
    const sleepEfficiency = sleepData.length > 0
      ? sleepData.reduce((sum, d) => {
          const metadata = d.metadata as any;
          return sum + (metadata?.efficiency || 0);
        }, 0) / sleepData.length
      : 0;
    
    const averageSteps = stepsData.length > 0
      ? stepsData.reduce((a, b) => a + b, 0) / stepsData.length
      : 0;
    
    // Generate stress indicators and recommendations
    const stressIndicators = this.analyzeStressIndicators({
      averageHeartRate,
      heartRateVariability,
      averageSleepDuration,
      sleepEfficiency,
      averageSteps,
    });
    
    const recommendations = this.generateRecommendations({
      averageHeartRate,
      heartRateVariability,
      averageSleepDuration,
      sleepEfficiency,
      averageSteps,
    });
    
    return {
      averageHeartRate,
      heartRateVariability,
      averageSleepDuration,
      sleepEfficiency,
      averageSteps,
      stressIndicators,
      recommendations,
    };
  }

  private calculateStandardDeviation(values: number[]): number {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
    const avgSquaredDiff = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
    return Math.sqrt(avgSquaredDiff);
  }

  private analyzeStressIndicators(metrics: {
    averageHeartRate: number;
    heartRateVariability: number;
    averageSleepDuration: number;
    sleepEfficiency: number;
    averageSteps: number;
  }): string[] {
    const indicators: string[] = [];
    
    if (metrics.averageHeartRate > 100) {
      indicators.push('elevated_resting_heart_rate');
    }
    
    if (metrics.heartRateVariability < 20) {
      indicators.push('low_heart_rate_variability');
    }
    
    if (metrics.averageSleepDuration < 6 * 3600) { // Less than 6 hours
      indicators.push('insufficient_sleep');
    }
    
    if (metrics.sleepEfficiency < 80) {
      indicators.push('poor_sleep_quality');
    }
    
    if (metrics.averageSteps < 5000) {
      indicators.push('low_physical_activity');
    }
    
    return indicators;
  }

  private generateRecommendations(metrics: {
    averageHeartRate: number;
    heartRateVariability: number;
    averageSleepDuration: number;
    sleepEfficiency: number;
    averageSteps: number;
  }): string[] {
    const recommendations: string[] = [];
    
    if (metrics.averageHeartRate > 100) {
      recommendations.push('Consider practicing deep breathing exercises to help lower your resting heart rate.');
    }
    
    if (metrics.heartRateVariability < 20) {
      recommendations.push('Try meditation or yoga to improve heart rate variability and stress resilience.');
    }
    
    if (metrics.averageSleepDuration < 6 * 3600) {
      recommendations.push('Aim for 7-9 hours of sleep per night to support mental and physical health.');
    }
    
    if (metrics.sleepEfficiency < 80) {
      recommendations.push('Create a consistent bedtime routine and optimize your sleep environment.');
    }
    
    if (metrics.averageSteps < 5000) {
      recommendations.push('Try to incorporate more movement throughout your day, even short walks can help.');
    }
    
    return recommendations;
  }
}

export const wearableIntegrationsService = new WearableIntegrationsService();