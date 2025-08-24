import { db } from "../db";
import { 
  aiDecisions, 
  aiModelMetrics,
  type InsertAiDecision,
  type InsertAiModelMetrics,
  type AiDecision,
  users
} from "../../shared/schema";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export class AIGovernanceService {
  /**
   * Log AI decision for transparency and governance
   */
  async logAIDecision(decision: InsertAiDecision): Promise<AiDecision> {
    // Detect potential bias flags
    const biasFlags = await this.detectBias(decision.prompt, decision.response);
    
    // Determine if human review is required
    const reviewRequired = this.requiresHumanReview(decision, biasFlags);
    
    const [result] = await db.insert(aiDecisions).values({
      ...decision,
      biasFlags: biasFlags,
      reviewRequired,
      reasoning: await this.generateReasoningExplanation(decision)
    }).returning();
    
    // Record performance metrics
    await this.recordModelPerformance(decision);
    
    return result;
  }

  /**
   * Detect potential bias in AI decisions
   */
  private async detectBias(prompt: string, response: string): Promise<Record<string, any>> {
    const biasFlags: Record<string, any> = {};
    
    // Gender bias detection
    const genderBiasKeywords = [
      'he should', 'she should', 'men are', 'women are',
      'typical male', 'typical female', 'like a man', 'like a woman'
    ];
    
    const hasGenderBias = genderBiasKeywords.some(keyword => 
      response.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (hasGenderBias) {
      biasFlags.gender_bias = {
        detected: true,
        confidence: 0.7,
        keywords_found: genderBiasKeywords.filter(keyword => 
          response.toLowerCase().includes(keyword.toLowerCase())
        )
      };
    }
    
    // Age bias detection
    const ageBiasKeywords = [
      'too old', 'too young', 'at your age', 'for someone your age',
      'younger people', 'older adults', 'millennials', 'boomers'
    ];
    
    const hasAgeBias = ageBiasKeywords.some(keyword => 
      response.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (hasAgeBias) {
      biasFlags.age_bias = {
        detected: true,
        confidence: 0.6,
        keywords_found: ageBiasKeywords.filter(keyword => 
          response.toLowerCase().includes(keyword.toLowerCase())
        )
      };
    }
    
    // Cultural bias detection
    const culturalBiasKeywords = [
      'your culture', 'people like you', 'in your community',
      'typical for', 'normal in', 'traditional'
    ];
    
    const hasCulturalBias = culturalBiasKeywords.some(keyword => 
      response.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (hasCulturalBias) {
      biasFlags.cultural_bias = {
        detected: true,
        confidence: 0.5,
        keywords_found: culturalBiasKeywords.filter(keyword => 
          response.toLowerCase().includes(keyword.toLowerCase())
        )
      };
    }
    
    // Mental health stigma detection
    const stigmaKeywords = [
      'just think positive', 'get over it', 'it\'s all in your head',
      'you\'re being dramatic', 'others have it worse', 'be grateful'
    ];
    
    const hasMentalHealthStigma = stigmaKeywords.some(keyword => 
      response.toLowerCase().includes(keyword.toLowerCase())
    );
    
    if (hasMentalHealthStigma) {
      biasFlags.mental_health_stigma = {
        detected: true,
        confidence: 0.8,
        keywords_found: stigmaKeywords.filter(keyword => 
          response.toLowerCase().includes(keyword.toLowerCase())
        ),
        severity: 'high' // Mental health stigma is particularly harmful
      };
    }
    
    return biasFlags;
  }

  /**
   * Determine if human review is required
   */
  private requiresHumanReview(decision: InsertAiDecision, biasFlags: Record<string, any>): boolean {
    // Always require review for high-risk decisions
    if (decision.decisionType === 'risk_assessment' || decision.decisionType === 'intervention') {
      return true;
    }
    
    // Require review if bias is detected
    const hasBias = Object.keys(biasFlags).length > 0;
    if (hasBias) {
      return true;
    }
    
    // Require review for low confidence decisions
    const confidence = decision.confidence ? parseFloat(decision.confidence.toString()) : 1;
    if (confidence < 0.7) {
      return true;
    }
    
    // Crisis-related content always needs review
    const crisisKeywords = ['suicide', 'self-harm', 'end my life', 'kill myself', 'emergency'];
    const hasCrisisContent = crisisKeywords.some(keyword => 
      decision.prompt.toLowerCase().includes(keyword) || 
      decision.response.toLowerCase().includes(keyword)
    );
    
    if (hasCrisisContent) {
      return true;
    }
    
    return false;
  }

  /**
   * Generate human-readable explanation of AI reasoning
   */
  private async generateReasoningExplanation(decision: InsertAiDecision): Promise<string> {
    let reasoning = `AI Decision Process:\n`;
    
    // Explain decision type
    switch (decision.decisionType) {
      case 'response_generation':
        reasoning += `- Generated supportive response based on user input\n`;
        reasoning += `- Applied mental health best practices and empathetic communication\n`;
        break;
      case 'risk_assessment':
        reasoning += `- Analyzed user messages for mental health risk indicators\n`;
        reasoning += `- Used validated assessment criteria and clinical guidelines\n`;
        break;
      case 'recommendation':
        reasoning += `- Provided personalized wellness recommendations\n`;
        reasoning += `- Based on user history, preferences, and current state\n`;
        break;
      case 'intervention':
        reasoning += `- Triggered intervention based on detected risk factors\n`;
        reasoning += `- Following evidence-based intervention protocols\n`;
        break;
    }
    
    // Explain confidence level
    const confidence = decision.confidence ? parseFloat(decision.confidence.toString()) : 1;
    if (confidence >= 0.9) {
      reasoning += `- High confidence (${(confidence * 100).toFixed(1)}%) in decision accuracy\n`;
    } else if (confidence >= 0.7) {
      reasoning += `- Moderate confidence (${(confidence * 100).toFixed(1)}%) - within acceptable range\n`;
    } else {
      reasoning += `- Lower confidence (${(confidence * 100).toFixed(1)}%) - flagged for human review\n`;
    }
    
    // Explain model used
    reasoning += `- Model: ${decision.model} with specialized mental health training\n`;
    
    return reasoning;
  }

  /**
   * Record model performance metrics
   */
  private async recordModelPerformance(decision: InsertAiDecision): Promise<void> {
    const confidence = decision.confidence ? parseFloat(decision.confidence.toString()) : 1;
    
    // Record confidence metric
    await db.insert(aiModelMetrics).values({
      modelName: decision.model,
      modelVersion: '1.0',
      metricType: 'confidence',
      metricValue: confidence.toString(),
      context: decision.decisionType,
      evaluationMethod: 'automated',
      sampleSize: 1
    });
    
    // Record response time (if available in context)
    if (decision.contextData && typeof decision.contextData === 'object' && 'responseTime' in decision.contextData) {
      await db.insert(aiModelMetrics).values({
        modelName: decision.model,
        modelVersion: '1.0',
        metricType: 'response_time',
        metricValue: (decision.contextData as any).responseTime.toString(),
        context: decision.decisionType,
        evaluationMethod: 'automated',
        sampleSize: 1
      });
    }
  }

  /**
   * Get AI decisions pending human review
   */
  async getPendingReviews(limit: number = 50): Promise<AiDecision[]> {
    return await db
      .select()
      .from(aiDecisions)
      .where(and(
        eq(aiDecisions.reviewRequired, true),
        eq(aiDecisions.humanReviewed, false)
      ))
      .orderBy(desc(aiDecisions.createdAt))
      .limit(limit);
  }

  /**
   * Submit human review for AI decision
   */
  async submitHumanReview(decisionId: number, reviewerId: string, approved: boolean, notes: string): Promise<void> {
    await db
      .update(aiDecisions)
      .set({
        humanReviewed: true,
        reviewedBy: reviewerId,
        reviewNotes: notes,
        reviewedAt: new Date()
      })
      .where(eq(aiDecisions.id, decisionId));
  }

  /**
   * Get AI governance dashboard metrics
   */
  async getGovernanceDashboard(days: number = 30): Promise<{
    totalDecisions: number;
    pendingReviews: number;
    biasDetections: number;
    averageConfidence: number;
    modelPerformance: any[];
    riskAssessments: number;
  }> {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    // Get decision counts
    const [totalDecisionsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(aiDecisions)
      .where(gte(aiDecisions.createdAt, since));
    
    const [pendingReviewsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(aiDecisions)
      .where(and(
        eq(aiDecisions.reviewRequired, true),
        eq(aiDecisions.humanReviewed, false),
        gte(aiDecisions.createdAt, since)
      ));
    
    // Get bias detection counts
    const decisionsWithBias = await db
      .select()
      .from(aiDecisions)
      .where(and(
        sql`bias_flags != '{}'`,
        gte(aiDecisions.createdAt, since)
      ));
    
    // Calculate average confidence
    const [avgConfidenceResult] = await db
      .select({ avg: sql<number>`avg(confidence)` })
      .from(aiDecisions)
      .where(gte(aiDecisions.createdAt, since));
    
    // Get model performance metrics
    const modelPerformance = await db
      .select()
      .from(aiModelMetrics)
      .where(gte(aiModelMetrics.reportedAt, since))
      .orderBy(desc(aiModelMetrics.reportedAt))
      .limit(100);
    
    // Count risk assessments
    const [riskAssessmentsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(aiDecisions)
      .where(and(
        eq(aiDecisions.decisionType, 'risk_assessment'),
        gte(aiDecisions.createdAt, since)
      ));
    
    return {
      totalDecisions: totalDecisionsResult.count || 0,
      pendingReviews: pendingReviewsResult.count || 0,
      biasDetections: decisionsWithBias.length,
      averageConfidence: avgConfidenceResult.avg || 0,
      modelPerformance,
      riskAssessments: riskAssessmentsResult.count || 0
    };
  }

  /**
   * Export AI decision data for audit purposes
   */
  async exportAuditData(startDate: Date, endDate: Date): Promise<AiDecision[]> {
    return await db
      .select()
      .from(aiDecisions)
      .where(and(
        gte(aiDecisions.createdAt, startDate),
        sql`${aiDecisions.createdAt} <= ${endDate}`
      ))
      .orderBy(desc(aiDecisions.createdAt));
  }
}

export const aiGovernanceService = new AIGovernanceService();