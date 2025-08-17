import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface AssessmentQuestion {
  id: string;
  text: string;
  options: { value: number; label: string }[];
}

interface PCPTSD5AssessmentProps {
  questions: AssessmentQuestion[];
  responses: Record<string, number>;
  onUpdateResponse: (questionId: string, value: number) => void;
}

export default function PCPTSD5Assessment({ questions, responses, onUpdateResponse }: PCPTSD5AssessmentProps) {
  if (questions.length === 0) {
    return <div>Loading questions...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <p className="text-blue-800 text-sm">
          <strong>Instructions:</strong> In your life, have you ever had any experience that was so frightening, 
          horrible, or upsetting that, in the past month, you...
        </p>
      </div>

      {questions.map((question, index) => (
        <div key={question.id} className="p-4 border border-gray-200 rounded-lg">
          <div className="mb-4">
            <p className="font-medium text-gray-900">
              {index + 1}. {question.text}
            </p>
          </div>
          
          <RadioGroup
            value={responses[question.id]?.toString() || ""}
            onValueChange={(value) => onUpdateResponse(question.id, parseInt(value))}
            data-testid={`question-${question.id}`}
          >
            {question.options.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <RadioGroupItem 
                  value={option.value.toString()} 
                  id={`${question.id}-${option.value}`}
                />
                <Label 
                  htmlFor={`${question.id}-${option.value}`}
                  className="text-gray-700 cursor-pointer flex-1"
                >
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>
      ))}
    </div>
  );
}
