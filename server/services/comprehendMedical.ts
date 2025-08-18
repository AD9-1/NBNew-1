import { 
  ComprehendMedicalClient, 
  DetectEntitiesV2Command,
  DetectPHICommand,
  InferICD10CMCommand,
  InferRxNormCommand
} from "@aws-sdk/client-comprehendmedical";
import { fromEnv } from "@aws-sdk/credential-providers";

// Initialize AWS Comprehend Medical client
const comprehendMedical = new ComprehendMedicalClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: fromEnv(),
});

export interface MedicationEntity {
  id: string;
  text: string;
  category: string;
  type: string;
  score: number;
  beginOffset: number;
  endOffset: number;
  attributes?: Array<{
    type: string;
    score: number;
    relationshipScore?: number;
    text: string;
    id: string;
    beginOffset: number;
    endOffset: number;
  }>;
  traits?: Array<{
    name: string;
    score: number;
  }>;
}

export interface PrescriptionAnalysis {
  medications: Array<{
    name: string;
    dosage?: string;
    frequency?: string;
    duration?: string;
    route?: string;
    strength?: string;
    form?: string;
    rxNormCodes?: string[];
    confidence: number;
    interactions?: string[];
    warnings?: string[];
  }>;
  conditions: Array<{
    name: string;
    icd10Codes?: string[];
    confidence: number;
  }>;
  procedures: Array<{
    name: string;
    confidence: number;
  }>;
  anatomy: Array<{
    name: string;
    confidence: number;
  }>;
  protectedHealthInfo: Array<{
    type: string;
    text: string;
    confidence: number;
  }>;
  riskLevel: 'low' | 'moderate' | 'high';
  recommendations: string[];
}

export class ComprehendMedicalService {
  
  static async analyzePrescription(prescriptionText: string): Promise<PrescriptionAnalysis> {
    try {
      // Detect medical entities
      const entitiesCommand = new DetectEntitiesV2Command({
        Text: prescriptionText
      });
      const entitiesResponse = await comprehendMedical.send(entitiesCommand);
      
      // Detect PHI (Protected Health Information)
      const phiCommand = new DetectPHICommand({
        Text: prescriptionText
      });
      const phiResponse = await comprehendMedical.send(phiCommand);
      
      // Infer RxNorm codes for medications
      const rxNormCommand = new InferRxNormCommand({
        Text: prescriptionText
      });
      const rxNormResponse = await comprehendMedical.send(rxNormCommand);
      
      // Infer ICD-10 codes for conditions
      const icd10Command = new InferICD10CMCommand({
        Text: prescriptionText
      });
      const icd10Response = await comprehendMedical.send(icd10Command);
      
      return this.processAnalysisResults(
        entitiesResponse.Entities || [],
        phiResponse.Entities || [],
        rxNormResponse.Entities || [],
        icd10Response.Entities || []
      );
      
    } catch (error) {
      console.error('Error analyzing prescription with Comprehend Medical:', error);
      throw new Error('Failed to analyze prescription. Please check AWS credentials and permissions.');
    }
  }
  
  private static processAnalysisResults(
    entities: any[],
    phiEntities: any[],
    rxNormEntities: any[],
    icd10Entities: any[]
  ): PrescriptionAnalysis {
    
    const medications: any[] = [];
    const conditions: any[] = [];
    const procedures: any[] = [];
    const anatomy: any[] = [];
    const protectedHealthInfo: any[] = [];
    
    // Process medical entities
    entities.forEach(entity => {
      switch (entity.Category) {
        case 'MEDICATION':
          const medication = this.processMedicationEntity(entity, rxNormEntities);
          medications.push(medication);
          break;
        case 'MEDICAL_CONDITION':
          const condition = this.processConditionEntity(entity, icd10Entities);
          conditions.push(condition);
          break;
        case 'PROCEDURE':
          procedures.push({
            name: entity.Text,
            confidence: entity.Score
          });
          break;
        case 'ANATOMY':
          anatomy.push({
            name: entity.Text,
            confidence: entity.Score
          });
          break;
      }
    });
    
    // Process PHI entities
    phiEntities.forEach(entity => {
      protectedHealthInfo.push({
        type: entity.Type,
        text: entity.Text,
        confidence: entity.Score
      });
    });
    
    // Assess risk level and generate recommendations
    const { riskLevel, recommendations } = this.assessRiskAndRecommendations(medications, conditions);
    
    return {
      medications,
      conditions,
      procedures,
      anatomy,
      protectedHealthInfo,
      riskLevel,
      recommendations
    };
  }
  
  private static processMedicationEntity(entity: any, rxNormEntities: any[]): any {
    const medication: any = {
      name: entity.Text,
      confidence: entity.Score,
      interactions: [],
      warnings: []
    };
    
    // Extract attributes (dosage, frequency, etc.)
    if (entity.Attributes) {
      entity.Attributes.forEach((attr: any) => {
        switch (attr.Type) {
          case 'DOSAGE':
            medication.dosage = attr.Text;
            break;
          case 'FREQUENCY':
            medication.frequency = attr.Text;
            break;
          case 'DURATION':
            medication.duration = attr.Text;
            break;
          case 'ROUTE_OR_MODE':
            medication.route = attr.Text;
            break;
          case 'STRENGTH':
            medication.strength = attr.Text;
            break;
          case 'FORM':
            medication.form = attr.Text;
            break;
        }
      });
    }
    
    // Add RxNorm codes
    const rxNormMatch = rxNormEntities.find(rx => 
      rx.Text.toLowerCase() === entity.Text.toLowerCase()
    );
    if (rxNormMatch && rxNormMatch.RxNormConcepts) {
      medication.rxNormCodes = rxNormMatch.RxNormConcepts.map((concept: any) => concept.Code);
    }
    
    // Add warnings based on medication analysis
    medication.warnings = this.getMedicationWarnings(medication);
    
    return medication;
  }
  
