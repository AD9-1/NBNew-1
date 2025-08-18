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
          description: "Body Scan Meditation (15-20 min): 1) Lie comfortably, close eyes 2) Start at toes, notice warmth/coolness/tingling 3) Slowly move up legs, torso, arms, neck, head 4) Don't try to change sensations, just observe 5) Set one mindful intention for today",
          practices: ["Body scan meditation", "Set one mindful intention for the day"],
          tips: "Notice each step while walking - break autopilot patterns",
          exercises: "1. Body scan: Toes→feet→calves→thighs→hips→belly→chest→shoulders→arms→hands→neck→face→head (2-3 min each area). 2. Intention setting: Choose one daily activity to do mindfully (brushing teeth, walking, eating)"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Reflective Journaling: 1) Write down 3 moments you were on 'autopilot' today 2) Write 3 moments you were fully present 3) Notice the difference in how each felt",
          practices: ["Reflective journaling", "Autopilot vs. present moment awareness"],
          tips: "No judgment - simply observe when you were present vs. automatic",
          exercises: "1. Autopilot moments: When did you act automatically? (driving, eating, scrolling phone). 2. Present moments: When were you fully aware? (conversation, nature, activity). 3. Reflection: What made the difference?"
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
          description: "Mindful Breathing (10 min): 1) Sit comfortably, spine straight 2) Focus on natural breath at nostrils 3) Count breaths 1-10, repeat 4) When mind wanders, gently return. Mindful Eating (10 min): 1) Choose small food item 2) Look, smell, touch before eating 3) Chew slowly, taste fully 4) Notice texture, temperature, flavors",
          practices: ["Mindful breathing (10 min)", "Mindful eating breakfast/snack (10 min)"],
          tips: "Notice when attention drifts during breathing - gently return focus",
          exercises: "1. Breathing: Sit→breathe naturally→count 1-10→notice wandering→return to breath. 2. Eating: Choose raisin/nut→examine with all senses→chew 20+ times→swallow mindfully. 3. Integration: Eat one meal today completely mindfully"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Gratitude Awareness: 1) Recall 3 specific moments from today 2) Focus on sensory details (what you saw, heard, felt) 3) Notice appreciation in your body 4) Write them down",
          practices: ["Gratitude reflection", "Present-moment appreciation"],
          tips: "Focus on specific sensory details of grateful experiences",
          exercises: "1. Moment 1: What did you see/hear/feel? How did gratitude feel in your body? 2. Moment 2: Focus on textures, sounds, colors that brought joy. 3. Moment 3: Notice warmth, lightness, or expansion from appreciation"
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
          description: "Sitting Meditation (15 min): 1) Sit upright, eyes closed 2) Focus on breath at belly 3) When thoughts arise, note 'thinking' 4) Return to breath without judgment. Mindful Walking (5-10 min): 1) Walk very slowly 2) Feel each foot lifting, moving, placing 3) Notice balance, weight shifts 4) Coordinate with breathing",
          practices: ["Sitting meditation (15 min)", "Mindful walking (5-10 min)"],
          tips: "When mind wanders, gently return to breath - no self-criticism",
          exercises: "1. Sitting: Breath→thoughts arise→label 'thinking'→return to breath (repeat cycle). 2. Walking: Lift foot→move forward→place down→feel weight shift→repeat slowly. 3. Integration: Take 3 mindful breaths before each new activity today"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Thought Observation Journal: 1) List 5 recurring thoughts from today 2) Notice if they were past/future focused 3) Rate emotional intensity 1-10 4) Practice seeing thoughts as mental events, not facts",
          practices: ["Thought observation journaling", "Non-judgmental awareness"],
          tips: "Observe thoughts like clouds passing - don't engage with content",
          exercises: "1. Thought log: 'I'm behind on work' (future, intensity 7). 2. Pattern notice: Are thoughts mostly worry/regret/planning? 3. Practice: 'I'm having the thought that...' before each thought. 4. Perspective: Thoughts are mental weather, not reality"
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
          description: "Mindful Movement (15-20 min): 1) Gentle neck rolls→shoulder rolls→arm circles 2) Cat-cow stretches→child's pose 3) Notice resistance/ease in each movement 4) Breathe into tight areas. Breath Awareness (5 min): 1) Notice how breath changed during movement 2) Feel breath in different body parts 3) Practice breathing into discomfort",
          practices: ["Mindful yoga/movement (15-20 min)", "Breath awareness (5 min)"],
          tips: "Notice how breath changes with movement - stay present with sensations",
          exercises: "1. Movement sequence: Neck→shoulders→spine→hips (2-3 min each). 2. Discomfort practice: When you feel tension, breathe into that area for 30 seconds. 3. Integration: Notice body tension 3x today, breathe into it instead of avoiding"
        },
        { 
          name: "Evening Practice (10-15 min)", 
          duration: 900, 
          description: "Discomfort Reflection: 1) Recall 3 uncomfortable moments today (physical/emotional) 2) Notice your automatic response (avoid/resist/fix) 3) Practice accepting discomfort for 2 minutes 4) Journal insights about your patterns",
          practices: ["Discomfort awareness reflection", "Response pattern observation"],
          tips: "Notice automatic reactions to discomfort - physical and emotional",
          exercises: "1. Physical discomfort: Hunger, tired eyes, sore back - how did you react? 2. Emotional discomfort: Frustration, sadness, anxiety - what was your first impulse? 3. Practice: Sit with discomfort for 2 min without fixing. 4. Insight: What patterns do you notice?"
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
          description: "Non-Reactive Meditation (15-20 min): 1) Sit and breathe normally 2) When emotions arise, don't push away 3) Say 'I notice anger/sadness/fear' 4) Let emotions be present like guests. Mindful Pause (5 min): 1) Before 3 activities today, pause 2) Take 3 breaths 3) Set intention for the activity",
          practices: ["Non-reactive sitting meditation (15-20 min)", "Mindful pause before activities"],
          tips: "Allow difficult emotions to be present without trying to fix them",
          exercises: "1. Emotion practice: Feel emotion→name it→breathe with it→don't fix or feed it. 2. RAIN technique: Recognize→Allow→Investigate kindly→Non-attachment. 3. Pauses: Before meals, calls, tasks - pause, breathe, set intention"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Self-Compassion Practice: 1) Recall a difficult moment from today 2) Place hand on heart 3) Say 'This was a moment of suffering' 4) Say 'Suffering is part of life' 5) Say 'May I be kind to myself' 6) Offer yourself words of comfort",
          practices: ["Self-compassion meditation", "Loving-kindness to self"],
          tips: "Treat yourself as you would a good friend facing difficulties",
          exercises: "1. Difficult moment: What happened that was hard? 2. Self-compassion phrases: 'This is difficult. I'm not alone. May I be gentle with myself.' 3. Friend practice: What would you say to a friend in this situation? Say it to yourself. 4. Body compassion: Send warmth to areas holding tension"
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
          description: "Thought Awareness (15 min): 1) Sit quietly, observe thoughts 2) When negative thought arises, say 'I'm having the thought that...' 3) Notice: Is this helpful? 4) Return to breath. Mindful Breathing (5-10 min): 1) Focus on breath 2) If negative thoughts come, acknowledge and release 3) Use breath as anchor to present moment",
          practices: ["Thought awareness exercise (15 min)", "Mindful breathing (5-10 min)"],
          tips: "Label thoughts as 'thinking' rather than believing them as truth",
          exercises: "1. Thought labeling: 'I'm having the thought that I'm not good enough' vs 'I'm not good enough'. 2. Helpful question: 'Is this thought helping me right now?' 3. Distance technique: Imagine thoughts as leaves floating down a stream. 4. Present anchor: Return to breath when caught in thought spirals"
        },
        { 
          name: "Evening Practice (10 min)", 
          duration: 600, 
          description: "Cognitive Reframing: 1) Write one negative thought from today 2) Identify the thinking pattern (all-or-nothing, catastrophizing, etc.) 3) Write a more balanced, compassionate perspective 4) Practice the new thought with your breath",
          practices: ["Cognitive reframing exercise", "Mindful thought examination"],
          tips: "Ask: 'Is this thought helpful?' rather than 'Is it true?'",
          exercises: "1. Negative thought: 'I always mess things up'. 2. Pattern recognition: All-or-nothing thinking. 3. Balanced reframe: 'I made a mistake, and I can learn from it. Everyone makes mistakes.' 4. Integration: Breathe in new perspective, breathe out old pattern"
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
          description: "3-Minute Breathing Space (3x daily): 1) STOP - Notice what's happening now 2) BREATHE - Focus on 3 deep breaths 3) PROCEED - Continue with awareness. Mindful Stretching (10-15 min): 1) Gentle neck stretches 2) Shoulder blade squeezes 3) Spinal twists 4) Hip circles 5) Breathe into each stretch",
          practices: ["3-minute breathing space (3x daily)", "Mindful stretching (10-15 min)"],
          tips: "Use breathing space during stressful moments throughout the day",
          exercises: "1. Breathing space triggers: Set 3 phone alarms for breathing space practice. 2. Stress moments: Before difficult conversations, during overwhelm, when body is tense. 3. Stretching sequence: Neck→shoulders→spine→hips (2-3 min each). 4. Integration: Use breathing space instead of reactive habits"
        },
        { 
          name: "Evening Practice (10-15 min)", 
          duration: 900, 
          description: "Self-Care Planning: 1) Rate today's stress level 1-10 2) Identify 3 stress triggers 3) Choose 1 self-care action for tomorrow 4) Plan when and how you'll do it 5) Set a realistic intention",
          practices: ["Self-care action planning", "Stress reduction strategies"],
          tips: "Choose realistic, specific self-care actions you can actually do",
          exercises: "1. Stress assessment: What contributed to stress today? 2. Self-care menu: 5-min walk, hot bath, call friend, listen to music, journal. 3. Specific plan: 'Tomorrow at 2pm I will take a 10-min walk outside.' 4. Obstacles: What might prevent this? How will I adapt?"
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
          description: "Combined Practice: Body Scan (10 min): Full body awareness from toes to head. Sitting Meditation (10-15 min): Focus on breath, allow all thoughts/emotions. Integration Planning: Choose 1 daily activity to make mindful (commuting, cooking, cleaning). Set specific mindfulness reminders.",
          practices: ["Combined body scan + sitting (20-25 min)", "Daily mindfulness integration planning"],
          tips: "Choose specific daily activities to practice mindfulness (washing dishes, walking)",
          exercises: "1. Body scan: Notice tension, tingling, warmth - don't change, just observe. 2. Sitting: Breath awareness with complete acceptance of whatever arises. 3. Integration choice: Pick 1 routine activity to transform into mindfulness practice. 4. Reminders: Set phone notes or visual cues for mindful moments"
        },
        { 
          name: "Evening Practice (10-15 min)", 
          duration: 900, 
          description: "8-Week Reflection: 1) What has changed in how you relate to thoughts/emotions? 2) Which practices were most helpful? 3) What will you continue? 4) How will you maintain practice? 5) Set 3-month mindfulness intention",
          practices: ["Progress reflection journaling", "Future practice intention setting"],
          tips: "Celebrate small changes - transformation happens gradually",
          exercises: "1. Changes noticed: Less reactive to thoughts? More self-compassion? Better stress management? 2. Favorite practices: Which weeks/exercises helped most? 3. Maintenance plan: Daily 10-min practice? Weekly longer session? 4. Support: Apps, groups, books to continue learning?"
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
                    {(session as any).exercises && index === 0 && (
                      <div className="text-xs text-green-600 ml-2 italic mt-1">
                        <strong>Exercise:</strong> {(session as any).exercises.split('.')[0]}...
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
