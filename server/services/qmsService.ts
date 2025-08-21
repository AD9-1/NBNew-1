import { db } from "../db";
import { 
  qmsDocuments, 
  qmsProcesses, 
  riskAssessments, 
  capaRecords, 
  suppliers,
  trainingRecords,
  auditRecords,
  changeControls,
  managementReviews,
  type InsertQmsDocument,
  type InsertRiskAssessment,
  type InsertCapaRecord
} from "@shared/qms-schema";
import { eq, desc, and, gte, lte, or, like } from "drizzle-orm";

export class QMSService {
  // Document Control Management
  async createDocument(document: InsertQmsDocument) {
    const [newDocument] = await db
      .insert(qmsDocuments)
      .values(document)
      .returning();
    return newDocument;
  }

  async getDocuments(filters?: { 
    type?: string; 
    status?: string; 
    search?: string 
  }) {
    const conditions = [];
    
    if (filters?.type) {
      conditions.push(eq(qmsDocuments.documentType, filters.type));
    }
    
    if (filters?.status) {
      conditions.push(eq(qmsDocuments.status, filters.status));
    }
    
    if (filters?.search) {
      conditions.push(
        or(
          like(qmsDocuments.title, `%${filters.search}%`),
          like(qmsDocuments.documentNumber, `%${filters.search}%`)
        )
      );
    }
    
    if (conditions.length > 0) {
      return await db.select().from(qmsDocuments)
        .where(and(...conditions))
        .orderBy(desc(qmsDocuments.updatedAt));
    } else {
      return await db.select().from(qmsDocuments)
        .orderBy(desc(qmsDocuments.updatedAt));
    }
  }

  async updateDocumentStatus(documentId: string, status: string, approvedBy?: string) {
    const updateData: any = { 
      status, 
      updatedAt: new Date() 
    };
    
    if (status === 'approved' && approvedBy) {
      updateData.approvedBy = approvedBy;
      updateData.effectiveDate = new Date();
    }
    
    const [updatedDoc] = await db
      .update(qmsDocuments)
      .set(updateData)
      .where(eq(qmsDocuments.id, documentId))
      .returning();
    
    return updatedDoc;
  }

  // Risk Management (ISO 14971)
  async createRiskAssessment(risk: InsertRiskAssessment) {
    const [newRisk] = await db
      .insert(riskAssessments)
      .values(risk)
      .returning();
    return newRisk;
  }

  async getRiskAssessments(filters?: { 
    level?: string; 
    status?: string; 
    source?: string 
  }) {
    const conditions = [];
    
    if (filters?.level) {
      conditions.push(eq(riskAssessments.riskLevel, filters.level));
    }
    
    if (filters?.status) {
      conditions.push(eq(riskAssessments.status, filters.status));
    }
    
    if (filters?.source) {
      conditions.push(eq(riskAssessments.riskSource, filters.source));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(riskAssessments)
        .where(and(...conditions))
        .orderBy(desc(riskAssessments.createdAt));
    } else {
      return await db.select().from(riskAssessments)
        .orderBy(desc(riskAssessments.createdAt));
    }
  }

  async getRiskMatrix() {
    const risks = await db.select().from(riskAssessments);
    
    const matrix = {
      high: risks.filter(r => r.riskLevel === 'high' || r.riskLevel === 'very_high').length,
      medium: risks.filter(r => r.riskLevel === 'medium').length,
      low: risks.filter(r => r.riskLevel === 'low').length,
      open: risks.filter(r => r.status === 'open').length,
      mitigated: risks.filter(r => r.status === 'mitigated').length,
      closed: risks.filter(r => r.status === 'closed').length
    };
    
    return matrix;
  }

  // CAPA Management
  async createCapa(capa: InsertCapaRecord) {
    const [newCapa] = await db
      .insert(capaRecords)
      .values(capa)
      .returning();
    return newCapa;
  }

  async getCapaRecords(filters?: { 
    status?: string; 
    priority?: string; 
    source?: string 
  }) {
    const conditions = [];
    
    if (filters?.status) {
      conditions.push(eq(capaRecords.status, filters.status));
    }
    
    if (filters?.priority) {
      conditions.push(eq(capaRecords.priority, filters.priority));
    }
    
    if (filters?.source) {
      conditions.push(eq(capaRecords.source, filters.source));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(capaRecords)
        .where(and(...conditions))
        .orderBy(desc(capaRecords.createdAt));
    } else {
      return await db.select().from(capaRecords)
        .orderBy(desc(capaRecords.createdAt));
    }
  }

  async getOverdueCapas() {
    const today = new Date();
    return await db
      .select()
      .from(capaRecords)
      .where(
        and(
          eq(capaRecords.status, 'open'),
          lte(capaRecords.dueDate, today)
        )
      )
      .orderBy(capaRecords.dueDate);
  }

