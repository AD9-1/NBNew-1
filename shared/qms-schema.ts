import { pgTable, text, varchar, timestamp, jsonb, boolean, uuid, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// QMS Document Control System
export const qmsDocuments = pgTable("qms_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  documentType: varchar("document_type", { length: 100 }).notNull(), // SOP, WI, Policy, Form, etc.
  documentNumber: varchar("document_number", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  version: varchar("version", { length: 20 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("draft"), // draft, review, approved, obsolete
  effectiveDate: timestamp("effective_date"),
  reviewDate: timestamp("review_date"),
  nextReviewDate: timestamp("next_review_date"),
  approvedBy: varchar("approved_by", { length: 255 }),
  content: text("content"),
  metadata: jsonb("metadata"), // Additional document properties
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_qms_doc_type").on(table.documentType),
  index("idx_qms_doc_status").on(table.status),
]);

// QMS Process Management
export const qmsProcesses = pgTable("qms_processes", {
  id: uuid("id").primaryKey().defaultRandom(),
  processName: varchar("process_name", { length: 255 }).notNull(),
  processOwner: varchar("process_owner", { length: 255 }).notNull(),
  processDescription: text("process_description"),
  inputs: text("inputs"), // Process inputs
  outputs: text("outputs"), // Process outputs
  resources: text("resources"), // Required resources
  criteria: text("criteria"), // Acceptance criteria
  monitoring: text("monitoring"), // Monitoring and measurement methods
  riskAssessment: jsonb("risk_assessment"), // Risk analysis data
  relatedDocuments: text("related_documents").array(), // Related SOPs, WIs, etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Risk Management (ISO 14971)
export const riskAssessments = pgTable("risk_assessments", {
  id: uuid("id").primaryKey().defaultRandom(),
  riskId: varchar("risk_id", { length: 50 }).notNull().unique(),
  hazardDescription: text("hazard_description").notNull(),
  harmDescription: text("harm_description").notNull(),
  riskSource: varchar("risk_source", { length: 100 }), // design, manufacturing, use, etc.
  severityLevel: varchar("severity_level", { length: 20 }).notNull(), // negligible, minor, serious, critical, catastrophic
  probabilityLevel: varchar("probability_level", { length: 20 }).notNull(), // rare, unlikely, possible, likely, certain
  riskLevel: varchar("risk_level", { length: 20 }).notNull(), // low, medium, high, very_high
  controlMeasures: text("control_measures"),
  residualRisk: varchar("residual_risk", { length: 20 }).notNull(),
  riskAcceptability: varchar("risk_acceptability", { length: 20 }).notNull(), // acceptable, tolerable, unacceptable
  verificationActivities: text("verification_activities"),
  status: varchar("status", { length: 20 }).default("open"), // open, mitigated, closed
  assignedTo: varchar("assigned_to", { length: 255 }),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_risk_level").on(table.riskLevel),
  index("idx_risk_status").on(table.status),
]);

// Corrective and Preventive Actions (CAPA)
export const capaRecords = pgTable("capa_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  capaNumber: varchar("capa_number", { length: 50 }).notNull().unique(),
  capaType: varchar("capa_type", { length: 20 }).notNull(), // corrective, preventive
  source: varchar("source", { length: 100 }).notNull(), // complaint, audit, incident, etc.
  sourceReference: varchar("source_reference", { length: 100 }),
  problemDescription: text("problem_description").notNull(),
  rootCauseAnalysis: text("root_cause_analysis"),
  correctiveActions: text("corrective_actions"),
  preventiveActions: text("preventive_actions"),
  assignedTo: varchar("assigned_to", { length: 255 }).notNull(),
  priority: varchar("priority", { length: 20 }).default("medium"), // low, medium, high, critical
  status: varchar("status", { length: 20 }).default("open"), // open, in_progress, verification, closed
  dueDate: timestamp("due_date"),
  completionDate: timestamp("completion_date"),
  effectiveness: text("effectiveness"), // Effectiveness verification
  verifiedBy: varchar("verified_by", { length: 255 }),
  verificationDate: timestamp("verification_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_capa_status").on(table.status),
  index("idx_capa_priority").on(table.priority),
]);

// Supplier Control and Management
export const suppliers = pgTable("suppliers", {
  id: uuid("id").primaryKey().defaultRandom(),
  supplierCode: varchar("supplier_code", { length: 50 }).notNull().unique(),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  supplierType: varchar("supplier_type", { length: 100 }), // critical, non-critical
  contactInformation: jsonb("contact_information"),
  qualificationStatus: varchar("qualification_status", { length: 50 }).default("pending"), // pending, qualified, disqualified
  evaluationCriteria: text("evaluation_criteria"),
  evaluationResults: text("evaluation_results"),
  certifications: text("certifications").array(),
  approvedProducts: text("approved_products").array(),
  riskAssessment: jsonb("risk_assessment"),
  monitoringPlan: text("monitoring_plan"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Training and Competency Management
export const trainingRecords = pgTable("training_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  employeeId: varchar("employee_id", { length: 100 }).notNull(),
  employeeName: varchar("employee_name", { length: 255 }).notNull(),
  trainingType: varchar("training_type", { length: 100 }).notNull(),
  trainingTitle: varchar("training_title", { length: 255 }).notNull(),
  trainingProvider: varchar("training_provider", { length: 255 }),
  completionDate: timestamp("completion_date").notNull(),
  expirationDate: timestamp("expiration_date"),
  certificationNumber: varchar("certification_number", { length: 100 }),
  competencyLevel: varchar("competency_level", { length: 50 }), // basic, intermediate, advanced, expert
  isValid: boolean("is_valid").default(true),
  refreshRequired: boolean("refresh_required").default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_employee_training").on(table.employeeId),
  index("idx_training_expiration").on(table.expirationDate),
]);

// Audit Management (Internal and External)
export const auditRecords = pgTable("audit_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  auditNumber: varchar("audit_number", { length: 50 }).notNull().unique(),
  auditType: varchar("audit_type", { length: 50 }).notNull(), // internal, external, supplier, mdsap
  auditScope: text("audit_scope").notNull(),
  auditCriteria: text("audit_criteria").notNull(),
  auditDate: timestamp("audit_date").notNull(),
  auditorName: varchar("auditor_name", { length: 255 }).notNull(),
  auditeeNames: text("auditee_names").array(),
  areasAudited: text("areas_audited").array(),
  findings: jsonb("findings"), // Non-conformities, observations, OFIs
  recommendations: text("recommendations"),
  overallAssessment: varchar("overall_assessment", { length: 100 }),
  reportStatus: varchar("report_status", { length: 50 }).default("draft"), // draft, final, distributed
  followUpRequired: boolean("follow_up_required").default(false),
  followUpDate: timestamp("follow_up_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_audit_type").on(table.auditType),
  index("idx_audit_date").on(table.auditDate),
]);

// Change Control Management
export const changeControls = pgTable("change_controls", {
  id: uuid("id").primaryKey().defaultRandom(),
  changeNumber: varchar("change_number", { length: 50 }).notNull().unique(),
  changeType: varchar("change_type", { length: 100 }).notNull(), // design, process, document, software
  changeCategory: varchar("change_category", { length: 50 }), // major, minor, emergency
  changeDescription: text("change_description").notNull(),
  changeReason: text("change_reason").notNull(),
  requestedBy: varchar("requested_by", { length: 255 }).notNull(),
  impactAssessment: text("impact_assessment"),
  riskAssessment: jsonb("risk_assessment"),
  validationRequired: boolean("validation_required").default(false),
  validationPlan: text("validation_plan"),
  approvalStatus: varchar("approval_status", { length: 50 }).default("pending"), // pending, approved, rejected
  approvedBy: varchar("approved_by", { length: 255 }),
  approvalDate: timestamp("approval_date"),
  implementationDate: timestamp("implementation_date"),
  effectivenessVerification: text("effectiveness_verification"),
  status: varchar("status", { length: 50 }).default("open"), // open, in_progress, implemented, closed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_change_status").on(table.status),
  index("idx_change_type").on(table.changeType),
]);

// Management Review Records
export const managementReviews = pgTable("management_reviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  reviewNumber: varchar("review_number", { length: 50 }).notNull().unique(),
  reviewDate: timestamp("review_date").notNull(),
  chairperson: varchar("chairperson", { length: 255 }).notNull(),
  attendees: text("attendees").array(),
  reviewScope: text("review_scope"),
  qmsPerformance: jsonb("qms_performance"), // KPIs, metrics, trends
  processPerformance: jsonb("process_performance"),
  nonconformities: text("nonconformities"),
  corrective_actions: text("corrective_actions"),
  management_decisions: text("management_decisions"),
  action_items: jsonb("action_items"),
  next_review_date: timestamp("next_review_date"),
  meeting_minutes: text("meeting_minutes"),
  status: varchar("status", { length: 50 }).default("draft"), // draft, approved, distributed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_review_date").on(table.reviewDate),
]);

// Create insert schemas
export const insertQmsDocument = createInsertSchema(qmsDocuments);
export const insertQmsProcess = createInsertSchema(qmsProcesses);
export const insertRiskAssessment = createInsertSchema(riskAssessments);
export const insertCapaRecord = createInsertSchema(capaRecords);
export const insertSupplier = createInsertSchema(suppliers);
export const insertTrainingRecord = createInsertSchema(trainingRecords);
export const insertAuditRecord = createInsertSchema(auditRecords);
export const insertChangeControl = createInsertSchema(changeControls);
export const insertManagementReview = createInsertSchema(managementReviews);

// Create type definitions
export type QmsDocument = typeof qmsDocuments.$inferSelect;
export type QmsProcess = typeof qmsProcesses.$inferSelect;
export type RiskAssessment = typeof riskAssessments.$inferSelect;
export type CapaRecord = typeof capaRecords.$inferSelect;
export type Supplier = typeof suppliers.$inferSelect;
export type TrainingRecord = typeof trainingRecords.$inferSelect;
export type AuditRecord = typeof auditRecords.$inferSelect;
export type ChangeControl = typeof changeControls.$inferSelect;
export type ManagementReview = typeof managementReviews.$inferSelect;

export type InsertQmsDocument = z.infer<typeof insertQmsDocument>;
export type InsertQmsProcess = z.infer<typeof insertQmsProcess>;
export type InsertRiskAssessment = z.infer<typeof insertRiskAssessment>;
export type InsertCapaRecord = z.infer<typeof insertCapaRecord>;
export type InsertSupplier = z.infer<typeof insertSupplier>;
export type InsertTrainingRecord = z.infer<typeof insertTrainingRecord>;
export type InsertAuditRecord = z.infer<typeof insertAuditRecord>;
export type InsertChangeControl = z.infer<typeof insertChangeControl>;
export type InsertManagementReview = z.infer<typeof insertManagementReview>;