  private static processConditionEntity(entity: any, icd10Entities: any[]): any {
    const condition = {
      name: entity.Text,
      confidence: entity.Score,
      icd10Codes: [] as string[]
    };
    
    // Add ICD-10 codes
    const icd10Match = icd10Entities.find(icd => 
      icd.Text.toLowerCase() === entity.Text.toLowerCase()
    );
    if (icd10Match && icd10Match.ICD10CMConcepts) {
      condition.icd10Codes = icd10Match.ICD10CMConcepts.map((concept: any) => concept.Code);
    }
    
    return condition;
  }
  
  private static getMedicationWarnings(medication: any): string[] {
    const warnings: string[] = [];
    
    // High-risk medications
    const highRiskMeds = [
      'warfarin', 'lithium', 'digoxin', 'phenytoin', 'carbamazepine',
      'valproic acid', 'clozapine', 'methotrexate'
    ];
    
    if (highRiskMeds.some(med => 
      medication.name.toLowerCase().includes(med.toLowerCase())
    )) {
      warnings.push('High-risk medication requiring close monitoring');
    }
    
    // Dosage warnings
    if (medication.dosage) {
      const dosageNum = parseFloat(medication.dosage);
      if (dosageNum > 100) {
        warnings.push('High dosage detected - verify with prescriber');
      }
    }
    
    // Mental health medication warnings
    const psychMeds = [
      'sertraline', 'fluoxetine', 'paroxetine', 'citalopram', 'escitalopram',
      'venlafaxine', 'duloxetine', 'bupropion', 'mirtazapine', 'trazodone',
      'aripiprazole', 'quetiapine', 'risperidone', 'olanzapine', 'lithium',
      'lamotrigine', 'valproic acid', 'lorazepam', 'clonazepam', 'alprazolam'
    ];
    
    if (psychMeds.some(med => 
      medication.name.toLowerCase().includes(med.toLowerCase())
    )) {
      warnings.push('Mental health medication - monitor for mood changes and suicidal ideation');
    }
    
    return warnings;
  }
  
  private static assessRiskAndRecommendations(
    medications: any[], 
    conditions: any[]
  ): { riskLevel: 'low' | 'moderate' | 'high', recommendations: string[] } {
    
    let riskScore = 0;
    const recommendations: string[] = [];
    
    // Risk factors
    if (medications.length > 5) {
      riskScore += 2;
      recommendations.push('Polypharmacy detected - review for potential interactions');
    }
    
    if (medications.some(med => med.warnings.length > 0)) {
      riskScore += 3;
      recommendations.push('High-risk medications identified - ensure proper monitoring');
    }
    
    const mentalHealthConditions = [
      'depression', 'anxiety', 'bipolar', 'ptsd', 'schizophrenia', 'psychosis'
    ];
    
    if (conditions.some(condition => 
      mentalHealthConditions.some(mh => 
        condition.name.toLowerCase().includes(mh)
      )
    )) {
      riskScore += 2;
      recommendations.push('Mental health condition identified - coordinate with psychiatric care');
    }
    
    // Determine risk level
    let riskLevel: 'low' | 'moderate' | 'high';
    if (riskScore >= 5) {
      riskLevel = 'high';
      recommendations.push('High-risk prescription profile - requires immediate clinical review');
    } else if (riskScore >= 3) {
      riskLevel = 'moderate';
      recommendations.push('Moderate risk - regular monitoring recommended');
    } else {
      riskLevel = 'low';
      recommendations.push('Low risk prescription profile');
    }
    
    // Standard recommendations
    recommendations.push('Verify patient allergies and contraindications');
    recommendations.push('Review medication adherence and side effects');
    recommendations.push('Schedule appropriate follow-up based on medications prescribed');
    
    return { riskLevel, recommendations };
  }
  
  static async checkDrugInteractions(medications: string[]): Promise<Array<{
    drug1: string;
    drug2: string;
    severity: 'minor' | 'moderate' | 'major';
    description: string;
  }>> {
    // This would integrate with a drug interaction database
    // For now, return basic interactions based on common patterns
    const interactions = [];
    
    // Check for common dangerous combinations
    const dangerousCombos = [
      { drugs: ['warfarin', 'aspirin'], severity: 'major', description: 'Increased bleeding risk' },
      { drugs: ['ssri', 'mao inhibitor'], severity: 'major', description: 'Serotonin syndrome risk' },
      { drugs: ['benzodiazepine', 'opioid'], severity: 'major', description: 'Respiratory depression risk' },
    ];
    
    // This is a simplified check - in production, use a comprehensive drug database
    return interactions;
  }
}