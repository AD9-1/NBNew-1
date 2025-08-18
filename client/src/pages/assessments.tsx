import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AssessmentModal from "@/components/assessments/AssessmentModal";
import AssessmentDetailsModal from "@/components/assessments/AssessmentDetailsModal";
import { useAuth } from "@/hooks/useAuth";
import type { Assessment } from "@shared/schema";

export default function Assessments() {
  const { user } = useAuth();
  const [selectedAssessment, setSelectedAssessment] = useState<string | null>(null);
  const [viewingAssessment, setViewingAssessment] = useState<Assessment | null>(null);

  const { data: assessments = [], isLoading } = useQuery<Assessment[]>({
    queryKey: ['/api/assessments'],
    retry: false,
  });

  const assessmentTypes = [
    {
      id: "phq-9",
      name: "PHQ-9",
      fullName: "Patient Health Questionnaire-9",
      description: "Depression screening questionnaire",
      duration: "5-10 minutes",
      icon: "fas fa-heart",
      color: "bg-blue-100 text-blue-700 border-blue-200",
    },
    {
      id: "gad-7", 
      name: "GAD-7",
      fullName: "Generalized Anxiety Disorder-7",
      description: "Anxiety screening questionnaire",
      duration: "5-10 minutes", 
      icon: "fas fa-cloud",
      color: "bg-purple-100 text-purple-700 border-purple-200",
    },
    {
      id: "pc-ptsd-5",
      name: "PC-PTSD-5",
      fullName: "Primary Care PTSD Screen",
      description: "PTSD screening for veterans and trauma survivors",
      duration: "3-5 minutes",
      icon: "fas fa-shield-alt", 
      color: "bg-green-100 text-green-700 border-green-200",
    },
    {
      id: "bdi-ii",
      name: "BDI-II",
      fullName: "Beck Depression Inventory-II",
      description: "Comprehensive depression assessment",
      duration: "10-15 minutes",
      icon: "fas fa-sun",
      color: "bg-yellow-100 text-yellow-700 border-yellow-200",
    },
  ];

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "high": return "bg-red-100 text-red-800";
      case "moderate": return "bg-yellow-100 text-yellow-800";
      case "mild": return "bg-blue-100 text-blue-800";
      default: return "bg-green-100 text-green-800";
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 min-h-full pb-20 md:pb-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Mental Health Assessments</h1>
        <p className="text-gray-600">
          Complete standardized screenings to track your mental health progress
        </p>
      </div>

      {/* Assessment Types Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {assessmentTypes.map((assessment) => (
          <Card key={assessment.id} className="hover:shadow-md transition-shadow border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${assessment.color}`}>
                    <i className={`${assessment.icon} text-xl`}></i>
                  </div>
                  <div>
                    <CardTitle className="text-lg">{assessment.name}</CardTitle>
                    <p className="text-sm text-gray-500">{assessment.fullName}</p>
                  </div>
                </div>
                <Badge variant="outline" className="text-xs">
                  {assessment.duration}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">{assessment.description}</p>
              <Button
                onClick={() => setSelectedAssessment(assessment.id)}
                className="w-full bg-primary hover:bg-teal-700 text-white"
                data-testid={`button-start-${assessment.id}`}
              >
                Start Assessment
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Assessment History */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment History</CardTitle>
        </CardHeader>
        <CardContent>
          {assessments && assessments.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-clipboard-list text-gray-400 text-xl"></i>
              </div>
              <p className="text-gray-500 mb-4">No assessments completed yet</p>
              <p className="text-sm text-gray-400">
                Complete your first assessment to start tracking your mental health progress
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {assessments?.map((assessment) => (
                <div
                  key={assessment.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                  data-testid={`assessment-history-${assessment.id}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <i className="fas fa-clipboard-check text-gray-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{assessment.type}</p>
                      <p className="text-sm text-gray-500">
                        {assessment.completedAt ? new Date(assessment.completedAt).toLocaleDateString() : 'No date'} • Score: {assessment.score}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className={getRiskLevelColor(assessment.riskLevel)}>
                      {assessment.riskLevel}
                    </Badge>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setViewingAssessment(assessment)}
                      data-testid={`button-view-${assessment.id}`}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assessment Modal */}
      {selectedAssessment && (
        <AssessmentModal
          assessmentType={selectedAssessment}
          onClose={() => setSelectedAssessment(null)}
        />
      )}

      {/* Assessment Details Modal */}
      {viewingAssessment && (
        <AssessmentDetailsModal
          assessment={viewingAssessment}
          onClose={() => setViewingAssessment(null)}
        />
      )}
    </div>
  );
}
