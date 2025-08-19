import { Router } from "express";
import { samdService } from "../services/samdService";
import { isAuthenticated } from "../replitAuth";
import { z } from "zod";
import { 
  insertSamdClassificationSchema,
  insertSamdLifecycleProcessesSchema,
  insertSamdClinicalEvidenceSchema,
  insertSamdCybersecuritySchema,
  insertSamdPostMarketSurveillanceSchema,
  insertSamdAlgorithmValidationSchema,
  insertSamdUsabilityEngineeringSchema,
  insertSamdRegulatorySubmissionsSchema
} from "@shared/samd-schema";

const router = Router();

// Middleware to check if user is a healthcare professional (for SaMD management)
const isClinicianAuthenticated = async (req: any, res: any, next: any) => {
  await isAuthenticated(req, res, (err) => {
    if (err) return res.status(401).json({ message: "Unauthorized" });
    
    const userRole = req.user?.claims?.role || 'patient';
    if (!['clinician', 'doctor', 'practitioner', 'admin'].includes(userRole)) {
      return res.status(403).json({ message: "SaMD access restricted to healthcare professionals" });
    }
    
    next();
  });
};

// ============= SAMD CLASSIFICATION ROUTES =============

router.get("/classification/:applicationId", isClinicianAuthenticated, async (req, res) => {
  try {
    const classification = await samdService.getClassification(req.params.applicationId);
    if (!classification) {
      return res.status(404).json({ message: "Classification not found" });
    }
    res.json(classification);
  } catch (error) {
    console.error("Error fetching SaMD classification:", error);
    res.status(500).json({ message: "Failed to fetch classification" });
  }
});

router.post("/classification", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = insertSamdClassificationSchema.parse(req.body);
    const classification = await samdService.createClassification(validatedData);
    res.status(201).json(classification);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error creating SaMD classification:", error);
    res.status(500).json({ message: "Failed to create classification" });
  }
});

router.put("/classification/:id", isClinicianAuthenticated, async (req, res) => {
  try {
    const partialData = insertSamdClassificationSchema.partial().parse(req.body);
    const classification = await samdService.updateClassification(req.params.id, partialData);
    res.json(classification);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error updating SaMD classification:", error);
    res.status(500).json({ message: "Failed to update classification" });
  }
});

// Auto-classify SaMD based on Health Canada criteria
router.post("/classify", isClinicianAuthenticated, async (req, res) => {
  try {
    const { intendedUse, healthcareSituation, informationSignificance } = req.body;
    const samdClass = await samdService.classifySaMD(intendedUse, healthcareSituation, informationSignificance);
    res.json({ samdClass });
  } catch (error) {
    console.error("Error classifying SaMD:", error);
    res.status(500).json({ message: "Failed to classify SaMD" });
  }
});

// Generate NeuroBridge classification
router.post("/classification/neurobridge", isClinicianAuthenticated, async (req, res) => {
  try {
    const classificationData = await samdService.generateNeuroBridgeClassification();
    const classification = await samdService.createClassification(classificationData);
    res.status(201).json(classification);
  } catch (error) {
    console.error("Error generating NeuroBridge classification:", error);
    res.status(500).json({ message: "Failed to generate NeuroBridge classification" });
  }
});

// ============= LIFECYCLE PROCESSES ROUTES =============

router.get("/lifecycle", isClinicianAuthenticated, async (req, res) => {
  try {
    const { safetyClass, status } = req.query;
    const processes = await samdService.getLifecycleProcesses({
      safetyClass: safetyClass as string,
      status: status as string
    });
    res.json(processes);
  } catch (error) {
    console.error("Error fetching lifecycle processes:", error);
    res.status(500).json({ message: "Failed to fetch lifecycle processes" });
  }
});

router.post("/lifecycle", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = insertSamdLifecycleProcessesSchema.parse(req.body);
    const process = await samdService.createLifecycleProcess(validatedData);
    res.status(201).json(process);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error creating lifecycle process:", error);
    res.status(500).json({ message: "Failed to create lifecycle process" });
  }
});

// Initialize standard IEC 62304 processes
router.post("/lifecycle/initialize", isClinicianAuthenticated, async (req, res) => {
  try {
    await samdService.initializeLifecycleProcesses();
    res.json({ message: "Lifecycle processes initialized successfully" });
  } catch (error) {
    console.error("Error initializing lifecycle processes:", error);
    res.status(500).json({ message: "Failed to initialize lifecycle processes" });
  }
});

// ============= CLINICAL EVIDENCE ROUTES =============

router.get("/clinical-evidence", isClinicianAuthenticated, async (req, res) => {
  try {
    const { evidenceType, studyStatus } = req.query;
    const evidence = await samdService.getClinicalEvidence({
      evidenceType: evidenceType as string,
      studyStatus: studyStatus as string
    });
    res.json(evidence);
  } catch (error) {
    console.error("Error fetching clinical evidence:", error);
    res.status(500).json({ message: "Failed to fetch clinical evidence" });
  }
});

router.post("/clinical-evidence", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = insertSamdClinicalEvidenceSchema.parse(req.body);
    const evidence = await samdService.createClinicalEvidence(validatedData);
    res.status(201).json(evidence);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error creating clinical evidence:", error);
    res.status(500).json({ message: "Failed to create clinical evidence" });
  }
});

// ============= CYBERSECURITY ROUTES =============

