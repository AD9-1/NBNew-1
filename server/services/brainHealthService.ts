import { db } from "../db";
import { 
  physiologicalData, 
  sleepStages, 
  behavioralData, 
  digitalBiomarkers,
  stressDetection,
  interventions,
  biofeedbackSessions,
  cognitiveScreening,
  InsertPhysiologicalData,
  InsertStressDetection,
  InsertInterventions,
  InsertBiofeedbackSessions
} from "../../shared/schema";
import { eq, desc, gte, and, sql } from "drizzle-orm";

export class BrainHealthService {
  // Process incoming physiological data from Bluetooth wearables
  async processPhysiologicalData(userId: string, data: {
    sessionId?: string;
    heartRate?: number;
    hrv?: number;
    eegAlpha?: number;
    eegBeta?: number;
    eegTheta?: number;
    eegGamma?: number;
    edaLevel?: number;
    spo2?: number;
    brainOxygenation?: number;
    skinTemperature?: number;
    respirationRate?: number;
  }) {
    const physiologicalRecord = await db
      .insert(physiologicalData)
      .values({
        userId,
        sessionId: data.sessionId || `session_${Date.now()}`,
        heartRate: data.heartRate,
        hrv: data.hrv?.toString(),
        eegAlpha: data.eegAlpha?.toString(),
        eegBeta: data.eegBeta?.toString(),
        eegTheta: data.eegTheta?.toString(),
        eegGamma: data.eegGamma?.toString(),
        edaLevel: data.edaLevel?.toString(),
        spo2: data.spo2,
        brainOxygenation: data.brainOxygenation?.toString(),
        skinTemperature: data.skinTemperature?.toString(),
        respirationRate: data.respirationRate
      })
      .returning();

    // Trigger real-time stress analysis
    await this.analyzeStressLevel(userId, data);
    
    return physiologicalRecord[0];
  }

  // AI-powered stress detection algorithm
  private async analyzeStressLevel(userId: string, data: any) {
    let stressLevel = 0;
    let confidence = 0;
    let detectionMethod = 'composite';
    const triggeringFactors = [];
    const physiologicalMarkers = {};

    // Heart Rate Variability Analysis
    if (data.hrv !== undefined) {
      const hrvStress = this.calculateHRVStress(data.hrv);
      stressLevel += hrvStress.score;
      confidence += 0.3;
      if (hrvStress.elevated) {
        triggeringFactors.push('elevated_hrv');
      }
      physiologicalMarkers.hrv = data.hrv;
    }

    // EEG Analysis for stress markers
    if (data.eegBeta && data.eegAlpha) {
      const eegStress = this.calculateEEGStress(data.eegAlpha, data.eegBeta, data.eegTheta);
      stressLevel += eegStress.score;
      confidence += 0.4;
      if (eegStress.elevated) {
        triggeringFactors.push('abnormal_brainwaves');
      }
      physiologicalMarkers.eeg = { alpha: data.eegAlpha, beta: data.eegBeta, theta: data.eegTheta };
    }

    // Electrodermal Activity (sympathetic nervous system activation)
    if (data.edaLevel !== undefined) {
      const edaStress = this.calculateEDAStress(data.edaLevel);
      stressLevel += edaStress.score;
      confidence += 0.25;
      if (edaStress.elevated) {
        triggeringFactors.push('sympathetic_activation');
      }
      physiologicalMarkers.eda = data.edaLevel;
    }

    // Heart Rate Analysis
    if (data.heartRate) {
      const hrStress = this.calculateHeartRateStress(data.heartRate);
      stressLevel += hrStress.score;
      confidence += 0.05;
      if (hrStress.elevated) {
        triggeringFactors.push('elevated_heart_rate');
      }
      physiologicalMarkers.heartRate = data.heartRate;
    }

    // Normalize stress level to 1-100 scale
    const normalizedStressLevel = Math.min(Math.max(Math.round(stressLevel), 1), 100);
    
    // Only record if stress level is significant (>30) or confidence is high (>0.7)
    if (normalizedStressLevel > 30 || confidence > 0.7) {
      const [stressRecord] = await db
        .insert(stressDetection)
        .values({
          userId,
          stressLevel: normalizedStressLevel,
          detectionMethod,
          confidence: confidence.toString(),
          triggeringFactors: JSON.stringify(triggeringFactors),
          physiologicalMarkers: JSON.stringify(physiologicalMarkers),
          contextualData: JSON.stringify({
            timestamp: new Date(),
            dataQuality: 'good'
          }),
          interventionTriggered: false
        })
        .returning();

      // Trigger intervention if stress level is high
      if (normalizedStressLevel >= 70) {
        await this.triggerStressIntervention(userId, stressRecord.id, normalizedStressLevel);
      }

      return stressRecord;
    }

    return null;
  }