  // Audit Management
  async createAuditRecord(audit: any) {
    const [newAudit] = await db
      .insert(auditRecords)
      .values(audit)
      .returning();
    return newAudit;
  }

  async getAuditRecords(filters?: { 
    type?: string; 
    year?: number;
    status?: string 
  }) {
    const conditions = [];
    
    if (filters?.type) {
      conditions.push(eq(auditRecords.auditType, filters.type));
    }
    
    if (filters?.status) {
      conditions.push(eq(auditRecords.reportStatus, filters.status));
    }
    
    if (filters?.year) {
      const startOfYear = new Date(filters.year, 0, 1);
      const endOfYear = new Date(filters.year, 11, 31);
      conditions.push(
        and(
          gte(auditRecords.auditDate, startOfYear),
          lte(auditRecords.auditDate, endOfYear)
        )
      );
    }
    
    if (conditions.length > 0) {
      return await db.select().from(auditRecords)
        .where(and(...conditions))
        .orderBy(desc(auditRecords.auditDate));
    } else {
      return await db.select().from(auditRecords)
        .orderBy(desc(auditRecords.auditDate));
    }
  }

  // Training Management
  async getTrainingMatrix() {
    const records = await db.select().from(trainingRecords);
    const today = new Date();
    const upcoming30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    return {
      total: records.length,
      valid: records.filter(r => r.isValid).length,
      expired: records.filter(r => r.expirationDate && r.expirationDate < today).length,
      expiringSoon: records.filter(r => 
        r.expirationDate && 
        r.expirationDate > today && 
        r.expirationDate <= upcoming30Days
      ).length,
      refreshRequired: records.filter(r => r.refreshRequired).length
    };
  }

  // Supplier Management
  async getSupplierPerformance() {
    const suppliers_list = await db.select().from(suppliers);
    
    return {
      total: suppliers_list.length,
      qualified: suppliers_list.filter(s => s.qualificationStatus === 'qualified').length,
      pending: suppliers_list.filter(s => s.qualificationStatus === 'pending').length,
      disqualified: suppliers_list.filter(s => s.qualificationStatus === 'disqualified').length,
      critical: suppliers_list.filter(s => s.supplierType === 'critical').length
    };
  }

  // QMS Dashboard Metrics
  async getDashboardMetrics() {
    const [
      riskMatrix,
      trainingMatrix,
      supplierPerformance,
      overdueCapas,
      recentAudits
    ] = await Promise.all([
      this.getRiskMatrix(),
      this.getTrainingMatrix(),
      this.getSupplierPerformance(),
      this.getOverdueCapas(),
      this.getAuditRecords({ year: new Date().getFullYear() })
    ]);

    const documentStats = await db.select().from(qmsDocuments);
    const processStats = await db.select().from(qmsProcesses);
    
    return {
      documents: {
        total: documentStats.length,
        approved: documentStats.filter(d => d.status === 'approved').length,
        draft: documentStats.filter(d => d.status === 'draft').length,
        review: documentStats.filter(d => d.status === 'review').length,
        obsolete: documentStats.filter(d => d.status === 'obsolete').length
      },
      processes: {
        total: processStats.length,
        active: processStats.filter(p => p.isActive).length
      },
      risks: riskMatrix,
      training: trainingMatrix,
      suppliers: supplierPerformance,
      capas: {
        overdue: overdueCapas.length,
        total: (await this.getCapaRecords()).length
      },
      audits: {
        thisYear: recentAudits.length,
        pending: recentAudits.filter(a => a.reportStatus === 'draft').length
      }
    };
  }

  // MDSAP Compliance Check
  async getMdsapComplianceStatus() {
    const requiredDocuments = [
      'QMS-001', // Quality Manual
      'QMS-002', // Risk Management Procedure
      'QMS-003', // Design Controls
      'QMS-004', // CAPA Procedure
      'QMS-005', // Supplier Controls
      'QMS-006', // Training Procedure
      'QMS-007', // Management Review
      'QMS-008', // Internal Audit
      'QMS-009', // Post-Market Surveillance
      'QMS-010'  // Incident Reporting
    ];

    const existingDocs = await db
      .select()
      .from(qmsDocuments)
      .where(eq(qmsDocuments.status, 'approved'));

    const compliance = {
      requiredDocuments: requiredDocuments.length,
      approvedDocuments: existingDocs.length,
      missingDocuments: requiredDocuments.filter(
        reqDoc => !existingDocs.some(doc => doc.documentNumber === reqDoc)
      ),
      compliancePercentage: Math.round((existingDocs.length / requiredDocuments.length) * 100)
    };

    return compliance;
  }

  // Generate Audit Report
  async generateAuditReport(auditId: string) {
    const audit = await db
      .select()
      .from(auditRecords)
      .where(eq(auditRecords.id, auditId));

    if (!audit.length) {
      throw new Error('Audit record not found');
    }

    // Additional report generation logic would go here
    return audit[0];
  }
}

export const qmsService = new QMSService();