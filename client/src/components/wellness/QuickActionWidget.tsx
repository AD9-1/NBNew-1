import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import { BreathingAnimation, EmotionalVisualization } from "./EmotionalAnimations";
import type { EmotionalState } from "./EmotionalAnimations";

interface QuickAction {
  id: string;
  title: string;
  icon: string;
  description: string;
  action: () => void;
  category: 'breathing' | 'mood' | 'emergency' | 'assessment' | 'meditation';
  duration?: string;
  isActive?: boolean;
}

interface BreathingExercise {
  name: string;
  pattern: {
    inhale: number;
    hold: number;
    exhale: number;
    rest: number;
  };
  description: string;
  duration: number; // in seconds
}

const BREATHING_EXERCISES: BreathingExercise[] = [
  {
    name: "4-7-8 Calming",
    pattern: { inhale: 4, hold: 7, exhale: 8, rest: 0 },
    description: "Deep relaxation technique",
    duration: 60
  },
  {
    name: "Box Breathing",
    pattern: { inhale: 4, hold: 4, exhale: 4, rest: 4 },
    description: "Focus and stress relief",
    duration: 120
  },
  {
    name: "Quick Energy",
    pattern: { inhale: 3, hold: 1, exhale: 3, rest: 1 },
    description: "Boost alertness",
    duration: 30
  },
  {
    name: "Deep Calm",
    pattern: { inhale: 6, hold: 2, exhale: 8, rest: 2 },
    description: "Anxiety reduction",
    duration: 180
  }
];

