import { Router } from "express";
import { qmsService } from "../services/qmsService";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";

const router = Router();

// Middleware to check if user has clinical access (required for QMS)
const isClinicianAuthenticated = async (req: any, res: any, next: any) => {
  await isAuthenticated(req, res, () => {
    const user = req.user;
    if (!user || !user.claims) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // In a real system, you'd check user role from database
    // For now, we'll check if user has clinical role in session
    const userRole = user.claims.role || 'patient';
    
    if (!['doctor', 'practitioner', 'clinician', 'admin'].includes(userRole)) {
      return res.status(403).json({ message: "Access denied. Clinical privileges required." });
    }
    
    next();
  });
};

// Dashboard Metrics
router.get("/dashboard-metrics", isClinicianAuthenticated, async (req, res) => {
  try {
    const metrics = await qmsService.getDashboardMetrics();
    res.json(metrics);
  } catch (error) {
    console.error("Error fetching QMS dashboard metrics:", error);
    res.status(500).json({ message: "Failed to fetch QMS metrics" });
  }
});

// MDSAP Compliance Status
router.get("/mdsap-compliance", isClinicianAuthenticated, async (req, res) => {
  try {
    const compliance = await qmsService.getMdsapComplianceStatus();
    res.json(compliance);
  } catch (error) {
    console.error("Error fetching MDSAP compliance:", error);
    res.status(500).json({ message: "Failed to fetch MDSAP compliance status" });
  }
});

// Document Management
router.get("/documents", isClinicianAuthenticated, async (req, res) => {
  try {
    const { type, status, search } = req.query;
    const filters = {
      type: type as string,
      status: status as string,
      search: search as string
    };
    
    const documents = await qmsService.getDocuments(filters);
    res.json(documents);
  } catch (error) {
    console.error("Error fetching QMS documents:", error);
    res.status(500).json({ message: "Failed to fetch documents" });
  }
});

const createDocumentSchema = z.object({
  documentType: z.string().min(1),
  documentNumber: z.string().min(1),
  title: z.string().min(1),
  version: z.string().min(1),
  content: z.string().optional(),
  metadata: z.any().optional()
});

router.post("/documents", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = createDocumentSchema.parse(req.body);
    const document = await qmsService.createDocument(validatedData);
    res.json(document);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid input", errors: error.errors });
    }
    console.error("Error creating QMS document:", error);
    res.status(500).json({ message: "Failed to create document" });
  }
});

router.patch("/documents/:id/status", isClinicianAuthenticated, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, approvedBy } = req.body;
    
    const document = await qmsService.updateDocumentStatus(id, status, approvedBy);
    res.json(document);
  } catch (error) {
    console.error("Error updating document status:", error);
    res.status(500).json({ message: "Failed to update document status" });
  }
});

// Risk Management
router.get("/risks", isClinicianAuthenticated, async (req, res) => {
  try {
    const { level, status, source } = req.query;
    const filters = {
      level: level as string,
      status: status as string,
      source: source as string
    };
    
    const risks = await qmsService.getRiskAssessments(filters);
    res.json(risks);
  } catch (error) {
    console.error("Error fetching risk assessments:", error);
    res.status(500).json({ message: "Failed to fetch risk assessments" });
  }
});

const createRiskSchema = z.object({
  riskId: z.string().min(1),
  hazardDescription: z.string().min(1),
  harmDescription: z.string().min(1),
  riskSource: z.string().optional(),
  severityLevel: z.enum(['negligible', 'minor', 'serious', 'critical', 'catastrophic']),
  probabilityLevel: z.enum(['rare', 'unlikely', 'possible', 'likely', 'certain']),
  riskLevel: z.enum(['low', 'medium', 'high', 'very_high']),
  controlMeasures: z.string().optional(),
  residualRisk: z.string().min(1),
  riskAcceptability: z.enum(['acceptable', 'tolerable', 'unacceptable']),
  verificationActivities: z.string().optional(),
  assignedTo: z.string().optional(),
  dueDate: z.string().optional().transform((val) => val ? new Date(val) : undefined)
});

