import { pgTable, text, varchar, timestamp, jsonb, boolean, uuid, index, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Software as Medical Device (SaMD) Classification and Compliance
export const samdClassification = pgTable("samd_classification", {
  id: uuid("id").primaryKey().defaultRandom(),
  applicationId: varchar("application_id", { length: 100 }).notNull().unique(),
  deviceName: varchar("device_name", { length: 255 }).notNull(),
  intendedUse: text("intended_use").notNull(), // Clear statement of intended medical purpose
  targetPopulation: text("target_population").notNull(), // Patient demographics and conditions
  medicalPurpose: varchar("medical_purpose", { length: 100 }).notNull(), // diagnosis, treatment, monitoring, etc.
  healthcareSituation: varchar("healthcare_situation", { length: 50 }).notNull(), // critical, serious, non-serious
  informationSignificance: varchar("information_significance", { length: 50 }).notNull(), // inform, drive, treat
  samdClass: varchar("samd_class", { length: 10 }).notNull(), // Class I, II, III, IV
  classificationRationale: text("classification_rationale").notNull(),
  regulatoryStatus: varchar("regulatory_status", { length: 50 }).default("pending"), // pending, submitted, approved, rejected
  licenseNumber: varchar("license_number", { length: 100 }), // Health Canada license number
  submissionDate: timestamp("submission_date"),
  approvalDate: timestamp("approval_date"),
  expiryDate: timestamp("expiry_date"),
  lastAssessment: timestamp("last_assessment").defaultNow(),
  complianceScore: integer("compliance_score"), // 0-100 percentage
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_samd_class").on(table.samdClass),
  index("idx_regulatory_status").on(table.regulatoryStatus),
]);

// SaMD Software Life Cycle Process (IEC 62304)
export const samdLifecycleProcesses = pgTable("samd_lifecycle_processes", {
  id: uuid("id").primaryKey().defaultRandom(),
  processName: varchar("process_name", { length: 255 }).notNull(),
  safetyClassification: varchar("safety_classification", { length: 10 }).notNull(), // Class A, B, C
  processDescription: text("process_description").notNull(),
  deliverables: text("deliverables").array(), // Required outputs for each process
  responsibilities: text("responsibilities"), // Roles and responsibilities
  procedures: text("procedures"), // Step-by-step procedures
  tools: text("tools").array(), // Development tools and environments
  records: jsonb("records"), // Process execution records
  verificationCriteria: text("verification_criteria"),
  validationCriteria: text("validation_criteria"),
  status: varchar("status", { length: 50 }).default("planning"), // planning, in_progress, completed, reviewed
  assignedTo: varchar("assigned_to", { length: 255 }),
  startDate: timestamp("start_date"),
  completionDate: timestamp("completion_date"),
  reviewDate: timestamp("review_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_safety_class").on(table.safetyClassification),
  index("idx_process_status").on(table.status),
]);

// SaMD Clinical Evidence and Validation
export const samdClinicalEvidence = pgTable("samd_clinical_evidence", {
  id: uuid("id").primaryKey().defaultRandom(),
  evidenceType: varchar("evidence_type", { length: 100 }).notNull(), // clinical_study, real_world_evidence, literature_review
  studyTitle: varchar("study_title", { length: 500 }).notNull(),
  studyDesign: varchar("study_design", { length: 100 }).notNull(), // RCT, observational, retrospective, etc.
  patientPopulation: text("patient_population").notNull(),
  sampleSize: integer("sample_size"),
  primaryEndpoint: text("primary_endpoint").notNull(),
  secondaryEndpoints: text("secondary_endpoints").array(),
  inclusionCriteria: text("inclusion_criteria").notNull(),
  exclusionCriteria: text("exclusion_criteria").notNull(),
  studyDuration: varchar("study_duration", { length: 100 }),
  ethicsApproval: boolean("ethics_approval").default(false),
  ethicsApprovalNumber: varchar("ethics_approval_number", { length: 100 }),
  clinicalTrialNumber: varchar("clinical_trial_number", { length: 100 }),
  studyStatus: varchar("study_status", { length: 50 }).default("planned"), // planned, ongoing, completed, published
  results: jsonb("results"), // Study results and statistical analysis
  conclusions: text("conclusions"),
  limitations: text("limitations"),
  references: text("references").array(), // Scientific references
  publicationStatus: varchar("publication_status", { length: 50 }), // draft, submitted, published
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_evidence_type").on(table.evidenceType),
  index("idx_study_status").on(table.studyStatus),
]);

// SaMD Cybersecurity and Data Security
export const samdCybersecurity = pgTable("samd_cybersecurity", {
  id: uuid("id").primaryKey().defaultRandom(),
  securityControlId: varchar("security_control_id", { length: 100 }).notNull().unique(),
  controlCategory: varchar("control_category", { length: 100 }).notNull(), // authentication, encryption, access_control, etc.
  controlName: varchar("control_name", { length: 255 }).notNull(),
  controlDescription: text("control_description").notNull(),
  implementationDetails: text("implementation_details").notNull(),
  threatsMitigated: text("threats_mitigated").array(), // List of threats addressed
  complianceFramework: varchar("compliance_framework", { length: 100 }).notNull(), // ISO 27001, NIST, PIPEDA, etc.
  riskLevel: varchar("risk_level", { length: 20 }).notNull(), // critical, high, medium, low
  implementationStatus: varchar("implementation_status", { length: 50 }).default("planned"), // planned, in_progress, implemented, verified
  testingResults: jsonb("testing_results"), // Penetration testing and vulnerability assessment results
  monitoringProcedure: text("monitoring_procedure"),
  incidentResponse: text("incident_response"),
  lastTested: timestamp("last_tested"),
  nextTestDue: timestamp("next_test_due"),
  responsible: varchar("responsible", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_control_category").on(table.controlCategory),
  index("idx_risk_level").on(table.riskLevel),
  index("idx_implementation_status").on(table.implementationStatus),
]);

// SaMD Performance Monitoring and Post-Market Surveillance
export const samdPostMarketSurveillance = pgTable("samd_post_market_surveillance", {
  id: uuid("id").primaryKey().defaultRandom(),
  monitoringType: varchar("monitoring_type", { length: 100 }).notNull(), // performance_monitoring, adverse_event, user_feedback
  incidentId: varchar("incident_id", { length: 100 }).notNull().unique(),
  incidentType: varchar("incident_type", { length: 100 }).notNull(), // malfunction, adverse_event, near_miss, complaint
  severityLevel: varchar("severity_level", { length: 20 }).notNull(), // critical, major, minor, negligible
  patientImpact: varchar("patient_impact", { length: 50 }), // death, injury, no_harm, potential_harm
  description: text("description").notNull(),
  rootCauseAnalysis: text("root_cause_analysis"),
  correctiveActions: text("corrective_actions"),
  preventiveActions: text("preventive_actions"),
  timelineToDetection: varchar("timeline_to_detection", { length: 100 }), // How long to detect issue
  timelineToResolution: varchar("timeline_to_resolution", { length: 100 }), // How long to resolve
  reportingRequired: boolean("reporting_required").default(false), // Does this require Health Canada reporting?
  reportingDeadline: timestamp("reporting_deadline"),
  reportedDate: timestamp("reported_date"),
  healthCanadaReference: varchar("health_canada_reference", { length: 100 }), // HC incident reference number
  status: varchar("status", { length: 50 }).default("open"), // open, investigating, resolved, closed
  assignedTo: varchar("assigned_to", { length: 255 }),
  softwareVersion: varchar("software_version", { length: 50 }),
  userEnvironment: jsonb("user_environment"), // Operating system, browser, device info
  reproducibilitySteps: text("reproducibility_steps"),
  workaround: text("workaround"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_incident_type").on(table.incidentType),
  index("idx_severity_level").on(table.severityLevel),
  index("idx_status").on(table.status),
]);

// SaMD Algorithm Performance and Validation
export const samdAlgorithmValidation = pgTable("samd_algorithm_validation", {
  id: uuid("id").primaryKey().defaultRandom(),
  algorithmName: varchar("algorithm_name", { length: 255 }).notNull(),
  algorithmVersion: varchar("algorithm_version", { length: 50 }).notNull(),
  algorithmType: varchar("algorithm_type", { length: 100 }).notNull(), // ML, rule-based, statistical, etc.
  trainingDataset: jsonb("training_dataset"), // Dataset specifications and characteristics
  validationDataset: jsonb("validation_dataset"), // Validation dataset details
  testDataset: jsonb("test_dataset"), // Independent test dataset
  performanceMetrics: jsonb("performance_metrics"), // Sensitivity, specificity, PPV, NPV, accuracy, etc.
  clinicalAccuracy: jsonb("clinical_accuracy"), // Clinical validation results
  biasAssessment: jsonb("bias_assessment"), // Algorithmic bias evaluation across demographics
  confusionMatrix: jsonb("confusion_matrix"), // True/false positives and negatives
  rocCurve: jsonb("roc_curve"), // ROC curve data and AUC
  calibrationCurve: jsonb("calibration_curve"), // Probability calibration assessment
  adversarialTesting: jsonb("adversarial_testing"), // Robustness testing results
  interpretabilityAnalysis: text("interpretability_analysis"), // Model explainability
  limitationsAndConstraints: text("limitations_and_constraints"),
  validationStatus: varchar("validation_status", { length: 50 }).default("planned"), // planned, ongoing, completed, approved
  validationDate: timestamp("validation_date"),
  revalidationRequired: boolean("revalidation_required").default(false),
  nextRevalidationDate: timestamp("next_revalidation_date"),
  validatedBy: varchar("validated_by", { length: 255 }),
  approvedBy: varchar("approved_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_algorithm_type").on(table.algorithmType),
  index("idx_validation_status").on(table.validationStatus),
]);

// SaMD Usability and Human Factors Engineering
export const samdUsabilityEngineering = pgTable("samd_usability_engineering", {
  id: uuid("id").primaryKey().defaultRandom(),
  studyType: varchar("study_type", { length: 100 }).notNull(), // formative, summative, comparative
  studyTitle: varchar("study_title", { length: 500 }).notNull(),
  userGroup: varchar("user_group", { length: 100 }).notNull(), // clinicians, patients, caregivers
  userProfile: jsonb("user_profile"), // Age, experience, training, disabilities, etc.
  useCases: text("use_cases").array(), // Critical use scenarios tested
  userInterface: varchar("user_interface", { length: 100 }).notNull(), // web, mobile, desktop
  studyEnvironment: varchar("study_environment", { length: 100 }).notNull(), // lab, clinical, home
  participantCount: integer("participant_count"),
  taskSuccessRate: jsonb("task_success_rate"), // Success rates for critical tasks
  errorRates: jsonb("error_rates"), // Use errors and their frequencies
  timeOnTask: jsonb("time_on_task"), // Task completion times
  userSatisfaction: jsonb("user_satisfaction"), // Subjective satisfaction scores
  safetyIssues: text("safety_issues").array(), // Identified safety concerns
  usabilityIssues: text("usability_issues").array(), // Usability problems found
  recommendations: text("recommendations").array(), // Design improvements
  riskMitigations: text("risk_mitigations").array(), // How risks are mitigated in design
  studyStatus: varchar("study_status", { length: 50 }).default("planned"), // planned, ongoing, completed, reported
  ethicsApproval: boolean("ethics_approval").default(false),
  studyDate: timestamp("study_date"),
  reportDate: timestamp("report_date"),
  conductedBy: varchar("conducted_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_study_type").on(table.studyType),
  index("idx_user_group").on(table.userGroup),
  index("idx_study_status").on(table.studyStatus),
]);

// SaMD Regulatory Submissions and Communications
export const samdRegulatorySubmissions = pgTable("samd_regulatory_submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  submissionType: varchar("submission_type", { length: 100 }).notNull(), // pre_submission, license_application, change_notification, incident_report
  submissionId: varchar("submission_id", { length: 100 }).notNull().unique(),
  healthCanadaReference: varchar("health_canada_reference", { length: 100 }), // HC reference number
  submissionTitle: varchar("submission_title", { length: 500 }).notNull(),
  deviceClass: varchar("device_class", { length: 10 }).notNull(), // Class I, II, III, IV
  submissionContent: jsonb("submission_content"), // Structured submission data
  supportingDocuments: text("supporting_documents").array(), // List of supporting documents
  clinicalData: boolean("clinical_data_included").default(false),
  qualitySystemCertificate: boolean("quality_system_certificate").default(false),
  thirdPartyReview: boolean("third_party_review").default(false),
  submissionDate: timestamp("submission_date"),
  acknowledgmentDate: timestamp("acknowledgment_date"),
  reviewStartDate: timestamp("review_start_date"),
  targetDecisionDate: timestamp("target_decision_date"),
  actualDecisionDate: timestamp("actual_decision_date"),
  decision: varchar("decision", { length: 100 }), // approved, refused, withdrawn, pending
  decisionRationale: text("decision_rationale"),
  conditions: text("conditions").array(), // License conditions or requirements
  nextMilestone: varchar("next_milestone", { length: 255 }),
  submissionStatus: varchar("submission_status", { length: 50 }).default("draft"), // draft, submitted, under_review, decided
  correspondenceLog: jsonb("correspondence_log"), // Communications with Health Canada
  feesRequired: jsonb("fees_required"), // Required fees and payment status
  submittedBy: varchar("submitted_by", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_submission_type").on(table.submissionType),
  index("idx_submission_status").on(table.submissionStatus),
  index("idx_device_class").on(table.deviceClass),
]);

// Export Zod schemas for validation
export const insertSamdClassificationSchema = createInsertSchema(samdClassification);
export const insertSamdLifecycleProcessesSchema = createInsertSchema(samdLifecycleProcesses);
export const insertSamdClinicalEvidenceSchema = createInsertSchema(samdClinicalEvidence);
export const insertSamdCybersecuritySchema = createInsertSchema(samdCybersecurity);
export const insertSamdPostMarketSurveillanceSchema = createInsertSchema(samdPostMarketSurveillance);
export const insertSamdAlgorithmValidationSchema = createInsertSchema(samdAlgorithmValidation);
export const insertSamdUsabilityEngineeringSchema = createInsertSchema(samdUsabilityEngineering);
export const insertSamdRegulatorySubmissionsSchema = createInsertSchema(samdRegulatorySubmissions);

export type SamdClassification = typeof samdClassification.$inferSelect;
export type SamdLifecycleProcesses = typeof samdLifecycleProcesses.$inferSelect;
export type SamdClinicalEvidence = typeof samdClinicalEvidence.$inferSelect;
export type SamdCybersecurity = typeof samdCybersecurity.$inferSelect;
export type SamdPostMarketSurveillance = typeof samdPostMarketSurveillance.$inferSelect;
export type SamdAlgorithmValidation = typeof samdAlgorithmValidation.$inferSelect;
export type SamdUsabilityEngineering = typeof samdUsabilityEngineering.$inferSelect;
export type SamdRegulatorySubmissions = typeof samdRegulatorySubmissions.$inferSelect;

export type InsertSamdClassification = z.infer<typeof insertSamdClassificationSchema>;
export type InsertSamdLifecycleProcesses = z.infer<typeof insertSamdLifecycleProcessesSchema>;
export type InsertSamdClinicalEvidence = z.infer<typeof insertSamdClinicalEvidenceSchema>;
export type InsertSamdCybersecurity = z.infer<typeof insertSamdCybersecuritySchema>;
export type InsertSamdPostMarketSurveillance = z.infer<typeof insertSamdPostMarketSurveillanceSchema>;
export type InsertSamdAlgorithmValidation = z.infer<typeof insertSamdAlgorithmValidationSchema>;
export type InsertSamdUsabilityEngineering = z.infer<typeof insertSamdUsabilityEngineeringSchema>;
export type InsertSamdRegulatorySubmissions = z.infer<typeof insertSamdRegulatorySubmissionsSchema>;