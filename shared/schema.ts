import { sql, relations } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth with Privacy Compliance
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user"), // user, clinician, admin
  licenseNumber: varchar("license_number"), // for practitioners
  language: varchar("language").default("en"),
  province: varchar("province", { length: 2 }), // Province/Territory code (AB, BC, ON, etc.)
  hasExistingPhysician: boolean("has_existing_physician").default(false),
  physicianContact: varchar("physician_contact"),
  emergencyContact: varchar("emergency_contact"),
  emergencyContactPhone: varchar("emergency_contact_phone"),
  emergencyContactEmail: varchar("emergency_contact_email"),
  emergencyContactRelationship: varchar("emergency_contact_relationship"),
  emergencyContactConsent: boolean("emergency_contact_consent").default(false),
  // Privacy & Compliance Fields
  encryptedData: text("encrypted_data"), // encrypted PII storage
  dataProcessingConsent: boolean("data_processing_consent").default(false),
  gdrpConsent: boolean("gdpr_consent").default(false),
  quebecLaw25Consent: boolean("quebec_law25_consent").default(false),
  consentTimestamp: timestamp("consent_timestamp"),
  lastSecurityAudit: timestamp("last_security_audit"),
  failedLoginAttempts: integer("failed_login_attempts").default(0),
  accountLocked: boolean("account_locked").default(false),
  lockoutTimestamp: timestamp("lockout_timestamp"),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  encryptionKeyHash: varchar("encryption_key_hash"), // for PII encryption
  dataRetentionExpiry: timestamp("data_retention_expiry"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Mental health assessments
export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(), // PHQ-9, GAD-7, PC-PTSD-5, BDI-II
  responses: jsonb("responses").notNull(),
  score: integer("score").notNull(),
  riskLevel: varchar("risk_level").notNull(), // none, mild, moderate, high
  completedAt: timestamp("completed_at").defaultNow(),
});