export default function QuickActionWidget() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentMood, setCurrentMood] = useState<EmotionalState>({ mood: 'calm', intensity: 50 });
  const [activeBreathingExercise, setActiveBreathingExercise] = useState<BreathingExercise | null>(null);
  const [breathingProgress, setBreathingProgress] = useState(0);
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [exerciseTimeLeft, setExerciseTimeLeft] = useState(0);
  const [quickMoodCheckin, setQuickMoodCheckin] = useState(false);

  // Quick mood assessment
  const quickMoodOptions = [
    { mood: 'happy' as const, emoji: '😊', label: 'Happy' },
    { mood: 'calm' as const, emoji: '😌', label: 'Calm' },
    { mood: 'anxious' as const, emoji: '😰', label: 'Anxious' },
    { mood: 'sad' as const, emoji: '😔', label: 'Sad' },
    { mood: 'energetic' as const, emoji: '⚡', label: 'Energetic' },
    { mood: 'stressed' as const, emoji: '😓', label: 'Stressed' }
  ];

  const quickActions: QuickAction[] = [
    {
      id: 'breathing',
      title: 'Quick Breathing',
      icon: '🫁',
      description: 'Start a guided breathing exercise',
      category: 'breathing',
      duration: '1-3 min',
      action: () => setActiveBreathingExercise(BREATHING_EXERCISES[0])
    },
    {
      id: 'mood-checkin',
      title: 'Mood Check-in',
      icon: '😊',
      description: 'Quick emotional state assessment',
      category: 'mood',
      duration: '30 sec',
      action: () => setQuickMoodCheckin(true)
    },
    {
      id: 'emergency',
      title: 'Crisis Support',
      icon: '🆘',
      description: 'Immediate help and resources',
      category: 'emergency',
      action: () => window.location.href = '/crisis-resources'
    },
    {
      id: 'meditation',
      title: 'Mini Meditation',
      icon: '🧘‍♀️',
      description: '5-minute mindfulness session',
      category: 'meditation',
      duration: '5 min',
      action: () => window.location.href = '/meditation'
    },
    {
      id: 'assessment',
      title: 'Quick Assessment',
      icon: '📋',
      description: 'Brief mental health check',
      category: 'assessment',
      duration: '2 min',
      action: () => window.location.href = '/chat'
    }
  ];

  // Breathing exercise timer logic
  useEffect(() => {
    if (!activeBreathingExercise) return;

    const exercise = activeBreathingExercise;
    const totalCycleTime = exercise.pattern.inhale + exercise.pattern.hold + exercise.pattern.exhale + exercise.pattern.rest;
    let currentTime = 0;
    let startTime = Date.now();

    const timer = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const timeLeft = exercise.duration - elapsed;
      
      if (timeLeft <= 0) {
        setActiveBreathingExercise(null);
        setBreathingProgress(0);
        setExerciseTimeLeft(0);
        return;
      }

      setExerciseTimeLeft(Math.ceil(timeLeft));
      
      const cyclePosition = (elapsed % totalCycleTime);
      let phase: typeof breathingPhase = 'inhale';
      let phaseProgress = 0;

      if (cyclePosition < exercise.pattern.inhale) {
        phase = 'inhale';
        phaseProgress = (cyclePosition / exercise.pattern.inhale) * 100;
      } else if (cyclePosition < exercise.pattern.inhale + exercise.pattern.hold) {
        phase = 'hold';
        phaseProgress = ((cyclePosition - exercise.pattern.inhale) / exercise.pattern.hold) * 100;
      } else if (cyclePosition < exercise.pattern.inhale + exercise.pattern.hold + exercise.pattern.exhale) {
        phase = 'exhale';
        phaseProgress = ((cyclePosition - exercise.pattern.inhale - exercise.pattern.hold) / exercise.pattern.exhale) * 100;
      } else {
        phase = 'rest';
        phaseProgress = ((cyclePosition - exercise.pattern.inhale - exercise.pattern.hold - exercise.pattern.exhale) / exercise.pattern.rest) * 100;
      }

      setBreathingPhase(phase);
      setBreathingProgress(phaseProgress);
    }, 100);

    return () => clearInterval(timer);
  }, [activeBreathingExercise]);

  const handleMoodSelection = (mood: EmotionalState['mood']) => {
    setCurrentMood({ mood, intensity: 60 });
    setQuickMoodCheckin(false);
    
    // Show appropriate quick action based on mood
    if (mood === 'anxious' || mood === 'stressed') {
      setActiveBreathingExercise(BREATHING_EXERCISES[0]); // 4-7-8 Calming
    }
  };

  const getPhaseInstruction = () => {
    const pattern = activeBreathingExercise?.pattern;
    if (!pattern) return '';

    switch (breathingPhase) {
      case 'inhale':
        return `Breathe in slowly (${pattern.inhale}s)`;
      case 'hold':
        return `Hold your breath (${pattern.hold}s)`;
      case 'exhale':
        return `Breathe out slowly (${pattern.exhale}s)`;
      case 'rest':
        return `Rest (${pattern.rest}s)`;
      default:
        return '';
    }
  };

  return (
    <>
      {/* Main Widget Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
      >
        <AnimatePresence>
          {!isExpanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              <Button
                onClick={() => setIsExpanded(true)}
                className="w-16 h-16 rounded-full bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-600 hover:to-blue-600 shadow-lg hover:shadow-xl transition-all duration-300"
                data-testid="quick-action-widget-toggle"
                aria-label="Open quick wellness actions"
              >
                <span className="text-2xl" role="img" aria-label="Wellness">🌟</span>
              </Button>
              
              {/* Emotional state indicator */}
              <div className="absolute -top-1 -right-1">
                <EmotionalVisualization
                  emotionalState={currentMood}
                  size="small"
                  className="w-6 h-6"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Expanded Widget */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="w-80"
            >
              <Card className="shadow-2xl border-2 border-teal-200 bg-white/95 backdrop-blur-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                      <span className="text-xl" role="img" aria-label="Wellness">🌈</span>
                      <span>Quick Wellness</span>
                    </h3>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs capitalize" data-testid="badge-current-mood">
                        {currentMood.mood}
                      </Badge>
                      <Button
                        onClick={() => setIsExpanded(false)}
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        data-testid="button-close-widget"
                        aria-label="Close quick actions"
                      >
                        ✕
                      </Button>
                    </div>
                  </div>

                  {/* Quick Actions Grid */}
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {quickActions.map((action) => (
                      <motion.div
                        key={action.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Button
                          onClick={action.action}
                          variant="outline"
                          className={`w-full h-20 flex flex-col items-center justify-center space-y-1 text-xs hover:bg-teal-50 hover:border-teal-300 ${
                            action.category === 'emergency' ? 'border-red-300 hover:bg-red-50 hover:border-red-400' : ''
                          }`}
                          data-testid={`quick-action-${action.id}`}
                          aria-label={`${action.title}: ${action.description}`}
                        >
                          <span className="text-lg" role="img" aria-label={action.category}>
                            {action.icon}
                          </span>
                          <span className="font-medium">{action.title}</span>
                          {action.duration && (
                            <span className="text-xs text-gray-500">{action.duration}</span>
                          )}
                        </Button>
                      </motion.div>
                    ))}
                  </div>

                  {/* Current emotional state */}
                  <div className="text-center space-y-2">
                    <EmotionalVisualization
                      emotionalState={currentMood}
                      size="medium"
                      className="mx-auto"
                    />
                    <p className="text-xs text-gray-600">
                      Current state: <span className="capitalize font-medium">{currentMood.mood}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Breathing Exercise Modal */}
      <AnimatePresence>
        {activeBreathingExercise && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-60"
            data-testid="breathing-exercise-modal"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full text-center space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-900">{activeBreathingExercise.name}</h2>
                <p className="text-gray-600">{activeBreathingExercise.description}</p>
                <Badge variant="outline" data-testid="badge-time-left">
                  {Math.floor(exerciseTimeLeft / 60)}:{(exerciseTimeLeft % 60).toString().padStart(2, '0')} remaining
                </Badge>
              </div>

              {/* Breathing Animation */}
              <div className="flex justify-center">
                <BreathingAnimation
                  emotionalState={{ mood: 'calm', intensity: 70 }}
                  size="large"
                  className="mx-auto"
                />
              </div>

              {/* Phase Instruction */}
              <div className="space-y-4">
                <div className="text-lg font-semibold text-gray-900" data-testid="text-breathing-instruction">
                  {getPhaseInstruction()}
                </div>
                
                <div className="space-y-2">
                  <div className="text-sm text-gray-600 capitalize">
                    Phase: {breathingPhase}
                  </div>
                  <Progress value={breathingProgress} className="h-2" data-testid="progress-breathing-phase" />
                </div>
              </div>

              <div className="flex space-x-3">
                <Button
                  onClick={() => setActiveBreathingExercise(null)}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-stop-breathing"
                >
                  Stop
                </Button>
                <Button
                  onClick={() => {
                    const currentIndex = BREATHING_EXERCISES.indexOf(activeBreathingExercise);
                    const nextIndex = (currentIndex + 1) % BREATHING_EXERCISES.length;
                    setActiveBreathingExercise(BREATHING_EXERCISES[nextIndex]);
                  }}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-next-breathing"
                >
                  Next Exercise
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Mood Check-in Modal */}
      <AnimatePresence>
        {quickMoodCheckin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-60"
            onClick={() => setQuickMoodCheckin(false)}
            data-testid="mood-checkin-modal"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center space-y-4">
                <h2 className="text-xl font-bold text-gray-900">How are you feeling?</h2>
                <p className="text-gray-600">Quick check-in to track your mood</p>
                
                <div className="grid grid-cols-3 gap-3">
                  {quickMoodOptions.map((option) => (
                    <motion.button
                      key={option.mood}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleMoodSelection(option.mood)}
                      className="p-4 rounded-lg border-2 border-gray-200 hover:border-teal-300 hover:bg-teal-50 transition-all text-center space-y-2"
                      data-testid={`mood-option-${option.mood}`}
                      aria-label={`Select ${option.label} mood`}
                    >
                      <div className="text-2xl">{option.emoji}</div>
                      <div className="text-sm font-medium text-gray-700">{option.label}</div>
                    </motion.button>
                  ))}
                </div>

                <Button
                  onClick={() => setQuickMoodCheckin(false)}
                  variant="outline"
                  className="w-full"
                  data-testid="button-cancel-mood-checkin"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}