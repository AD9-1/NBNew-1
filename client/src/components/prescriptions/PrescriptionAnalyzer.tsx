import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";

interface PrescriptionAnalysis {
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

interface AnalysisResponse {
  analysis: PrescriptionAnalysis;
  recommendations?: string[];
  nextSteps?: {
    consultation: 'immediate' | 'routine';
    consultationType: 'psychologist' | 'psychiatrist';
    estimatedCost: number;
  };
  existingMedications?: number;
  drugInteractions?: Array<{
    drug1: string;
    drug2: string;
    severity: 'minor' | 'moderate' | 'major';
    description: string;
  }>;
  riskAssessment?: {
    polypharmacy: boolean;
    highRiskCombination: boolean;
    requiresImmediateReview: boolean;
  };
}

export default function PrescriptionAnalyzer() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [prescriptionText, setPrescriptionText] = useState("");
  const [isNewUser, setIsNewUser] = useState(!user?.hasExistingPhysician);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);

  const analyzePrescriptionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/prescriptions/analyze', {
        prescriptionText,
        isNewUser
      });
      return response.json();
    },
    onSuccess: (data: AnalysisResponse) => {
      setAnalysisResult(data);
      toast({
        title: "Analysis Complete",
        description: `Analyzed ${data.analysis.medications.length} medications with ${data.analysis.riskLevel} risk level`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      
      console.error('Prescription analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: error.message.includes('AWS') 
          ? "AWS Comprehend Medical service is currently unavailable"
          : "Failed to analyze prescription. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    if (!prescriptionText.trim()) {
      toast({
        title: "Input Required",
        description: "Please enter prescription text to analyze",
        variant: "destructive",
      });
      return;
    }
    
    analyzePrescriptionMutation.mutate();
  };

  const getRiskBadgeVariant = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high': return 'destructive';
      case 'moderate': return 'default';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const getSeverityBadgeVariant = (severity: string) => {
    switch (severity) {
      case 'major': return 'destructive';
      case 'moderate': return 'default';
      case 'minor': return 'secondary';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <i className="fas fa-prescription-bottle text-primary"></i>
            <span>Prescription Analysis with AWS Comprehend Medical</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Prescription Text or Photo Description
            </label>
            <Textarea
              placeholder="Paste prescription text here or describe a prescription photo. Include medication names, dosages, frequencies, and any special instructions..."
              value={prescriptionText}
              onChange={(e) => setPrescriptionText(e.target.value)}
              rows={6}
              className="resize-none"
              data-testid="input-prescription-text"
            />
          </div>

          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isNewUser}
                onChange={(e) => setIsNewUser(e.target.checked)}
                className="rounded border-gray-300 text-primary focus:ring-primary"
                data-testid="checkbox-new-user"
              />
              <span className="text-sm">New patient (no existing physician)</span>
            </label>
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={analyzePrescriptionMutation.isPending || !prescriptionText.trim()}
            className="w-full"
            data-testid="button-analyze-prescription"
          >
            {analyzePrescriptionMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Analyzing with AWS Comprehend Medical...
              </>
            ) : (
              <>
                <i className="fas fa-search mr-2"></i>
                Analyze Prescription
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {analysisResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Analysis Results</span>
              <Badge variant={getRiskBadgeVariant(analysisResult.analysis.riskLevel)}>
                {analysisResult.analysis.riskLevel.toUpperCase()} RISK
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="medications" className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="medications">Medications</TabsTrigger>
                <TabsTrigger value="conditions">Conditions</TabsTrigger>
                <TabsTrigger value="interactions">Interactions</TabsTrigger>
                <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
                <TabsTrigger value="phi">Privacy</TabsTrigger>
                <TabsTrigger value="next-steps">Next Steps</TabsTrigger>
              </TabsList>

              <TabsContent value="medications" className="space-y-4">
                <h3 className="text-lg font-semibold">
                  Medications Detected ({analysisResult.analysis.medications.length})
                </h3>
                {analysisResult.analysis.medications.map((med, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg">{med.name}</h4>
                        <Badge variant="outline">
                          {Math.round(med.confidence * 100)}% confidence
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        {med.dosage && (
                          <div>
                            <span className="font-medium">Dosage:</span> {med.dosage}
                          </div>
                        )}
                        {med.frequency && (
                          <div>
                            <span className="font-medium">Frequency:</span> {med.frequency}
                          </div>
                        )}
                        {med.duration && (
                          <div>
                            <span className="font-medium">Duration:</span> {med.duration}
                          </div>
                        )}
                        {med.route && (
                          <div>
                            <span className="font-medium">Route:</span> {med.route}
                          </div>
                        )}
                        {med.strength && (
                          <div>
                            <span className="font-medium">Strength:</span> {med.strength}
                          </div>
                        )}
                        {med.form && (
                          <div>
                            <span className="font-medium">Form:</span> {med.form}
                          </div>
                        )}
                      </div>

                      {med.rxNormCodes && med.rxNormCodes.length > 0 && (
                        <div>
                          <span className="font-medium text-sm">RxNorm Codes:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {med.rxNormCodes.map((code, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {code}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {med.warnings && med.warnings.length > 0 && (
                        <Alert>
                          <i className="fas fa-exclamation-triangle"></i>
                          <AlertDescription>
                            <strong>Warnings:</strong>
                            <ul className="list-disc list-inside mt-1">
                              {med.warnings.map((warning, idx) => (
                                <li key={idx}>{warning}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="conditions" className="space-y-4">
                <h3 className="text-lg font-semibold">
                  Medical Conditions ({analysisResult.analysis.conditions.length})
                </h3>
                {analysisResult.analysis.conditions.map((condition, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">{condition.name}</h4>
                      <Badge variant="outline">
                        {Math.round(condition.confidence * 100)}% confidence
                      </Badge>
                    </div>
                    {condition.icd10Codes && condition.icd10Codes.length > 0 && (
                      <div className="mt-2">
                        <span className="font-medium text-sm">ICD-10 Codes:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {condition.icd10Codes.map((code, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {code}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="interactions" className="space-y-4">
                <h3 className="text-lg font-semibold">Drug Interactions</h3>
                {analysisResult.drugInteractions && analysisResult.drugInteractions.length > 0 ? (
                  analysisResult.drugInteractions.map((interaction, index) => (
                    <Alert key={index}>
                      <i className="fas fa-exclamation-triangle"></i>
                      <AlertDescription>
                        <div className="flex items-center justify-between mb-2">
                          <strong>{interaction.drug1} + {interaction.drug2}</strong>
                          <Badge variant={getSeverityBadgeVariant(interaction.severity)}>
                            {interaction.severity.toUpperCase()}
                          </Badge>
                        </div>
                        <p>{interaction.description}</p>
                      </AlertDescription>
                    </Alert>
                  ))
                ) : (
                  <p className="text-gray-600">No significant drug interactions detected.</p>
                )}

                {analysisResult.riskAssessment && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-2">Risk Assessment</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Polypharmacy (5+ medications):</span>
                        <Badge variant={analysisResult.riskAssessment.polypharmacy ? "destructive" : "secondary"}>
                          {analysisResult.riskAssessment.polypharmacy ? "YES" : "NO"}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>High-risk combination:</span>
                        <Badge variant={analysisResult.riskAssessment.highRiskCombination ? "destructive" : "secondary"}>
                          {analysisResult.riskAssessment.highRiskCombination ? "YES" : "NO"}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Requires immediate review:</span>
                        <Badge variant={analysisResult.riskAssessment.requiresImmediateReview ? "destructive" : "secondary"}>
                          {analysisResult.riskAssessment.requiresImmediateReview ? "YES" : "NO"}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="recommendations" className="space-y-4">
                <h3 className="text-lg font-semibold">Clinical Recommendations</h3>
                <div className="space-y-2">
                  {analysisResult.analysis.recommendations.map((rec, index) => (
                    <Alert key={index}>
                      <i className="fas fa-info-circle"></i>
                      <AlertDescription>{rec}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="phi" className="space-y-4">
                <h3 className="text-lg font-semibold">Protected Health Information</h3>
                {analysisResult.analysis.protectedHealthInfo.length > 0 ? (
                  <Alert>
                    <i className="fas fa-shield-alt"></i>
                    <AlertDescription>
                      <strong>PHI Detected:</strong> The following protected information was identified:
                      <ul className="list-disc list-inside mt-2">
                        {analysisResult.analysis.protectedHealthInfo.map((phi, index) => (
                          <li key={index}>
                            <span className="font-medium">{phi.type}:</span> {phi.text} 
                            <span className="text-sm text-gray-500"> ({Math.round(phi.confidence * 100)}% confidence)</span>
                          </li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                ) : (
                  <p className="text-gray-600">No protected health information detected in the prescription text.</p>
                )}
              </TabsContent>

              <TabsContent value="next-steps" className="space-y-4">
                <h3 className="text-lg font-semibold">Next Steps</h3>
                
                {analysisResult.nextSteps && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-2">Consultation Recommendations</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Consultation Priority:</span>
                        <Badge variant={analysisResult.nextSteps.consultation === 'immediate' ? "destructive" : "default"}>
                          {analysisResult.nextSteps.consultation.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Recommended Specialist:</span>
                        <span className="font-medium">{analysisResult.nextSteps.consultationType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Estimated Cost:</span>
                        <span className="font-medium">${analysisResult.nextSteps.estimatedCost}</span>
                      </div>
                    </div>
                  </Card>
                )}

                {analysisResult.existingMedications !== undefined && (
                  <Card className="p-4">
                    <h4 className="font-semibold mb-2">Current Medication Profile</h4>
                    <p className="text-sm">
                      You currently have <strong>{analysisResult.existingMedications}</strong> active medications.
                      This analysis considered potential interactions with your existing prescriptions.
                    </p>
                  </Card>
                )}

                <Alert>
                  <i className="fas fa-stethoscope"></i>
                  <AlertDescription>
                    <strong>Important:</strong> This analysis is for informational purposes only. 
                    Always consult with your healthcare provider before making any changes to your medications.
                  </AlertDescription>
                </Alert>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}