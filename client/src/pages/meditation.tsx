import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import MeditationPlayer from "@/components/meditation/MeditationPlayer";
import type { MeditationSession } from "@shared/schema";

export default function Meditation() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeSession, setActiveSession] = useState<any>(null);

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['/api/meditation/sessions'],
    retry: false,
  });

  const startSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      const response = await apiRequest('POST', '/api/meditation/session', sessionData);
      return response.json();
    },
    onSuccess: (session) => {
      setActiveSession(session);
      queryClient.invalidateQueries({ queryKey: ['/api/meditation/sessions'] });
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
        description: "Failed to start meditation session. Please try again.",
        variant: "destructive",
      });
    },
  });

  const sessionCategories = [
    {
      id: "anxiety",
      name: "Anxiety Relief",
      description: "Calming sessions for anxious thoughts",
      icon: "fas fa-cloud",
      color: "bg-blue-100 text-blue-600",
      sessions: [
        { name: "Quick Calm", duration: 300, description: "5-minute anxiety relief" },
        { name: "Deep Breathing", duration: 480, description: "8-minute breathing exercise" },
        { name: "Worry Release", duration: 720, description: "12-minute worry management" },
      ],
    },
    {
      id: "mood",
      name: "Mood Lifting",
      description: "Uplifting practices for low mood",
      icon: "fas fa-sun",
      color: "bg-yellow-100 text-yellow-600",
      sessions: [
        { name: "Daily Lift", duration: 360, description: "6-minute mood booster" },
        { name: "Gratitude Flow", duration: 600, description: "10-minute gratitude practice" },
        { name: "Self-Compassion", duration: 900, description: "15-minute self-kindness" },
      ],
    },
    {
      id: "trauma",
      name: "Trauma Support",
      description: "Gentle practices for PTSD symptoms",
      icon: "fas fa-shield-alt",
      color: "bg-green-100 text-green-600",
      sessions: [
        { name: "Safe Moment", duration: 420, description: "7-minute grounding exercise" },
        { name: "Grounding", duration: 600, description: "10-minute grounding practice" },
        { name: "Body Scan", duration: 1200, description: "20-minute gentle body scan" },
      ],
    },
    {
      id: "mbct",
      name: "MBCT 8-Week Program",
      description: "Structured mindfulness-based cognitive therapy program",
      icon: "fas fa-calendar-alt",
      color: "bg-purple-100 text-purple-600",
      sessions: [
        { 
          name: "Week 1: Awareness & Autopilot", 
          duration: 1800, 
          description: "Body scan meditation and mindful daily actions",
          practices: ["Body Scan (15-20 min)", "Mindful walking", "Reflective journaling"],
          tips: "Focus on breaking autopilot patterns through present-moment awareness"
        },
        { 
          name: "Week 2: Living in the Present", 
          duration: 1800, 
          description: "Mindful breathing and eating practices",
          practices: ["Mindful breathing (10 min)", "Mindful eating (10 min)", "Gratitude awareness"],
          tips: "Anchor yourself in the present moment through conscious breathing and eating"
        },
        { 
          name: "Week 3: Gathering the Scattered Mind", 
          duration: 2100, 
          description: "Sitting meditation and mindful walking for focus",
          practices: ["Sitting meditation (15 min)", "Mindful walking (5-10 min)", "Thought observation"],
          tips: "Train attention and notice when thoughts wander, gently returning to focus"
        },
        { 
          name: "Week 4: Recognizing Aversion", 
          duration: 2100, 
          description: "Mindful movement and yoga to work with discomfort",
          practices: ["Mindful yoga (15-20 min)", "Breath awareness (5 min)", "Discomfort reflection"],
          tips: "Notice aversion and discomfort without immediately trying to fix or escape"
        },
        { 
          name: "Week 5: Allowing & Letting Be", 
          duration: 2100, 
          description: "Non-reactive observation and compassion practices",
          practices: ["Sitting meditation (15-20 min)", "Mindful pauses", "Compassion practice"],
          tips: "Practice accepting difficult thoughts and emotions without reacting"
        },
        { 
          name: "Week 6: Thoughts Are Not Facts", 
          duration: 2100, 
          description: "Thought awareness exercises for cognitive flexibility",
          practices: ["Thought awareness (15 min)", "Mindful breathing", "Cognitive reframing"],
          tips: "Recognize negative thoughts as mental events, not absolute truths"
        },
        { 
          name: "Week 7: Self-Care & Stress Reduction", 
          duration: 2100, 
          description: "Three-minute breathing spaces and self-care planning",
          practices: ["3-minute breathing space (3x daily)", "Mindful movement", "Self-care planning"],
          tips: "Develop daily stress management tools and self-care strategies"
        },
        { 
          name: "Week 8: Maintaining New Learning", 
          duration: 2400, 
          description: "Integration of practices for ongoing mindfulness",
          practices: ["Combined body scan + sitting (25 min)", "Daily integration planning", "Progress reflection"],
          tips: "Plan how to maintain and integrate mindfulness into daily life beyond the program"
        },
      ],
    },
  ];

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
  };

  const startSession = (category: string, sessionName: string, duration: number) => {
    startSessionMutation.mutate({
      sessionType: category,
      sessionName,
      duration,
    });
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded-lg"></div>
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeSession) {
    return (
      <MeditationPlayer
        session={activeSession}
        onClose={() => setActiveSession(null)}
      />
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Guided Meditation</h1>
        <p className="text-gray-600">Evidence-based meditation practices including MBCT 8-week program</p>
        
        {/* MBCT Program Overview */}
        <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <h3 className="font-semibold text-purple-800 mb-2">
            <i className="fas fa-info-circle mr-2"></i>
            MBCT Daily Practice Guidelines
          </h3>
          <div className="text-sm text-purple-700 space-y-1">
            <p><strong>Daily Practice:</strong> 30-45 minutes (can be split: morning 20-25 min, evening 10-20 min)</p>
            <p><strong>Micro-Practices:</strong> Use 1-2 minute "mini pauses" throughout the day</p>
            <p><strong>Integration:</strong> Practice mindfulness while washing dishes, walking, or driving</p>
            <p><strong>Key Principle:</strong> Consistency over perfection - missed days are part of learning</p>
          </div>
        </div>
      </div>

      {/* Recommended Session */}
      <Card className="bg-gradient-to-r from-teal-500 to-blue-500 text-white mb-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold mb-2">Recommended for You</h2>
              <p className="text-teal-100 mb-4">Based on your recent anxiety levels</p>
              <div className="flex items-center space-x-4 text-sm">
                <span className="flex items-center space-x-1">
                  <i className="fas fa-clock"></i>
                  <span>8 minutes</span>
                </span>
                <span className="flex items-center space-x-1">
                  <i className="fas fa-leaf"></i>
                  <span>Anxiety Relief</span>
                </span>
              </div>
            </div>
            <Button
              onClick={() => startSession("anxiety", "Deep Breathing", 480)}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-4 rounded-full"
              data-testid="button-start-recommended"
            >
              <i className="fas fa-play text-xl"></i>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Session Categories */}
      <div className="grid md:grid-cols-3 gap-6 mb-6">
        {sessionCategories.map((category) => (
          <Card key={category.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="text-center">
              <div className={`w-12 h-12 ${category.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                <i className={`${category.icon} text-xl`}></i>
              </div>
              <CardTitle className="text-lg">{category.name}</CardTitle>
              <p className="text-sm text-gray-600">{category.description}</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                {category.sessions.map((session, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">{session.name}</span>
                      <span className="text-gray-400">{formatDuration(session.duration)}</span>
                    </div>
                    {session.practices && (
                      <div className="text-xs text-gray-500 ml-2">
                        {session.practices.slice(0, 2).join(" • ")}
                      </div>
                    )}
                    {session.tips && index === 0 && (
                      <div className="text-xs text-blue-600 ml-2 italic">
                        {session.tips}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => startSession(category.id, category.sessions[0].name, category.sessions[0].duration)}
                data-testid={`button-start-${category.id}`}
              >
                {category.id === 'mbct' ? 'Start Week 1' : 'Start Session'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Session History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-leaf text-gray-400 text-xl"></i>
              </div>
              <p className="text-gray-500 mb-4">No meditation sessions yet</p>
              <p className="text-sm text-gray-400">
                Start your first session to begin your mindfulness journey
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {(sessions as MeditationSession[]).slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  data-testid={`session-history-${session.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                      <i className="fas fa-leaf"></i>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{session.sessionName}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(session.startedAt).toLocaleDateString()} • {formatDuration(session.duration)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {session.rating && (
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <i
                            key={i}
                            className={`fas fa-star text-sm ${
                              i < session.rating! ? 'text-yellow-400' : 'text-gray-300'
                            }`}
                          ></i>
                        ))}
                      </div>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startSession(session.sessionType, session.sessionName, session.duration)}
                      data-testid={`button-repeat-${session.id}`}
                    >
                      <i className="fas fa-redo"></i>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