router.post("/risks", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = createRiskSchema.parse(req.body);
    const risk = await qmsService.createRiskAssessment(validatedData);
    res.json(risk);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid input", errors: error.errors });
    }
    console.error("Error creating risk assessment:", error);
    res.status(500).json({ message: "Failed to create risk assessment" });
  }
});

router.get("/risks/matrix", isClinicianAuthenticated, async (req, res) => {
  try {
    const matrix = await qmsService.getRiskMatrix();
    res.json(matrix);
  } catch (error) {
    console.error("Error fetching risk matrix:", error);
    res.status(500).json({ message: "Failed to fetch risk matrix" });
  }
});

// CAPA Management
router.get("/capa", isClinicianAuthenticated, async (req, res) => {
  try {
    const { status, priority, source } = req.query;
    const filters = {
      status: status as string,
      priority: priority as string,
      source: source as string
    };
    
    const capas = await qmsService.getCapaRecords(filters);
    res.json(capas);
  } catch (error) {
    console.error("Error fetching CAPA records:", error);
    res.status(500).json({ message: "Failed to fetch CAPA records" });
  }
});

const createCapaSchema = z.object({
  capaNumber: z.string().min(1),
  capaType: z.enum(['corrective', 'preventive']),
  source: z.string().min(1),
  sourceReference: z.string().optional(),
  problemDescription: z.string().min(1),
  rootCauseAnalysis: z.string().optional(),
  correctiveActions: z.string().optional(),
  preventiveActions: z.string().optional(),
  assignedTo: z.string().min(1),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  dueDate: z.string().optional().transform((val) => val ? new Date(val) : undefined)
});

router.post("/capa", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = createCapaSchema.parse(req.body);
    const capa = await qmsService.createCapa(validatedData);
    res.json(capa);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid input", errors: error.errors });
    }
    console.error("Error creating CAPA record:", error);
    res.status(500).json({ message: "Failed to create CAPA record" });
  }
});

router.get("/capa/overdue", isClinicianAuthenticated, async (req, res) => {
  try {
    const overdueCapas = await qmsService.getOverdueCapas();
    res.json(overdueCapas);
  } catch (error) {
    console.error("Error fetching overdue CAPAs:", error);
    res.status(500).json({ message: "Failed to fetch overdue CAPAs" });
  }
});

// Audit Management
router.get("/audits", isClinicianAuthenticated, async (req, res) => {
  try {
    const { type, year, status } = req.query;
    const filters = {
      type: type as string,
      year: year ? parseInt(year as string) : undefined,
      status: status as string
    };
    
    const audits = await qmsService.getAuditRecords(filters);
    res.json(audits);
  } catch (error) {
    console.error("Error fetching audit records:", error);
    res.status(500).json({ message: "Failed to fetch audit records" });
  }
});

router.post("/audits", isClinicianAuthenticated, async (req, res) => {
  try {
    // Add audit creation logic here
    const audit = await qmsService.createAuditRecord(req.body);
    res.json(audit);
  } catch (error) {
    console.error("Error creating audit record:", error);
    res.status(500).json({ message: "Failed to create audit record" });
  }
});

// Training Management
router.get("/training/matrix", isClinicianAuthenticated, async (req, res) => {
  try {
    const matrix = await qmsService.getTrainingMatrix();
    res.json(matrix);
  } catch (error) {
    console.error("Error fetching training matrix:", error);
    res.status(500).json({ message: "Failed to fetch training matrix" });
  }
});

// Supplier Management
router.get("/suppliers/performance", isClinicianAuthenticated, async (req, res) => {
  try {
    const performance = await qmsService.getSupplierPerformance();
    res.json(performance);
  } catch (error) {
    console.error("Error fetching supplier performance:", error);
    res.status(500).json({ message: "Failed to fetch supplier performance" });
  }
});

export default router;