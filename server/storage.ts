import {
  users,
  assessments,
  chatMessages,
  stressLevels,
  meditationSessions,
  wearableData,
  riskAssessments,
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
}

export const storage = new DatabaseStorage();
