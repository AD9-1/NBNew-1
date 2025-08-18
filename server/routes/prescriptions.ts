import { Router } from "express";
import { db } from "../db";
import { prescriptions, users } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { isAuthenticated } from "../replitAuth";
import { ComprehendMedicalService } from "../services/comprehendMedical";

const router = Router();

// Analyze prescription text with AWS Comprehend Medical
router.post("/analyze", isAuthenticated, async (req: any, res) => {
  try {
    const { prescriptionText, isNewUser } = req.body;
    
    if (!prescriptionText) {
      return res.status(400).json({ error: "Prescription text is required" });
    }

    // Analyze prescription with AWS Comprehend Medical
    const analysis = await ComprehendMedicalService.analyzePrescription(prescriptionText);
    
    // For new users, provide comprehensive analysis and recommendations
    if (isNewUser) {
      return res.json({
        analysis,
        recommendations: [
          "Complete medical history review required",
          "Verify allergies and contraindications",
          "Establish baseline vital signs and lab work",
          "Schedule follow-up appointment based on medication profile",
          ...analysis.recommendations
        ],
        nextSteps: {
          consultation: analysis.riskLevel === 'high' ? 'immediate' : 'routine',
          consultationType: analysis.medications.some(med => 
            med.warnings.some(w => w.includes('Mental health'))
          ) ? 'psychiatrist' : 'psychologist',
          estimatedCost: analysis.riskLevel === 'high' ? 250 : 150
        }
      });
    }

    // For existing users, focus on changes and interactions
    const userId = req.user.claims.sub;
    const existingPrescriptions = await db
      .select()
      .from(prescriptions)
      .where(and(
        eq(prescriptions.userId, userId),
        eq(prescriptions.status, "active")
      ));

    // Check for interactions with existing medications
    const existingMedNames = existingPrescriptions.map(p => p.medicationName);
    const newMedNames = analysis.medications.map(m => m.name);
    const allMeds = [...existingMedNames, ...newMedNames];
    
    const interactions = await ComprehendMedicalService.checkDrugInteractions(allMeds);

    return res.json({
      analysis,
      existingMedications: existingPrescriptions.length,
      drugInteractions: interactions,
      recommendations: [
        "Review for drug interactions with existing medications",
        "Monitor for cumulative side effects",
        "Update medication reconciliation",
        ...analysis.recommendations
      ],
      riskAssessment: {
        polypharmacy: allMeds.length > 5,
        highRiskCombination: interactions.some(i => i.severity === 'major'),
        requiresImmediateReview: analysis.riskLevel === 'high' || interactions.some(i => i.severity === 'major')
      }
    });

  } catch (error) {
    console.error("Error analyzing prescription:", error);
    
    if (error.message.includes('AWS credentials')) {
      return res.status(503).json({ 
        error: "AWS Comprehend Medical service unavailable",
        details: "Please ensure AWS credentials are properly configured"
      });
    }
    
    return res.status(500).json({ error: "Failed to analyze prescription" });
  }
});

// Create prescription with Comprehend Medical analysis
router.post("/", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { 
      medicationName, 
      dosage, 
      frequency, 
      instructions, 
      prescriptionText,
      clinicianId 
    } = req.body;

    // Analyze the prescription if full text is provided
    let comprehendAnalysis = null;
    let rxNormCodes = null;
    let riskLevel = 'low';
    let interactions = [];
    let warnings = [];

    if (prescriptionText) {
      const analysis = await ComprehendMedicalService.analyzePrescription(prescriptionText);
      comprehendAnalysis = analysis;
      riskLevel = analysis.riskLevel;
      
      // Find matching medication in analysis
      const matchingMed = analysis.medications.find(med => 
        med.name.toLowerCase().includes(medicationName.toLowerCase()) ||
        medicationName.toLowerCase().includes(med.name.toLowerCase())
      );
      
      if (matchingMed) {
        rxNormCodes = matchingMed.rxNormCodes;
        interactions = matchingMed.interactions;
        warnings = matchingMed.warnings;
      }
    }

    // Create prescription record
    const [prescription] = await db
      .insert(prescriptions)
      .values({
        userId,
        clinicianId,
        medicationName,
        dosage,
        frequency,
        instructions,
        rxNormCodes,
        comprehendAnalysis,
        riskLevel,
        interactions,
        warnings
      })
      .returning();

    res.json({ 
      prescription,
      analysis: comprehendAnalysis ? {
        riskLevel,
        warnings,
        interactions,
        recommendations: comprehendAnalysis.recommendations
      } : null
    });

  } catch (error) {
    console.error("Error creating prescription:", error);
    res.status(500).json({ error: "Failed to create prescription" });
  }
});