  // HRV-based stress calculation
  private calculateHRVStress(hrv: number): { score: number; elevated: boolean } {
    // Lower HRV typically indicates higher stress
    // Normal HRV ranges: 20-50ms (varies by age/fitness)
    if (hrv < 15) return { score: 40, elevated: true };
    if (hrv < 25) return { score: 25, elevated: true };
    if (hrv < 35) return { score: 10, elevated: false };
    return { score: 0, elevated: false };
  }

  // EEG-based stress analysis
  private calculateEEGStress(alpha: number, beta: number, theta: number): { score: number; elevated: boolean } {
    // High beta/alpha ratio indicates stress and anxiety
    // High theta can indicate fatigue or altered consciousness
    const betaAlphaRatio = beta / (alpha || 1);
    
    let score = 0;
    let elevated = false;

    if (betaAlphaRatio > 2.5) {
      score += 30;
      elevated = true;
    } else if (betaAlphaRatio > 1.8) {
      score += 15;
    }

    // Excessive theta might indicate fatigue
    if (theta > alpha && theta > beta) {
      score += 10;
    }

    return { score, elevated };
  }

  // EDA-based stress calculation
  private calculateEDAStress(edaLevel: number): { score: number; elevated: boolean } {
    // Higher EDA typically indicates stress/arousal
    // Normal resting EDA: 2-10 μS
    if (edaLevel > 20) return { score: 35, elevated: true };
    if (edaLevel > 15) return { score: 20, elevated: true };
    if (edaLevel > 10) return { score: 10, elevated: false };
    return { score: 0, elevated: false };
  }

  // Heart rate-based stress calculation
  private calculateHeartRateStress(heartRate: number): { score: number; elevated: boolean } {
    // Age-adjusted heart rate zones (simplified)
    if (heartRate > 100) return { score: 15, elevated: true };
    if (heartRate > 85) return { score: 5, elevated: false };
    return { score: 0, elevated: false };
  }

  // Trigger personalized stress interventions
  private async triggerStressIntervention(userId: string, stressDetectionId: number, stressLevel: number) {
    let interventionType = 'breathing';
    let title = 'Breathing Exercise';
    let description = 'Take a moment to practice deep breathing to help reduce stress levels.';
    let duration = 300; // 5 minutes

    // Personalize intervention based on stress level
    if (stressLevel >= 90) {
      interventionType = 'emergency_protocol';
      title = 'Immediate Stress Relief';
      description = 'Your stress levels are critically high. Please consider taking a break and seeking support if needed.';
      duration = 600; // 10 minutes
    } else if (stressLevel >= 80) {
      interventionType = 'meditation';
      title = 'Guided Meditation';
      description = 'A guided meditation session to help you find calm and reduce stress.';
      duration = 480; // 8 minutes
    } else if (stressLevel >= 70) {
      interventionType = 'movement';
      title = 'Gentle Movement Break';
      description = 'Light physical activity can help release tension and improve mood.';
      duration = 360; // 6 minutes
    }

    const [intervention] = await db
      .insert(interventions)
      .values({
        userId,
        stressDetectionId,
        interventionType,
        title,
        description,
        duration,
        completed: false
      })
      .returning();

    // Mark stress detection as having triggered intervention
    await db
      .update(stressDetection)
      .set({ interventionTriggered: true })
      .where(eq(stressDetection.id, stressDetectionId));

    return intervention;
  }

