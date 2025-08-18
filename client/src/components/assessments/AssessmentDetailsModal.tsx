import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MeditationRecommendations from "@/components/meditation/MeditationRecommendations";
import CrisisInterventionModal from "@/components/crisis/CrisisInterventionModal";
import { useAuth } from "@/hooks/useAuth";
import type { Assessment } from "@shared/schema";

interface AssessmentDetailsModalProps {
  assessment: Assessment;
  onClose: () => void;
}

export default function AssessmentDetailsModal({ assessment, onClose }: AssessmentDetailsModalProps) {
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const { user } = useAuth();

  const requiresCrisisIntervention = () => {
    const { type, score } = assessment;
    switch (type.toLowerCase()) {
      case 'phq-9':
        return score >= 10; // Moderate and above
      case 'gad-7':
        return score >= 10; // Moderate and above
      case 'pc-ptsd-5':
        return score >= 3; // Positive screen
      case 'bdi-ii':
        return score >= 20; // Moderate and above
      default:
        return false;
    }
  };

  useEffect(() => {
    if (requiresCrisisIntervention()) {
      setShowCrisisModal(true);
    }
  }, [assessment]);
  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "high": return "bg-red-100 text-red-800";
      case "moderate": return "bg-yellow-100 text-yellow-800";
      case "mild": return "bg-blue-100 text-blue-800";
      default: return "bg-green-100 text-green-800";
    }
  };

  const getScoreInterpretation = (type: string, score: number) => {
    switch (type.toLowerCase()) {
      case 'phq-9':
        if (score >= 0 && score <= 4) return { level: 'Minimal', description: 'Minimal depression symptoms', meditationRole: 'Daily mindfulness practice for wellness' };
        if (score >= 5 && score <= 9) return { level: 'Mild', description: 'Mild depression symptoms', meditationRole: 'MBCT as prevention & mood regulation' };
        if (score >= 10 && score <= 14) return { level: 'Moderate', description: 'Moderate depression symptoms', meditationRole: 'MBCT to enhance therapy outcomes' };
        if (score >= 15 && score <= 19) return { level: 'Moderately Severe', description: 'Moderately severe depression symptoms', meditationRole: 'Adjunct only' };
        if (score >= 20 && score <= 27) return { level: 'Severe', description: 'Severe depression symptoms', meditationRole: 'Supportive only, not standalone' };
        return { level: 'Severe', description: 'Severe depression symptoms', meditationRole: 'Supportive only, not standalone' };
      
      case 'gad-7':
        if (score >= 0 && score <= 4) return { level: 'Minimal', description: 'Minimal anxiety symptoms', meditationRole: 'General mindfulness, relaxation' };
        if (score >= 5 && score <= 9) return { level: 'Mild', description: 'Mild anxiety symptoms', meditationRole: 'MBSR highly effective' };
        if (score >= 10 && score <= 14) return { level: 'Moderate', description: 'Moderate anxiety symptoms', meditationRole: 'MBSR as adjunct' };
        if (score >= 15 && score <= 21) return { level: 'Severe', description: 'Severe anxiety symptoms', meditationRole: 'Adjunct only' };
        return { level: 'Severe', description: 'Severe anxiety symptoms', meditationRole: 'Adjunct only' };
      
      case 'pc-ptsd-5':
        if (score >= 0 && score <= 2) return { level: 'Negative', description: 'Low risk for PTSD', meditationRole: 'General mindfulness for stress' };
        if (score >= 3) return { level: 'Positive Screen', description: 'Positive screen for PTSD, further evaluation recommended', meditationRole: 'Trauma-sensitive mindfulness as adjunct (never standalone)' };
        return { level: 'Positive Screen', description: 'Positive screen for PTSD, further evaluation recommended', meditationRole: 'Trauma-sensitive mindfulness as adjunct (never standalone)' };
      
      case 'bdi-ii':
        if (score >= 0 && score <= 13) return { level: 'Minimal', description: 'Minimal depression symptoms', meditationRole: 'Wellness meditation' };
        if (score >= 14 && score <= 19) return { level: 'Mild', description: 'Mild depression symptoms', meditationRole: 'MBCT helpful' };
        if (score >= 20 && score <= 28) return { level: 'Moderate', description: 'Moderate depression symptoms', meditationRole: 'MBCT as relapse prevention' };
        if (score >= 29 && score <= 63) return { level: 'Severe', description: 'Severe depression symptoms', meditationRole: 'Supportive only' };
        return { level: 'Severe', description: 'Severe depression symptoms', meditationRole: 'Supportive only' };
      
      default:
        return { level: 'Unknown', description: 'Score interpretation not available', meditationRole: 'Consult with healthcare provider' };
    }
  };

  const getAssessmentName = (type: string) => {
    switch (type.toLowerCase()) {
      case 'phq-9': return 'Patient Health Questionnaire-9';
      case 'gad-7': return 'Generalized Anxiety Disorder-7';
      case 'pc-ptsd-5': return 'Primary Care PTSD Screen';
      case 'bdi-ii': return 'Beck Depression Inventory-II';
      default: return type;
    }
  };

  const getClinicialRecommendations = (type: string, score: number, level: string) => {
    const recommendations = [];
    
    switch (type.toLowerCase()) {
      case 'phq-9':
        if (score >= 15) {
          recommendations.push("Consider immediate psychiatric evaluation");
          recommendations.push("Monitor for suicidal ideation");
        }
        if (score >= 10) {
          recommendations.push("Consider psychotherapy and/or medication");
          recommendations.push("Regular follow-up appointments recommended");
        }
        if (score >= 5) {
          recommendations.push("Lifestyle interventions and counseling may be beneficial");
        }
        break;
      
      case 'gad-7':
        if (score >= 15) {
          recommendations.push("Consider specialized anxiety treatment");
          recommendations.push("May require medication management");
        }
        if (score >= 10) {
          recommendations.push("Cognitive behavioral therapy recommended");
          recommendations.push("Consider relaxation techniques and stress management");
        }
        if (score >= 5) {
          recommendations.push("Mindfulness-based stress reduction (MBSR) highly effective");
        }
        break;
      
      case 'pc-ptsd-5':
        if (score >= 3) {
          recommendations.push("Full PTSD clinical assessment recommended");
          recommendations.push("Refer to trauma-informed mental health specialist");
          recommendations.push("Consider trauma-focused therapies (EMDR, CPT, PE)");
          recommendations.push("Use only trauma-sensitive mindfulness approaches");
        }
        break;
      
      case 'bdi-ii':
        if (score >= 29) {
          recommendations.push("Immediate psychiatric evaluation recommended");
          recommendations.push("Monitor for self-harm risk");
        }
        if (score >= 20) {
          recommendations.push("Consider antidepressant medication");
          recommendations.push("Structured psychotherapy recommended");
        }
        if (score >= 14) {
          recommendations.push("Mindfulness-Based Cognitive Therapy (MBCT) helpful");
        }
        break;
    }
    
    if (recommendations.length === 0) {
      recommendations.push("Continue current wellness practices");
      recommendations.push("Regular mental health check-ins beneficial");
    }
    
    return recommendations.map((rec, index) => (
      <p key={index}>• {rec}</p>
    ));
  };

  const interpretation = getScoreInterpretation(assessment.type, assessment.score);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{assessment.type.toUpperCase()} Assessment Results</span>
            <Badge className={getRiskLevelColor(assessment.riskLevel)}>
              {assessment.riskLevel} Risk
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Assessment Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Assessment Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Assessment Type</p>
                  <p className="font-medium">{getAssessmentName(assessment.type)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Completed On</p>
                  <p className="font-medium">
                    {assessment.completedAt ? new Date(assessment.completedAt).toLocaleDateString() : 'No date'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Score</p>
                  <p className="font-medium text-2xl">{assessment.score}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Risk Level</p>
                  <Badge className={getRiskLevelColor(assessment.riskLevel)}>
                    {assessment.riskLevel}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Score Interpretation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Score Interpretation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="font-medium text-blue-900">{interpretation.level}</p>
                <p className="text-blue-800 text-sm mt-1">{interpretation.description}</p>
              </div>
              
              {/* Meditation & Mindfulness Recommendations */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <i className="fas fa-leaf text-green-600 mr-2"></i>
                  <p className="font-medium text-green-900">Role of Mindfulness/Meditation</p>
                </div>
                <p className="text-green-800 text-sm">{interpretation.meditationRole}</p>
              </div>

              {/* Clinical Notes */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-center mb-2">
                  <i className="fas fa-info-circle text-amber-600 mr-2"></i>
                  <p className="font-medium text-amber-900">Clinical Recommendations</p>
                </div>
                <div className="text-amber-800 text-sm space-y-1">
                  {getClinicialRecommendations(assessment.type, assessment.score, interpretation.level)}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Meditation Recommendations - Only show for low risk cases */}
          {!requiresCrisisIntervention() && (
            <MeditationRecommendations 
              assessmentType={assessment.type}
              score={assessment.score}
              severityLevel={interpretation.level}
            />
          )}

          {/* Crisis Warning for High-Risk Cases */}
          {requiresCrisisIntervention() && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <i className="fas fa-exclamation-triangle text-red-600 mr-3 text-xl"></i>
                  <div>
                    <h3 className="font-bold text-red-900">Professional Intervention Required</h3>
                    <p className="text-red-800 text-sm">Your assessment score indicates the need for immediate professional care.</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Button 
                    className="w-full bg-red-600 hover:bg-red-700"
                    onClick={() => setShowCrisisModal(true)}
                    data-testid="button-crisis-intervention"
                  >
                    <i className="fas fa-phone mr-2"></i>
                    Get Professional Help Now
                  </Button>
                  
                  <div className="text-center">
                    <p className="text-xs text-red-700">
                      <strong>We cannot provide treatment solutions through this platform for your current severity level.</strong><br />
                      Professional clinical intervention is required for your safety and effective treatment.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Detailed Responses */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Your Responses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {assessment.responses && typeof assessment.responses === 'object' ? (
                  Object.entries(assessment.responses as Record<string, number>).map(([questionId, response], index) => (
                    <div key={questionId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-600">Question {index + 1}</span>
                      <span className="font-medium">{response}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">Response details not available</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {assessment.riskLevel === 'high' && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <p className="text-red-800 font-medium">High Risk Detected</p>
                    <p className="text-red-700 text-sm mt-1">
                      Please consider speaking with a mental health professional or healthcare provider about these results.
                    </p>
                  </div>
                )}
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800 font-medium">General Recommendations</p>
                  <ul className="text-green-700 text-sm mt-2 space-y-1">
                    <li>• Continue regular self-assessment and monitoring</li>
                    <li>• Practice stress management techniques</li>
                    <li>• Maintain a healthy lifestyle with regular exercise</li>
                    <li>• Consider speaking with a counselor or therapist</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={onClose}>Close</Button>
        </div>

        {/* Crisis Intervention Modal */}
        <CrisisInterventionModal 
          isOpen={showCrisisModal}
          onClose={() => setShowCrisisModal(false)}
          assessmentType={assessment.type}
          score={assessment.score}
          severityLevel={interpretation.level}
          hasExistingPhysician={user?.hasExistingPhysician || false}
        />
      </DialogContent>
    </Dialog>
  );
}