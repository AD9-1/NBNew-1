import { db } from "../db";
import { 
  samdClassification,
  samdLifecycleProcesses,
  samdClinicalEvidence,
  samdCybersecurity,
  samdPostMarketSurveillance,
  samdAlgorithmValidation,
  samdUsabilityEngineering,
  samdRegulatorySubmissions,
  type SamdClassification,
  type SamdLifecycleProcesses,
  type SamdClinicalEvidence,
  type SamdCybersecurity,
  type SamdPostMarketSurveillance,
  type SamdAlgorithmValidation,
  type SamdUsabilityEngineering,
  type SamdRegulatorySubmissions,
  type InsertSamdClassification,
  type InsertSamdLifecycleProcesses,
  type InsertSamdClinicalEvidence,
  type InsertSamdCybersecurity,
  type InsertSamdPostMarketSurveillance,
  type InsertSamdAlgorithmValidation,
  type InsertSamdUsabilityEngineering,
  type InsertSamdRegulatorySubmissions
} from "@shared/samd-schema";
import { eq, and, or, gte, lte, desc, ilike } from "drizzle-orm";

export class SamdService {
  
  // ============= SaMD CLASSIFICATION =============
  
  async createClassification(data: InsertSamdClassification): Promise<SamdClassification> {
    const [classification] = await db
      .insert(samdClassification)
      .values(data)
      .returning();
    return classification;
  }

  async getClassification(applicationId: string): Promise<SamdClassification | undefined> {
    const result = await db
      .select()
      .from(samdClassification)
      .where(eq(samdClassification.applicationId, applicationId));
    return result[0];
  }

