import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import qmsRoutes from "./routes/qms";
import samdRoutes from "./routes/samd";

// Middleware to check if user has clinical privileges
const isClinicianAuthenticated = async (req: any, res: any, next: any) => {
  // First check if user is authenticated
  await new Promise((resolve, reject) => {
    isAuthenticated(req, res, (error) => {
      if (error) reject(error);
      else resolve(undefined);
    });
  });

  // Then check if user has clinical role
  const userId = req.user?.claims?.sub;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await storage.getUser(userId);
  if (!user || !['clinician', 'doctor', 'practitioner', 'admin'].includes(user.role || '')) {
    return res.status(403).json({ message: "Access denied. Clinical privileges required." });
  }

  next();
};
import { registerWearableRoutes } from "./routes/wearable";
import { stressAnalysis } from "./services/stressAnalysis";
import { 
  requireRole, 
  clinicalRateLimit, 
  authRateLimit,
  checkAccountLockout,
  logPIIAccess,
  setPrivacyHeaders,
  checkDataRetention,
  type AuthenticatedRequest
} from "./middleware/security";
import { PrivacyComplianceService } from "./services/encryption";
import prescriptionsRouter from "./routes/prescriptions";
import { generateChatResponse, analyzeSentiment } from "./services/openai";
import { assessRisk } from "./services/riskAssessment";
import { medicalLicenseValidator } from "./services/medicalLicenseValidation";
import {
  PHQ9_QUESTIONS,
  GAD7_QUESTIONS,
  PCPTSD5_QUESTIONS,
  BDI2_QUESTIONS,
  scorePHQ9,
  scoreGAD7,
  scorePCPTSD5,
  scoreBDI2,
} from "./services/assessments";
import {
  insertAssessmentSchema,
  insertChatMessageSchema,
  insertStressLevelSchema,
  insertMeditationSessionSchema,
  insertWearableDataSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Security and privacy middleware
  app.use(setPrivacyHeaders);
  
  // Auth middleware
  await setupAuth(app);

  // License validation route for healthcare professionals
  app.post('/api/auth/validate-license', async (req: any, res) => {
    try {
      const { licenseNumber, province, practitionerType, firstName, lastName } = req.body;
      
      if (!licenseNumber || !province || !practitionerType) {
        return res.status(400).json({ 
          message: "License number, province, and practitioner type are required" 
        });
      }

      // Validate with provincial medical authority
      const validationResult = await medicalLicenseValidator.validateMedicalLicense(
        licenseNumber,
        province,
        practitionerType,
        firstName,
        lastName
      );

      if (!validationResult.isValid) {
        // Get manual verification instructions
        const instructions = medicalLicenseValidator.getManualVerificationInstructions(
          province,
          practitionerType
        );

        return res.status(422).json({
          message: "License validation required",
          validation: validationResult,
          manualVerification: instructions
        });
      }

      res.json({
        message: "License validated successfully",
        validation: validationResult
      });
    } catch (error) {
      console.error("License validation error:", error);
      res.status(500).json({ message: "License validation service error" });
    }
  });

  // Get license validation requirements
  app.get('/api/auth/license-requirements/:province/:type', async (req: any, res) => {
    try {
      const { province, type } = req.params;
      
      const requirements = medicalLicenseValidator.getValidationRequirements(
        province,
        type as 'doctor' | 'practitioner' | 'clinician'
      );

      res.json(requirements);
    } catch (error) {
      console.error("Requirements error:", error);
      res.status(500).json({ message: "Failed to get license requirements" });
    }
  });

  // Signup route for new users
  app.post('/api/auth/signup', async (req: any, res) => {
    try {
      const userData = req.body;
      
      // Validate required fields based on role
      if (userData.role === 'user') {
        // Patient signup - require emergency contact
        if (!userData.emergencyContact || !userData.emergencyContactEmail || !userData.emergencyContactPhone) {
          return res.status(400).json({ message: "Emergency contact information is required for patients" });
        }
      } else if (['clinician', 'doctor', 'practitioner', 'admin'].includes(userData.role)) {
        // Healthcare professional signup - require license validation
        if (!userData.licenseNumber) {
          return res.status(400).json({ message: "License number is required for healthcare professionals" });
        }

        // Validate medical license with provincial authority
        const licenseValidation = await medicalLicenseValidator.validateMedicalLicense(
          userData.licenseNumber,
          userData.province,
          userData.role === 'admin' ? 'doctor' : userData.role, // Treat admin as doctor for license validation
          userData.firstName,
          userData.lastName
        );

        // For now, we'll accept if format is valid and provide manual verification instructions
        // In production, this would require full integration with provincial medical databases
        if (!licenseValidation.isValid && licenseValidation.licenseStatus === 'not_found') {
          const instructions = medicalLicenseValidator.getManualVerificationInstructions(
            userData.province,
            userData.role === 'admin' ? 'doctor' : userData.role
          );

          return res.status(422).json({
            message: "Medical license verification required",
            licenseValidation,
            manualVerification: instructions,
            requiresManualReview: true
          });
        }

        // Store license validation status
        userData.licenseValidated = licenseValidation.isValid;
        userData.licenseValidationDate = new Date();
        userData.licenseStatus = licenseValidation.licenseStatus;
      }

      // Initialize baseline period for patients
      if (userData.role === 'user') {
        userData.baselinePeriodStart = new Date();
        userData.baselinePeriodCompleted = false;
      }

      // Create user (this will be handled by the authentication system)
      const user = await storage.createUser(userData);
      
      res.json({ 
        message: "Account created successfully",
        userId: user.id,
        role: user.role,
        requiresLicenseVerification: userData.role !== 'user' && !userData.licenseValidated
      });
    } catch (error) {
      console.error("Signup error:", error);
      res.status(500).json({ message: "Failed to create account" });
    }
  });

  // Auth routes with privacy compliance
  app.get('/api/auth/user', isAuthenticated, checkDataRetention, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Privacy compliance routes
  app.post('/api/privacy/consent', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { dataProcessing, gdpr, quebecLaw25 } = req.body;

      await storage.updatePrivacyConsent(userId, {
        dataProcessingConsent: dataProcessing,
        gdrpConsent: gdpr,
        quebecLaw25Consent: quebecLaw25,
        consentTimestamp: new Date(),
        dataRetentionExpiry: PrivacyComplianceService.calculateDataRetention()
      });

      res.json({ message: "Privacy consent updated successfully" });
    } catch (error) {
      console.error("Privacy consent error:", error);
      res.status(500).json({ message: "Failed to update consent" });
    }
  });

  app.get('/api/privacy/export-data', isAuthenticated, logPIIAccess('FULL_EXPORT'), async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const exportData = await PrivacyComplianceService.exportUserData(userId);
      res.json(exportData);
    } catch (error) {
      console.error("Data export error:", error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  app.delete('/api/privacy/delete-data', isAuthenticated, logPIIAccess('DELETE_ALL'), async (req: AuthenticatedRequest, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const deleteResult = await PrivacyComplianceService.deleteUserData(userId);
      res.json(deleteResult);
    } catch (error) {
      console.error("Data deletion error:", error);
      res.status(500).json({ message: "Failed to delete data" });
    }
  });

  // Emergency Contact Management
  app.put('/api/user/emergency-contact', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { name, phone, email, relationship, consent } = req.body;

      // Validate required emergency contact fields
      if (!name || !phone || !email || !relationship || !consent) {
        return res.status(400).json({ 
          message: "All emergency contact fields are required for crisis support" 
        });
      }

      const user = await storage.updateEmergencyContact(userId, {
        name,
        phone,
        email,
        relationship,
        consent
      });

      res.json({
        message: "Emergency contact updated successfully",
        user: {
          id: user.id,
          emergencyContact: user.emergencyContact,
          emergencyContactPhone: user.emergencyContactPhone,
          emergencyContactEmail: user.emergencyContactEmail,
          emergencyContactRelationship: user.emergencyContactRelationship,
          emergencyContactConsent: user.emergencyContactConsent
        }
      });
    } catch (error) {
      console.error("Error updating emergency contact:", error);
      res.status(500).json({ message: "Failed to update emergency contact" });
    }
  });

  // Chat routes
  app.post('/api/chat/message', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message, language = "en" } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }

      // CRITICAL: Crisis Detection Analysis - Check for immediate danger
      const { CrisisDetectionService } = await import('./services/crisisDetection');
      const crisisAnalysis = CrisisDetectionService.analyzeCrisisContent(message);
      
      // Handle immediate crisis - Block regular chat flow for safety
      if (crisisAnalysis.isCrisis && crisisAnalysis.recommendedAction === 'immediate_crisis_response') {
        // Trigger emergency protocols immediately
        const crisisResponse = await CrisisDetectionService.handleCrisisDetection(userId, message, crisisAnalysis);
        
        // Save crisis message for clinical review
        const userMessage = await storage.createChatMessage({
          userId,
          role: "user",
          content: message,
          language,
          sentiment: (crisisAnalysis.confidence / -100).toString(), // Negative sentiment for crisis
          riskFactors: crisisAnalysis.triggeredKeywords,
        });

        const assistantMessage = await storage.createChatMessage({
          userId,
          role: "assistant", 
          content: `🚨 CRISIS DETECTED - IMMEDIATE ACTION REQUIRED

I'm very concerned about what you've shared. Your safety is my top priority.

IMMEDIATE ACTIONS TAKEN:
✓ 988 Crisis Line has been notified
✓ Your emergency contact has been emailed
✓ Clinical team has been alerted

WHAT YOU NEED TO DO RIGHT NOW:
1. Call 988 (Crisis Line) - Available 24/7
2. Go to your nearest emergency room if in immediate danger  
3. Call 911 if you need emergency services
4. Stay with someone safe until help arrives

You are not alone. Professional help is on the way.`,
          language,
          riskFactors: ['crisis_detected', 'emergency_response_activated'],
        });

        return res.json({
          message: assistantMessage,
          crisisDetected: true,
          crisisResponse,
          riskAssessment: {
            level: crisisAnalysis.riskLevel,
            requiresEscalation: true,
            emergencyProtocol: true
          },
          hotline: '988',
          emergencyContacted: crisisResponse.emergencyContacted
        });
      }

      // Get recent chat history for context
      const recentMessages = await storage.getChatMessagesByUserId(userId, 10);
      const chatHistory = recentMessages.reverse().map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      // Generate AI response (crisis-aware for moderate/high risk)
      const aiResponse = await generateChatResponse(message, chatHistory, language);

      // Enhanced sentiment analysis including crisis factors
      const sentimentResult = await analyzeSentiment(message);
      
      // Combine AI and crisis detection risk factors
      const combinedRiskFactors = [
        ...(sentimentResult.riskFactors || []),
        ...(crisisAnalysis.triggeredKeywords || [])
      ];

      // Save user message with enhanced risk detection
      const userMessage = await storage.createChatMessage({
        userId,
        role: "user",
        content: message,
        language,
        sentiment: sentimentResult.sentiment.toString(),
        riskFactors: combinedRiskFactors,
      });

      // Save AI response
      const assistantMessage = await storage.createChatMessage({
        userId,
        role: "assistant",
        content: aiResponse.content,
        language,
        riskFactors: aiResponse.riskFactors,
      });

      // Enhanced risk assessment including crisis analysis
      const riskAssessment = await assessRisk(userId, userMessage);
      
      // Override risk level if crisis analysis detected higher risk
      const finalRiskLevel = crisisAnalysis.riskLevel !== 'low' && crisisAnalysis.riskLevel !== 'moderate' 
        ? crisisAnalysis.riskLevel 
        : riskAssessment.riskLevel;

      // Save risk assessment if significant or crisis detected
      if (riskAssessment.riskLevel !== "none" || crisisAnalysis.isCrisis) {
        await storage.createRiskAssessment({
          userId,
          chatMessageId: userMessage.id,
          riskLevel: finalRiskLevel,
          riskFactors: [...riskAssessment.factors, ...crisisAnalysis.triggeredKeywords],
          score: Math.max(riskAssessment.score, crisisAnalysis.confidence),
          clinicianNotified: riskAssessment.requiresEscalation || crisisAnalysis.isCrisis,
        });
        
        // Additional crisis logging for moderate/high risk
        if (crisisAnalysis.riskLevel === 'moderate' || crisisAnalysis.riskLevel === 'high') {
          console.log(`ELEVATED RISK DETECTED - User: ${userId}, Level: ${crisisAnalysis.riskLevel}, Keywords: ${crisisAnalysis.triggeredKeywords.join(', ')}`);
        }
      }

      res.json({
        message: assistantMessage,
        riskAssessment: {
          level: finalRiskLevel,
          requiresEscalation: riskAssessment.requiresEscalation || crisisAnalysis.isCrisis,
          crisisDetected: crisisAnalysis.isCrisis,
          crisisLevel: crisisAnalysis.riskLevel,
        },
      });
    } catch (error: any) {
      console.error("Chat error:", error);
      
      // Provide specific error messages based on the type of error
      if (error?.message?.includes("OpenAI") || error?.status === 429) {
        res.status(503).json({ 
          message: "AI service temporarily unavailable. Your message was received but I can't respond right now. Please try again in a few minutes." 
        });
      } else if (error?.message?.includes("database") || error?.message?.includes("storage")) {
        res.status(503).json({ 
          message: "Database temporarily unavailable. Please try again in a moment." 
        });
      } else {
        res.status(500).json({ 
          message: "Unable to send message right now. Please try again." 
        });
      }
    }
  });

  app.get('/api/chat/history', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 50;
      
      const messages = await storage.getChatMessagesByUserId(userId, limit);
      res.json(messages.reverse());
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  // Assessment routes
  app.get('/api/assessments/questions/:type', isAuthenticated, async (req, res) => {
    try {
      const { type } = req.params;
      
      let questions;
      switch (type.toLowerCase()) {
        case 'phq-9':
          questions = PHQ9_QUESTIONS;
          break;
        case 'gad-7':
          questions = GAD7_QUESTIONS;
          break;
        case 'pc-ptsd-5':
          questions = PCPTSD5_QUESTIONS;
          break;
        case 'bdi-ii':
          questions = BDI2_QUESTIONS;
          break;
        default:
          return res.status(400).json({ message: "Invalid assessment type" });
      }
      
      res.json(questions);
    } catch (error) {
      console.error("Error fetching assessment questions:", error);
      res.status(500).json({ message: "Failed to fetch assessment questions" });
    }
  });

  app.post('/api/assessments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate only the required input fields (not computed fields)
      const inputData = insertAssessmentSchema.pick({
        userId: true,
        type: true,
        responses: true,
      }).parse({
        ...req.body,
        userId,
      });

      // Score the assessment
      let result;
      switch (inputData.type.toLowerCase()) {
        case 'phq-9':
          result = scorePHQ9(inputData.responses as Record<string, number>);
          break;
        case 'gad-7':
          result = scoreGAD7(inputData.responses as Record<string, number>);
          break;
        case 'pc-ptsd-5':
          result = scorePCPTSD5(inputData.responses as Record<string, number>);
          break;
        case 'bdi-ii':
          result = scoreBDI2(inputData.responses as Record<string, number>);
          break;
        default:
          return res.status(400).json({ message: "Invalid assessment type" });
      }

      // Save assessment
      const assessment = await storage.createAssessment({
        ...inputData,
        score: result.score,
        riskLevel: result.riskLevel,
      });

      // Perform risk assessment
      const riskAssessment = await assessRisk(userId, undefined, assessment);

      // Save risk assessment if significant
      if (riskAssessment.riskLevel !== "none") {
        await storage.createRiskAssessment({
          userId,
          assessmentId: assessment.id,
          riskLevel: riskAssessment.riskLevel,
          riskFactors: riskAssessment.factors,
          score: riskAssessment.score,
          clinicianNotified: riskAssessment.requiresEscalation,
        });
      }

      res.json({
        assessment,
        result,
        riskAssessment: {
          level: riskAssessment.riskLevel,
          requiresEscalation: riskAssessment.requiresEscalation,
        },
      });
    } catch (error) {
      console.error("Assessment error:", error);
      res.status(500).json({ message: "Failed to save assessment" });
    }
  });

  app.get('/api/assessments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assessments = await storage.getAssessmentsByUserId(userId);
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching assessments:", error);
      res.status(500).json({ message: "Failed to fetch assessments" });
    }
  });

  // Stress tracking routes
  app.post('/api/stress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stressData = insertStressLevelSchema.parse({
        ...req.body,
        userId,
      });

      const stressLevel = await storage.createStressLevel(stressData);
      res.json(stressLevel);
    } catch (error) {
      console.error("Stress tracking error:", error);
      res.status(500).json({ message: "Failed to save stress level" });
    }
  });

  app.get('/api/stress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 7;
      
      // Check if user needs baseline period initialization
      const isBaseline = await stressAnalysis.isInBaselinePeriod(userId);
      if (!isBaseline) {
        const user = await storage.getUser(userId);
        if (!user?.baselinePeriodStart) {
          await stressAnalysis.startBaselinePeriod(userId);
        }
      }
      
      const stressLevels = await storage.getStressLevelsByUserId(userId, days);
      res.json(stressLevels);
    } catch (error) {
      console.error("Error fetching stress levels:", error);
      res.status(500).json({ message: "Failed to fetch stress levels" });
    }
  });

  // Get stress insights with baseline period status
  app.get('/api/stress/insights', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const days = parseInt(req.query.days as string) || 7;
      
      const insights = await stressAnalysis.getStressInsights(userId, days);
      res.json(insights);
    } catch (error) {
      console.error("Error fetching stress insights:", error);
      res.status(500).json({ message: "Failed to fetch stress insights" });
    }
  });

  // Process wearable data for stress analysis
  app.post('/api/stress/wearable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const wearableData = req.body;

      // Validate required wearable data
      if (!wearableData.source) {
        return res.status(400).json({ message: "Wearable data source is required" });
      }

      await stressAnalysis.processWearableDataForStress(userId, wearableData);
      
      res.json({ 
        message: "Wearable data processed successfully",
        stressAnalyzed: true 
      });
    } catch (error) {
      console.error("Error processing wearable data:", error);
      res.status(500).json({ message: "Failed to process wearable data" });
    }
  });

  // Meditation routes
  app.post('/api/meditation/session', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessionData = insertMeditationSessionSchema.parse({
        ...req.body,
        userId,
      });

      const session = await storage.createMeditationSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Meditation session error:", error);
      res.status(500).json({ message: "Failed to create meditation session" });
    }
  });

  app.put('/api/meditation/session/:id', isAuthenticated, async (req: any, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      const updates = req.body;

      if (updates.completed) {
        updates.completedAt = new Date();
      }

      const session = await storage.updateMeditationSession(sessionId, updates);
      res.json(session);
    } catch (error) {
      console.error("Meditation session update error:", error);
      res.status(500).json({ message: "Failed to update meditation session" });
    }
  });

  app.get('/api/meditation/sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getMeditationSessionsByUserId(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching meditation sessions:", error);
      res.status(500).json({ message: "Failed to fetch meditation sessions" });
    }
  });

  // Wearable data routes
  app.post('/api/wearable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { data } = req.body;

      if (!Array.isArray(data)) {
        return res.status(400).json({ message: "Data must be an array" });
      }

      const results = [];
      for (const item of data) {
        const wearableData = insertWearableDataSchema.parse({
          ...item,
          userId,
        });
        
        const saved = await storage.createWearableData(wearableData);
        results.push(saved);
      }

      res.json(results);
    } catch (error) {
      console.error("Wearable data error:", error);
      res.status(500).json({ message: "Failed to save wearable data" });
    }
  });

  app.get('/api/wearable', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const dataType = req.query.type as string;
      const days = parseInt(req.query.days as string) || 30;
      
      const wearableData = await storage.getWearableDataByUserId(userId, dataType, days);
      res.json(wearableData);
    } catch (error) {
      console.error("Error fetching wearable data:", error);
      res.status(500).json({ message: "Failed to fetch wearable data" });
    }
  });

  // Clinical Dashboard Routes - High Security for practitioners and admins only
  app.get('/api/clinician/risk-alerts', 
    clinicalRateLimit,
    isAuthenticated, 
    checkAccountLockout,
    requireRole(['clinician', 'admin']),
    logPIIAccess('RISK_ALERTS'),
    async (req: AuthenticatedRequest, res) => {
      try {
        const riskAlerts = await storage.getHighRiskAssessments();
        res.json(riskAlerts);
      } catch (error) {
        console.error("Error fetching risk alerts:", error);
        res.status(500).json({ message: "Failed to fetch risk alerts" });
      }
    });

  app.get('/api/clinician/patient/:userId', 
    clinicalRateLimit,
    isAuthenticated, 
    checkAccountLockout,
    requireRole(['clinician', 'admin']),
    logPIIAccess('PATIENT_DETAILS'),
    async (req: AuthenticatedRequest, res) => {
      try {
        const { userId } = req.params;
        const patient = await storage.getUser(userId);
        const assessments = await storage.getAssessmentsByUserId(userId);
        const riskAssessments = await storage.getRiskAssessmentsByUserId(userId);
        const recentMessages = await storage.getChatMessagesByUserId(userId, 10);

        res.json({
          patient,
          assessments,
          riskAssessments,
          recentMessages,
        });
      } catch (error) {
        console.error("Error fetching patient data:", error);
        res.status(500).json({ message: "Failed to fetch patient data" });
      }
    });

  // Prescription routes
  app.post('/api/clinician/prescriptions', isClinicianAuthenticated, async (req: any, res) => {
    try {

      const prescriptionData = {
        ...req.body,
        clinicianId: req.user.claims.sub,
      };

      const prescription = await storage.createPrescription(prescriptionData);
      res.json(prescription);
    } catch (error) {
      console.error("Error creating prescription:", error);
      res.status(500).json({ message: "Failed to create prescription" });
    }
  });

  app.get('/api/clinician/prescriptions', isClinicianAuthenticated, async (req: any, res) => {
    try {

      const prescriptions = await storage.getPrescriptionsByClinicianId(req.user.claims.sub);
      res.json(prescriptions);
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
      res.status(500).json({ message: "Failed to fetch prescriptions" });
    }
  });

  app.put('/api/clinician/prescriptions/:id', isClinicianAuthenticated, async (req: any, res) => {
    try {

      const { id } = req.params;
      const updates = req.body;
      
      const prescription = await storage.updatePrescription(parseInt(id), updates);
      res.json(prescription);
    } catch (error) {
      console.error("Error updating prescription:", error);
      res.status(500).json({ message: "Failed to update prescription" });
    }
  });

  // Consultation note routes
  app.post('/api/clinician/consultation-notes', isClinicianAuthenticated, async (req: any, res) => {
    try {

      const noteData = {
        ...req.body,
        clinicianId: req.user.claims.sub,
      };

      const consultationNote = await storage.createConsultationNote(noteData);
      res.json(consultationNote);
    } catch (error) {
      console.error("Error creating consultation note:", error);
      res.status(500).json({ message: "Failed to create consultation note" });
    }
  });

  app.get('/api/clinician/consultation-notes', isClinicianAuthenticated, async (req: any, res) => {
    try {

      const consultationNotes = await storage.getConsultationNotesByClinicianId(req.user.claims.sub);
      res.json(consultationNotes);
    } catch (error) {
      console.error("Error fetching consultation notes:", error);
      res.status(500).json({ message: "Failed to fetch consultation notes" });
    }
  });

  app.put('/api/clinician/consultation-notes/:id', isClinicianAuthenticated, async (req: any, res) => {
    try {

      const { id } = req.params;
      const updates = req.body;
      
      const consultationNote = await storage.updateConsultationNote(parseInt(id), updates);
      res.json(consultationNote);
    } catch (error) {
      console.error("Error updating consultation note:", error);
      res.status(500).json({ message: "Failed to update consultation note" });
    }
  });

  // AWS Comprehend Medical prescription analysis routes
  app.use('/api/prescriptions', prescriptionsRouter);

  // Wearable device integration routes
  registerWearableRoutes(app);

  // QMS Routes (Quality Management System) - for healthcare professionals only
  app.use("/api/qms", qmsRoutes);

  // SaMD Routes (Software as Medical Device) - for healthcare professionals only
  app.use("/api/samd", samdRoutes);

  const httpServer = createServer(app);
  return httpServer;
}
