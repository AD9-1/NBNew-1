import { storage } from "../storage";
import type { ChatMessage, Assessment, WearableData } from "@shared/schema";

export interface RiskFactors {
  textSentiment: number;
  riskKeywords: string[];
  assessmentScores: { type: string; score: number; riskLevel: string }[];
  wearableIndicators: { type: string; value: number; threshold: number }[];
  recentChanges: string[];
}

export interface RiskAssessmentResult {
  userId: string;
  riskLevel: "none" | "mild" | "moderate" | "high";
  score: number;
  factors: RiskFactors;
  recommendations: string[];
  requiresEscalation: boolean;
}

const ATTENTION_KEYWORDS = [
  "giving up", "end my career", "no future", "worthless at work", "failure",
  "can't go on", "no point", "unmotivated", "incompetent", "nobody values me",
  "work crisis", "can't focus", "burnout", "stressed out", "work pressure",
  "can't handle", "overwhelmed", "breaking down", "losing control"
];

const WEARABLE_THRESHOLDS = {
  hrv: { low: 20, critical: 15 }, // HRV in ms
  rhr: { high: 100, critical: 110 }, // Resting heart rate
  sleep: { low: 5, critical: 3 }, // Hours of sleep
  activity: { low: 1000, critical: 500 }, // Steps per day
};

export async function assessRisk(
  userId: string,
  chatMessage?: ChatMessage,
  assessment?: Assessment
): Promise<RiskAssessmentResult> {
  try {
    // Get recent data for context
    const recentMessages = await storage.getChatMessagesByUserId(userId, 10);
    const recentAssessments = await storage.getAssessmentsByUserId(userId);
    const recentWearableData = await storage.getWearableDataByUserId(userId, undefined, 7);

    let riskScore = 0;
    const riskFactors: RiskFactors = {
      textSentiment: 0,
      riskKeywords: [],
      assessmentScores: [],
      wearableIndicators: [],
      recentChanges: [],
    };

    // Analyze text sentiment and keywords
    if (chatMessage) {
      riskFactors.textSentiment = parseFloat(chatMessage.sentiment || "0");
      
      // Check for attention keywords
      const messageText = chatMessage.content.toLowerCase();
      const foundKeywords = ATTENTION_KEYWORDS.filter(keyword => 
        messageText.includes(keyword)
      );
      riskFactors.riskKeywords = foundKeywords;

      // Score based on sentiment
      if (riskFactors.textSentiment <= -0.6) {
        riskScore += 2;
      } else if (riskFactors.textSentiment <= -0.3) {
        riskScore += 1;
      }

      // Score based on attention keywords
      riskScore += Math.min(foundKeywords.length, 3);
    }

    // Analyze recent assessment scores
    if (assessment) {
      riskFactors.assessmentScores.push({
        type: assessment.type,
        score: assessment.score,
        riskLevel: assessment.riskLevel,
      });

      // Score based on assessment risk level
      switch (assessment.riskLevel) {
        case "high":
          riskScore += 3;
          break;
        case "moderate":
          riskScore += 2;
          break;
        case "mild":
          riskScore += 1;
          break;
      }
    }

    // Analyze recent assessments for trends
    if (recentAssessments.length >= 2) {
      const latest = recentAssessments[0];
      const previous = recentAssessments[1];
      
      if (latest.score > previous.score) {
        riskFactors.recentChanges.push("Assessment scores increasing");
        riskScore += 1;
      }
    }

    // Analyze wearable data indicators
    const wearableIndicators = analyzeWearableData(recentWearableData);
    riskFactors.wearableIndicators = wearableIndicators;
    riskScore += wearableIndicators.reduce((sum, indicator) => {
      if (indicator.value <= indicator.threshold * 0.5) return sum + 2;
      if (indicator.value <= indicator.threshold) return sum + 1;
      return sum;
    }, 0);

    // Determine overall risk level
    let riskLevel: "none" | "mild" | "moderate" | "high";
    let recommendations: string[];
    let requiresEscalation = false;

    if (riskScore >= 6 || riskFactors.riskKeywords.some(k => 
      ["suicide", "kill myself", "end it all", "want to die"].includes(k)
    )) {
      riskLevel = "high";
      requiresEscalation = true;
      recommendations = [
        "Immediate professional intervention required",
        "Contact crisis hotline or emergency services",
        "Notify designated clinician immediately",
        "Provide crisis resources and safety planning",
      ];
    } else if (riskScore >= 4) {
      riskLevel = "moderate";
      recommendations = [
        "Schedule follow-up within 48 hours",
        "Increase monitoring frequency",
        "Consider professional referral",
        "Provide additional support resources",
      ];
    } else if (riskScore >= 2) {
      riskLevel = "mild";
      recommendations = [
        "Continue regular monitoring",
        "Encourage self-care practices",
        "Provide coping strategy resources",
        "Schedule routine follow-up",
      ];
    } else {
      riskLevel = "none";
      recommendations = [
        "Continue current support level",
        "Maintain regular check-ins",
        "Encourage ongoing wellness practices",
      ];
    }

    return {
      userId,
      riskLevel,
      score: riskScore,
      factors: riskFactors,
      recommendations,
      requiresEscalation,
    };
  } catch (error) {
    console.error("Risk assessment error:", error);
    
    // Default to moderate risk on error for safety
    return {
      userId,
      riskLevel: "moderate",
      score: 3,
      factors: {
        textSentiment: 0,
        riskKeywords: [],
        assessmentScores: [],
        wearableIndicators: [],
        recentChanges: ["Error in risk assessment - defaulting to moderate risk"],
      },
      recommendations: [
        "Risk assessment error - manual review required",
        "Contact designated clinician",
        "Provide standard support resources",
      ],
      requiresEscalation: true,
    };
  }
}

function analyzeWearableData(wearableData: WearableData[]): Array<{
  type: string;
  value: number;
  threshold: number;
}> {
  const indicators: Array<{ type: string; value: number; threshold: number }> = [];

  // Group data by type and get averages
  const groupedData = wearableData.reduce((acc, data) => {
    if (!acc[data.dataType]) {
      acc[data.dataType] = [];
    }
    acc[data.dataType].push(parseFloat(data.value));
    return acc;
  }, {} as Record<string, number[]>);

  // Analyze each data type
  Object.entries(groupedData).forEach(([type, values]) => {
    const average = values.reduce((sum, val) => sum + val, 0) / values.length;
    
    switch (type) {
      case "hrv":
        indicators.push({
          type: "Heart Rate Variability",
          value: average,
          threshold: WEARABLE_THRESHOLDS.hrv.low,
        });
        break;
      case "rhr":
        indicators.push({
          type: "Resting Heart Rate",
          value: average,
          threshold: WEARABLE_THRESHOLDS.rhr.high,
        });
        break;
      case "sleep":
        indicators.push({
          type: "Sleep Duration",
          value: average,
          threshold: WEARABLE_THRESHOLDS.sleep.low,
        });
        break;
      case "activity":
        indicators.push({
          type: "Daily Activity",
          value: average,
          threshold: WEARABLE_THRESHOLDS.activity.low,
        });
        break;
    }
  });

  return indicators;
}
