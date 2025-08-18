import { db } from "../db";
import { stressLevels, users, wearableData } from "@shared/schema";
import { eq, and, desc, gte, lte, sql } from "drizzle-orm";
import type { StressLevel, User } from "@shared/schema";

// Enhanced stress detection using physiological signals and behavioral patterns
export class StressAnalysisService {
  
  // Check if user is in 3-week cooling period (baseline establishment phase)
  async isInBaselinePeriod(userId: string): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    if (!user || !user.baselinePeriodStart) {
      return false;
    }

    const threeWeeksAgo = new Date();
    threeWeeksAgo.setDate(threeWeeksAgo.getDate() - 21);
    
    return user.baselinePeriodStart > threeWeeksAgo && !user.baselinePeriodCompleted;
  }

  // Initialize baseline period for new patients
  async startBaselinePeriod(userId: string): Promise<void> {
    await db
      .update(users)
      .set({
        baselinePeriodStart: new Date(),
        baselinePeriodCompleted: false,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  // Calculate comprehensive stress score using multiple physiological signals
  async calculateStressScore(data: {
    heartRate?: number;
    heartRateVariability?: number;
    galvanicSkinResponse?: number;
    respiratoryRate?: number;
    skinTemperature?: number;
    sleepHours?: number;
    stepsCount?: number;
    phoneUsageMinutes?: number;
    movementPatterns?: any;
    userId: string;
  }): Promise<number> {
    
    let stressScore = 50; // Start with neutral baseline
    
    // Heart Rate Analysis (25% weight)
    if (data.heartRate) {
      if (data.heartRate > 100) stressScore += 15; // Elevated HR indicates stress
      else if (data.heartRate > 85) stressScore += 10;
      else if (data.heartRate > 75) stressScore += 5;
      else if (data.heartRate < 60) stressScore -= 5; // Low HR may indicate relaxation
    }

    // Heart Rate Variability Analysis (30% weight) - Lower HRV = Higher Stress
    if (data.heartRateVariability) {
      if (data.heartRateVariability < 20) stressScore += 20; // Very low HRV = high stress
      else if (data.heartRateVariability < 30) stressScore += 15;
      else if (data.heartRateVariability < 40) stressScore += 10;
      else if (data.heartRateVariability > 60) stressScore -= 10; // High HRV = low stress
      else if (data.heartRateVariability > 50) stressScore -= 5;
    }

    // Galvanic Skin Response / Electrodermal Activity (20% weight)
    if (data.galvanicSkinResponse) {
      const baseline = await this.getUserBaselineGSR(data.userId);
      if (baseline > 0) {
        const deviation = (data.galvanicSkinResponse - baseline) / baseline;
        if (deviation > 0.3) stressScore += 15; // 30% increase from baseline
        else if (deviation > 0.2) stressScore += 10;
        else if (deviation > 0.1) stressScore += 5;
      }
    }

    // Respiratory Rate Analysis (15% weight)
    if (data.respiratoryRate) {
      if (data.respiratoryRate > 20) stressScore += 10; // Rapid breathing
      else if (data.respiratoryRate > 16) stressScore += 5;
      else if (data.respiratoryRate < 12) stressScore += 5; // Very slow may indicate anxiety
    }

    // Sleep Quality Impact (15% weight)
    if (data.sleepHours !== undefined) {
      if (data.sleepHours < 5) stressScore += 15; // Poor sleep increases stress
      else if (data.sleepHours < 6.5) stressScore += 10;
      else if (data.sleepHours > 9) stressScore += 5; // Oversleeping may indicate depression
      else if (data.sleepHours >= 7 && data.sleepHours <= 8.5) stressScore -= 5; // Optimal sleep
    }

    // Activity Level Analysis (10% weight)
    if (data.stepsCount !== undefined) {
      if (data.stepsCount < 2000) stressScore += 10; // Very low activity
      else if (data.stepsCount < 5000) stressScore += 5;
      else if (data.stepsCount > 12000) stressScore -= 5; // High activity reduces stress
    }

    // Phone/Device Usage Correlation (10% weight)
    if (data.phoneUsageMinutes) {
      if (data.phoneUsageMinutes > 480) stressScore += 10; // Excessive usage (8+ hours)
      else if (data.phoneUsageMinutes > 360) stressScore += 5; // High usage (6+ hours)
    }

    // Movement Patterns / Fidgeting Detection (5% weight)
    if (data.movementPatterns) {
      const { fidgetingScore, restlessnessScore } = data.movementPatterns;
      if (fidgetingScore > 7) stressScore += 8;
      if (restlessnessScore > 6) stressScore += 7;
    }

    // Skin Temperature Analysis (5% weight)
    if (data.skinTemperature) {
      const baseline = await this.getUserBaselineTemperature(data.userId);
      if (baseline > 0) {
        const deviation = Math.abs(data.skinTemperature - baseline);
        if (deviation > 1.0) stressScore += 5; // Significant temperature change
      }
    }

    // Clamp stress score between 0-100
    return Math.max(0, Math.min(100, Math.round(stressScore)));
  }

  // Get user's baseline GSR from cooling period data
  private async getUserBaselineGSR(userId: string): Promise<number> {
    const baselineData = await db
      .select({ galvanicSkinResponse: stressLevels.galvanicSkinResponse })
      .from(stressLevels)
      .where(and(
        eq(stressLevels.userId, userId),
        eq(stressLevels.isBaselinePeriod, true)
      ));

    if (baselineData.length === 0) return 0;

    const sum = baselineData.reduce((acc, item) => acc + (item.galvanicSkinResponse || 0), 0);
    return sum / baselineData.length;
  }

  // Get user's baseline skin temperature
  private async getUserBaselineTemperature(userId: string): Promise<number> {
    const baselineData = await db
      .select({ skinTemperature: stressLevels.skinTemperature })
      .from(stressLevels)
      .where(and(
        eq(stressLevels.userId, userId),
        eq(stressLevels.isBaselinePeriod, true)
      ));

    if (baselineData.length === 0) return 0;

    const sum = baselineData.reduce((acc, item) => acc + (item.skinTemperature || 0), 0);
    return sum / baselineData.length;
  }

  // Detect breathing patterns from wearable data
  async detectBreathingPattern(respiratoryRate: number, heartRateVariability?: number): Promise<string> {
    if (respiratoryRate > 20) {
      return heartRateVariability && heartRateVariability < 25 ? "rapid" : "shallow";
    } else if (respiratoryRate < 12) {
      return "slow";
    } else if (heartRateVariability && heartRateVariability < 30) {
      return "irregular";
    }
    return "normal";
  }

  // Analyze movement patterns for stress indicators
  async analyzeMovementPatterns(wearableDataEntries: any[]): Promise<any> {
    let fidgetingScore = 0;
    let restlessnessScore = 0;

    // Analyze accelerometer data for fidgeting and restlessness
    for (const entry of wearableDataEntries) {
      if (entry.dataType === 'movement' && entry.metadata) {
        const { variance, frequency, amplitude } = entry.metadata;
        
        // High frequency, low amplitude movements suggest fidgeting
        if (frequency > 2 && amplitude < 0.5) {
          fidgetingScore += 2;
        }
        
        // High variance in movement patterns suggests restlessness
        if (variance > 1.5) {
          restlessnessScore += 2;
        }
      }
    }

    return {
      fidgetingScore: Math.min(10, fidgetingScore),
      restlessnessScore: Math.min(10, restlessnessScore),
    };
  }

  // Process wearable data and create comprehensive stress entry
  async processWearableDataForStress(userId: string, deviceData: any): Promise<void> {
    const isBaseline = await this.isInBaselinePeriod(userId);
    
    // Calculate comprehensive stress score
    const stressScore = await this.calculateStressScore({
      ...deviceData,
      userId,
    });

    // Convert stress score to 1-10 scale
    const stressLevel = Math.ceil(stressScore / 10);

    // Detect breathing pattern
    const breathingPattern = await this.detectBreathingPattern(
      deviceData.respiratoryRate,
      deviceData.heartRateVariability
    );

    // Calculate baseline deviation if not in baseline period
    let baselineDeviation = 0;
    if (!isBaseline) {
      const userBaseline = await this.getUserBaselineStress(userId);
      if (userBaseline > 0) {
        baselineDeviation = stressScore - userBaseline;
      }
    }

    // Create stress level entry
    const stressEntry = {
      userId,
      level: stressLevel,
      source: deviceData.source || 'wearable',
      heartRate: deviceData.heartRate,
      heartRateVariability: deviceData.heartRateVariability,
      stepsCount: deviceData.stepsCount,
      sleepHours: deviceData.sleepHours,
      activityLevel: deviceData.activityLevel,
      skinTemperature: deviceData.skinTemperature,
      oxygenSaturation: deviceData.oxygenSaturation,
      respiratoryRate: deviceData.respiratoryRate,
      galvanicSkinResponse: deviceData.galvanicSkinResponse,
      phoneUsageMinutes: deviceData.phoneUsageMinutes,
      stressScore,
      baselineDeviation,
      isBaselinePeriod: isBaseline,
      breathingPattern,
      movementPatterns: deviceData.movementPatterns,
      note: `Auto-detected from ${deviceData.source} wearable device`,
    };

    await db.insert(stressLevels).values(stressEntry);

    // Check if baseline period should be completed
    if (isBaseline) {
      await this.checkBaselinePeriodCompletion(userId);
    }
  }

  // Get user's baseline stress level from cooling period
  private async getUserBaselineStress(userId: string): Promise<number> {
    const baselineData = await db
      .select({ stressScore: stressLevels.stressScore })
      .from(stressLevels)
      .where(and(
        eq(stressLevels.userId, userId),
        eq(stressLevels.isBaselinePeriod, true)
      ));

    if (baselineData.length === 0) return 0;

    const sum = baselineData.reduce((acc, item) => acc + (item.stressScore || 0), 0);
    return sum / baselineData.length;
  }

  // Check if 3-week baseline period should be completed
  private async checkBaselinePeriodCompletion(userId: string): Promise<void> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    if (!user || !user.baselinePeriodStart) return;

    const threeWeeksAgo = new Date();
    threeWeeksAgo.setDate(threeWeeksAgo.getDate() - 21);

    // Check if 3 weeks have passed and we have sufficient baseline data
    if (user.baselinePeriodStart <= threeWeeksAgo) {
      const baselineEntries = await db
        .select()
        .from(stressLevels)
        .where(and(
          eq(stressLevels.userId, userId),
          eq(stressLevels.isBaselinePeriod, true)
        ));

      // Require at least 15 baseline entries for reliable pattern establishment
      if (baselineEntries.length >= 15) {
        await db
          .update(users)
          .set({
            baselinePeriodCompleted: true,
            updatedAt: new Date(),
          })
          .where(eq(users.id, userId));
      }
    }
  }

  // Get stress analysis insights for user
  async getStressInsights(userId: string, days: number = 7): Promise<any> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const stressData = await db
      .select()
      .from(stressLevels)
      .where(and(
        eq(stressLevels.userId, userId),
        gte(stressLevels.recordedAt, startDate)
      ))
      .orderBy(desc(stressLevels.recordedAt));

    const isBaseline = await this.isInBaselinePeriod(userId);

    if (isBaseline) {
      return {
        message: "Building your personal stress baseline...",
        baselinePeriod: true,
        daysRemaining: await this.getBaselineDaysRemaining(userId),
        entriesCollected: stressData.length,
        recommendedEntries: 21, // 1 per day minimum
      };
    }

    // Calculate insights for post-baseline period
    const avgStress = stressData.reduce((acc, item) => acc + item.level, 0) / stressData.length;
    const avgHeartRate = stressData.reduce((acc, item) => acc + (item.heartRate || 0), 0) / stressData.length;
    const avgHRV = stressData.reduce((acc, item) => acc + (item.heartRateVariability || 0), 0) / stressData.length;

    const correlations = {
      sleepStress: this.calculateCorrelation(stressData, 'sleepHours', 'level'),
      activityStress: this.calculateCorrelation(stressData, 'stepsCount', 'level'),
      heartRateStress: this.calculateCorrelation(stressData, 'heartRate', 'level'),
      hrvStress: this.calculateCorrelation(stressData, 'heartRateVariability', 'level'),
    };

    return {
      baselinePeriod: false,
      avgStress: Math.round(avgStress * 10) / 10,
      avgHeartRate: Math.round(avgHeartRate),
      avgHRV: Math.round(avgHRV),
      correlations,
      trends: this.analyzeTrends(stressData),
      recommendations: this.generateRecommendations(stressData, correlations),
    };
  }

  // Get remaining days in baseline period
  private async getBaselineDaysRemaining(userId: string): Promise<number> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    if (!user || !user.baselinePeriodStart) return 0;

    const threeWeeksFromStart = new Date(user.baselinePeriodStart);
    threeWeeksFromStart.setDate(threeWeeksFromStart.getDate() + 21);

    const now = new Date();
    const diffTime = threeWeeksFromStart.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return Math.max(0, diffDays);
  }

  // Calculate correlation between two variables
  private calculateCorrelation(data: any[], field1: string, field2: string): number {
    const validData = data.filter(item => item[field1] != null && item[field2] != null);
    
    if (validData.length < 3) return 0;

    const n = validData.length;
    const sum1 = validData.reduce((acc, item) => acc + item[field1], 0);
    const sum2 = validData.reduce((acc, item) => acc + item[field2], 0);
    const sum1Sq = validData.reduce((acc, item) => acc + item[field1] * item[field1], 0);
    const sum2Sq = validData.reduce((acc, item) => acc + item[field2] * item[field2], 0);
    const sum12 = validData.reduce((acc, item) => acc + item[field1] * item[field2], 0);

    const numerator = n * sum12 - sum1 * sum2;
    const denominator = Math.sqrt((n * sum1Sq - sum1 * sum1) * (n * sum2Sq - sum2 * sum2));

    return denominator === 0 ? 0 : numerator / denominator;
  }

  // Analyze stress trends over time
  private analyzeTrends(data: any[]): any {
    if (data.length < 7) return { trend: 'insufficient_data' };

    const recent = data.slice(0, 3);
    const older = data.slice(-3);

    const recentAvg = recent.reduce((acc, item) => acc + item.level, 0) / recent.length;
    const olderAvg = older.reduce((acc, item) => acc + item.level, 0) / older.length;

    const change = recentAvg - olderAvg;

    return {
      trend: change > 0.5 ? 'increasing' : change < -0.5 ? 'decreasing' : 'stable',
      change: Math.round(change * 10) / 10,
      direction: change > 0 ? 'higher' : 'lower',
    };
  }

  // Generate personalized recommendations
  private generateRecommendations(data: any[], correlations: any): string[] {
    const recommendations = [];

    if (correlations.sleepStress < -0.5) {
      recommendations.push("Your sleep quality strongly affects your stress levels. Focus on maintaining 7-8 hours of quality sleep.");
    }

    if (correlations.activityStress < -0.3) {
      recommendations.push("Physical activity helps reduce your stress. Try to maintain or increase your daily movement.");
    }

    if (correlations.heartRateStress > 0.6) {
      recommendations.push("Your heart rate patterns suggest stress sensitivity. Consider breathing exercises and relaxation techniques.");
    }

    if (correlations.hrvStress < -0.4) {
      recommendations.push("Heart rate variability training through meditation or breathing exercises may help manage stress.");
    }

    const avgStress = data.reduce((acc, item) => acc + item.level, 0) / data.length;
    if (avgStress > 7) {
      recommendations.push("Your stress levels are consistently high. Consider consulting with a mental health professional.");
    }

    return recommendations;
  }
}

export const stressAnalysis = new StressAnalysisService();