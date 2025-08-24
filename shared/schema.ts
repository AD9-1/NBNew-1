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
  subscriptionTier: varchar("subscription_tier").default("free"), // free, premium
  subscriptionStatus: varchar("subscription_status").default("active"), // active, cancelled, expired
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  stripeCustomerId: varchar("stripe_customer_id").unique(),
  stripeSubscriptionId: varchar("stripe_subscription_id").unique(),
  emergencyContactName: varchar("emergency_contact_name"),
  emergencyContactEmail: varchar("emergency_contact_email"),
  emergencyContactPhone: varchar("emergency_contact_phone"),
  emergencyContactRelation: varchar("emergency_contact_relationship"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subscription management
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  tier: varchar("tier").notNull(), // free, premium
  status: varchar("status").notNull(), // active, cancelled, expired, trial
  price: decimal("price", { precision: 10, scale: 2 }),
  currency: varchar("currency").default("USD"),
  billingCycle: varchar("billing_cycle"), // monthly, yearly
  paymentMethodId: varchar("payment_method_id"),
  trialEndsAt: timestamp("trial_ends_at"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelledAt: timestamp("cancelled_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Daily mood tracking for Free and Premium users
export const moodEntries = pgTable("mood_entries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  mood: integer("mood").notNull(), // 1-5 scale (1=very bad, 5=excellent)
  emoji: varchar("emoji"), // 😢, 😐, 😊, etc.
  note: text("note"), // Optional reflection note
  energyLevel: integer("energy_level"), // 1-5 scale
  stressLevel: integer("stress_level"), // 1-5 scale
  sleepQuality: integer("sleep_quality"), // 1-5 scale
  gratitude: text("gratitude"), // What they're grateful for
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Family monitoring permissions (Premium feature)
export const familyConnections = pgTable("family_connections", {
  id: serial("id").primaryKey(),
  parentUserId: varchar("parent_user_id").references(() => users.id).notNull(),
  childUserId: varchar("child_user_id").references(() => users.id).notNull(),
  relationshipType: varchar("relationship_type").notNull(), // parent, guardian, caregiver
  permissionLevel: varchar("permission_level").notNull(), // summary, detailed
  consentGiven: boolean("consent_given").default(false),
  consentDate: timestamp("consent_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Wellness reports (Premium feature)
export const wellnessReports = pgTable("wellness_reports", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  reportType: varchar("report_type").notNull(), // monthly, weekly, custom
  dateRange: jsonb("date_range").notNull(), // {start: date, end: date}
  data: jsonb("data").notNull(), // Report content and metrics
  pdfPath: varchar("pdf_path"), // Path to generated PDF
  sharedWith: jsonb("shared_with"), // Array of emails/contacts shared with
  generatedAt: timestamp("generated_at").defaultNow(),
});

// Mental health assessments
export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(), // PHQ-9, GAD-7, PC-PTSD-5, BDI-II, CHAT_ANALYSIS
  responses: jsonb("responses").notNull(),
  score: integer("score").notNull(),
  riskLevel: varchar("risk_level").notNull(), // none, mild, moderate, high
  completedAt: timestamp("completed_at").defaultNow(),
});

// RAG Knowledge Base Documents
export const ragDocuments = pgTable("rag_documents", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  summary: text("summary"),
  category: varchar("category").notNull(), // mental_health, therapy, crisis, assessment, meditation, etc.
  tags: jsonb("tags"), // Array of searchable tags
  source: varchar("source"), // URL, book title, research paper, etc.
  sourceType: varchar("source_type").notNull(), // research, clinical_guideline, therapy_technique, crisis_protocol, etc.
  language: varchar("language").default("en"),
  evidenceLevel: varchar("evidence_level"), // high, medium, low
  targetAudience: varchar("target_audience"), // youth, veterans, indigenous, general
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// RAG Document Chunks (for better retrieval)
export const ragDocumentChunks = pgTable("rag_document_chunks", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id").references(() => ragDocuments.id).notNull(),
  chunkIndex: integer("chunk_index").notNull(),
  content: text("content").notNull(),
  embedding: jsonb("embedding"), // Vector embedding as JSON array
  embeddingModel: varchar("embedding_model").default("text-embedding-3-small"),
  tokenCount: integer("token_count"),
  createdAt: timestamp("created_at").defaultNow(),
});

// RAG Queries and Results (for improving the system)
export const ragQueries = pgTable("rag_queries", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  queryText: text("query_text").notNull(),
  embedding: jsonb("embedding"), // Query embedding
  retrievedChunks: jsonb("retrieved_chunks"), // Array of chunk IDs and scores
  responseGenerated: text("response_generated"),
  userFeedback: integer("user_feedback"), // 1-5 rating
  language: varchar("language").default("en"),
  createdAt: timestamp("created_at").defaultNow(),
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

// Enhanced wearable data for comprehensive brain health monitoring
export const wearableData = pgTable("wearable_data", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  dataType: varchar("data_type").notNull(), // hrv, rhr, sleep, activity, eeg, eda, spo2, fnirs
  value: text("value").notNull(), // JSON string for complex data structures
  unit: varchar("unit").notNull(),
  deviceId: varchar("device_id"), // Bluetooth device identifier
  quality: varchar("quality").default("good"), // good, fair, poor
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Physiological monitoring data
export const physiologicalData = pgTable("physiological_data", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sessionId: varchar("session_id"), // Links related measurements
  heartRate: integer("heart_rate"), // BPM
  hrv: decimal("hrv", { precision: 10, scale: 3 }), // Heart Rate Variability in ms
  eegAlpha: decimal("eeg_alpha", { precision: 10, scale: 6 }), // Alpha waves (8-12 Hz)
  eegBeta: decimal("eeg_beta", { precision: 10, scale: 6 }), // Beta waves (13-30 Hz) 
  eegTheta: decimal("eeg_theta", { precision: 10, scale: 6 }), // Theta waves (4-7 Hz)
  eegGamma: decimal("eeg_gamma", { precision: 10, scale: 6 }), // Gamma waves (>30 Hz)
  edaLevel: decimal("eda_level", { precision: 10, scale: 6 }), // Electrodermal activity μS
  spo2: integer("spo2"), // Blood oxygen saturation %
  brainOxygenation: decimal("brain_oxygenation", { precision: 5, scale: 2 }), // fNIRS data
  skinTemperature: decimal("skin_temperature", { precision: 4, scale: 1 }), // °C
  respirationRate: integer("respiration_rate"), // breaths per minute
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Sleep stage tracking
export const sleepStages = pgTable("sleep_stages", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sleepSessionId: varchar("sleep_session_id"),
  stage: varchar("stage").notNull(), // awake, light, deep, rem
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  duration: integer("duration").notNull(), // minutes
  quality: integer("quality"), // 1-100 quality score
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Behavioral and movement data
export const behavioralData = pgTable("behavioral_data", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  dataType: varchar("data_type").notNull(), // posture, gait, restlessness, voice_tone
  accelerometerX: decimal("accelerometer_x", { precision: 10, scale: 6 }),
  accelerometerY: decimal("accelerometer_y", { precision: 10, scale: 6 }),
  accelerometerZ: decimal("accelerometer_z", { precision: 10, scale: 6 }),
  gyroscopeX: decimal("gyroscope_x", { precision: 10, scale: 6 }),
  gyroscopeY: decimal("gyroscope_y", { precision: 10, scale: 6 }),
  gyroscopeZ: decimal("gyroscope_z", { precision: 10, scale: 6 }),
  voicePitch: decimal("voice_pitch", { precision: 8, scale: 2 }), // Hz
  voiceVariation: decimal("voice_variation", { precision: 5, scale: 3 }), // coefficient
  speechPauses: integer("speech_pauses"), // number of pauses per minute
  movementIntensity: decimal("movement_intensity", { precision: 5, scale: 3 }),
  postureScore: integer("posture_score"), // 1-100 posture quality
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Digital biomarkers
export const digitalBiomarkers = pgTable("digital_biomarkers", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  reactionTime: integer("reaction_time"), // milliseconds
  typingSpeed: integer("typing_speed"), // words per minute
  typingVariability: decimal("typing_variability", { precision: 5, scale: 3 }),
  deviceInteractionFreq: integer("device_interaction_freq"), // interactions per hour
  appUsagePatterns: jsonb("app_usage_patterns"), // JSON with app usage data
  cognitiveLoad: integer("cognitive_load"), // 1-100 estimated cognitive load
  attentionSpan: integer("attention_span"), // seconds of sustained attention
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Real-time stress detection
export const stressDetection = pgTable("stress_detection", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  stressLevel: integer("stress_level").notNull(), // 1-100 stress intensity
  detectionMethod: varchar("detection_method").notNull(), // hrv, eda, eeg, composite
  confidence: decimal("confidence", { precision: 5, scale: 3 }).notNull(), // 0-1
  triggeringFactors: jsonb("triggering_factors"), // JSON with data points that triggered detection
  physiologicalMarkers: jsonb("physiological_markers"), // Raw sensor data
  contextualData: jsonb("contextual_data"), // Time, location, activity context
  interventionTriggered: boolean("intervention_triggered").default(false),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

// Personalized interventions
export const interventions = pgTable("interventions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  stressDetectionId: integer("stress_detection_id").references(() => stressDetection.id),
  interventionType: varchar("intervention_type").notNull(), // breathing, meditation, movement, notification
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  duration: integer("duration"), // seconds
  effectiveness: integer("effectiveness"), // 1-5 user rating
  completed: boolean("completed").default(false),
  triggeredAt: timestamp("triggered_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Biofeedback sessions
export const biofeedbackSessions = pgTable("biofeedback_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sessionType: varchar("session_type").notNull(), // breathing, hrv_training, meditation_guided
  targetMetric: varchar("target_metric").notNull(), // hrv, heart_rate, eda
  baselineValue: decimal("baseline_value", { precision: 10, scale: 3 }),
  targetValue: decimal("target_value", { precision: 10, scale: 3 }),
  achievedValue: decimal("achieved_value", { precision: 10, scale: 3 }),
  duration: integer("duration").notNull(), // seconds
  success: boolean("success"),
  realTimeData: jsonb("real_time_data"), // Array of timestamped measurements
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Data consent management for Quebec Law 25 compliance
export const dataConsent = pgTable("data_consent", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  consentType: varchar("consent_type").notNull(), // physiological, behavioral, voice, sharing
  purpose: varchar("purpose").notNull(), // stress_monitoring, research, clinical_care
  granted: boolean("granted").notNull(),
  explicitConsent: boolean("explicit_consent").default(true), // Quebec Law 25 requirement
  withdrawable: boolean("withdrawable").default(true),
  expiresAt: timestamp("expires_at"), // Consent expiration
  consentVersion: varchar("consent_version").default("1.0"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  grantedAt: timestamp("granted_at").defaultNow(),
  withdrawnAt: timestamp("withdrawn_at"),
});

// Cognitive decline screening data
export const cognitiveScreening = pgTable("cognitive_screening", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  screeningType: varchar("screening_type").notNull(), // reaction_time, memory, attention, executive
  testResults: jsonb("test_results").notNull(),
  baselineScore: integer("baseline_score"),
  currentScore: integer("current_score").notNull(),
  percentileChange: decimal("percentile_change", { precision: 5, scale: 2 }),
  flaggedForReview: boolean("flagged_for_review").default(false),
  testDuration: integer("test_duration"), // seconds
  completedAt: timestamp("completed_at").defaultNow(),
});

// Risk assessments (enhanced)
export const riskAssessments = pgTable("risk_assessments", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  assessmentId: integer("assessment_id").references(() => assessments.id),
  chatMessageId: integer("chat_message_id").references(() => chatMessages.id),
  stressDetectionId: integer("stress_detection_id").references(() => stressDetection.id),
  riskLevel: varchar("risk_level").notNull(), // none, mild, moderate, high, critical
  riskFactors: jsonb("risk_factors").notNull(),
  score: integer("score").notNull(),
  physiologicalRisk: integer("physiological_risk"), // 1-100
  behavioralRisk: integer("behavioral_risk"), // 1-100
  cognitiveRisk: integer("cognitive_risk"), // 1-100
  clinicianNotified: boolean("clinician_notified").default(false),
  emergencyProtocol: boolean("emergency_protocol").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI Governance: Decision tracking for transparency and explainability
export const aiDecisions = pgTable("ai_decisions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sessionId: varchar("session_id"), // Chat or assessment session
  decisionType: varchar("decision_type").notNull(), // response_generation, risk_assessment, recommendation, intervention
  prompt: text("prompt").notNull(),
  response: text("response").notNull(),
  model: varchar("model").notNull(), // gpt-4o, custom-model
  confidence: decimal("confidence", { precision: 5, scale: 3 }), // 0.000-1.000
  reasoning: text("reasoning"), // Explanation of AI decision
  biasFlags: jsonb("bias_flags"), // Detected potential biases
  reviewRequired: boolean("review_required").default(false),
  humanReviewed: boolean("human_reviewed").default(false),
  reviewedBy: varchar("reviewed_by").references(() => users.id),
  reviewNotes: text("review_notes"),
  contextData: jsonb("context_data"), // Input context for decision
  outputMetrics: jsonb("output_metrics"), // Performance metrics
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

// Multi-Factor Authentication for enhanced security
export const userMFA = pgTable("user_mfa", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  method: varchar("method").notNull(), // totp, sms, email, backup_codes
  secret: varchar("secret"), // TOTP secret or encrypted phone/email
  backupCodes: jsonb("backup_codes"), // Array of one-time backup codes
  enabled: boolean("enabled").default(false),
  verified: boolean("verified").default(false),
  lastUsed: timestamp("last_used"),
  failedAttempts: integer("failed_attempts").default(0),
  lockedUntil: timestamp("locked_until"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI Model Performance Monitoring
export const aiModelMetrics = pgTable("ai_model_metrics", {
  id: serial("id").primaryKey(),
  modelName: varchar("model_name").notNull(),
  modelVersion: varchar("model_version").notNull(),
  metricType: varchar("metric_type").notNull(), // accuracy, bias_score, response_time, user_satisfaction
  metricValue: decimal("metric_value", { precision: 10, scale: 6 }),
  context: varchar("context"), // depression_assessment, anxiety_chat, crisis_detection
  evaluationMethod: varchar("evaluation_method"), // automated, human_review, user_feedback
  sampleSize: integer("sample_size"),
  metadata: jsonb("metadata"), // Additional context and parameters
  reportedAt: timestamp("reported_at").defaultNow(),
});

// Accessibility User Preferences
export const accessibilityPreferences = pgTable("accessibility_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  fontSize: varchar("font_size").default("medium"), // small, medium, large, extra_large
  highContrast: boolean("high_contrast").default(false),
  reduceMotion: boolean("reduce_motion").default(false),
  screenReader: boolean("screen_reader").default(false),
  keyboardNavigation: boolean("keyboard_navigation").default(false),
  voiceInput: boolean("voice_input").default(false),
  audioDescriptions: boolean("audio_descriptions").default(false),
  language: varchar("language").default("en"),
  textToSpeech: boolean("text_to_speech").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Music preferences for adaptive background music
export const musicPreferences = pgTable("music_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  preferredGenres: text("preferred_genres").array(), // array of music genres
  favoriteArtists: text("favorite_artists").array(), // array of artist names
  volumeLevel: integer("volume_level").default(50), // 0-100 scale
  enableAdaptiveMusic: boolean("enable_adaptive_music").default(true),
  ambientSoundsEnabled: boolean("ambient_sounds_enabled").default(true),
  preferredTempo: varchar("preferred_tempo").default("medium"), // slow, medium, fast
  moodBasedRecommendations: boolean("mood_based_recommendations").default(true),
  stressReductionMode: boolean("stress_reduction_mode").default(true),
  binauralBeats: boolean("binaural_beats").default(false),
  naturesSounds: boolean("natures_sounds").default(true),
  instrumentalOnly: boolean("instrumental_only").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Music sessions tracking
export const musicSessions = pgTable("music_sessions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  trackName: varchar("track_name").notNull(),
  artist: varchar("artist"),
  genre: varchar("genre"),
  duration: integer("duration"), // in seconds
  playedAt: timestamp("played_at").defaultNow(),
  stressLevelBefore: integer("stress_level_before"), // 1-10 scale
  stressLevelAfter: integer("stress_level_after"), // 1-10 scale
  moodBefore: integer("mood_before"), // 1-5 scale
  moodAfter: integer("mood_after"), // 1-5 scale
  sessionType: varchar("session_type").default("background"), // background, focused, meditation
  effectiveness: integer("effectiveness"), // 1-5 rating from user
  completed: boolean("completed").default(false),
});

// Gamification: User reward levels and progress
export const userRewards = pgTable("user_rewards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  totalPoints: integer("total_points").default(0),
  currentLevel: integer("current_level").default(1),
  pointsToNextLevel: integer("points_to_next_level").default(100),
  currentStreak: integer("current_streak").default(0), // consecutive days with activity
  longestStreak: integer("longest_streak").default(0),
  lastActivityDate: timestamp("last_activity_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Gamification: Achievement badges
export const badges = pgTable("badges", {
  id: serial("id").primaryKey(),
  name: varchar("name").notNull().unique(),
  description: text("description").notNull(),
  iconUrl: varchar("icon_url"),
  category: varchar("category").notNull(), // meditation, assessment, mood, streak, milestone
  unlockCondition: jsonb("unlock_condition").notNull(), // {type: "meditation_minutes", value: 60, operator: "gte"}
  pointsAwarded: integer("points_awarded").default(0),
  rarity: varchar("rarity").default("common"), // common, rare, epic, legendary
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Gamification: User earned badges
export const userBadges = pgTable("user_badges", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  badgeId: integer("badge_id").references(() => badges.id).notNull(),
  earnedAt: timestamp("earned_at").defaultNow(),
  progress: integer("progress").default(100), // percentage progress toward badge (100 = earned)
});

// Gamification: Point transaction log
export const pointTransactions = pgTable("point_transactions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  points: integer("points").notNull(),
  activityType: varchar("activity_type").notNull(), // meditation, assessment, mood_check, stress_reduction, etc.
  activityId: varchar("activity_id"), // reference to the source activity
  description: varchar("description").notNull(),
  multiplier: decimal("multiplier", { precision: 3, scale: 2 }).default("1.00"), // bonus multipliers
  earnedAt: timestamp("earned_at").defaultNow(),
});

// Gamification: Reward levels and benefits
export const rewardLevels = pgTable("reward_levels", {
  id: serial("id").primaryKey(),
  level: integer("level").notNull().unique(),
  name: varchar("name").notNull(), // "Mindful Beginner", "Zen Warrior", etc.
  pointsRequired: integer("points_required").notNull(),
  benefits: jsonb("benefits").notNull(), // {features: [], perks: [], unlocks: []}
  badgeReward: integer("badge_reward").references(() => badges.id),
  iconUrl: varchar("icon_url"),
  color: varchar("color").default("#3b82f6"), // theme color for level
  isActive: boolean("is_active").default(true),
});

// Referral tracking system
export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: varchar("referrer_id").references(() => users.id).notNull(),
  referredUserId: varchar("referred_user_id").references(() => users.id),
  referralCode: varchar("referral_code", { length: 20 }).notNull().unique(),
  email: varchar("email", { length: 255 }),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  completedAt: timestamp("completed_at"),
  premiumConvertedAt: timestamp("premium_converted_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Premium temporary unlocks from referrals
export const premiumUnlocks = pgTable("premium_unlocks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  unlockType: varchar("unlock_type", { length: 50 }).notNull(),
  feature: varchar("feature", { length: 100 }).notNull(),
  duration: integer("duration").notNull(),
  unlockReason: text("unlock_reason"),
  expiresAt: timestamp("expires_at").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Referral rewards tracking
export const referralRewards = pgTable("referral_rewards", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  rewardType: varchar("reward_type", { length: 50 }).notNull(),
  triggerCount: integer("trigger_count").notNull(),
  rewardDetails: jsonb("reward_details"),
  claimedAt: timestamp("claimed_at").defaultNow(),
});

// Adaptive music recommendations
export const musicRecommendations = pgTable("music_recommendations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  trackName: varchar("track_name").notNull(),
  artist: varchar("artist"),
  genre: varchar("genre"),
  recommendationType: varchar("recommendation_type").notNull(), // stress_reduction, mood_boost, focus, sleep
  stressLevelTarget: integer("stress_level_target"), // intended stress level
  moodTarget: integer("mood_target"), // intended mood level
  confidence: decimal("confidence", { precision: 3, scale: 2 }), // 0.00-1.00
  reasons: text("reasons").array(), // array of recommendation reasons
  playedCount: integer("played_count").default(0),
  lastPlayed: timestamp("last_played"),
  userFeedback: integer("user_feedback"), // 1-5 rating
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 30-day interactive chat experience tracking
export const dailyChatExperiences = pgTable("daily_chat_experiences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  dayNumber: integer("day_number").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
  responses: jsonb("responses").default({}),
  moodRating: varchar("mood_rating"),
  stressLevel: integer("stress_level"),
  energyLevel: varchar("energy_level"),
  sleepHours: integer("sleep_hours"),
  sleepQuality: varchar("sleep_quality"),
  socialInteraction: boolean("social_interaction"),
  physicalActivity: boolean("physical_activity"),
  mindfulnessPractice: boolean("mindfulness_practice"),
  biggestStressor: text("biggest_stressor"),
  copingStrategy: varchar("coping_strategy"),
  habitFocus: varchar("habit_focus"),
  premiumNudgeShown: boolean("premium_nudge_shown").default(false),
  premiumInterest: boolean("premium_interest"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatExperienceProgress = pgTable("chat_experience_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  currentDay: integer("current_day").default(1),
  startedAt: timestamp("started_at").defaultNow(),
  lastInteraction: timestamp("last_interaction").defaultNow(),
  totalDaysCompleted: integer("total_days_completed").default(0),
  premiumNudgesShown: integer("premium_nudges_shown").default(0),
  premiumClicks: integer("premium_clicks").default(0),
  completionStatus: varchar("completion_status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Premium 30-day interactive wellness journey
export const premiumChatExperiences = pgTable("premium_chat_experiences", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  dayNumber: integer("day_number").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
  question1: text("question_1"),
  response1: text("response_1"),
  question2: text("question_2"), 
  response2: text("response_2"),
  question3: text("question_3"),
  response3: text("response_3"),
  botResponse: text("bot_response"),
  exerciseCompleted: boolean("exercise_completed").default(false),
  exerciseType: varchar("exercise_type"), // breathing, mindfulness, muscle_relaxation
  wearableDataUsed: boolean("wearable_data_used").default(false),
  aiTipProvided: text("ai_tip_provided"),
  moodRating: varchar("mood_rating"), // Happy, Calm, Tired, Stressed, Sad, Anxious, Other
  stressLevel: integer("stress_level"), // 1-10
  energyLevel: varchar("energy_level"), // Low, Medium, High
  sleepQuality: varchar("sleep_quality"), // Yes/Somewhat/No or Restful/Restless
  sleepHours: decimal("sleep_hours", { precision: 3, scale: 1 }),
  socialInteraction: boolean("social_interaction"),
  physicalActivity: boolean("physical_activity"),
  mindfulnessPractice: boolean("mindfulness_practice"),
  habitTracking: varchar("habit_tracking"),
  habitAchieved: boolean("habit_achieved"),
  motivationLevel: varchar("motivation_level"), // Low/Medium/High
  copingStrategy: varchar("coping_strategy"),
  stressSource: varchar("stress_source"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const premiumChatProgress = pgTable("premium_chat_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  currentDay: integer("current_day").default(1),
  currentQuestion: integer("current_question").default(1), // 1-3 questions per day
  startedAt: timestamp("started_at").defaultNow(),
  lastInteraction: timestamp("last_interaction").defaultNow(),
  totalDaysCompleted: integer("total_days_completed").default(0),
  weeklyReflectionsCompleted: integer("weekly_reflections_completed").default(0),
  monthlyReflectionCompleted: boolean("monthly_reflection_completed").default(false),
  completionStatus: varchar("completion_status").default("active"), // active, completed, paused
  totalExercisesCompleted: integer("total_exercises_completed").default(0),
  wearableIntegrationActive: boolean("wearable_integration_active").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Weekly and monthly reflection summaries
export const premiumReflections = pgTable("premium_reflections", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  type: varchar("type").notNull(), // weekly, monthly
  weekNumber: integer("week_number"), // 1-4 for weekly
  startDay: integer("start_day"),
  endDay: integer("end_day"),
  moodTrend: varchar("mood_trend"), // Improved/Same/Declined
  stressTrend: varchar("stress_trend"), // Improved/Same/Worsened  
  energyTrend: varchar("energy_trend"), // Improved/Same/Declined
  sleepTrend: varchar("sleep_trend"), // Improved/Same/Worsened
  mostHelpfulHabit: varchar("most_helpful_habit"),
  mostImpactfulActivity: varchar("most_impactful_activity"),
  aiGeneratedSummary: text("ai_generated_summary"),
  aiRecommendations: text("ai_recommendations"),
  userFeedback: text("user_feedback"),
  completedAt: timestamp("completed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many, one }) => ({
  assessments: many(assessments),
  chatMessages: many(chatMessages),
  stressLevels: many(stressLevels),
  meditationSessions: many(meditationSessions),
  wearableData: many(wearableData),
  wearableDevices: many(wearableDevices),
  riskAssessments: many(riskAssessments),
  physiologicalData: many(physiologicalData),
  sleepStages: many(sleepStages),
  behavioralData: many(behavioralData),
  digitalBiomarkers: many(digitalBiomarkers),
  stressDetection: many(stressDetection),
  interventions: many(interventions),
  biofeedbackSessions: many(biofeedbackSessions),
  dataConsent: many(dataConsent),
  cognitiveScreening: many(cognitiveScreening),
  aiDecisions: many(aiDecisions),
  mfa: one(userMFA),
  accessibilityPreferences: one(accessibilityPreferences),
  musicPreferences: one(musicPreferences),
  musicSessions: many(musicSessions),
  musicRecommendations: many(musicRecommendations),
  dailyChatExperiences: many(dailyChatExperiences),
  chatExperienceProgress: one(chatExperienceProgress),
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
  stressDetection: one(stressDetection, { fields: [riskAssessments.stressDetectionId], references: [stressDetection.id] }),
}));

// New table relations
export const physiologicalDataRelations = relations(physiologicalData, ({ one }) => ({
  user: one(users, { fields: [physiologicalData.userId], references: [users.id] }),
}));

export const sleepStagesRelations = relations(sleepStages, ({ one }) => ({
  user: one(users, { fields: [sleepStages.userId], references: [users.id] }),
}));

export const behavioralDataRelations = relations(behavioralData, ({ one }) => ({
  user: one(users, { fields: [behavioralData.userId], references: [users.id] }),
}));

export const digitalBiomarkersRelations = relations(digitalBiomarkers, ({ one }) => ({
  user: one(users, { fields: [digitalBiomarkers.userId], references: [users.id] }),
}));

export const stressDetectionRelations = relations(stressDetection, ({ one, many }) => ({
  user: one(users, { fields: [stressDetection.userId], references: [users.id] }),
  interventions: many(interventions),
  riskAssessments: many(riskAssessments),
}));

export const interventionsRelations = relations(interventions, ({ one }) => ({
  user: one(users, { fields: [interventions.userId], references: [users.id] }),
  stressDetection: one(stressDetection, { fields: [interventions.stressDetectionId], references: [stressDetection.id] }),
}));

export const biofeedbackSessionsRelations = relations(biofeedbackSessions, ({ one }) => ({
  user: one(users, { fields: [biofeedbackSessions.userId], references: [users.id] }),
}));

export const dataConsentRelations = relations(dataConsent, ({ one }) => ({
  user: one(users, { fields: [dataConsent.userId], references: [users.id] }),
}));

export const aiDecisionsRelations = relations(aiDecisions, ({ one }) => ({
  user: one(users, { fields: [aiDecisions.userId], references: [users.id] }),
  reviewer: one(users, { fields: [aiDecisions.reviewedBy], references: [users.id] }),
}));

export const userMFARelations = relations(userMFA, ({ one }) => ({
  user: one(users, { fields: [userMFA.userId], references: [users.id] }),
}));

export const accessibilityPreferencesRelations = relations(accessibilityPreferences, ({ one }) => ({
  user: one(users, { fields: [accessibilityPreferences.userId], references: [users.id] }),
}));

export const musicPreferencesRelations = relations(musicPreferences, ({ one }) => ({
  user: one(users, { fields: [musicPreferences.userId], references: [users.id] }),
}));

export const musicSessionsRelations = relations(musicSessions, ({ one }) => ({
  user: one(users, { fields: [musicSessions.userId], references: [users.id] }),
}));

export const musicRecommendationsRelations = relations(musicRecommendations, ({ one }) => ({
  user: one(users, { fields: [musicRecommendations.userId], references: [users.id] }),
}));

export const dailyChatExperiencesRelations = relations(dailyChatExperiences, ({ one }) => ({
  user: one(users, { fields: [dailyChatExperiences.userId], references: [users.id] }),
}));

export const chatExperienceProgressRelations = relations(chatExperienceProgress, ({ one }) => ({
  user: one(users, { fields: [chatExperienceProgress.userId], references: [users.id] }),
}));

export const cognitiveScreeningRelations = relations(cognitiveScreening, ({ one }) => ({
  user: one(users, { fields: [cognitiveScreening.userId], references: [users.id] }),
}));

export const aiModelMetricsRelations = relations(aiModelMetrics, ({ one }) => ({
  // No direct user relation - this is system-wide metrics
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

// New insert schemas
export const insertPhysiologicalDataSchema = createInsertSchema(physiologicalData).omit({
  id: true,
  recordedAt: true,
});

export const insertSleepStagesSchema = createInsertSchema(sleepStages).omit({
  id: true,
  recordedAt: true,
});

export const insertBehavioralDataSchema = createInsertSchema(behavioralData).omit({
  id: true,
  recordedAt: true,
});

export const insertDigitalBiomarkersSchema = createInsertSchema(digitalBiomarkers).omit({
  id: true,
  recordedAt: true,
});

export const insertStressDetectionSchema = createInsertSchema(stressDetection).omit({
  id: true,
  recordedAt: true,
});

export const insertInterventionsSchema = createInsertSchema(interventions).omit({
  id: true,
  triggeredAt: true,
});

export const insertBiofeedbackSessionsSchema = createInsertSchema(biofeedbackSessions).omit({
  id: true,
  startedAt: true,
});

export const insertDataConsentSchema = createInsertSchema(dataConsent).omit({
  id: true,
  grantedAt: true,
});

export const insertCognitiveScreeningSchema = createInsertSchema(cognitiveScreening).omit({
  id: true,
  completedAt: true,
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

// Gamification types
export type UserReward = typeof userRewards.$inferSelect;
export type InsertUserReward = typeof userRewards.$inferInsert;
export type Badge = typeof badges.$inferSelect;
export type InsertBadge = typeof badges.$inferInsert;
export type UserBadge = typeof userBadges.$inferSelect;
export type InsertUserBadge = typeof userBadges.$inferInsert;
export type PointTransaction = typeof pointTransactions.$inferSelect;
export type InsertPointTransaction = typeof pointTransactions.$inferInsert;
export type RewardLevel = typeof rewardLevels.$inferSelect;
export type InsertRewardLevel = typeof rewardLevels.$inferInsert;
export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;
export type PremiumUnlock = typeof premiumUnlocks.$inferSelect;
export type InsertPremiumUnlock = typeof premiumUnlocks.$inferInsert;
export type ReferralReward = typeof referralRewards.$inferSelect;
export type InsertReferralReward = typeof referralRewards.$inferInsert;
export type WearableDevice = typeof wearableDevices.$inferSelect;
export type InsertWearableDevice = typeof wearableDevices.$inferInsert;

// Premium chat experience types
export type PremiumChatExperience = typeof premiumChatExperiences.$inferSelect;
export type InsertPremiumChatExperience = typeof premiumChatExperiences.$inferInsert;
export type PremiumChatProgress = typeof premiumChatProgress.$inferSelect;
export type InsertPremiumChatProgress = typeof premiumChatProgress.$inferInsert;
export type PremiumReflection = typeof premiumReflections.$inferSelect;
export type InsertPremiumReflection = typeof premiumReflections.$inferInsert;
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

// New types
export type PhysiologicalData = typeof physiologicalData.$inferSelect;
export type InsertPhysiologicalData = z.infer<typeof insertPhysiologicalDataSchema>;
export type SleepStages = typeof sleepStages.$inferSelect;
export type InsertSleepStages = z.infer<typeof insertSleepStagesSchema>;
export type BehavioralData = typeof behavioralData.$inferSelect;
export type InsertBehavioralData = z.infer<typeof insertBehavioralDataSchema>;
export type DigitalBiomarkers = typeof digitalBiomarkers.$inferSelect;
export type InsertDigitalBiomarkers = z.infer<typeof insertDigitalBiomarkersSchema>;
export type StressDetection = typeof stressDetection.$inferSelect;
export type InsertStressDetection = z.infer<typeof insertStressDetectionSchema>;
export type Interventions = typeof interventions.$inferSelect;
export type InsertInterventions = z.infer<typeof insertInterventionsSchema>;
export type BiofeedbackSessions = typeof biofeedbackSessions.$inferSelect;
export type InsertBiofeedbackSessions = z.infer<typeof insertBiofeedbackSessionsSchema>;
export type DataConsent = typeof dataConsent.$inferSelect;
export type InsertDataConsent = z.infer<typeof insertDataConsentSchema>;
export type CognitiveScreening = typeof cognitiveScreening.$inferSelect;
export type InsertCognitiveScreening = z.infer<typeof insertCognitiveScreeningSchema>;

// RAG Framework Types
export type RagDocument = typeof ragDocuments.$inferSelect;
export type InsertRagDocument = z.infer<typeof insertRagDocumentSchema>;
export type RagDocumentChunk = typeof ragDocumentChunks.$inferSelect;
export type InsertRagDocumentChunk = z.infer<typeof insertRagDocumentChunkSchema>;
export type RagQuery = typeof ragQueries.$inferSelect;
export type InsertRagQuery = z.infer<typeof insertRagQuerySchema>;

// New table insert schemas for governance and security
export const insertAiDecisionSchema = createInsertSchema(aiDecisions).omit({
  id: true,
  createdAt: true,
  reviewedAt: true,
});

export const insertUserMFASchema = createInsertSchema(userMFA).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAiModelMetricsSchema = createInsertSchema(aiModelMetrics).omit({
  id: true,
  reportedAt: true,
});

// RAG Framework insert schemas
export const insertRagDocumentSchema = createInsertSchema(ragDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRagDocumentChunkSchema = createInsertSchema(ragDocumentChunks).omit({
  id: true,
  createdAt: true,
});

export const insertRagQuerySchema = createInsertSchema(ragQueries).omit({
  id: true,
  createdAt: true,
});

export const insertAccessibilityPreferencesSchema = createInsertSchema(accessibilityPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Music-related insert schemas
export const insertMusicPreferencesSchema = createInsertSchema(musicPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMusicSessionSchema = createInsertSchema(musicSessions).omit({
  id: true,
  playedAt: true,
});

export const insertMusicRecommendationSchema = createInsertSchema(musicRecommendations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDailyChatExperienceSchema = createInsertSchema(dailyChatExperiences).omit({
  id: true,
  completedAt: true,
  createdAt: true,
});

export const insertChatExperienceProgressSchema = createInsertSchema(chatExperienceProgress).omit({
  id: true,
  startedAt: true,
  createdAt: true,
  updatedAt: true,
});

// Music-related types
export type MusicPreferences = typeof musicPreferences.$inferSelect;
export type InsertMusicPreferences = z.infer<typeof insertMusicPreferencesSchema>;
export type MusicSession = typeof musicSessions.$inferSelect;
export type InsertMusicSession = z.infer<typeof insertMusicSessionSchema>;
export type MusicRecommendation = typeof musicRecommendations.$inferSelect;
export type InsertMusicRecommendation = z.infer<typeof insertMusicRecommendationSchema>;
export type DailyChatExperience = typeof dailyChatExperiences.$inferSelect;
export type InsertDailyChatExperience = z.infer<typeof insertDailyChatExperienceSchema>;
export type ChatExperienceProgress = typeof chatExperienceProgress.$inferSelect;
export type InsertChatExperienceProgress = z.infer<typeof insertChatExperienceProgressSchema>;

// New table types
export type AiDecision = typeof aiDecisions.$inferSelect;
export type InsertAiDecision = z.infer<typeof insertAiDecisionSchema>;
export type UserMFA = typeof userMFA.$inferSelect;
export type InsertUserMFA = z.infer<typeof insertUserMFASchema>;
export type AiModelMetrics = typeof aiModelMetrics.$inferSelect;
export type InsertAiModelMetrics = z.infer<typeof insertAiModelMetricsSchema>;
export type AccessibilityPreferences = typeof accessibilityPreferences.$inferSelect;
export type InsertAccessibilityPreferences = z.infer<typeof insertAccessibilityPreferencesSchema>;
