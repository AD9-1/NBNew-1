import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import PHQ9Assessment from "./PHQ9Assessment";
import GAD7Assessment from "./GAD7Assessment";
import PCPTSD5Assessment from "./PCPTSD5Assessment";
import BDI2Assessment from "./BDI2Assessment";

interface AssessmentModalProps {
  assessmentType: string;
  onClose: () => void;
}

export default function AssessmentModal({ assessmentType, onClose }: AssessmentModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['/api/assessments/questions', assessmentType],
    retry: false,
  });

  const submitAssessmentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/assessments', {
        type: assessmentType,
        responses,
      });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/assessments'] });
      toast({
        title: "Assessment Completed",
        description: `Your ${assessmentType} assessment has been saved. Risk level: ${data.result.riskLevel}`,
      });
      onClose();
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
      toast({
        title: "Error",
        description: "Failed to submit assessment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateResponse = (questionId: string, value: number) => {
    setResponses(prev => ({ ...prev, [questionId]: value }));
  };

  const getAssessmentComponent = () => {
    const props = {
      questions,
      responses,
      onUpdateResponse: updateResponse,
      currentQuestion,
      onNext: () => setCurrentQuestion(prev => prev + 1),
      onPrevious: () => setCurrentQuestion(prev => prev - 1),
    };

    switch (assessmentType.toLowerCase()) {
      case 'phq-9':
        return <PHQ9Assessment {...props} />;
      case 'gad-7':
        return <GAD7Assessment {...props} />;
      case 'pc-ptsd-5':
        return <PCPTSD5Assessment {...props} />;
      case 'bdi-ii':
        return <BDI2Assessment {...props} />;
      default:
        return <div>Assessment type not supported</div>;
    }
  };

  const getAssessmentTitle = () => {
    switch (assessmentType.toLowerCase()) {
      case 'phq-9':
        return 'PHQ-9 Depression Assessment';
      case 'gad-7':
        return 'GAD-7 Anxiety Assessment';
      case 'pc-ptsd-5':
        return 'PC-PTSD-5 Trauma Assessment';
      case 'bdi-ii':
        return 'BDI-II Depression Assessment';
      default:
        return 'Mental Health Assessment';
    }
  };

  const isComplete = questions.length > 0 && Object.keys(responses).length === questions.length;
  const progress = questions.length > 0 ? (Object.keys(responses).length / questions.length) * 100 : 0;

  if (isLoading) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getAssessmentTitle()}</DialogTitle>
          <p className="text-sm text-gray-500">
            Over the last 2 weeks, how often have you been bothered by the following problems?
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Indicator */}
          <div>
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span data-testid="assessment-progress">
                {Object.keys(responses).length} of {questions.length} questions
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
                data-testid="progress-bar"
              ></div>
            </div>
          </div>

          {/* Assessment Component */}
          {getAssessmentComponent()}

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="button-cancel-assessment"
            >
              Cancel
            </Button>
            <Button
              onClick={() => submitAssessmentMutation.mutate()}
              disabled={!isComplete || submitAssessmentMutation.isPending}
              className="flex-1 bg-primary hover:bg-teal-700 text-white"
              data-testid="button-submit-assessment"
            >
              {submitAssessmentMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : null}
              Complete Assessment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
