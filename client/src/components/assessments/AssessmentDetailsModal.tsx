import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Assessment } from "@shared/schema";

interface AssessmentDetailsModalProps {
  assessment: Assessment;
  onClose: () => void;
}

export default function AssessmentDetailsModal({ assessment, onClose }: AssessmentDetailsModalProps) {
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
        if (score <= 4) return { level: 'Minimal', description: 'Minimal depression symptoms' };
        if (score <= 9) return { level: 'Mild', description: 'Mild depression symptoms' };
        if (score <= 14) return { level: 'Moderate', description: 'Moderate depression symptoms' };
        if (score <= 19) return { level: 'Moderately Severe', description: 'Moderately severe depression symptoms' };
        return { level: 'Severe', description: 'Severe depression symptoms' };
      
      case 'gad-7':
        if (score <= 4) return { level: 'Minimal', description: 'Minimal anxiety symptoms' };
        if (score <= 9) return { level: 'Mild', description: 'Mild anxiety symptoms' };
        if (score <= 14) return { level: 'Moderate', description: 'Moderate anxiety symptoms' };
        return { level: 'Severe', description: 'Severe anxiety symptoms' };
      
      case 'pc-ptsd-5':
        if (score <= 2) return { level: 'Low Risk', description: 'Low risk for PTSD' };
        return { level: 'Positive Screen', description: 'Positive screen for PTSD, further evaluation recommended' };
      
      case 'bdi-ii':
        if (score <= 13) return { level: 'Minimal', description: 'Minimal depression symptoms' };
        if (score <= 19) return { level: 'Mild', description: 'Mild depression symptoms' };
        if (score <= 28) return { level: 'Moderate', description: 'Moderate depression symptoms' };
        return { level: 'Severe', description: 'Severe depression symptoms' };
      
      default:
        return { level: 'Unknown', description: 'Score interpretation not available' };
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
            <CardContent>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="font-medium text-blue-900">{interpretation.level}</p>
                <p className="text-blue-800 text-sm mt-1">{interpretation.description}</p>
              </div>
            </CardContent>
          </Card>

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
      </DialogContent>
    </Dialog>
  );
}