router.get("/cybersecurity", isClinicianAuthenticated, async (req, res) => {
  try {
    const { controlCategory, riskLevel } = req.query;
    const controls = await samdService.getCybersecurityControls({
      controlCategory: controlCategory as string,
      riskLevel: riskLevel as string
    });
    res.json(controls);
  } catch (error) {
    console.error("Error fetching cybersecurity controls:", error);
    res.status(500).json({ message: "Failed to fetch cybersecurity controls" });
  }
});

router.post("/cybersecurity", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = insertSamdCybersecuritySchema.parse(req.body);
    const control = await samdService.createCybersecurityControl(validatedData);
    res.status(201).json(control);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error creating cybersecurity control:", error);
    res.status(500).json({ message: "Failed to create cybersecurity control" });
  }
});

// Initialize cybersecurity controls
router.post("/cybersecurity/initialize", isClinicianAuthenticated, async (req, res) => {
  try {
    await samdService.initializeCybersecurityControls();
    res.json({ message: "Cybersecurity controls initialized successfully" });
  } catch (error) {
    console.error("Error initializing cybersecurity controls:", error);
    res.status(500).json({ message: "Failed to initialize cybersecurity controls" });
  }
});

// ============= POST-MARKET SURVEILLANCE ROUTES =============

router.get("/post-market", isClinicianAuthenticated, async (req, res) => {
  try {
    const { incidentType, severityLevel, status, reportingRequired } = req.query;
    const records = await samdService.getPostMarketSurveillanceRecords({
      incidentType: incidentType as string,
      severityLevel: severityLevel as string,
      status: status as string,
      reportingRequired: reportingRequired === 'true'
    });
    res.json(records);
  } catch (error) {
    console.error("Error fetching post-market surveillance records:", error);
    res.status(500).json({ message: "Failed to fetch post-market surveillance records" });
  }
});

router.post("/post-market", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = insertSamdPostMarketSurveillanceSchema.parse(req.body);
    const record = await samdService.createPostMarketSurveillanceRecord(validatedData);
    res.status(201).json(record);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error creating post-market surveillance record:", error);
    res.status(500).json({ message: "Failed to create post-market surveillance record" });
  }
});

// ============= ALGORITHM VALIDATION ROUTES =============

router.get("/algorithms", isClinicianAuthenticated, async (req, res) => {
  try {
    const { algorithmType, validationStatus } = req.query;
    const validations = await samdService.getAlgorithmValidations({
      algorithmType: algorithmType as string,
      validationStatus: validationStatus as string
    });
    res.json(validations);
  } catch (error) {
    console.error("Error fetching algorithm validations:", error);
    res.status(500).json({ message: "Failed to fetch algorithm validations" });
  }
});

router.post("/algorithms", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = insertSamdAlgorithmValidationSchema.parse(req.body);
    const validation = await samdService.createAlgorithmValidation(validatedData);
    res.status(201).json(validation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error creating algorithm validation:", error);
    res.status(500).json({ message: "Failed to create algorithm validation" });
  }
});

// ============= USABILITY ENGINEERING ROUTES =============

router.get("/usability", isClinicianAuthenticated, async (req, res) => {
  try {
    const { studyType, userGroup } = req.query;
    const studies = await samdService.getUsabilityStudies({
      studyType: studyType as string,
      userGroup: userGroup as string
    });
    res.json(studies);
  } catch (error) {
    console.error("Error fetching usability studies:", error);
    res.status(500).json({ message: "Failed to fetch usability studies" });
  }
});

router.post("/usability", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = insertSamdUsabilityEngineeringSchema.parse(req.body);
    const study = await samdService.createUsabilityStudy(validatedData);
    res.status(201).json(study);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error creating usability study:", error);
    res.status(500).json({ message: "Failed to create usability study" });
  }
});

// ============= REGULATORY SUBMISSIONS ROUTES =============

router.get("/regulatory", isClinicianAuthenticated, async (req, res) => {
  try {
    const { submissionType, submissionStatus, deviceClass } = req.query;
    const submissions = await samdService.getRegulatorySubmissions({
      submissionType: submissionType as string,
      submissionStatus: submissionStatus as string,
      deviceClass: deviceClass as string
    });
    res.json(submissions);
  } catch (error) {
    console.error("Error fetching regulatory submissions:", error);
    res.status(500).json({ message: "Failed to fetch regulatory submissions" });
  }
});

router.post("/regulatory", isClinicianAuthenticated, async (req, res) => {
  try {
    const validatedData = insertSamdRegulatorySubmissionsSchema.parse(req.body);
    const submission = await samdService.createRegulatorySubmission(validatedData);
    res.status(201).json(submission);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    console.error("Error creating regulatory submission:", error);
    res.status(500).json({ message: "Failed to create regulatory submission" });
  }
});

// ============= SAMD DASHBOARD ROUTES =============

router.get("/dashboard-metrics", isClinicianAuthenticated, async (req, res) => {
  try {
    const metrics = await samdService.getSamdDashboardMetrics();
    res.json(metrics);
  } catch (error) {
    console.error("Error fetching SaMD dashboard metrics:", error);
    res.status(500).json({ message: "Failed to fetch SaMD dashboard metrics" });
  }
});

router.get("/compliance-score", isClinicianAuthenticated, async (req, res) => {
  try {
    const score = await samdService.calculateComplianceScore();
    res.json({ complianceScore: score });
  } catch (error) {
    console.error("Error calculating compliance score:", error);
    res.status(500).json({ message: "Failed to calculate compliance score" });
  }
});

export default router;