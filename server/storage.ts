import {
  users,
  assessments,
  chatMessages,
  stressLevels,
  meditationSessions,
  wearableData,
  riskAssessments,
  // Gamification tables
  userRewards,
  badges,
  userBadges,
  pointTransactions,
  rewardLevels,
  // Referral tables
  referrals,
  premiumUnlocks,
  referralRewards,
  type User,
  type UpsertUser,
  type Assessment,
  type InsertAssessment,
  type ChatMessage,
  type InsertChatMessage,
  type StressLevel,
  type InsertStressLevel,
  type MeditationSession,
  type InsertMeditationSession,
  type WearableData,
  type InsertWearableData,
  type RiskAssessment,
  type InsertRiskAssessment,
  // Gamification types
  type UserReward,
  type InsertUserReward,
  type Badge,
  type InsertBadge,
  type UserBadge,
  type InsertUserBadge,
  type PointTransaction,
  type InsertPointTransaction,
  type RewardLevel,
  type InsertRewardLevel,
  // Referral types
  type Referral,
  type InsertReferral,
  type PremiumUnlock,
  type InsertPremiumUnlock,
  type ReferralReward,
  type InsertReferralReward,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;

  // Assessment operations
  createAssessment(assessment: InsertAssessment): Promise<Assessment>;
  getAssessmentsByUserId(userId: string): Promise<Assessment[]>;
  getAssessmentById(id: number): Promise<Assessment | undefined>;

  // Chat message operations
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessagesByUserId(userId: string, limit?: number): Promise<ChatMessage[]>;

  // Stress level operations
  createStressLevel(stressLevel: InsertStressLevel): Promise<StressLevel>;
  getStressLevelsByUserId(userId: string, days?: number): Promise<StressLevel[]>;

  // Meditation session operations
  createMeditationSession(session: InsertMeditationSession): Promise<MeditationSession>;
  updateMeditationSession(id: number, updates: Partial<MeditationSession>): Promise<MeditationSession>;
  getMeditationSessionsByUserId(userId: string): Promise<MeditationSession[]>;

  // Wearable data operations
  createWearableData(data: InsertWearableData): Promise<WearableData>;
  getWearableDataByUserId(userId: string, dataType?: string, days?: number): Promise<WearableData[]>;

  // Risk assessment operations
  createRiskAssessment(riskAssessment: InsertRiskAssessment): Promise<RiskAssessment>;
  getRiskAssessmentsByUserId(userId: string): Promise<RiskAssessment[]>;
  getHighRiskAssessments(): Promise<(RiskAssessment & { user: User })[]>;

  // Gamification operations
  getUserReward(userId: string): Promise<UserReward | undefined>;
  upsertUserReward(userReward: InsertUserReward): Promise<UserReward>;
  awardPoints(userId: string, points: number, activityType: string, activityId: string, description: string): Promise<PointTransaction>;
  getUserBadges(userId: string): Promise<UserBadge[]>;
  checkAndAwardBadges(userId: string): Promise<UserBadge[]>;
  getAllBadges(): Promise<Badge[]>;
  getRewardLevels(): Promise<RewardLevel[]>;
  getPointHistory(userId: string, limit?: number): Promise<PointTransaction[]>;

  // Referral system methods
  createReferral(referral: InsertReferral): Promise<Referral>;
  getReferralByCode(referralCode: string): Promise<Referral | undefined>;
  getReferralByReferredUserId(userId: string): Promise<Referral | undefined>;
  updateReferral(id: number, updates: Partial<Referral>): Promise<Referral>;
  countReferralsByUserId(userId: string): Promise<number>;
  countCompletedReferralsByUserId(userId: string): Promise<number>;
  countPremiumReferralsByUserId(userId: string): Promise<number>;
  createPremiumUnlock(unlock: InsertPremiumUnlock): Promise<PremiumUnlock>;
  getActivePremiumUnlocksByUserId(userId: string): Promise<PremiumUnlock[]>;
  createReferralReward(reward: InsertReferralReward): Promise<ReferralReward>;
  getReferralRewardsByUserId(userId: string): Promise<ReferralReward[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        // Set emergency contact email to user's email as fallback if not provided
        emergencyContactEmail: userData.emergencyContactEmail || userData.email || 'temp@example.com'
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          emergencyContactEmail: userData.emergencyContactEmail || userData.email || 'temp@example.com',
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        subscriptionTier: 'premium',
        subscriptionStatus: 'active',
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Assessment operations
  async createAssessment(assessment: InsertAssessment): Promise<Assessment> {
    const [newAssessment] = await db
      .insert(assessments)
      .values(assessment)
      .returning();
    return newAssessment;
  }

  async getAssessmentsByUserId(userId: string): Promise<Assessment[]> {
    return await db
      .select()
      .from(assessments)
      .where(eq(assessments.userId, userId))
      .orderBy(desc(assessments.completedAt));
  }

  async getAssessmentById(id: number): Promise<Assessment | undefined> {
    const [assessment] = await db
      .select()
      .from(assessments)
      .where(eq(assessments.id, id));
    return assessment;
  }

  // Chat message operations
  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getChatMessagesByUserId(userId: string, limit = 50): Promise<ChatMessage[]> {
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.userId, userId))
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }

  // Stress level operations
  async createStressLevel(stressLevel: InsertStressLevel): Promise<StressLevel> {
    const [newStressLevel] = await db
      .insert(stressLevels)
      .values(stressLevel)
      .returning();
    return newStressLevel;
  }

  async getStressLevelsByUserId(userId: string, days = 7): Promise<StressLevel[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return await db
      .select()
      .from(stressLevels)
      .where(
        and(
          eq(stressLevels.userId, userId),
          gte(stressLevels.recordedAt, cutoffDate)
        )
      )
      .orderBy(desc(stressLevels.recordedAt));
  }

  // Meditation session operations
  async createMeditationSession(session: InsertMeditationSession): Promise<MeditationSession> {
    const [newSession] = await db
      .insert(meditationSessions)
      .values(session)
      .returning();
    return newSession;
  }

  async updateMeditationSession(id: number, updates: Partial<MeditationSession>): Promise<MeditationSession> {
    const [updatedSession] = await db
      .update(meditationSessions)
      .set(updates)
      .where(eq(meditationSessions.id, id))
      .returning();
    return updatedSession;
  }

  async getMeditationSessionsByUserId(userId: string): Promise<MeditationSession[]> {
    return await db
      .select()
      .from(meditationSessions)
      .where(eq(meditationSessions.userId, userId))
      .orderBy(desc(meditationSessions.startedAt));
  }

  // Wearable data operations
  async createWearableData(data: InsertWearableData): Promise<WearableData> {
    const [newData] = await db
      .insert(wearableData)
      .values(data)
      .returning();
    return newData;
  }

  async getWearableDataByUserId(userId: string, dataType?: string, days = 30): Promise<WearableData[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const conditions = [
      eq(wearableData.userId, userId),
      gte(wearableData.recordedAt, cutoffDate)
    ];

    if (dataType) {
      conditions.push(eq(wearableData.dataType, dataType));
    }

    return await db
      .select()
      .from(wearableData)
      .where(and(...conditions))
      .orderBy(desc(wearableData.recordedAt));
  }

  // Risk assessment operations
  async createRiskAssessment(riskAssessment: InsertRiskAssessment): Promise<RiskAssessment> {
    const [newRiskAssessment] = await db
      .insert(riskAssessments)
      .values(riskAssessment)
      .returning();
    return newRiskAssessment;
  }

  async getRiskAssessmentsByUserId(userId: string): Promise<RiskAssessment[]> {
    return await db
      .select()
      .from(riskAssessments)
      .where(eq(riskAssessments.userId, userId))
      .orderBy(desc(riskAssessments.createdAt));
  }

  async getHighRiskAssessments(): Promise<(RiskAssessment & { user: User })[]> {
    return await db
      .select({
        id: riskAssessments.id,
        userId: riskAssessments.userId,
        assessmentId: riskAssessments.assessmentId,
        chatMessageId: riskAssessments.chatMessageId,
        stressDetectionId: riskAssessments.stressDetectionId,
        riskLevel: riskAssessments.riskLevel,
        riskFactors: riskAssessments.riskFactors,
        score: riskAssessments.score,
        physiologicalRisk: riskAssessments.physiologicalRisk,
        behavioralRisk: riskAssessments.behavioralRisk,
        cognitiveRisk: riskAssessments.cognitiveRisk,
        clinicianNotified: riskAssessments.clinicianNotified,
        emergencyProtocol: riskAssessments.emergencyProtocol,
        createdAt: riskAssessments.createdAt,
        user: users,
      })
      .from(riskAssessments)
      .innerJoin(users, eq(riskAssessments.userId, users.id))
      .where(sql`${riskAssessments.riskLevel} IN ('moderate', 'high')`)
      .orderBy(desc(riskAssessments.createdAt));
  }

  // Gamification operations
  async getUserReward(userId: string): Promise<UserReward | undefined> {
    try {
      const [reward] = await db.select().from(userRewards).where(eq(userRewards.userId, userId));
      return reward;
    } catch (error) {
      // Table might not exist yet, return default values
      return undefined;
    }
  }

  async upsertUserReward(userReward: InsertUserReward): Promise<UserReward> {
    try {
      const [reward] = await db
        .insert(userRewards)
        .values(userReward)
        .onConflictDoUpdate({
          target: userRewards.userId,
          set: {
            ...userReward,
            updatedAt: new Date(),
          },
        })
        .returning();
      return reward;
    } catch (error) {
      // Fallback if table doesn't exist
      throw new Error('Gamification tables not yet created');
    }
  }

  async awardPoints(userId: string, points: number, activityType: string, activityId: string, description: string): Promise<PointTransaction> {
    try {
      // Create point transaction
      const [transaction] = await db
        .insert(pointTransactions)
        .values({
          userId,
          points,
          activityType,
          activityId,
          description,
        })
        .returning();

      // Update user rewards
      const currentReward = await this.getUserReward(userId);
      const newTotalPoints = (currentReward?.totalPoints || 0) + points;
      
      await this.upsertUserReward({
        userId,
        totalPoints: newTotalPoints,
        currentLevel: this.calculateLevel(newTotalPoints),
        pointsToNextLevel: this.pointsToNextLevel(newTotalPoints),
        lastActivityDate: new Date(),
        updatedAt: new Date(),
      });

      return transaction;
    } catch (error) {
      throw new Error('Failed to award points');
    }
  }

  async getUserBadges(userId: string): Promise<UserBadge[]> {
    try {
      return await db
        .select()
        .from(userBadges)
        .where(eq(userBadges.userId, userId))
        .orderBy(desc(userBadges.earnedAt));
    } catch (error) {
      return [];
    }
  }

  async checkAndAwardBadges(userId: string): Promise<UserBadge[]> {
    // This will be implemented once tables are created
    return [];
  }

  async getAllBadges(): Promise<Badge[]> {
    try {
      return await db.select().from(badges).where(eq(badges.isActive, true));
    } catch (error) {
      return [];
    }
  }

  async getRewardLevels(): Promise<RewardLevel[]> {
    try {
      return await db.select().from(rewardLevels).where(eq(rewardLevels.isActive, true));
    } catch (error) {
      return [];
    }
  }

  async getPointHistory(userId: string, limit = 50): Promise<PointTransaction[]> {
    try {
      return await db
        .select()
        .from(pointTransactions)
        .where(eq(pointTransactions.userId, userId))
        .orderBy(desc(pointTransactions.earnedAt))
        .limit(limit);
    } catch (error) {
      return [];
    }
  }

  // Helper methods for level calculation
  private calculateLevel(totalPoints: number): number {
    // Level formula: level = floor(sqrt(totalPoints / 100)) + 1
    return Math.floor(Math.sqrt(totalPoints / 100)) + 1;
  }

  private pointsToNextLevel(totalPoints: number): number {
    const currentLevel = this.calculateLevel(totalPoints);
    const nextLevelPoints = Math.pow(currentLevel, 2) * 100;
    return nextLevelPoints - totalPoints;
  }

  // Referral system methods
  async createReferral(referralData: InsertReferral): Promise<Referral> {
    try {
      const [referral] = await db
        .insert(referrals)
        .values(referralData)
        .returning();
      return referral;
    } catch (error) {
      console.error("Error creating referral:", error);
      throw new Error("Failed to create referral");
    }
  }

  async getReferralByCode(referralCode: string): Promise<Referral | undefined> {
    try {
      const [referral] = await db
        .select()
        .from(referrals)
        .where(eq(referrals.referralCode, referralCode));
      return referral;
    } catch (error) {
      console.error("Error getting referral by code:", error);
      return undefined;
    }
  }

  async getReferralByReferredUserId(userId: string): Promise<Referral | undefined> {
    try {
      const [referral] = await db
        .select()
        .from(referrals)
        .where(eq(referrals.referredUserId, userId));
      return referral;
    } catch (error) {
      console.error("Error getting referral by referred user:", error);
      return undefined;
    }
  }

  async updateReferral(id: number, updates: Partial<Referral>): Promise<Referral> {
    try {
      const [referral] = await db
        .update(referrals)
        .set(updates)
        .where(eq(referrals.id, id))
        .returning();
      return referral;
    } catch (error) {
      console.error("Error updating referral:", error);
      throw new Error("Failed to update referral");
    }
  }

  async countReferralsByUserId(userId: string): Promise<number> {
    try {
      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(referrals)
        .where(eq(referrals.referrerId, userId));
      return result[0]?.count || 0;
    } catch (error) {
      console.error("Error counting referrals:", error);
      return 0;
    }
  }

  async countCompletedReferralsByUserId(userId: string): Promise<number> {
    try {
      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(referrals)
        .where(and(
          eq(referrals.referrerId, userId),
          eq(referrals.status, "completed")
        ));
      return result[0]?.count || 0;
    } catch (error) {
      console.error("Error counting completed referrals:", error);
      return 0;
    }
  }

  async countPremiumReferralsByUserId(userId: string): Promise<number> {
    try {
      const result = await db
        .select({ count: sql<number>`count(*)` })
        .from(referrals)
        .where(and(
          eq(referrals.referrerId, userId),
          eq(referrals.status, "premium_converted")
        ));
      return result[0]?.count || 0;
    } catch (error) {
      console.error("Error counting premium referrals:", error);
      return 0;
    }
  }

  async createPremiumUnlock(unlockData: InsertPremiumUnlock): Promise<PremiumUnlock> {
    try {
      const [unlock] = await db
        .insert(premiumUnlocks)
        .values(unlockData)
        .returning();
      return unlock;
    } catch (error) {
      console.error("Error creating premium unlock:", error);
      throw new Error("Failed to create premium unlock");
    }
  }

  async getActivePremiumUnlocksByUserId(userId: string): Promise<PremiumUnlock[]> {
    try {
      return await db
        .select()
        .from(premiumUnlocks)
        .where(and(
          eq(premiumUnlocks.userId, userId),
          eq(premiumUnlocks.isActive, true),
          gte(premiumUnlocks.expiresAt, new Date())
        ))
        .orderBy(desc(premiumUnlocks.createdAt));
    } catch (error) {
      console.error("Error getting active premium unlocks:", error);
      return [];
    }
  }

  async createReferralReward(rewardData: InsertReferralReward): Promise<ReferralReward> {
    try {
      const [reward] = await db
        .insert(referralRewards)
        .values(rewardData)
        .returning();
      return reward;
    } catch (error) {
      console.error("Error creating referral reward:", error);
      throw new Error("Failed to create referral reward");
    }
  }

  async getReferralRewardsByUserId(userId: string): Promise<ReferralReward[]> {
    try {
      return await db
        .select()
        .from(referralRewards)
        .where(eq(referralRewards.userId, userId))
        .orderBy(desc(referralRewards.claimedAt));
    } catch (error) {
      console.error("Error getting referral rewards:", error);
      return [];
    }
  }
}

export const storage = new DatabaseStorage();
