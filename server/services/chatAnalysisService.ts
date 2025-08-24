import { db } from "../db";
import { chatMessages, assessments } from "@shared/schema";
import { eq, desc, gte, and } from "drizzle-orm";
import { generateChatResponse } from "./openai";
import type { InsertAssessment } from "@shared/schema";

export interface ChatAnalysisResult {
  overallSentiment: number; // -1 to 1
  riskLevel: 'none' | 'mild' | 'moderate' | 'high';
  keyThemes: string[];
  insights: string[];
  recommendations: string[];
  conversationSummary: string;
  emotionalPatterns: {
    anxiety: number; // 0-10
    depression: number; // 0-10
    stress: number; // 0-10
    resilience: number; // 0-10
  };
  score: number; // Overall wellness score 0-100
}

export class ChatAnalysisService {
  /**
   * Generate assessment report from recent chat conversations
   */
  static async generateChatAssessmentReport(
    userId: string,
    days: number = 7
  ): Promise<ChatAnalysisResult> {
    try {
      // Get recent chat messages
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const recentMessages = await db
        .select()
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.userId, userId),
            gte(chatMessages.createdAt, cutoffDate)
          )
        )
        .orderBy(desc(chatMessages.createdAt));

      if (recentMessages.length === 0) {
        return this.getDefaultAnalysis();
      }

      // Separate user and assistant messages
      const userMessages = recentMessages.filter(msg => msg.role === 'user');
      const conversationText = userMessages.map(msg => msg.content).join('\n\n');

      // Use AI to analyze the conversation
      const analysisPrompt = `
As a mental health assessment specialist, analyze the following conversation history from the past ${days} days and provide a comprehensive wellness assessment.

CONVERSATION HISTORY:
${conversationText}

Analyze for:
1. Overall emotional sentiment (-1 to 1 scale)
2. Risk level assessment (none, mild, moderate, high)
3. Key psychological themes
4. Emotional patterns (anxiety, depression, stress, resilience - each 0-10)
5. Wellness insights and personalized recommendations
6. Overall wellness score (0-100)

Provide your analysis in the following JSON format:
{
  "overallSentiment": number,
  "riskLevel": "none|mild|moderate|high",
  "keyThemes": ["theme1", "theme2", "theme3"],
  "insights": ["insight1", "insight2", "insight3"],
  "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
  "conversationSummary": "Brief summary of conversation themes and user's state",
  "emotionalPatterns": {
    "anxiety": number,
    "depression": number, 
    "stress": number,
    "resilience": number
  },
  "score": number
}

Focus on evidence-based observations and maintain a supportive, professional tone.`;

      const response = await generateChatResponse(
        analysisPrompt,
        [],
        "en",
        "premium"
      );

      let analysis: ChatAnalysisResult;
      try {
        // Try to parse the JSON response
        const parsed = JSON.parse(response.content);
        analysis = {
          overallSentiment: Math.max(-1, Math.min(1, parsed.overallSentiment || 0)),
          riskLevel: this.validateRiskLevel(parsed.riskLevel),
          keyThemes: Array.isArray(parsed.keyThemes) ? parsed.keyThemes.slice(0, 5) : [],
          insights: Array.isArray(parsed.insights) ? parsed.insights.slice(0, 5) : [],
          recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, 5) : [],
          conversationSummary: parsed.conversationSummary || "No significant patterns detected",
          emotionalPatterns: {
            anxiety: Math.max(0, Math.min(10, parsed.emotionalPatterns?.anxiety || 5)),
            depression: Math.max(0, Math.min(10, parsed.emotionalPatterns?.depression || 5)),
            stress: Math.max(0, Math.min(10, parsed.emotionalPatterns?.stress || 5)),
            resilience: Math.max(0, Math.min(10, parsed.emotionalPatterns?.resilience || 5))
          },
          score: Math.max(0, Math.min(100, parsed.score || 70))
        };
      } catch (parseError) {
        console.error("Error parsing AI analysis:", parseError);
        analysis = this.extractBasicAnalysis(userMessages);
      }

      return analysis;
    } catch (error) {
      console.error("Error generating chat assessment:", error);
      return this.getDefaultAnalysis();
    }
  }

  /**
   * Store chat analysis as an assessment in the database
   */
  static async storeChatAssessment(
    userId: string,
    analysis: ChatAnalysisResult
  ): Promise<void> {
    try {
      const assessmentData: InsertAssessment = {
        userId,
        type: 'CHAT_ANALYSIS',
        responses: {
          analysisData: analysis,
          generatedAt: new Date().toISOString(),
          analysisType: 'conversational_pattern_analysis'
        },
        score: analysis.score,
        riskLevel: analysis.riskLevel
      };

      await db.insert(assessments).values(assessmentData);
    } catch (error) {
      console.error("Error storing chat assessment:", error);
      throw new Error("Failed to store chat assessment");
    }
  }

  /**
   * Get the latest chat assessment for a user
   */
  static async getLatestChatAssessment(userId: string): Promise<any> {
    try {
      const [latestAssessment] = await db
        .select()
        .from(assessments)
        .where(
          and(
            eq(assessments.userId, userId),
            eq(assessments.type, 'CHAT_ANALYSIS')
          )
        )
        .orderBy(desc(assessments.completedAt))
        .limit(1);

      return latestAssessment;
    } catch (error) {
      console.error("Error getting latest chat assessment:", error);
      return null;
    }
  }

  /**
   * Generate and store a new chat assessment report
   */
  static async generateAndStoreReport(
    userId: string,
    days: number = 7
  ): Promise<ChatAnalysisResult> {
    const analysis = await this.generateChatAssessmentReport(userId, days);
    await this.storeChatAssessment(userId, analysis);
    return analysis;
  }

  /**
   * Validate risk level
   */
  private static validateRiskLevel(level: string): 'none' | 'mild' | 'moderate' | 'high' {
    const validLevels = ['none', 'mild', 'moderate', 'high'];
    return validLevels.includes(level) ? level as any : 'mild';
  }

  /**
   * Extract basic analysis from messages when AI parsing fails
   */
  private static extractBasicAnalysis(messages: any[]): ChatAnalysisResult {
    const totalSentiment = messages.reduce((sum, msg) => {
      return sum + (parseFloat(msg.sentiment?.toString() || '0') || 0);
    }, 0);
    
    const avgSentiment = totalSentiment / Math.max(messages.length, 1);
    
    // Count risk factors
    const allRiskFactors = messages.flatMap(msg => 
      Array.isArray(msg.riskFactors) ? msg.riskFactors : []
    );
    
    const riskLevel = allRiskFactors.length > 10 ? 'high' : 
                     allRiskFactors.length > 5 ? 'moderate' :
                     allRiskFactors.length > 2 ? 'mild' : 'none';

    return {
      overallSentiment: Math.max(-1, Math.min(1, avgSentiment)),
      riskLevel,
      keyThemes: ['Conversation patterns', 'Emotional expression', 'Support seeking'],
      insights: [
        `Analyzed ${messages.length} conversation messages`,
        `Average sentiment: ${avgSentiment > 0 ? 'Positive' : avgSentiment < 0 ? 'Negative' : 'Neutral'}`,
        `Risk factors identified: ${allRiskFactors.length}`
      ],
      recommendations: [
        'Continue regular check-ins with NeuroBuddy',
        'Consider formal assessment if concerns persist',
        'Practice self-care and stress management techniques'
      ],
      conversationSummary: `Analysis of ${messages.length} messages showing ${avgSentiment > 0 ? 'generally positive' : 'mixed'} emotional patterns`,
      emotionalPatterns: {
        anxiety: Math.min(10, allRiskFactors.filter(f => f.includes('anxiety')).length * 2),
        depression: Math.min(10, allRiskFactors.filter(f => f.includes('depression')).length * 2),
        stress: Math.min(10, allRiskFactors.filter(f => f.includes('stress')).length * 2),
        resilience: Math.max(0, 8 - Math.min(8, allRiskFactors.length))
      },
      score: Math.max(20, Math.min(100, 70 + (avgSentiment * 20) - (allRiskFactors.length * 2)))
    };
  }

  /**
   * Default analysis when no data is available
   */
  private static getDefaultAnalysis(): ChatAnalysisResult {
    return {
      overallSentiment: 0,
      riskLevel: 'none',
      keyThemes: ['No recent conversations'],
      insights: ['Insufficient conversation data for analysis'],
      recommendations: ['Start a conversation with NeuroBuddy to begin tracking your wellness patterns'],
      conversationSummary: 'No recent conversations available for analysis',
      emotionalPatterns: {
        anxiety: 5,
        depression: 5,
        stress: 5,
        resilience: 5
      },
      score: 70
    };
  }
}