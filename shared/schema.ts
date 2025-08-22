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

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").default("user"), // user, clinician, admin
  language: varchar("language").default("en"),
  emergencyContactName: varchar("emergency_contact_name"),
  emergencyContactEmail: varchar("emergency_contact_email"),
  emergencyContactPhone: varchar("emergency_contact_phone"),
  emergencyContactRelation: varchar("emergency_contact_relationship"),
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

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  assessments: many(assessments),
  chatMessages: many(chatMessages),
  stressLevels: many(stressLevels),
  meditationSessions: many(meditationSessions),
  wearableData: many(wearableData),
  wearableDevices: many(wearableDevices),
  riskAssessments: many(riskAssessments),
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

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  role: true,
  language: true,
  emergencyContactName: true,
  emergencyContactEmail: true,
  emergencyContactPhone: true,
  emergencyContactRelation: true,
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

// Wearable Device Integration Tables (using serial IDs to match existing pattern)
export const wearableDevices = pgTable("wearable_devices", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  deviceType: varchar("device_type").notNull(), // 'fitbit', 'apple_watch', 'google_watch', 'samsung_watch', 'garmin', 'other'
  deviceName: varchar("device_name").notNull(),
  deviceId: varchar("device_id").notNull(),
  platform: varchar("platform").notNull(), // 'ios', 'android', 'windows', 'macos', 'web'
  isConnected: boolean("is_connected").default(false),
  lastSyncAt: timestamp("last_sync_at"),
  accessToken: varchar("access_token"), // Encrypted access token
  refreshToken: varchar("refresh_token"), // Encrypted refresh token
  tokenExpiresAt: timestamp("token_expires_at"),
  settings: jsonb("settings").default({}), // Device-specific settings
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const deviceSyncLogs = pgTable("device_sync_logs", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id").notNull().references(() => wearableDevices.id),
  syncType: varchar("sync_type").notNull(), // 'manual', 'scheduled', 'realtime'
  status: varchar("status").notNull(), // 'success', 'failed', 'partial'
  recordsSync: integer("records_sync").default(0),
  errorMessage: varchar("error_message"),
  syncDuration: integer("sync_duration"), // milliseconds
  createdAt: timestamp("created_at").defaultNow(),
});

// Emergency alert logs
export const emergencyAlerts = pgTable("emergency_alerts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  assessmentId: integer("assessment_id").references(() => assessments.id),
  alertType: varchar("alert_type").notNull(), // 'high_risk_assessment', 'crisis_detection', 'manual_trigger'
  severity: varchar("severity").notNull(), // 'moderate', 'high', 'critical'
  emergencyContactEmail: varchar("emergency_contact_email").notNull(),
  emailSent: boolean("email_sent").default(false),
  emailSentAt: timestamp("email_sent_at"),
  triggerData: jsonb("trigger_data"), // Assessment scores, chat content, etc.
  responseReceived: boolean("response_received").default(false),
  responseAt: timestamp("response_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type WearableDevice = typeof wearableDevices.$inferSelect;
export type InsertWearableDevice = typeof wearableDevices.$inferInsert;
export type DeviceSyncLog = typeof deviceSyncLogs.$inferSelect;

// Wearable device relations (after table definitions)
export const wearableDevicesRelations = relations(wearableDevices, ({ one, many }) => ({
  user: one(users, { fields: [wearableDevices.userId], references: [users.id] }),
  syncLogs: many(deviceSyncLogs),
}));

export const deviceSyncLogsRelations = relations(deviceSyncLogs, ({ one }) => ({
  device: one(wearableDevices, { fields: [deviceSyncLogs.deviceId], references: [wearableDevices.id] }),
}));

export const emergencyAlertsRelations = relations(emergencyAlerts, ({ one }) => ({
  user: one(users, { fields: [emergencyAlerts.userId], references: [users.id] }),
  assessment: one(assessments, { fields: [emergencyAlerts.assessmentId], references: [assessments.id] }),
}));

export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type EmergencyAlert = typeof emergencyAlerts.$inferSelect;
export type InsertEmergencyAlert = typeof emergencyAlerts.$inferInsert;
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