// Chat messages
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  role: varchar("role").notNull(), // user, assistant
  content: text("content").notNull(),
  language: varchar("language").default("en"),
  riskFactors: jsonb("risk_factors"),
  sentiment: decimal("sentiment", { precision: 5, scale: 3 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Stress level tracking
export const stressLevels = pgTable("stress_levels", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  level: integer("level").notNull(), // 1-10
  note: text("note"),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Meditation sessions
export const meditationSessions = pgTable("meditation_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sessionType: varchar("session_type").notNull(), // anxiety, mood, trauma
  sessionName: varchar("session_name").notNull(),
  duration: integer("duration").notNull(), // in seconds
  completed: boolean("completed").default(false),
  rating: integer("rating"), // 1-5 stars
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Wearable data (mock for MVP)
export const wearableData = pgTable("wearable_data", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  dataType: varchar("data_type").notNull(), // hrv, rhr, sleep, activity
  value: decimal("value", { precision: 10, scale: 3 }).notNull(),
  unit: varchar("unit").notNull(),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Risk assessments
export const riskAssessments = pgTable("risk_assessments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  assessmentId: integer("assessment_id").references(() => assessments.id),
  chatMessageId: integer("chat_message_id").references(() => chatMessages.id),
  riskLevel: varchar("risk_level").notNull(), // none, mild, moderate, high
  riskFactors: jsonb("risk_factors").notNull(),
  score: integer("score").notNull(),
  clinicianNotified: boolean("clinician_notified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Clinical prescriptions
export const prescriptions = pgTable("prescriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  clinicianId: varchar("clinician_id").references(() => users.id).notNull(),
  medicationName: varchar("medication_name").notNull(),
  dosage: varchar("dosage").notNull(),
  frequency: varchar("frequency").notNull(),
  instructions: text("instructions"),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  status: varchar("status").default("active"), // active, discontinued, completed
  // AWS Comprehend Medical integration fields
  rxNormCodes: jsonb("rx_norm_codes"), // RxNorm concept codes
  comprehendAnalysis: jsonb("comprehend_analysis"), // Full Comprehend Medical analysis
  riskLevel: varchar("risk_level"), // low, moderate, high
  interactions: jsonb("interactions"), // Drug interaction warnings
  warnings: jsonb("warnings"), // Clinical warnings and alerts
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Clinical consultation notes
export const consultationNotes = pgTable("consultation_notes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  clinicianId: varchar("clinician_id").references(() => users.id).notNull(),
  sessionType: varchar("session_type").notNull(), // initial, follow_up, crisis, assessment_review
  chiefComplaint: text("chief_complaint"),
  assessmentNotes: text("assessment_notes"),
  treatmentPlan: text("treatment_plan"),
  nextSteps: text("next_steps"),
  riskLevel: varchar("risk_level"), // none, low, moderate, high, critical
  followUpDate: timestamp("follow_up_date"),
  sessionDate: timestamp("session_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  assessments: many(assessments),
  chatMessages: many(chatMessages),
  stressLevels: many(stressLevels),
  meditationSessions: many(meditationSessions),
  wearableData: many(wearableData),
  riskAssessments: many(riskAssessments),
  prescriptions: many(prescriptions, { relationName: "PatientPrescriptions" }),
  prescriptionsAsClinician: many(prescriptions, { relationName: "ClinicianPrescriptions" }),
  consultationNotes: many(consultationNotes, { relationName: "PatientConsultations" }),
  consultationNotesAsClinician: many(consultationNotes, { relationName: "ClinicianConsultations" }),
}));

export const assessmentsRelations = relations(assessments, ({ one, many }) => ({
  user: one(users, { fields: [assessments.userId], references: [users.id] }),
  riskAssessments: many(riskAssessments),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one, many }) => ({
  user: one(users, { fields: [chatMessages.userId], references: [users.id] }),
  riskAssessments: many(riskAssessments),
}));

export const stressLevelsRelations = relations(stressLevels, ({ one }) => ({
  user: one(users, { fields: [stressLevels.userId], references: [users.id] }),
}));

export const meditationSessionsRelations = relations(meditationSessions, ({ one }) => ({
  user: one(users, { fields: [meditationSessions.userId], references: [users.id] }),
}));

export const wearableDataRelations = relations(wearableData, ({ one }) => ({
  user: one(users, { fields: [wearableData.userId], references: [users.id] }),
}));

export const riskAssessmentsRelations = relations(riskAssessments, ({ one }) => ({
  user: one(users, { fields: [riskAssessments.userId], references: [users.id] }),
  assessment: one(assessments, { fields: [riskAssessments.assessmentId], references: [assessments.id] }),
  chatMessage: one(chatMessages, { fields: [riskAssessments.chatMessageId], references: [chatMessages.id] }),
}));

export const prescriptionsRelations = relations(prescriptions, ({ one }) => ({
  user: one(users, { fields: [prescriptions.userId], references: [users.id], relationName: "PatientPrescriptions" }),
  clinician: one(users, { fields: [prescriptions.clinicianId], references: [users.id], relationName: "ClinicianPrescriptions" }),
}));

export const consultationNotesRelations = relations(consultationNotes, ({ one }) => ({
  user: one(users, { fields: [consultationNotes.userId], references: [users.id], relationName: "PatientConsultations" }),
  clinician: one(users, { fields: [consultationNotes.clinicianId], references: [users.id], relationName: "ClinicianConsultations" }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  role: true,
  language: true,
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({
  id: true,
  completedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertStressLevelSchema = createInsertSchema(stressLevels).omit({
  id: true,
  recordedAt: true,
});

export const insertMeditationSessionSchema = createInsertSchema(meditationSessions).omit({
  id: true,
  startedAt: true,
  completedAt: true,
});

export const insertWearableDataSchema = createInsertSchema(wearableData).omit({
  id: true,
  recordedAt: true,
});

export const insertRiskAssessmentSchema = createInsertSchema(riskAssessments).omit({
  id: true,
  createdAt: true,
});

export const insertPrescriptionSchema = createInsertSchema(prescriptions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertConsultationNoteSchema = createInsertSchema(consultationNotes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type StressLevel = typeof stressLevels.$inferSelect;
export type InsertStressLevel = z.infer<typeof insertStressLevelSchema>;
export type MeditationSession = typeof meditationSessions.$inferSelect;
export type InsertMeditationSession = z.infer<typeof insertMeditationSessionSchema>;
export type WearableData = typeof wearableData.$inferSelect;
export type InsertWearableData = z.infer<typeof insertWearableDataSchema>;
export type RiskAssessment = typeof riskAssessments.$inferSelect;
export type InsertRiskAssessment = z.infer<typeof insertRiskAssessmentSchema>;
export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = z.infer<typeof insertPrescriptionSchema>;
export type ConsultationNote = typeof consultationNotes.$inferSelect;
export type InsertConsultationNote = z.infer<typeof insertConsultationNoteSchema>;