  async updateClassification(id: string, data: Partial<InsertSamdClassification>): Promise<SamdClassification> {
    const [classification] = await db
      .update(samdClassification)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(samdClassification.id, id))
      .returning();
    return classification;
  }

  // Determine SaMD class based on Health Canada criteria
  async classifySaMD(intendedUse: string, healthcareSituation: string, informationSignificance: string): Promise<string> {
    // Health Canada SaMD Classification Matrix
    // Based on: Healthcare Situation State vs Information Significance
    
    const classificationMatrix = {
      'critical': {
        'treat': 'IV',     // Class IV - Highest risk
        'drive': 'III',    // Class III - Moderate-high risk  
        'inform': 'II'     // Class II - Low-moderate risk
      },
      'serious': {
        'treat': 'III',    // Class III - Moderate-high risk
        'drive': 'II',     // Class II - Low-moderate risk
        'inform': 'I'      // Class I - Lowest risk
      },
      'non-serious': {
        'treat': 'II',     // Class II - Low-moderate risk
        'drive': 'I',      // Class I - Lowest risk
        'inform': 'I'      // Class I - Lowest risk
      }
    };

    const samdClass = classificationMatrix[healthcareSituation]?.[informationSignificance] || 'I';
    return samdClass;
  }

  // Generate NeuroBridge-specific SaMD classification
  async generateNeuroBridgeClassification(): Promise<InsertSamdClassification> {
    return {
      applicationId: 'NEUROBRIDGE-SAMD-2025',
      deviceName: 'NeuroBridge Mental Health Support Platform',
      intendedUse: `NeuroBridge is intended to provide AI-powered mental health support through:
        1. Standardized mental health assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II)
        2. Risk assessment and crisis detection with immediate intervention protocols
        3. Personalized meditation and stress management recommendations
        4. Integration with wearable devices for physiological stress monitoring
        5. Provincial mental health resource recommendations
        6. Clinical decision support through AI-powered analysis of assessment results
        
        The platform is designed to assist healthcare professionals and patients in early detection, 
        monitoring, and supportive intervention for anxiety, depression, and PTSD, particularly 
        targeting youth, veterans, and Indigenous communities in Canada.`,
      targetPopulation: `Primary: Individuals aged 13+ experiencing mental health symptoms (anxiety, depression, PTSD)
        Secondary: Healthcare professionals (physicians, psychiatrists, psychologists, social workers)
        Tertiary: Caregivers and family members supporting individuals with mental health conditions
        Special populations: Youth (13-25), Veterans, Indigenous communities, French/Inuktitut speakers`,
      medicalPurpose: 'diagnosis_support_monitoring_treatment',
      healthcareSituation: 'serious', // Mental health requires timely intervention
      informationSignificance: 'drive', // Results drive clinical management decisions
      samdClass: 'II', // Class II based on matrix (serious + drive)
      classificationRationale: `NeuroBridge is classified as Class II SaMD based on Health Canada's classification matrix:
        
        Healthcare Situation: SERIOUS
        - Mental health conditions require timely intervention to prevent deterioration
        - Untreated anxiety, depression, and PTSD can lead to significant functional impairment
        - Risk of self-harm or suicidal ideation in severe cases
        
        Information Significance: DRIVE
        - Assessment results drive clinical management decisions
        - Risk scores influence treatment pathways and intervention strategies  
        - AI recommendations guide medication and therapy selection
        - Crisis detection triggers immediate intervention protocols
        
        Class II Justification:
        - Platform provides diagnostic support but does not replace clinical judgment
        - Results are interpreted within clinical context by healthcare professionals
        - Built-in safeguards prevent autonomous high-risk decisions
        - Human oversight required for all critical interventions
        
        Regulatory Pathway: Medical Device License (Class II)
        - Quality System Certification required
        - Clinical evidence of safety and effectiveness
        - Risk management per ISO 14971
        - Post-market surveillance program`,
      regulatoryStatus: 'pending',
      complianceScore: 0
    };
  }

  // ============= LIFECYCLE PROCESSES (IEC 62304) =============
  
  async createLifecycleProcess(data: InsertSamdLifecycleProcesses): Promise<SamdLifecycleProcesses> {
    const [process] = await db
      .insert(samdLifecycleProcesses)
      .values(data)
      .returning();
    return process;
  }

  async getLifecycleProcesses(filters?: { safetyClass?: string; status?: string }): Promise<SamdLifecycleProcesses[]> {
    let conditions = [];
    
    if (filters?.safetyClass) {
      conditions.push(eq(samdLifecycleProcesses.safetyClassification, filters.safetyClass));
    }
    if (filters?.status) {
      conditions.push(eq(samdLifecycleProcesses.status, filters.status));
    }

    const query = conditions.length > 0 
      ? db.select().from(samdLifecycleProcesses).where(and(...conditions))
      : db.select().from(samdLifecycleProcesses);

    return await query;
  }

  // Initialize standard IEC 62304 processes for NeuroBridge
  async initializeLifecycleProcesses(): Promise<void> {
    const standardProcesses = [
      {
        processName: 'Software Development Planning',
        safetyClassification: 'B', // Non-life-threatening but could cause injury
        processDescription: 'Plan software development activities, assign responsibilities, and establish development procedures',
        deliverables: ['Software Development Plan', 'Risk Management Plan', 'Configuration Management Plan'],
        procedures: 'Define development methodology, team roles, tools, and deliverable criteria'
      },
      {
        processName: 'Software Requirements Analysis', 
        safetyClassification: 'B',
        processDescription: 'Define and analyze software requirements from system requirements',
        deliverables: ['Software Requirements Specification', 'Traceability Matrix'],
        procedures: 'Analyze system requirements, derive software requirements, verify completeness and consistency'
      },
      {
        processName: 'Software Architectural Design',
        safetyClassification: 'B', 
        processDescription: 'Transform requirements into architecture that describes software structure',
        deliverables: ['Software Architecture Document', 'Interface Specifications'],
        procedures: 'Define software architecture, allocate requirements to components, specify interfaces'
      },
      {
        processName: 'Software Detailed Design',
        safetyClassification: 'B',
        processDescription: 'Refine software architecture into detailed design for implementation', 
        deliverables: ['Detailed Design Document', 'Database Design', 'API Specifications'],
        procedures: 'Detail software components, define algorithms, specify data structures'
      },
      {
        processName: 'Software Implementation',
        safetyClassification: 'B',
        processDescription: 'Transform detailed design into executable software',
        deliverables: ['Source Code', 'Build Scripts', 'Code Review Records'],
        procedures: 'Implement according to detailed design, follow coding standards, conduct code reviews'
      },
      {
        processName: 'Software Integration and Integration Testing',
        safetyClassification: 'B', 
        processDescription: 'Integrate software components and test integrated software',
        deliverables: ['Integration Test Plan', 'Integration Test Results', 'Integration Report'],
        procedures: 'Integrate components systematically, test interfaces, verify integration requirements'
      },
      {
        processName: 'Software System Testing',
        safetyClassification: 'B',
        processDescription: 'Test integrated software system against software requirements',
        deliverables: ['System Test Plan', 'System Test Results', 'Test Report'],
        procedures: 'Execute system tests, verify requirements, validate software system'
      },
      {
        processName: 'Software Release',
        safetyClassification: 'B',
        processDescription: 'Deliver software for production use',
        deliverables: ['Release Notes', 'Installation Instructions', 'Known Issues List'],
        procedures: 'Package software, create documentation, obtain approvals for release'
      }
    ];

    for (const process of standardProcesses) {
      await this.createLifecycleProcess(process as InsertSamdLifecycleProcesses);
    }
  }

  // ============= CLINICAL EVIDENCE =============
  
  async createClinicalEvidence(data: InsertSamdClinicalEvidence): Promise<SamdClinicalEvidence> {
    const [evidence] = await db
      .insert(samdClinicalEvidence)
      .values(data)
      .returning();
    return evidence;
  }

  async getClinicalEvidence(filters?: { evidenceType?: string; studyStatus?: string }): Promise<SamdClinicalEvidence[]> {
    let conditions = [];
    
    if (filters?.evidenceType) {
      conditions.push(eq(samdClinicalEvidence.evidenceType, filters.evidenceType));
    }
    if (filters?.studyStatus) {
      conditions.push(eq(samdClinicalEvidence.studyStatus, filters.studyStatus));
    }

    const query = conditions.length > 0 
      ? db.select().from(samdClinicalEvidence).where(and(...conditions))
      : db.select().from(samdClinicalEvidence);

    return await query;
  }

  // ============= CYBERSECURITY =============
  
  async createCybersecurityControl(data: InsertSamdCybersecurity): Promise<SamdCybersecurity> {
    const [control] = await db
      .insert(samdCybersecurity)
      .values(data)
      .returning();
    return control;
  }

  async getCybersecurityControls(filters?: { controlCategory?: string; riskLevel?: string }): Promise<SamdCybersecurity[]> {
    let conditions = [];
    
    if (filters?.controlCategory) {
      conditions.push(eq(samdCybersecurity.controlCategory, filters.controlCategory));
    }
    if (filters?.riskLevel) {
      conditions.push(eq(samdCybersecurity.riskLevel, filters.riskLevel));
    }

    const query = conditions.length > 0 
      ? db.select().from(samdCybersecurity).where(and(...conditions))
      : db.select().from(samdCybersecurity);

    return await query;
  }

  // Initialize cybersecurity controls for NeuroBridge
  async initializeCybersecurityControls(): Promise<void> {
    const securityControls = [
      {
        securityControlId: 'CYBER-001',
        controlCategory: 'authentication',
        controlName: 'Multi-Factor Authentication',
        controlDescription: 'Implement MFA for all healthcare professional accounts',
        implementationDetails: 'Replit Auth with additional TOTP/SMS verification for clinical access',
        threatsMitigated: ['credential_theft', 'unauthorized_access', 'account_takeover'],
        complianceFramework: 'ISO 27001',
        riskLevel: 'high',
        implementationStatus: 'implemented'
      },
      {
        securityControlId: 'CYBER-002', 
        controlCategory: 'encryption',
        controlName: 'Data Encryption at Rest',
        controlDescription: 'Encrypt all PHI and sensitive data stored in database',
        implementationDetails: 'AES-256-CBC encryption for PII fields, PostgreSQL TDE for database-level encryption',
        threatsMitigated: ['data_breach', 'unauthorized_data_access', 'database_compromise'],
        complianceFramework: 'PIPEDA',
        riskLevel: 'critical',
        implementationStatus: 'implemented'
      },
      {
        securityControlId: 'CYBER-003',
        controlCategory: 'encryption', 
        controlName: 'Data Encryption in Transit',
        controlDescription: 'Encrypt all data transmissions using TLS 1.3',
        implementationDetails: 'HTTPS with TLS 1.3, secure WebSocket connections, certificate pinning',
        threatsMitigated: ['man_in_the_middle', 'data_interception', 'eavesdropping'],
        complianceFramework: 'ISO 27001',
        riskLevel: 'critical',
        implementationStatus: 'implemented'
      },
      {
        securityControlId: 'CYBER-004',
        controlCategory: 'access_control',
        controlName: 'Role-Based Access Control',
        controlDescription: 'Implement principle of least privilege with role-based permissions',
        implementationDetails: 'User roles (patient, clinician, admin) with granular permissions',
        threatsMitigated: ['privilege_escalation', 'unauthorized_access', 'data_exposure'],
        complianceFramework: 'ISO 27001',
        riskLevel: 'high',
        implementationStatus: 'implemented'
      },
      {
        securityControlId: 'CYBER-005',
        controlCategory: 'monitoring',
        controlName: 'Security Event Monitoring',
        controlDescription: 'Monitor and log all security-relevant events',
        implementationDetails: 'Comprehensive audit logging with SIEM integration capabilities',
        threatsMitigated: ['advanced_persistent_threats', 'insider_threats', 'security_incidents'],
        complianceFramework: 'ISO 27001',
        riskLevel: 'medium',
        implementationStatus: 'planned'
      }
    ];

    for (const control of securityControls) {
      await this.createCybersecurityControl(control as InsertSamdCybersecurity);
    }
  }

  // ============= POST-MARKET SURVEILLANCE =============
  
  async createPostMarketSurveillanceRecord(data: InsertSamdPostMarketSurveillance): Promise<SamdPostMarketSurveillance> {
    const [record] = await db
      .insert(samdPostMarketSurveillance)
      .values(data)
      .returning();
    return record;
  }

  async getPostMarketSurveillanceRecords(filters?: { 
    incidentType?: string; 
    severityLevel?: string;
    status?: string;
    reportingRequired?: boolean;
  }): Promise<SamdPostMarketSurveillance[]> {
    let conditions = [];
    
    if (filters?.incidentType) {
      conditions.push(eq(samdPostMarketSurveillance.incidentType, filters.incidentType));
    }
    if (filters?.severityLevel) {
      conditions.push(eq(samdPostMarketSurveillance.severityLevel, filters.severityLevel));
    }
    if (filters?.status) {
      conditions.push(eq(samdPostMarketSurveillance.status, filters.status));
    }
    if (filters?.reportingRequired !== undefined) {
      conditions.push(eq(samdPostMarketSurveillance.reportingRequired, filters.reportingRequired));
    }

    const query = conditions.length > 0 
      ? db.select().from(samdPostMarketSurveillance).where(and(...conditions))
      : db.select().from(samdPostMarketSurveillance);

    return await query;
  }

  // ============= ALGORITHM VALIDATION =============
  
  async createAlgorithmValidation(data: InsertSamdAlgorithmValidation): Promise<SamdAlgorithmValidation> {
    const [validation] = await db
      .insert(samdAlgorithmValidation)
      .values(data)
      .returning();
    return validation;
  }

  async getAlgorithmValidations(filters?: { algorithmType?: string; validationStatus?: string }): Promise<SamdAlgorithmValidation[]> {
    let conditions = [];
    
    if (filters?.algorithmType) {
      conditions.push(eq(samdAlgorithmValidation.algorithmType, filters.algorithmType));
    }
    if (filters?.validationStatus) {
      conditions.push(eq(samdAlgorithmValidation.validationStatus, filters.validationStatus));
    }

    const query = conditions.length > 0 
      ? db.select().from(samdAlgorithmValidation).where(and(...conditions))
      : db.select().from(samdAlgorithmValidation);

    return await query;
  }

  // ============= USABILITY ENGINEERING =============
  
  async createUsabilityStudy(data: InsertSamdUsabilityEngineering): Promise<SamdUsabilityEngineering> {
    const [study] = await db
      .insert(samdUsabilityEngineering)
      .values(data)
      .returning();
    return study;
  }

  async getUsabilityStudies(filters?: { studyType?: string; userGroup?: string }): Promise<SamdUsabilityEngineering[]> {
    let conditions = [];
    
    if (filters?.studyType) {
      conditions.push(eq(samdUsabilityEngineering.studyType, filters.studyType));
    }
    if (filters?.userGroup) {
      conditions.push(eq(samdUsabilityEngineering.userGroup, filters.userGroup));
    }

    const query = conditions.length > 0 
      ? db.select().from(samdUsabilityEngineering).where(and(...conditions))
      : db.select().from(samdUsabilityEngineering);

    return await query;
  }

  // ============= REGULATORY SUBMISSIONS =============
  
  async createRegulatorySubmission(data: InsertSamdRegulatorySubmissions): Promise<SamdRegulatorySubmissions> {
    const [submission] = await db
      .insert(samdRegulatorySubmissions)
      .values(data)
      .returning();
    return submission;
  }

  async getRegulatorySubmissions(filters?: { 
    submissionType?: string; 
    submissionStatus?: string;
    deviceClass?: string;
  }): Promise<SamdRegulatorySubmissions[]> {
    let conditions = [];
    
    if (filters?.submissionType) {
      conditions.push(eq(samdRegulatorySubmissions.submissionType, filters.submissionType));
    }
    if (filters?.submissionStatus) {
      conditions.push(eq(samdRegulatorySubmissions.submissionStatus, filters.submissionStatus));
    }
    if (filters?.deviceClass) {
      conditions.push(eq(samdRegulatorySubmissions.deviceClass, filters.deviceClass));
    }

    const query = conditions.length > 0 
      ? db.select().from(samdRegulatorySubmissions).where(and(...conditions))
      : db.select().from(samdRegulatorySubmissions);

    return await query;
  }

  // ============= SAMD DASHBOARD METRICS =============
  
  async getSamdDashboardMetrics() {
    const [classification] = await db.select().from(samdClassification).limit(1);
    const lifecycleProcesses = await db.select().from(samdLifecycleProcesses);
    const clinicalStudies = await db.select().from(samdClinicalEvidence);
    const securityControls = await db.select().from(samdCybersecurity);
    const postMarketRecords = await db.select().from(samdPostMarketSurveillance);
    const algorithmValidations = await db.select().from(samdAlgorithmValidation);
    const usabilityStudies = await db.select().from(samdUsabilityEngineering);
    const submissions = await db.select().from(samdRegulatorySubmissions);

    return {
      classification: {
        class: classification?.samdClass || 'Not Classified',
        status: classification?.regulatoryStatus || 'pending',
        complianceScore: classification?.complianceScore || 0
      },
      lifecycle: {
        total: lifecycleProcesses.length,
        completed: lifecycleProcesses.filter(p => p.status === 'completed').length,
        inProgress: lifecycleProcesses.filter(p => p.status === 'in_progress').length,
        pending: lifecycleProcesses.filter(p => p.status === 'planning').length
      },
      clinical: {
        total: clinicalStudies.length,
        completed: clinicalStudies.filter(s => s.studyStatus === 'completed').length,
        ongoing: clinicalStudies.filter(s => s.studyStatus === 'ongoing').length,
        planned: clinicalStudies.filter(s => s.studyStatus === 'planned').length
      },
      cybersecurity: {
        total: securityControls.length,
        implemented: securityControls.filter(c => c.implementationStatus === 'implemented').length,
        inProgress: securityControls.filter(c => c.implementationStatus === 'in_progress').length,
        critical: securityControls.filter(c => c.riskLevel === 'critical').length
      },
      postMarket: {
        total: postMarketRecords.length,
        open: postMarketRecords.filter(r => r.status === 'open').length,
        critical: postMarketRecords.filter(r => r.severityLevel === 'critical').length,
        requireReporting: postMarketRecords.filter(r => r.reportingRequired).length
      },
      algorithms: {
        total: algorithmValidations.length,
        validated: algorithmValidations.filter(a => a.validationStatus === 'completed').length,
        pending: algorithmValidations.filter(a => a.validationStatus === 'planned').length
      },
      usability: {
        total: usabilityStudies.length,
        completed: usabilityStudies.filter(u => u.studyStatus === 'completed').length,
        ongoing: usabilityStudies.filter(u => u.studyStatus === 'ongoing').length
      },
      regulatory: {
        total: submissions.length,
        submitted: submissions.filter(s => s.submissionStatus === 'submitted').length,
        approved: submissions.filter(s => s.decision === 'approved').length,
        pending: submissions.filter(s => s.submissionStatus === 'under_review').length
      }
    };
  }

  // Calculate overall SaMD compliance score
  async calculateComplianceScore(): Promise<number> {
    const metrics = await this.getSamdDashboardMetrics();
    
    // Weighted scoring based on Health Canada requirements
    const weights = {
      lifecycle: 0.25,    // 25% - Software lifecycle processes
      clinical: 0.20,     // 20% - Clinical evidence
      cybersecurity: 0.20, // 20% - Cybersecurity
      postMarket: 0.15,   // 15% - Post-market surveillance
      algorithms: 0.10,   // 10% - Algorithm validation
      usability: 0.10     // 10% - Usability engineering
    };

    let totalScore = 0;

    // Lifecycle score
    const lifecycleScore = metrics.lifecycle.total > 0 
      ? (metrics.lifecycle.completed / metrics.lifecycle.total) * 100 
      : 0;
    totalScore += lifecycleScore * weights.lifecycle;

    // Clinical score  
    const clinicalScore = metrics.clinical.total > 0
      ? (metrics.clinical.completed / metrics.clinical.total) * 100
      : 0;
    totalScore += clinicalScore * weights.clinical;

    // Cybersecurity score
    const cybersecurityScore = metrics.cybersecurity.total > 0
      ? (metrics.cybersecurity.implemented / metrics.cybersecurity.total) * 100
      : 0;
    totalScore += cybersecurityScore * weights.cybersecurity;

    // Post-market score (inverse - fewer open issues is better)
    const postMarketScore = metrics.postMarket.total > 0
      ? Math.max(0, 100 - (metrics.postMarket.open / metrics.postMarket.total) * 100)
      : 100;
    totalScore += postMarketScore * weights.postMarket;

    // Algorithm validation score
    const algorithmsScore = metrics.algorithms.total > 0
      ? (metrics.algorithms.validated / metrics.algorithms.total) * 100
      : 0;
    totalScore += algorithmsScore * weights.algorithms;

    // Usability score
    const usabilityScore = metrics.usability.total > 0
      ? (metrics.usability.completed / metrics.usability.total) * 100
      : 0;
    totalScore += usabilityScore * weights.usability;

    return Math.round(totalScore);
  }
}

export const samdService = new SamdService();