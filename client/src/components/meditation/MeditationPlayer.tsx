import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MeditationSession } from "@shared/schema";

interface MeditationPlayerProps {
  session: MeditationSession;
  onClose: () => void;
}

export default function MeditationPlayer({ session, onClose }: MeditationPlayerProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isPlaying, setIsPlaying] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(session.duration);
  const [currentInstruction, setCurrentInstruction] = useState("");

  const updateSessionMutation = useMutation({
    mutationFn: async (updates: Partial<MeditationSession>) => {
      const response = await apiRequest('PUT', `/api/meditation/session/${session.id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meditation/sessions'] });
    },
  });

  // Meditation instructions based on session type
  const getInstructions = () => {
    switch (session.sessionType) {
      case "anxiety":
        return [
          "Find a comfortable position and close your eyes gently.",
          "Take a slow, deep breath in through your nose for 4 counts...",
          "Hold your breath for 2 counts...",
          "Exhale slowly through your mouth for 6 counts...",
          "Notice any tension in your body and let it go with each exhale.",
          "If anxious thoughts arise, acknowledge them and return to your breath.",
          "You are safe in this moment. Focus on the present.",
        ];
      case "mood":
        return [
          "Sit comfortably and take a moment to arrive in this space.",
          "Bring to mind something you're grateful for today...",
          "Feel the warmth of appreciation in your heart.",
          "Think of a small accomplishment, no matter how minor.",
          "You deserve kindness and compassion, especially from yourself.",
          "Let this positive energy fill your entire body.",
          "Carry this feeling of self-compassion with you.",
        ];
      case "trauma":
        return [
          "You are in control of this experience. You can stop anytime.",
          "Feel your feet on the ground and your back supported.",
          "Take gentle, natural breaths at your own pace.",
          "Notice five things you can see around you right now.",
          "This is your safe space. You are protected here.",
          "Any feelings that arise are valid and temporary.",
          "You have survived difficult times before. You are strong.",
        ];
      default:
        return [
          "Welcome to your meditation practice.",
          "Focus on your natural breathing rhythm.",
          "Let thoughts come and go without judgment.",
          "Return your attention to the present moment.",
        ];
    }
  };

  const instructions = getInstructions();

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Session completed
          setIsPlaying(false);
          updateSessionMutation.mutate({ completed: true });
          toast({
            title: "Session Completed",
            description: "Great job! How would you rate this session?",
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    // Update instruction based on progress
    const progress = 1 - (timeRemaining / session.duration);
    const instructionIndex = Math.floor(progress * instructions.length);
    if (instructionIndex < instructions.length) {
      setCurrentInstruction(instructions[instructionIndex]);
    }
  }, [timeRemaining, session.duration, instructions]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const endSession = () => {
    updateSessionMutation.mutate({ completed: false });
    onClose();
  };

  const progress = ((session.duration - timeRemaining) / session.duration) * 100;
  const circumference = 2 * Math.PI * 56;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="p-6 h-full flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="p-8">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{session.sessionName}</h3>
            <p className="text-gray-600">{Math.floor(session.duration / 60)}-minute {session.sessionType} meditation</p>
          </div>

          {/* Progress Circle */}
          <div className="flex justify-center mb-6">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle 
                  cx="64" 
                  cy="64" 
                  r="56" 
                  stroke="#E5E7EB" 
                  strokeWidth="8" 
                  fill="none"
                ></circle>
                <circle 
                  cx="64" 
                  cy="64" 
                  r="56" 
                  stroke="hsl(173, 84%, 23%)" 
                  strokeWidth="8" 
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000"
                ></circle>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900" data-testid="session-timer">
                    {formatTime(timeRemaining)}
                  </div>
                  <div className="text-xs text-gray-500">remaining</div>
                </div>
              </div>
            </div>
          </div>

          {/* Player Controls */}
          <div className="flex justify-center space-x-4 mb-6">
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12 rounded-full"
              onClick={() => setTimeRemaining(prev => Math.min(prev + 30, session.duration))}
              data-testid="button-skip-backward"
            >
              <i className="fas fa-backward"></i>
            </Button>
            <Button
              size="icon"
              className="w-16 h-16 rounded-full bg-primary hover:bg-teal-700 text-white"
              onClick={togglePlayPause}
              data-testid="button-toggle-play"
            >
              <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} text-xl`}></i>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12 rounded-full"
              onClick={() => setTimeRemaining(prev => Math.max(prev - 30, 0))}
              data-testid="button-skip-forward"
            >
              <i className="fas fa-forward"></i>
            </Button>
          </div>

          {/* Current Instruction */}
          <div className="text-center bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-gray-800 font-medium" data-testid="current-instruction">
              {currentInstruction || "Begin when you're ready..."}
            </p>
          </div>

          {/* Session Actions */}
          <div className="flex space-x-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setIsPlaying(!isPlaying)}
              data-testid="button-pause-session"
            >
              {isPlaying ? 'Pause' : 'Resume'}
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={endSession}
              data-testid="button-end-session"
            >
              End Session
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
