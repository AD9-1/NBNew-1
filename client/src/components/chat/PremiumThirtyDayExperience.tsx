import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface PremiumQuestion {
  question: string;
  type: "choice" | "yes_no" | "text";
  choices?: string[];
  day: number;
  questionNumber: number;
  isComplete?: boolean;
}

interface PremiumProgress {
  currentDay: number;
  currentQuestion: number;
  totalDaysCompleted: number;
  weeklyReflectionsCompleted: number;
  monthlyReflectionCompleted: boolean;
  totalExercisesCompleted: number;
  wearableIntegrationActive: boolean;
}

interface ExerciseOffered {
  type: string;
  description: string;
  duration: number;
}

interface PremiumChatResponse {
  botMessage: string;
  isComplete: boolean;
  exerciseOffered?: ExerciseOffered;
  aiTip?: string;
  nextQuestion?: {
    question: string;
    type: "choice" | "yes_no" | "text";
    choices?: string[];
    questionNumber: number;
  };
  weeklyReflection?: boolean;
  monthlyReflection?: boolean;
  wearableInsight?: string;
}

export default function PremiumThirtyDayExperience() {
  const { toast } = useToast();
  const [progress, setProgress] = useState<PremiumProgress | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<PremiumQuestion | null>(null);
  const [needsInitialization, setNeedsInitialization] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isResponding, setIsResponding] = useState(false);
  const [botMessage, setBotMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const [exerciseActive, setExerciseActive] = useState(false);
  const [currentExercise, setCurrentExercise] = useState<ExerciseOffered | null>(null);
  const [aiTip, setAiTip] = useState<string | null>(null);
  const [wearableInsight, setWearableInsight] = useState<string | null>(null);
  const [exerciseProgress, setExerciseProgress] = useState(0);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest("GET", "/api/chat/premium-thirty-day/progress");
      const data = await response.json();
      
      if (data.needsInitialization) {
        setNeedsInitialization(true);
        setIsLoading(false);
        return;
      }

      setProgress(data);
      await loadTodayQuestion();
    } catch (error) {
      console.error("Error loading premium progress:", error);
      toast({
        title: "Error",
        description: "Failed to load your wellness journey. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadTodayQuestion = async () => {
    try {
      const response = await apiRequest("GET", "/api/chat/premium-thirty-day/question");
      const data = await response.json();
      
      if (data.completed) {
        setCompleted(true);
        setBotMessage("🎉 Congratulations! You've completed your premium 30-day wellness journey! You now have access to unlimited AI chat and advanced insights.");
        return;
      }

      setCurrentQuestion(data);
    } catch (error) {
      console.error("Error loading premium question:", error);
    }
  };

  const initializePremiumExperience = async () => {
    try {
      setIsLoading(true);
      await apiRequest("POST", "/api/chat/premium-thirty-day/initialize");
      setNeedsInitialization(false);
      await loadProgress();
      setBotMessage("Welcome to your premium 30-day wellness journey! ✨ You'll receive personalized AI guidance, wearable insights, and interactive exercises. Let's begin!");
    } catch (error) {
      console.error("Error initializing premium experience:", error);
      toast({
        title: "Error",
        description: "Failed to initialize your premium journey. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const submitResponseMutation = useMutation({
    mutationFn: async (responseValue: string) => {
      if (!currentQuestion) throw new Error("No current question");

      const response = await apiRequest("POST", "/api/chat/premium-thirty-day/response", {
        dayNumber: currentQuestion.day,
        questionNumber: currentQuestion.questionNumber,
        question: currentQuestion.question,
        response: responseValue,
        exerciseRequested: false
      });

      return response.json();
    },
    onSuccess: (data: PremiumChatResponse) => {
      setBotMessage(data.botMessage);
      
      if (data.exerciseOffered) {
        setCurrentExercise(data.exerciseOffered);
      }
      
      if (data.aiTip) {
        setAiTip(data.aiTip);
      }
      
      if (data.wearableInsight) {
        setWearableInsight(data.wearableInsight);
      }
      
      if (data.isComplete) {
        setCompleted(true);
        setCurrentQuestion(null);
      } else if (data.nextQuestion) {
        // Move to next question
        setTimeout(() => {
          setCurrentQuestion({
            question: data.nextQuestion!.question,
            type: data.nextQuestion!.type,
            choices: data.nextQuestion!.choices,
            day: currentQuestion!.day,
            questionNumber: data.nextQuestion!.questionNumber
          });
          setBotMessage("");
          setAiTip(null);
          setWearableInsight(null);
        }, 2000);
      } else {
        // Load progress for next day
        setTimeout(async () => {
          await loadProgress();
          await loadTodayQuestion();
          setBotMessage("");
          setAiTip(null);
          setWearableInsight(null);
        }, 2000);
      }
    },
    onError: (error) => {
      console.error("Error submitting response:", error);
      toast({
        title: "Error",
        description: "Failed to submit response. Please try again.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsResponding(false);
    }
  });

  const handleResponse = (value: string) => {
    setIsResponding(true);
    submitResponseMutation.mutate(value);
  };

  const startExercise = () => {
    if (!currentExercise) return;
    
    setExerciseActive(true);
    setExerciseProgress(0);
    
    // Simulate exercise progress
    const duration = currentExercise.duration * 60; // Convert to seconds
    const interval = setInterval(() => {
      setExerciseProgress(prev => {
        const next = prev + (100 / duration);
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setExerciseActive(false);
            setCurrentExercise(null);
            setExerciseProgress(0);
            toast({
              title: "Exercise Complete! 🌟",
              description: "Great job completing your wellness exercise!",
              variant: "default",
            });
          }, 500);
          return 100;
        }
        return next;
      });
    }, 1000);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your premium wellness journey...</p>
        </div>
      </div>
    );
  }

  if (needsInitialization) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-center">Welcome to Premium! ✨</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">
            Ready to start your enhanced 30-day wellness journey with AI guidance, 
            wearable insights, and personalized exercises?
          </p>
          <Button 
            onClick={initializePremiumExperience}
            className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            data-testid="button-initialize-premium"
          >
            <i className="fas fa-rocket mr-2"></i>
            Start Premium Journey
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (completed) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="text-center py-8">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold mb-4">Journey Complete!</h2>
          <p className="text-gray-600 mb-6">
            Congratulations on completing your 30-day premium wellness journey! 
            You now have unlimited access to all our AI features and insights.
          </p>
          <Button 
            onClick={() => window.location.href = '/chat'}
            className="bg-gradient-to-r from-green-600 to-teal-600"
            data-testid="button-continue-premium-chat"
          >
            <i className="fas fa-comments mr-2"></i>
            Continue with Unlimited Chat
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (exerciseActive && currentExercise) {
    return (
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-center">
            {currentExercise.type === "breathing" ? "🫁 Breathing Exercise" : 
             currentExercise.type === "mindfulness" ? "🧘‍♀️ Mindfulness Session" :
             "💪 Relaxation Exercise"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-gray-600">{currentExercise.description}</p>
          <div className="space-y-2">
            <Progress value={exerciseProgress} className="w-full" />
            <p className="text-sm text-gray-500">
              {Math.round(exerciseProgress)}% Complete
            </p>
          </div>
          {currentExercise.type === "breathing" && (
            <div className="text-center">
              <div className="text-4xl animate-pulse">💨</div>
              <p className="text-sm text-gray-500 mt-2">
                Breathe in... hold... breathe out...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-4">
      {/* Progress Header */}
      {progress && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <i className="fas fa-star text-yellow-500"></i>
                  Premium Journey
                  <Badge variant="outline">Day {progress.currentDay}/30</Badge>
                </CardTitle>
              </div>
              <div className="text-right text-sm text-gray-500">
                <p>{progress.totalDaysCompleted} days completed</p>
                <p>{progress.totalExercisesCompleted} exercises done</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={(progress.totalDaysCompleted / 30) * 100} className="w-full" />
            {progress.wearableIntegrationActive && (
              <div className="flex items-center mt-2 text-sm text-green-600">
                <i className="fas fa-heart-pulse mr-2"></i>
                Wearable data integration active
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Chat Interface */}
      <Card>
        <CardContent className="p-6">
          {/* Bot Message */}
          {botMessage && (
            <div className="flex items-start space-x-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
                <i className="fas fa-sparkles text-sm"></i>
              </div>
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4 max-w-md">
                <p className="text-gray-800">{botMessage}</p>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>
          )}

          {/* AI Tip */}
          {aiTip && (
            <div className="mb-4 p-3 bg-blue-50 border-l-4 border-blue-400 rounded">
              <div className="flex items-center">
                <i className="fas fa-lightbulb text-blue-500 mr-2"></i>
                <span className="font-semibold text-blue-700">AI Tip:</span>
              </div>
              <p className="text-blue-700 text-sm mt-1">{aiTip}</p>
            </div>
          )}

          {/* Wearable Insight */}
          {wearableInsight && (
            <div className="mb-4 p-3 bg-green-50 border-l-4 border-green-400 rounded">
              <div className="flex items-center">
                <i className="fas fa-heart-pulse text-green-500 mr-2"></i>
                <span className="font-semibold text-green-700">Wearable Insight:</span>
              </div>
              <p className="text-green-700 text-sm mt-1">{wearableInsight}</p>
            </div>
          )}

          {/* Current Question */}
          {currentQuestion && !isResponding && (
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-sparkles text-sm"></i>
                </div>
                <div className="flex-1">
                  <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-4">
                    <p className="font-medium text-gray-800 mb-3">
                      {currentQuestion.question}
                    </p>
                    
                    {currentQuestion.type === "choice" && currentQuestion.choices && (
                      <div className="space-y-2">
                        {currentQuestion.choices.map((choice, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            onClick={() => handleResponse(choice)}
                            className="w-full text-left justify-start bg-white hover:bg-purple-50"
                            data-testid={`button-choice-${index}`}
                          >
                            {choice}
                          </Button>
                        ))}
                      </div>
                    )}
                    
                    {currentQuestion.type === "yes_no" && (
                      <div className="flex space-x-3">
                        <Button
                          onClick={() => handleResponse("Yes")}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          data-testid="button-yes"
                        >
                          Yes
                        </Button>
                        <Button
                          onClick={() => handleResponse("No")}
                          variant="outline"
                          className="flex-1"
                          data-testid="button-no"
                        >
                          No
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Exercise Offer */}
          {currentExercise && !exerciseActive && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-yellow-800">
                    {currentExercise.type === "breathing" ? "🫁 Breathing Exercise Available" : 
                     currentExercise.type === "mindfulness" ? "🧘‍♀️ Mindfulness Session" :
                     "💪 Relaxation Exercise"}
                  </h4>
                  <p className="text-yellow-700 text-sm">{currentExercise.description}</p>
                </div>
                <Button
                  onClick={startExercise}
                  size="sm"
                  className="bg-yellow-600 hover:bg-yellow-700"
                  data-testid="button-start-exercise"
                >
                  Start ({currentExercise.duration}min)
                </Button>
              </div>
            </div>
          )}

          {/* Loading state */}
          {isResponding && (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                <span className="text-gray-600">AI is thinking...</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}