  // Get real-time stress dashboard data
  async getStressDashboard(userId: string, hours: number = 24) {
    const since = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const recentStress = await db
      .select()
      .from(stressDetection)
      .where(and(
        eq(stressDetection.userId, userId),
        gte(stressDetection.recordedAt, since)
      ))
      .orderBy(desc(stressDetection.recordedAt))
      .limit(50);

    const recentPhysiology = await db
      .select()
      .from(physiologicalData)
      .where(and(
        eq(physiologicalData.userId, userId),
        gte(physiologicalData.recordedAt, since)
      ))
      .orderBy(desc(physiologicalData.recordedAt))
      .limit(100);

    const activeInterventions = await db
      .select()
      .from(interventions)
      .where(and(
        eq(interventions.userId, userId),
        eq(interventions.completed, false)
      ))
      .orderBy(desc(interventions.triggeredAt));

    // Calculate averages and trends
    const avgStressLevel = recentStress.length > 0 
      ? recentStress.reduce((sum, s) => sum + s.stressLevel, 0) / recentStress.length 
      : 0;
    
    const currentStressLevel = recentStress.length > 0 ? recentStress[0].stressLevel : 0;
    
    return {
      currentStressLevel,
      averageStressLevel: Math.round(avgStressLevel),
      stressTrend: this.calculateStressTrend(recentStress),
      recentDetections: recentStress.slice(0, 10),
      physiologicalData: recentPhysiology.slice(0, 20),
      activeInterventions: activeInterventions.slice(0, 5),
      recommendations: this.generateStressRecommendations(avgStressLevel, recentStress)
    };
  }

  private calculateStressTrend(stressData: any[]): 'increasing' | 'decreasing' | 'stable' {
    if (stressData.length < 2) return 'stable';
    
    const recent = stressData.slice(0, Math.min(5, stressData.length));
    const older = stressData.slice(-Math.min(5, stressData.length));
    
    const recentAvg = recent.reduce((sum, s) => sum + s.stressLevel, 0) / recent.length;
    const olderAvg = older.reduce((sum, s) => sum + s.stressLevel, 0) / older.length;
    
    if (recentAvg > olderAvg + 5) return 'increasing';
    if (recentAvg < olderAvg - 5) return 'decreasing';
    return 'stable';
  }

  private generateStressRecommendations(avgStress: number, recentData: any[]): string[] {
    const recommendations = [];
    
    if (avgStress > 70) {
      recommendations.push('Consider taking regular breaks throughout the day');
      recommendations.push('Practice deep breathing exercises when stress levels rise');
    }
    
    if (avgStress > 50) {
      recommendations.push('Maintain regular sleep schedule for optimal stress recovery');
      recommendations.push('Incorporate light physical activity to help manage stress');
    }
    
    if (recentData.length > 0) {
      const patterns = this.analyzeStressPatterns(recentData);
      recommendations.push(...patterns);
    }
    
    return recommendations.slice(0, 5);
  }

  private analyzeStressPatterns(stressData: any[]): string[] {
    const recommendations = [];
    
    // Analyze time-based patterns (simplified)
    const hours = stressData.map(s => new Date(s.recordedAt).getHours());
    const hourCounts = {};
    hours.forEach(h => hourCounts[h] = (hourCounts[h] || 0) + 1);
    
    // Find peak stress hours
    const peakHour = Object.keys(hourCounts).reduce((a, b) => hourCounts[a] > hourCounts[b] ? a : b);
    
    if (parseInt(peakHour) < 12) {
      recommendations.push('Morning stress detected - consider a calming morning routine');
    } else if (parseInt(peakHour) > 17) {
      recommendations.push('Evening stress patterns - try relaxation techniques before bed');
    }
    
    return recommendations;
  }
}