import {
  users,
  assessments,
  chatMessages,
  stressLevels,
  meditationSessions,
  wearableData,
  riskAssessments,
  prescriptions,
  consultationNotes,
  type User,
  type UpsertUser,
  type CreateUser,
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
  type Prescription,
  type InsertPrescription,
  type ConsultationNote,
  type InsertConsultationNote,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: CreateUser): Promise<User>;
  updateEmergencyContact(userId: string, emergencyContact: {
    name: string;
    phone: string;
    email: string;
    relationship: string;
    consent: boolean;
  }): Promise<User>;
  
  // Privacy compliance operations
  updatePrivacyConsent(userId: string, consent: {
    dataProcessingConsent?: boolean;
    gdrpConsent?: boolean;
    quebecLaw25Consent?: boolean;
    consentTimestamp?: Date;
    dataRetentionExpiry?: Date;
  }): Promise<User>;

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

  // Prescription operations
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;
  getPrescriptionsByUserId(userId: string): Promise<Prescription[]>;
  getPrescriptionsByClinicianId(clinicianId: string): Promise<(Prescription & { user: User })[]>;
  updatePrescription(id: number, updates: Partial<Prescription>): Promise<Prescription>;

  // Consultation note operations
  createConsultationNote(note: InsertConsultationNote): Promise<ConsultationNote>;
  getConsultationNotesByUserId(userId: string): Promise<ConsultationNote[]>;
  getConsultationNotesByClinicianId(clinicianId: string): Promise<(ConsultationNote & { user: User })[]>;
  updateConsultationNote(id: number, updates: Partial<ConsultationNote>): Promise<ConsultationNote>;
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
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(userData: CreateUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return user;
  }

  async updateEmergencyContact(userId: string, emergencyContact: {
    name: string;
    phone: string;
    email: string;
    relationship: string;
    consent: boolean;
  }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        emergencyContact: emergencyContact.name,
        emergencyContactPhone: emergencyContact.phone,
        emergencyContactEmail: emergencyContact.email,
        emergencyContactRelationship: emergencyContact.relationship,
        emergencyContactConsent: emergencyContact.consent,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Privacy compliance operations
  async updatePrivacyConsent(userId: string, consent: {
    dataProcessingConsent?: boolean;
    gdrpConsent?: boolean;
    quebecLaw25Consent?: boolean;
    consentTimestamp?: Date;
    dataRetentionExpiry?: Date;
  }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        ...consent,
        updatedAt: new Date(),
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
        riskLevel: riskAssessments.riskLevel,
        riskFactors: riskAssessments.riskFactors,
        score: riskAssessments.score,
        clinicianNotified: riskAssessments.clinicianNotified,
        createdAt: riskAssessments.createdAt,
        user: users,
      })
      .from(riskAssessments)
      .innerJoin(users, eq(riskAssessments.userId, users.id))
      .where(sql`${riskAssessments.riskLevel} IN ('moderate', 'high')`)
      .orderBy(desc(riskAssessments.createdAt));
  }

  // Prescription operations
  async createPrescription(prescription: InsertPrescription): Promise<Prescription> {
    const [newPrescription] = await db
      .insert(prescriptions)
      .values(prescription)
      .returning();
    return newPrescription;
  }

  async getPrescriptionsByUserId(userId: string): Promise<Prescription[]> {
    return await db
      .select()
      .from(prescriptions)
      .where(eq(prescriptions.userId, userId))
      .orderBy(desc(prescriptions.createdAt));
  }

  async getPrescriptionsByClinicianId(clinicianId: string): Promise<(Prescription & { user: User })[]> {
    return await db
      .select({
        id: prescriptions.id,
        userId: prescriptions.userId,
        clinicianId: prescriptions.clinicianId,
        medicationName: prescriptions.medicationName,
        dosage: prescriptions.dosage,
        frequency: prescriptions.frequency,
        instructions: prescriptions.instructions,
        startDate: prescriptions.startDate,
        endDate: prescriptions.endDate,
        status: prescriptions.status,
        createdAt: prescriptions.createdAt,
        updatedAt: prescriptions.updatedAt,
        user: users,
      })
      .from(prescriptions)
      .innerJoin(users, eq(prescriptions.userId, users.id))
      .where(eq(prescriptions.clinicianId, clinicianId))
      .orderBy(desc(prescriptions.createdAt));
  }

  async updatePrescription(id: number, updates: Partial<Prescription>): Promise<Prescription> {
    const [updatedPrescription] = await db
      .update(prescriptions)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(prescriptions.id, id))
      .returning();
    return updatedPrescription;
  }

  // Consultation note operations
  async createConsultationNote(note: InsertConsultationNote): Promise<ConsultationNote> {
    const [newNote] = await db
      .insert(consultationNotes)
      .values(note)
      .returning();
    return newNote;
  }

  async getConsultationNotesByUserId(userId: string): Promise<ConsultationNote[]> {
    return await db
      .select()
      .from(consultationNotes)
      .where(eq(consultationNotes.userId, userId))
      .orderBy(desc(consultationNotes.sessionDate));
  }

  async getConsultationNotesByClinicianId(clinicianId: string): Promise<(ConsultationNote & { user: User })[]> {
    return await db
      .select({
        id: consultationNotes.id,
        userId: consultationNotes.userId,
        clinicianId: consultationNotes.clinicianId,
        sessionType: consultationNotes.sessionType,
        chiefComplaint: consultationNotes.chiefComplaint,
        assessmentNotes: consultationNotes.assessmentNotes,
        treatmentPlan: consultationNotes.treatmentPlan,
        nextSteps: consultationNotes.nextSteps,
        riskLevel: consultationNotes.riskLevel,
        followUpDate: consultationNotes.followUpDate,
        sessionDate: consultationNotes.sessionDate,
        createdAt: consultationNotes.createdAt,
        updatedAt: consultationNotes.updatedAt,
        user: users,
      })
      .from(consultationNotes)
      .innerJoin(users, eq(consultationNotes.userId, users.id))
      .where(eq(consultationNotes.clinicianId, clinicianId))
      .orderBy(desc(consultationNotes.sessionDate));
  }

  async updateConsultationNote(id: number, updates: Partial<ConsultationNote>): Promise<ConsultationNote> {
    const [updatedNote] = await db
      .update(consultationNotes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(consultationNotes.id, id))
      .returning();
    return updatedNote;
  }
}

export const storage = new DatabaseStorage();
