import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface ThirtyDayProgress {
  id: number;
  userId: string;
  currentDay: number;
  startedAt: string;
  lastInteraction: string;
  totalDaysCompleted: number;
  premiumNudgesShown: number;
  premiumClicks: number;
  completionStatus: string;
  createdAt: string;
  updatedAt: string;
}

interface TodayQuestion {
  question: string;
  type: 'yes_no' | 'choice' | 'text';
  choices?: string[];
  day: number;
}

interface PremiumUpgrade {
  shown: boolean;
  message: string;
  benefits: string[];
}

interface ChatResponse {
  botMessage: string;
  isComplete: boolean;
  nextStep?: string;
  premiumUpgrade?: PremiumUpgrade;
}

export default function ThirtyDayExperience() {
  const [progress, setProgress] = useState<ThirtyDayProgress | null>(null);
  const [todayQuestion, setTodayQuestion] = useState<TodayQuestion | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isResponding, setIsResponding] = useState(false);
  const [botMessage, setBotMessage] = useState("");
  const [premiumUpgrade, setPremiumUpgrade] = useState<PremiumUpgrade | null>(null);
  const [completed, setCompleted] = useState(false);
  const [needsInitialization, setNeedsInitialization] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  // Initialize and load progress
  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest("GET", "/api/chat/thirty-day/progress");
      const data = await response.json();
      
      if (data.needsInitialization) {
        setNeedsInitialization(true);
        setIsLoading(false);
        return;
      }

      setProgress(data);
      await loadTodayQuestion();
    } catch (error) {
      console.error("Error loading progress:", error);
      toast({
        title: "Error",
        description: "Failed to load your progress. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadTodayQuestion = async () => {
    try {
      const response = await apiRequest("GET", "/api/chat/thirty-day/question");
      const data = await response.json();
      
      if (data.completed) {
        setCompleted(true);
        setBotMessage("🎉 Congratulations! You've completed your 30-day wellness journey! You can now access unlimited chat or upgrade to premium for advanced features.");
        return;
      }

      setTodayQuestion(data);
    } catch (error) {
      console.error("Error loading question:", error);
    }
  };

  const initializeExperience = async () => {
    try {
      setIsLoading(true);
      await apiRequest("POST", "/api/chat/thirty-day/initialize");
      setNeedsInitialization(false);
      await loadProgress();
      setBotMessage("Welcome to your 30-day wellness journey! 🌟 Let's start with your first question.");
    } catch (error) {
      console.error("Error initializing experience:", error);
      toast({
        title: "Error",
        description: "Failed to start your 30-day journey. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResponse = async (type: string, value: string) => {
    if (!todayQuestion) return;

    try {
      setIsResponding(true);
      
      const response = await apiRequest("POST", "/api/chat/thirty-day/response", {
        type,
        value,
        question: todayQuestion.question
      });
      const data: ChatResponse = await response.json();

      setBotMessage(data.botMessage);
      
      if (data.premiumUpgrade?.shown) {
        setPremiumUpgrade(data.premiumUpgrade);
        // Track that nudge was shown
        await apiRequest("POST", "/api/chat/thirty-day/premium-interaction", {
          day: todayQuestion.day,
          clicked: false
        });
      }

      if (data.isComplete) {
        setCompleted(true);
        setTodayQuestion(null);
      } else {
        // Load next question
        setTimeout(async () => {
          await loadProgress();
          await loadTodayQuestion();
        }, 2000);
      }

    } catch (error) {
      console.error("Error processing response:", error);
      toast({
        title: "Error",
        description: "Failed to process your response. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsResponding(false);
    }
  };

  const handlePremiumClick = async (clicked: boolean) => {
    if (!todayQuestion) return;

    try {
      await apiRequest("POST", "/api/chat/thirty-day/premium-interaction", {
        day: todayQuestion.day,
        clicked
      });

      if (clicked) {
        // Redirect to pricing page instead of showing "coming soon"
        window.location.href = '/pricing';
        return;
      }
    } catch (error) {
      console.error("Error tracking premium interaction:", error);
      // Even if tracking fails, still redirect to pricing if clicked
      if (clicked) {
        window.location.href = '/pricing';
        return;
      }
    }

    setPremiumUpgrade(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your wellness journey...</p>
        </div>
      </div>
    );
  }

  if (needsInitialization) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="text-2xl">🌟 Welcome to Your 30-Day Wellness Journey!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-6 text-lg">
              Start a personalized 30-day experience designed to improve your mental wellness through daily check-ins, 
              mood tracking, and supportive guidance.
            </p>
            <div className="bg-blue-50 p-4 rounded-lg mb-6">
              <h3 className="font-semibold text-blue-900 mb-2">What you'll get:</h3>
              <ul className="text-left text-blue-800 space-y-1">
                <li>• Daily personalized wellness questions</li>
                <li>• Mood and stress level tracking</li>
                <li>• Progress insights and encouragement</li>
                <li>• Habit formation guidance</li>
                <li>• Premium upgrade opportunities</li>
              </ul>
            </div>
            <Button 
              onClick={initializeExperience}
              className="bg-primary hover:bg-teal-700 text-white px-8 py-3 text-lg"
              data-testid="button-start-journey"
            >
              Start My 30-Day Journey
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      {/* Progress Header */}
      {progress && !completed && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Day {progress.currentDay} of 30</CardTitle>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {progress.totalDaysCompleted} days completed
              </Badge>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(progress.currentDay / 30) * 100}%` }}
              ></div>
            </div>
          </CardHeader>
        </Card>
      )}

      {/* Bot Message */}
      {botMessage && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                NB
              </div>
              <div className="flex-1">
                <p className="text-gray-800">{botMessage}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Premium Upgrade Prompt */}
      {premiumUpgrade && (
        <Card className="border-yellow-300 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-xl text-yellow-800">
              {premiumUpgrade.message}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-4">
              {premiumUpgrade.benefits.map((benefit, index) => (
                <div key={index} className="flex items-start space-x-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  <span className="text-yellow-700">{benefit}</span>
                </div>
              ))}
            </div>
            <div className="flex space-x-3">
              <Button 
                onClick={() => handlePremiumClick(true)}
                className="bg-yellow-600 hover:bg-yellow-700 text-white"
                data-testid="button-upgrade-premium"
              >
                Upgrade to Premium
              </Button>
              <Button 
                onClick={() => handlePremiumClick(false)}
                variant="outline"
                className="border-yellow-600 text-yellow-600"
                data-testid="button-maybe-later"
              >
                Maybe Later
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Today's Question */}
      {todayQuestion && !completed && (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-xl text-gray-800">Today's Check-in</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg text-gray-700 mb-6">{todayQuestion.question}</p>
            
            {todayQuestion.type === 'yes_no' && (
              <div className="flex space-x-4">
                <Button 
                  onClick={() => handleResponse('yes_no', 'yes')}
                  disabled={isResponding}
                  className="bg-green-600 hover:bg-green-700 text-white flex-1"
                  data-testid="button-yes"
                >
                  Yes 👍
                </Button>
                <Button 
                  onClick={() => handleResponse('yes_no', 'no')}
                  disabled={isResponding}
                  variant="outline"
                  className="border-red-500 text-red-500 hover:bg-red-50 flex-1"
                  data-testid="button-no"
                >
                  No 👎
                </Button>
              </div>
            )}

            {todayQuestion.type === 'choice' && todayQuestion.choices && (
              <div className="grid gap-3">
                {todayQuestion.choices.map((choice, index) => (
                  <Button 
                    key={index}
                    onClick={() => handleResponse('choice', choice)}
                    disabled={isResponding}
                    variant="outline"
                    className="text-left h-auto py-3 px-4 hover:bg-primary/10 hover:border-primary"
                    data-testid={`button-choice-${index}`}
                  >
                    {choice}
                  </Button>
                ))}
              </div>
            )}

            {todayQuestion.type === 'text' && (
              <div className="space-y-4">
                <textarea
                  className="w-full p-3 border rounded-lg resize-none h-24 focus:ring-2 focus:ring-primary focus:border-primary"
                  placeholder="Share your thoughts..."
                  id="text-response"
                  data-testid="textarea-response"
                />
                <Button 
                  onClick={() => {
                    const textarea = document.getElementById('text-response') as HTMLTextAreaElement;
                    if (textarea?.value.trim()) {
                      handleResponse('text', textarea.value);
                    }
                  }}
                  disabled={isResponding}
                  className="bg-primary hover:bg-teal-700 text-white"
                  data-testid="button-submit-text"
                >
                  Submit Response
                </Button>
              </div>
            )}

            {isResponding && (
              <div className="flex items-center justify-center mt-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-2"></div>
                <span className="text-primary">Processing your response...</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Completion Message */}
      {completed && (
        <Card className="bg-green-50 border-green-200 text-center">
          <CardHeader>
            <CardTitle className="text-2xl text-green-800">🎉 Journey Complete!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-green-700 mb-4 text-lg">
              Congratulations on completing your 30-day wellness journey! You can now access unlimited chat or upgrade to premium.
            </p>
            <div className="flex space-x-4 justify-center">
              <Button 
                onClick={() => window.location.href = "/chat"}
                className="bg-green-600 hover:bg-green-700 text-white"
                data-testid="button-unlimited-chat"
              >
                Start Unlimited Chat
              </Button>
              <Button 
                variant="outline"
                className="border-green-600 text-green-600"
                data-testid="button-view-progress"
              >
                View My Progress
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}