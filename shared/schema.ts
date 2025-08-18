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
  licenseValidated: boolean("license_validated").default(false), // license verification status
  licenseValidationDate: timestamp("license_validation_date"), // when license was validated
  licenseStatus: varchar("license_status"), // active, inactive, suspended, revoked
  language: varchar("language").default("en"),
  province: varchar("province", { length: 2 }), // Province/Territory code (AB, BC, ON, etc.)
  hasExistingPhysician: boolean("has_existing_physician").default(false),
  physicianContact: varchar("physician_contact"),
  emergencyContact: varchar("emergency_contact"),
  emergencyContactPhone: varchar("emergency_contact_phone"),
  emergencyContactEmail: varchar("emergency_contact_email"),
  emergencyContactRelationship: varchar("emergency_contact_relationship"),
  emergencyContactConsent: boolean("emergency_contact_consent").default(false),
  baselinePeriodStart: timestamp("baseline_period_start"), // Start of 3-week baseline collection
  baselinePeriodCompleted: boolean("baseline_period_completed").default(false), // Has baseline been established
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

// Stress level tracking with wearable integration
export const stressLevels = pgTable("stress_levels", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  level: integer("level").notNull(), // 1-10
  note: text("note"),
  source: varchar("source").default("manual"), // manual, fitbit, apple_watch, google_fit, samsung_health, garmin, polar
  heartRate: integer("heart_rate"), // BPM from wearable
  heartRateVariability: integer("heart_rate_variability"), // HRV in milliseconds
  stepsCount: integer("steps_count"), // Daily steps from wearable
  sleepHours: decimal("sleep_hours", { precision: 4, scale: 2 }), // Sleep duration from wearable
  activityLevel: varchar("activity_level"), // sedentary, light, moderate, vigorous
  skinTemperature: decimal("skin_temperature", { precision: 4, scale: 2 }), // From advanced wearables
  oxygenSaturation: integer("oxygen_saturation"), // SpO2 percentage
  respiratoryRate: integer("respiratory_rate"), // Breaths per minute
  galvanicSkinResponse: decimal("galvanic_skin_response", { precision: 6, scale: 4 }), // EDA from smartwatch
  phoneUsageMinutes: integer("phone_usage_minutes"), // Screen time correlation
  stressScore: decimal("stress_score", { precision: 5, scale: 2 }), // AI-calculated score (0-100)
  baselineDeviation: decimal("baseline_deviation", { precision: 5, scale: 2 }), // Deviation from baseline
  isBaselinePeriod: boolean("is_baseline_period").default(false), // During 3-week cooling period
  breathingPattern: varchar("breathing_pattern"), // normal, shallow, rapid, irregular
  movementPatterns: jsonb("movement_patterns"), // Fidgeting, restlessness detection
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

// Wearable device connections
export const wearableDevices = pgTable("wearable_devices", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  deviceType: varchar("device_type").notNull(), // fitbit, apple_watch, google_fit, samsung_health, garmin, polar
  deviceId: varchar("device_id"), // Device-specific identifier
  deviceName: varchar("device_name"), // User-friendly device name
  accessToken: text("access_token"), // OAuth token (encrypted)
  refreshToken: text("refresh_token"), // OAuth refresh token (encrypted)
  tokenExpiry: timestamp("token_expiry"), // When token expires
  isActive: boolean("is_active").default(true),
  lastSync: timestamp("last_sync"), // Last successful data sync
  syncFrequency: integer("sync_frequency").default(15), // Minutes between syncs
  permissionsGranted: text("permissions_granted").array(), // Array of granted permissions
  syncStatus: varchar("sync_status").default("connected"), // connected, syncing, error, disconnected
  batteryLevel: integer("battery_level"), // Device battery percentage
  firmwareVersion: varchar("firmware_version"), // Device firmware version
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Wearable data sync logs
export const wearableDataSync = pgTable("wearable_data_sync", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").notNull().references(() => wearableDevices.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  syncType: varchar("sync_type").notNull(), // heart_rate, steps, sleep, stress, activity
  dataType: varchar("data_type"), // intraday, daily, weekly
  recordsProcessed: integer("records_processed").default(0),
  recordsSuccess: integer("records_success").default(0),
  recordsErrors: integer("records_errors").default(0),
  errors: text("errors"),
  syncStatus: varchar("sync_status").notNull().default("pending"), // pending, completed, failed, partial
  apiCallsUsed: integer("api_calls_used").default(0), // Track API usage
  syncStarted: timestamp("sync_started").defaultNow().notNull(),
  syncCompleted: timestamp("sync_completed"),
});

// Enhanced wearable data storage
export const wearableData = pgTable("wearable_data", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  deviceId: integer("device_id").references(() => wearableDevices.id),
  dataType: varchar("data_type").notNull(), // hrv, rhr, sleep, activity, stress, temperature, spo2
  value: decimal("value", { precision: 10, scale: 3 }).notNull(),
  unit: varchar("unit").notNull(),
  confidence: decimal("confidence", { precision: 3, scale: 2 }), // Data accuracy confidence (0-1)
  metadata: jsonb("metadata"), // Additional device-specific data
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
  wearableDevices: many(wearableDevices),
  wearableDataSync: many(wearableDataSync),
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
  device: one(wearableDevices, { fields: [wearableData.deviceId], references: [wearableDevices.id] }),
}));

export const wearableDevicesRelations = relations(wearableDevices, ({ one, many }) => ({
  user: one(users, { fields: [wearableDevices.userId], references: [users.id] }),
  wearableData: many(wearableData),
  syncLogs: many(wearableDataSync),
}));

export const wearableDataSyncRelations = relations(wearableDataSync, ({ one }) => ({
  user: one(users, { fields: [wearableDataSync.userId], references: [users.id] }),
  device: one(wearableDevices, { fields: [wearableDataSync.deviceId], references: [wearableDevices.id] }),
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

// Insert schemas for user creation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const createUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  baselinePeriodStart: true,
  baselinePeriodCompleted: true,
  encryptedData: true,
  lastSecurityAudit: true,
  failedLoginAttempts: true,
  accountLocked: true,
  lockoutTimestamp: true,
  twoFactorEnabled: true,
  encryptionKeyHash: true,
  dataRetentionExpiry: true,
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

export const insertWearableDeviceSchema = createInsertSchema(wearableDevices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWearableDataSyncSchema = createInsertSchema(wearableDataSync).omit({
  id: true,
  syncStarted: true,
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
export type CreateUser = z.infer<typeof createUserSchema>;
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
export type WearableDevice = typeof wearableDevices.$inferSelect;
export type InsertWearableDevice = z.infer<typeof insertWearableDeviceSchema>;
export type WearableDataSync = typeof wearableDataSync.$inferSelect;
export type InsertWearableDataSync = z.infer<typeof insertWearableDataSyncSchema>;
export type RiskAssessment = typeof riskAssessments.$inferSelect;
export type InsertRiskAssessment = z.infer<typeof insertRiskAssessmentSchema>;
export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = z.infer<typeof insertPrescriptionSchema>;
export type ConsultationNote = typeof consultationNotes.$inferSelect;
export type InsertConsultationNote = z.infer<typeof insertConsultationNoteSchema>;
