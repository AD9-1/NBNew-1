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
      id: "mbct-week1",
      name: "MBCT Week 1: Awareness & Autopilot",
      description: "Breaking autopilot patterns - Body scan and mindful awareness",
      icon: "fas fa-eye",
      color: "bg-purple-100 text-purple-600",
      sessions: [
        { 
          name: "Morning Practice (20 min)", 
          duration: 1200, 
          description: "Body Scan Meditation (15-20 min): Lie down, scan from toes to head, notice sensations without judgment. Set daily intention.",
          practices: ["Body scan meditation", "Set one mindful intention for the day"],
          tips: "Notice each step while walking - break autopilot patterns"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Reflective Journaling: Note moments you were on 'autopilot' vs. fully present today.",
          practices: ["Reflective journaling", "Autopilot vs. present moment awareness"],
          tips: "No judgment - simply observe when you were present vs. automatic"
        },
      ],
    },
    {
      id: "mbct-week2",
      name: "MBCT Week 2: Living in the Present",
      description: "Present moment anchoring through breath and mindful eating",
      icon: "fas fa-leaf",
      color: "bg-green-100 text-green-600",
      sessions: [
        { 
          name: "Morning Practice (20 min)", 
          duration: 1200, 
          description: "Mindful Breathing (10 min) + Mindful Eating (10 min): Focus on natural breath, then eat slowly noticing texture and taste.",
          practices: ["Mindful breathing (10 min)", "Mindful eating breakfast/snack (10 min)"],
          tips: "Notice when attention drifts during breathing - gently return focus"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Gratitude Awareness: Identify 2-3 present-moment experiences you appreciated today.",
          practices: ["Gratitude reflection", "Present-moment appreciation"],
          tips: "Focus on specific sensory details of grateful experiences"
        },
      ],
    },
    {
      id: "mbct-week3",
      name: "MBCT Week 3: Gathering the Scattered Mind",
      description: "Training attention and focus through sitting meditation",
      icon: "fas fa-mountain",
      color: "bg-blue-100 text-blue-600",
      sessions: [
        { 
          name: "Morning Practice (20-25 min)", 
          duration: 1500, 
          description: "Sitting Meditation (15 min) + Mindful Walking (5-10 min): Focus on breath, notice wandering thoughts, walk slowly observing movement.",
          practices: ["Sitting meditation (15 min)", "Mindful walking (5-10 min)"],
          tips: "When mind wanders, gently return to breath - no self-criticism"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Thought Observation Journal: Note recurring or distracting thoughts without judging them.",
          practices: ["Thought observation journaling", "Non-judgmental awareness"],
          tips: "Observe thoughts like clouds passing - don't engage with content"
        },
      ],
    },
    {
      id: "mbct-week4",
      name: "MBCT Week 4: Recognizing Aversion",
      description: "Working with discomfort through mindful movement",
      icon: "fas fa-balance-scale",
      color: "bg-orange-100 text-orange-600",
      sessions: [
        { 
          name: "Morning Practice (20-25 min)", 
          duration: 1500, 
          description: "Mindful Movement/Gentle Yoga (15-20 min) + Breath Awareness (5 min): Focus on body sensations during stretches.",
          practices: ["Mindful yoga/movement (15-20 min)", "Breath awareness (5 min)"],
          tips: "Notice how breath changes with movement - stay present with sensations"
        },
        { 
          name: "Evening Practice (10-15 min)", 
          duration: 900, 
          description: "Discomfort Reflection: Identify moments of discomfort today and how you responded.",
          practices: ["Discomfort awareness reflection", "Response pattern observation"],
          tips: "Notice automatic reactions to discomfort - physical and emotional"
        },
      ],
    },
    {
      id: "mbct-week5",
      name: "MBCT Week 5: Allowing & Letting Be",
      description: "Non-reactivity and self-compassion practices",
      icon: "fas fa-heart",
      color: "bg-pink-100 text-pink-600",
      sessions: [
        { 
          name: "Morning Practice (20-25 min)", 
          duration: 1500, 
          description: "Sitting Meditation (15-20 min) + Brief Mindful Pause (5 min): Observe thoughts/emotions, practice non-reactivity.",
          practices: ["Non-reactive sitting meditation (15-20 min)", "Mindful pause before activities"],
          tips: "Allow difficult emotions to be present without trying to fix them"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Compassion Practice: Send kind thoughts to yourself for any difficult experiences today.",
          practices: ["Self-compassion meditation", "Loving-kindness to self"],
          tips: "Treat yourself as you would a good friend facing difficulties"
        },
      ],
    },
    {
      id: "mbct-week6",
      name: "MBCT Week 6: Thoughts Are Not Facts",
      description: "Cognitive flexibility and thought awareness practices",
      icon: "fas fa-brain",
      color: "bg-indigo-100 text-indigo-600",
      sessions: [
        { 
          name: "Morning Practice (20-25 min)", 
          duration: 1500, 
          description: "Thought Awareness Exercise (15 min) + Mindful Breathing (5-10 min): Note negative thoughts as 'mental events,' not facts.",
          practices: ["Thought awareness exercise (15 min)", "Mindful breathing (5-10 min)"],
          tips: "Label thoughts as 'thinking' rather than believing them as truth"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Cognitive Reflection Journal: Write down one distorted thought and a mindful reframe.",
          practices: ["Cognitive reframing exercise", "Mindful thought examination"],
          tips: "Ask: 'Is this thought helpful?' rather than 'Is it true?'"
        },
      ],
    },
    {
      id: "mbct-week7",
      name: "MBCT Week 7: Self-Care & Stress Management",
      description: "Daily stress tools and self-care planning",
      icon: "fas fa-spa",
      color: "bg-teal-100 text-teal-600",
      sessions: [
        { 
          name: "Morning Practice (20 min)", 
          duration: 1200, 
          description: "3-Minute Breathing Space (practice 3x daily) + Mindful Movement/Stretching (10-15 min).",
          practices: ["3-minute breathing space (3x daily)", "Mindful stretching (10-15 min)"],
          tips: "Use breathing space during stressful moments throughout the day"
        },
        { 
          name: "Evening Practice (10-15 min)", 
          duration: 900, 
          description: "Self-Care Planning: Identify one action for tomorrow to reduce stress or enhance well-being.",
          practices: ["Self-care action planning", "Stress reduction strategies"],
          tips: "Choose realistic, specific self-care actions you can actually do"
        },
      ],
    },
    {
      id: "mbct-week8",
      name: "MBCT Week 8: Maintaining New Learning",
      description: "Integration and long-term practice planning",
      icon: "fas fa-graduation-cap",
      color: "bg-yellow-100 text-yellow-600",
      sessions: [
        { 
          name: "Morning Practice (20-25 min)", 
          duration: 1500, 
          description: "Combined Practice: Body scan (10 min) + Sitting meditation (10-15 min). Plan one way to bring mindfulness into daily activities.",
          practices: ["Combined body scan + sitting (20-25 min)", "Daily mindfulness integration planning"],
          tips: "Choose specific daily activities to practice mindfulness (washing dishes, walking)"
        },
        { 
          name: "Evening Practice (10-15 min)", 
          duration: 900, 
          description: "Reflective Journaling: Review 8-week progress, note lessons learned, set intention for continuing practice.",
          practices: ["Progress reflection journaling", "Future practice intention setting"],
          tips: "Celebrate small changes - transformation happens gradually"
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
            MBCT 8-Week Program for Depression (PHQ-9)
          </h3>
          <div className="text-sm text-purple-700 space-y-1">
            <p><strong>Daily Practice:</strong> 30-45 minutes total (morning 20-25 min + evening 10-20 min)</p>
            <p><strong>Structure:</strong> Each week builds on the previous, targeting specific depression patterns</p>
            <p><strong>Micro-Practices:</strong> 1-2 minute "mini pauses" during the day + awareness reminders</p>
            <p><strong>Integration:</strong> Mindfulness during daily activities (dishes, walking, driving)</p>
            <p><strong>Key Principle:</strong> Consistency over perfection - missed days are part of learning</p>
          </div>
          <div className="mt-3 p-3 bg-white rounded border border-purple-200">
            <p className="text-xs text-purple-600 font-medium">
              <i className="fas fa-lightbulb mr-1"></i>
              Each week specifically addresses common PHQ-9 depression symptoms through evidence-based mindfulness practices
            </p>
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

      {/* MBCT 8-Week Program Grid */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">MBCT 8-Week Program for Depression</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {sessionCategories.filter(cat => cat.id.startsWith('mbct-week')).map((week) => (
            <Card key={week.id} className="hover:shadow-md transition-shadow border-l-4 border-purple-500">
              <CardHeader className="text-center pb-3">
                <div className={`w-10 h-10 ${week.color} rounded-full flex items-center justify-center mx-auto mb-2`}>
                  <i className={`${week.icon} text-lg`}></i>
                </div>
                <CardTitle className="text-sm font-semibold">{week.name.replace('MBCT ', '')}</CardTitle>
                <p className="text-xs text-gray-600">{week.description}</p>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-1 mb-3">
                  {week.sessions.map((session, index) => (
                    <div key={index} className="text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600 font-medium">{session.name}</span>
                        <span className="text-gray-400">{formatDuration(session.duration)}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => startSession(week.id, week.sessions[0].name, week.sessions[0].duration)}
                  data-testid={`button-start-${week.id}`}
                >
                  Start This Week
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Other Session Categories */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Relief Sessions</h2>
        <div className="grid md:grid-cols-3 gap-6 mb-6">
        {sessionCategories.filter(cat => !cat.id.startsWith('mbct-week')).map((category) => (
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
                    {(session as any).practices && (
                      <div className="text-xs text-gray-500 ml-2">
                        {(session as any).practices.slice(0, 2).join(" • ")}
                      </div>
                    )}
                    {(session as any).tips && index === 0 && (
                      <div className="text-xs text-blue-600 ml-2 italic">
                        {(session as any).tips}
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
                {category.id.startsWith('mbct-week') ? 'Start This Week' : 'Start Session'}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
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
                        {session.startedAt ? new Date(session.startedAt).toLocaleDateString() : 'Today'} • {formatDuration(session.duration)}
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
