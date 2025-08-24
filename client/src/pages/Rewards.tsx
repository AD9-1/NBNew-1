import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Award, TrendingUp, Star, Zap, Target } from "lucide-react";
import GamificationDashboard from "@/components/gamification/GamificationDashboard";
import { ReferralSystem } from "@/components/referrals/ReferralSystem";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Mock data for demonstration
const AVAILABLE_BADGES = [
  {
    id: 1,
    name: "First Steps",
    description: "Complete your first meditation session",
    category: "meditation",
    rarity: "common",
    pointsAwarded: 25,
    unlocked: false,
    progress: 0,
    target: 1,
  },
  {
    id: 2,
    name: "Mindful Explorer", 
    description: "Complete 10 meditation sessions",
    category: "meditation",
    rarity: "rare",
    pointsAwarded: 100,
    unlocked: false,
    progress: 3,
    target: 10,
  },
  {
    id: 3,
    name: "Self-Aware",
    description: "Complete your first mental health assessment",
    category: "assessment", 
    rarity: "common",
    pointsAwarded: 50,
    unlocked: true,
    progress: 1,
    target: 1,
  },
  {
    id: 4,
    name: "Consistent Tracker",
    description: "Log your mood for 7 consecutive days",
    category: "streak",
    rarity: "rare", 
    pointsAwarded: 150,
    unlocked: false,
    progress: 4,
    target: 7,
  },
  {
    id: 5,
    name: "Wellness Warrior",
    description: "Reach 1000 total points",
    category: "milestone",
    rarity: "epic",
    pointsAwarded: 200,
    unlocked: false,
    progress: 245,
    target: 1000,
  },
];

const RARITY_COLORS = {
  common: "bg-gray-100 text-gray-800 border-gray-300",
  rare: "bg-blue-100 text-blue-800 border-blue-300",
  epic: "bg-purple-100 text-purple-800 border-purple-300",
  legendary: "bg-yellow-100 text-yellow-800 border-yellow-300",
};

const ACTIVITIES = [
  {
    name: "Start Meditation",
    description: "Begin a mindfulness session",
    points: 5,
    icon: Trophy,
    action: "meditation_started",
  },
  {
    name: "Complete Assessment", 
    description: "Finish a mental health assessment",
    points: 25,
    icon: Award,
    action: "assessment_completed",
  },
  {
    name: "Log Mood",
    description: "Record your daily mood",
    points: 10,
    icon: Star,
    action: "mood_logged",
  },
  {
    name: "Track Stress",
    description: "Monitor your stress levels",
    points: 10,
    icon: Target,
    action: "stress_logged",
  },
];

export default function Rewards() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Award points mutation for testing
  const awardPointsMutation = useMutation({
    mutationFn: async ({ activityType, activityData }: { activityType: string; activityData: any }) => {
      const response = await apiRequest('POST', '/api/gamification/award-points', {
        activityType,
        activityData,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Points Awarded!",
          description: data.message,
        });
        queryClient.invalidateQueries({ queryKey: ['/api/gamification/status'] });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to award points",
        variant: "destructive",
      });
    },
  });

  const testActivity = (action: string, points: number) => {
    awardPointsMutation.mutate({
      activityType: action,
      activityData: { id: Date.now(), points },
    });
  };

  const filteredBadges = selectedCategory === "all" 
    ? AVAILABLE_BADGES 
    : AVAILABLE_BADGES.filter(badge => badge.category === selectedCategory);

  return (
    <div className="container mx-auto px-4 py-8 space-y-8" data-testid="rewards-page">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
          Wellness Rewards
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Track your progress, earn points, and unlock achievements on your mental wellness journey
        </p>
      </div>

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard" data-testid="tab-dashboard">
            <TrendingUp className="w-4 h-4 mr-2" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="badges" data-testid="tab-badges">
            <Award className="w-4 h-4 mr-2" />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="referrals" data-testid="tab-referrals">
            <Star className="w-4 h-4 mr-2" />
            Referrals
          </TabsTrigger>
          <TabsTrigger value="activities" data-testid="tab-activities">
            <Zap className="w-4 h-4 mr-2" />
            Test Activities
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <GamificationDashboard />
        </TabsContent>

        <TabsContent value="referrals" className="space-y-6">
          <ReferralSystem />
        </TabsContent>

        <TabsContent value="badges" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Achievement Badges</CardTitle>
              <CardDescription>
                Unlock these badges by completing wellness activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-6">
                <Button
                  variant={selectedCategory === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("all")}
                  data-testid="filter-all"
                >
                  All
                </Button>
                <Button
                  variant={selectedCategory === "meditation" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("meditation")}
                  data-testid="filter-meditation"
                >
                  Meditation
                </Button>
                <Button
                  variant={selectedCategory === "assessment" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("assessment")}
                  data-testid="filter-assessment"
                >
                  Assessments
                </Button>
                <Button
                  variant={selectedCategory === "streak" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("streak")}
                  data-testid="filter-streak"
                >
                  Streaks
                </Button>
                <Button
                  variant={selectedCategory === "milestone" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("milestone")}
                  data-testid="filter-milestone"
                >
                  Milestones
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="badges-grid">
                {filteredBadges.map((badge) => (
                  <Card 
                    key={badge.id} 
                    className={`transition-all duration-200 ${
                      badge.unlocked 
                        ? 'border-green-200 bg-green-50 dark:bg-green-950' 
                        : 'border-gray-200 opacity-75'
                    }`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className={`p-2 rounded-full ${
                          badge.unlocked 
                            ? 'bg-green-100 text-green-600' 
                            : 'bg-gray-100 text-gray-400'
                        }`}>
                          <Trophy className="h-5 w-5" />
                        </div>
                        <Badge 
                          variant="outline" 
                          className={RARITY_COLORS[badge.rarity as keyof typeof RARITY_COLORS]}
                        >
                          {badge.rarity}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{badge.name}</CardTitle>
                      <CardDescription>{badge.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{badge.progress}/{badge.target}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${
                              badge.unlocked ? 'bg-green-600' : 'bg-blue-600'
                            }`}
                            style={{ width: `${Math.min((badge.progress / badge.target) * 100, 100)}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">
                            +{badge.pointsAwarded} points
                          </span>
                          {badge.unlocked && (
                            <Badge variant="secondary" className="text-green-600">
                              Unlocked!
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Activities</CardTitle>
              <CardDescription>
                Try these activities to test the point-earning system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="test-activities">
                {ACTIVITIES.map((activity, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                            <activity.icon className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="font-medium">{activity.name}</p>
                            <p className="text-sm text-muted-foreground">{activity.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-green-600">+{activity.points} points</p>
                          <Button
                            size="sm"
                            onClick={() => testActivity(activity.action, activity.points)}
                            disabled={awardPointsMutation.isPending}
                            data-testid={`test-${activity.action}`}
                          >
                            {awardPointsMutation.isPending ? "..." : "Test"}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}