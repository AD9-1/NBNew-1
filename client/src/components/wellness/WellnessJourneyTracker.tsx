import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

interface JourneyMilestone {
  id: string;
  title: string;
  description: string;
  icon: string;
  completed: boolean;
  progress: number;
  date?: Date;
  category: 'assessment' | 'chat' | 'meditation' | 'stress' | 'habit';
}

interface WellnessJourney {
  totalProgress: number;
  streakDays: number;
  milestonesCompleted: number;
  totalMilestones: number;
  currentLevel: string;
  nextLevelProgress: number;
  milestones: JourneyMilestone[];
}

export default function WellnessJourneyTracker() {
  const [selectedMilestone, setSelectedMilestone] = useState<JourneyMilestone | null>(null);
  const [viewMode, setViewMode] = useState<'timeline' | 'progress'>('timeline');

  const { data: journey } = useQuery<WellnessJourney>({
    queryKey: ['/api/wellness/journey'],
    enabled: true,
  });

  // Mock data for demonstration
  const mockJourney: WellnessJourney = {
    totalProgress: 68,
    streakDays: 7,
    milestonesCompleted: 12,
    totalMilestones: 18,
    currentLevel: "Mindful Explorer",
    nextLevelProgress: 75,
    milestones: [
      {
        id: '1',
        title: 'First Chat Session',
        description: 'Started your mental wellness journey with AI support',
        icon: '💬',
        completed: true,
        progress: 100,
        date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        category: 'chat'
      },
      {
        id: '2',
        title: 'PHQ-9 Assessment',
        description: 'Completed your first mental health assessment',
        icon: '📋',
        completed: true,
        progress: 100,
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        category: 'assessment'
      },
      {
        id: '3',
        title: 'Meditation Beginner',
        description: 'Completed 5 meditation sessions',
        icon: '🧘‍♀️',
        completed: true,
        progress: 100,
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        category: 'meditation'
      },
      {
        id: '4',
        title: 'Stress Awareness',
        description: 'Tracked stress levels for 7 consecutive days',
        icon: '📊',
        completed: false,
        progress: 71,
        category: 'stress'
      },
      {
        id: '5',
        title: 'Mindful Week',
        description: 'Practice mindfulness for 7 days straight',
        icon: '🌸',
        completed: false,
        progress: 43,
        category: 'habit'
      }
    ]
  };

  const actualJourney = journey || mockJourney;

  const getLevelColor = (level: string) => {
    const colors = {
      'Beginner': 'bg-green-100 text-green-800',
      'Mindful Explorer': 'bg-blue-100 text-blue-800',
      'Wellness Warrior': 'bg-purple-100 text-purple-800',
      'Mental Health Champion': 'bg-gold-100 text-gold-800'
    };
    return colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryIcon = (category: string) => {
    const icons = {
      'assessment': '📋',
      'chat': '💬',
      'meditation': '🧘‍♀️',
      'stress': '📊',
      'habit': '🌟'
    };
    return icons[category as keyof typeof icons] || '✨';
  };

  return (
    <Card className="w-full" data-testid="wellness-journey-tracker">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <span className="text-2xl" role="img" aria-label="Journey">🗺️</span>
            <span>Your Wellness Journey</span>
          </CardTitle>
          <div className="flex space-x-2">
            <Button
              variant={viewMode === 'timeline' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('timeline')}
              data-testid="button-timeline-view"
              aria-label="Switch to timeline view"
            >
              Timeline
            </Button>
            <Button
              variant={viewMode === 'progress' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('progress')}
              data-testid="button-progress-view"
              aria-label="Switch to progress view"
            >
              Progress
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          {viewMode === 'progress' ? (
            <motion.div
              key="progress"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Overall Progress */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-lg border border-teal-200">
                  <div className="text-2xl font-bold text-teal-700" data-testid="text-overall-progress">
                    {actualJourney.totalProgress}%
                  </div>
                  <div className="text-sm text-teal-600">Overall Progress</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg border border-orange-200">
                  <div className="text-2xl font-bold text-orange-700" data-testid="text-streak-days">
                    {actualJourney.streakDays} days
                  </div>
                  <div className="text-sm text-orange-600">Current Streak</div>
                </div>
                <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                  <div className="text-2xl font-bold text-purple-700" data-testid="text-milestones-completed">
                    {actualJourney.milestonesCompleted}/{actualJourney.totalMilestones}
                  </div>
                  <div className="text-sm text-purple-600">Milestones</div>
                </div>
              </div>

              {/* Current Level */}
              <div className="text-center space-y-4">
                <Badge className={`text-lg px-4 py-2 ${getLevelColor(actualJourney.currentLevel)}`} data-testid="badge-current-level">
                  {actualJourney.currentLevel}
                </Badge>
                <div className="space-y-2">
                  <div className="text-sm text-gray-600">Progress to next level</div>
                  <Progress value={actualJourney.nextLevelProgress} className="h-3" data-testid="progress-next-level" />
                  <div className="text-xs text-gray-500">{actualJourney.nextLevelProgress}% to Wellness Warrior</div>
                </div>
              </div>

              {/* Category Progress */}
              <div className="space-y-3">
                <h3 className="font-semibold text-gray-900">Category Progress</h3>
                {['assessment', 'chat', 'meditation', 'stress', 'habit'].map((category) => {
                  const categoryMilestones = actualJourney.milestones.filter(m => m.category === category);
                  const completedCount = categoryMilestones.filter(m => m.completed).length;
                  const progress = categoryMilestones.length > 0 ? (completedCount / categoryMilestones.length) * 100 : 0;
                  
                  return (
                    <div key={category} className="flex items-center space-x-3">
                      <span className="text-xl" role="img" aria-label={category}>
                        {getCategoryIcon(category)}
                      </span>
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="capitalize font-medium">{category.replace('_', ' ')}</span>
                          <span className="text-gray-500">{completedCount}/{categoryMilestones.length}</span>
                        </div>
                        <Progress value={progress} className="h-2" data-testid={`progress-${category}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Timeline View */}
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-teal-400 to-gray-300"></div>
                <div className="space-y-6">
                  {actualJourney.milestones.map((milestone, index) => (
                    <motion.div
                      key={milestone.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative flex items-center space-x-4 cursor-pointer group ${
                        milestone.completed ? 'opacity-100' : 'opacity-75'
                      }`}
                      onClick={() => setSelectedMilestone(milestone)}
                      data-testid={`milestone-${milestone.id}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Milestone: ${milestone.title}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setSelectedMilestone(milestone);
                        }
                      }}
                    >
                      {/* Timeline dot */}
                      <div className={`relative z-10 w-8 h-8 rounded-full border-4 flex items-center justify-center text-sm ${
                        milestone.completed 
                          ? 'bg-teal-500 border-white shadow-lg' 
                          : 'bg-white border-gray-300 group-hover:border-teal-400'
                      }`}>
                        {milestone.completed ? (
                          <span className="text-white">✓</span>
                        ) : (
                          <span className="text-gray-400">○</span>
                        )}
                      </div>

                      {/* Milestone content */}
                      <div className={`flex-1 p-4 rounded-lg border transition-all group-hover:shadow-md ${
                        milestone.completed 
                          ? 'bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200' 
                          : 'bg-gray-50 border-gray-200 group-hover:bg-teal-50 group-hover:border-teal-200'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-lg" role="img" aria-label={milestone.category}>
                              {milestone.icon}
                            </span>
                            <h3 className="font-semibold text-gray-900">{milestone.title}</h3>
                          </div>
                          {milestone.date && (
                            <span className="text-xs text-gray-500">
                              {milestone.date.toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{milestone.description}</p>
                        {!milestone.completed && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Progress</span>
                              <span>{milestone.progress}%</span>
                            </div>
                            <Progress value={milestone.progress} className="h-1.5" />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Milestone Detail Modal */}
        <AnimatePresence>
          {selectedMilestone && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
              onClick={() => setSelectedMilestone(null)}
              data-testid="milestone-modal"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-lg p-6 max-w-md w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center space-x-3 mb-4">
                  <span className="text-2xl" role="img" aria-label={selectedMilestone.category}>
                    {selectedMilestone.icon}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{selectedMilestone.title}</h3>
                    <Badge className={`text-xs ${selectedMilestone.completed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {selectedMilestone.completed ? 'Completed' : 'In Progress'}
                    </Badge>
                  </div>
                </div>
                <p className="text-gray-600 mb-4">{selectedMilestone.description}</p>
                {!selectedMilestone.completed && (
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{selectedMilestone.progress}%</span>
                    </div>
                    <Progress value={selectedMilestone.progress} className="h-2" />
                  </div>
                )}
                <Button 
                  onClick={() => setSelectedMilestone(null)} 
                  className="w-full"
                  data-testid="button-close-modal"
                >
                  Close
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}