// Get prescriptions with analysis for a user
router.get("/user/:userId", isAuthenticated, async (req: any, res) => {
  try {
    const { userId } = req.params;
    const requestingUserId = req.user.claims.sub;
    
    // Check if user is requesting their own prescriptions or is a clinician
    const requestingUser = await db
      .select()
      .from(users)
      .where(eq(users.id, requestingUserId))
      .limit(1);
      
    if (!requestingUser.length) {
      return res.status(404).json({ error: "User not found" });
    }
    
    const isAuthorized = requestingUserId === userId || 
                        ['clinician', 'admin'].includes(requestingUser[0].role || '');
    
    if (!isAuthorized) {
      return res.status(403).json({ error: "Unauthorized to view prescriptions" });
    }

    const userPrescriptions = await db
      .select()
      .from(prescriptions)
      .where(eq(prescriptions.userId, userId));

    // Aggregate analysis data
    const aggregateAnalysis = {
      totalMedications: userPrescriptions.length,
      activeMedications: userPrescriptions.filter(p => p.status === 'active').length,
      highRiskMedications: userPrescriptions.filter(p => p.riskLevel === 'high').length,
      totalWarnings: userPrescriptions.reduce((sum, p) => 
        sum + (Array.isArray(p.warnings) ? p.warnings.length : 0), 0
      ),
      polypharmacy: userPrescriptions.filter(p => p.status === 'active').length > 5,
      latestAnalysis: userPrescriptions
        .filter(p => p.comprehendAnalysis)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]?.comprehendAnalysis
    };

    res.json({
      prescriptions: userPrescriptions,
      analysis: aggregateAnalysis
    });

  } catch (error) {
    console.error("Error fetching prescriptions:", error);
    res.status(500).json({ error: "Failed to fetch prescriptions" });
  }
});

// Analyze drug interactions for existing prescriptions
router.post("/interactions/check", isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const { newMedications = [] } = req.body;

    // Get current active prescriptions
    const activePrescriptions = await db
      .select()
      .from(prescriptions)
      .where(and(
        eq(prescriptions.userId, userId),
        eq(prescriptions.status, "active")
      ));

    const currentMeds = activePrescriptions.map(p => p.medicationName);
    const allMeds = [...currentMeds, ...newMedications];

    if (allMeds.length < 2) {
      return res.json({ 
        interactions: [],
        riskLevel: 'low',
        message: 'Insufficient medications for interaction analysis'
      });
    }

    // Check for drug interactions
    const interactions = await ComprehendMedicalService.checkDrugInteractions(allMeds);
    
    // Determine overall risk level
    const hasHighRisk = interactions.some(i => i.severity === 'major');
    const hasModerateRisk = interactions.some(i => i.severity === 'moderate');
    
    const overallRisk = hasHighRisk ? 'high' : hasModerateRisk ? 'moderate' : 'low';

    res.json({
      interactions,
      riskLevel: overallRisk,
      currentMedications: currentMeds,
      newMedications,
      polypharmacy: allMeds.length > 5,
      recommendations: {
        clinicalReview: hasHighRisk,
        monitoring: hasModerateRisk || hasHighRisk,
        patientEducation: true
      }
    });

  } catch (error) {
    console.error("Error checking drug interactions:", error);
    res.status(500).json({ error: "Failed to check drug interactions" });
  }
});

export default router;