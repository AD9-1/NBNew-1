import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Trophy, 
  Star, 
  TrendingUp, 
  Award, 
  Zap, 
  Target,
  Calendar,
  Activity,
  Brain,
  Heart,
  Shield
} from "lucide-react";

interface GamificationStatus {
  userReward: {
    totalPoints: number;
    currentLevel: number;
    pointsToNextLevel: number;
    currentStreak: number;
    longestStreak: number;
  } | null;
  badges: any[];
  recentPoints: Array<{
    points: number;
    description: string;
    activityType: string;
    earnedAt: string;
  }>;
  nextLevelInfo: {
    level: number;
    name: string;
    pointsNeeded: number;
    progress: number;
  };
}

const LEVEL_COLORS = {
  1: "from-green-400 to-green-600",
  2: "from-blue-400 to-blue-600", 
  3: "from-purple-400 to-purple-600",
  4: "from-yellow-400 to-yellow-600",
  5: "from-red-400 to-red-600",
} as const;

const LEVEL_ICONS = {
  1: Activity,
  2: Brain,
  3: Heart,
  4: Shield,
  5: Trophy,
} as const;

export default function GamificationDashboard() {
  const { data: status, isLoading } = useQuery<GamificationStatus>({
    queryKey: ['/api/gamification/status'],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96" data-testid="gamification-loading">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const userReward = status?.userReward;
  const currentLevel = userReward?.currentLevel || 1;
  const LevelIcon = LEVEL_ICONS[Math.min(currentLevel, 5) as keyof typeof LEVEL_ICONS];
  const levelGradient = LEVEL_COLORS[Math.min(currentLevel, 5) as keyof typeof LEVEL_COLORS];

  return (
    <div className="space-y-6" data-testid="gamification-dashboard">
      {/* Level and Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Current Level */}
        <Card className="relative overflow-hidden">
          <div className={`absolute inset-0 bg-gradient-to-br ${levelGradient} opacity-10`} />
          <CardHeader className="relative">
            <div className="flex items-center space-x-3">
              <div className={`p-3 rounded-full bg-gradient-to-br ${levelGradient} text-white`}>
                <LevelIcon className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-2xl" data-testid="current-level">
                  Level {currentLevel}
                </CardTitle>
                <CardDescription>{status?.nextLevelInfo.name}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to next level</span>
                <span data-testid="points-to-next">{status?.nextLevelInfo.pointsNeeded || 0} points needed</span>
              </div>
              <Progress 
                value={status?.nextLevelInfo.progress || 0} 
                className="h-2"
                data-testid="level-progress"
              />
            </div>
          </CardContent>
        </Card>

        {/* Total Points */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Points</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="total-points">
              {userReward?.totalPoints?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Earned through wellness activities
            </p>
          </CardContent>
        </Card>

        {/* Current Streak */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <Zap className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="current-streak">
              {userReward?.currentStreak || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Days of consistent activity
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities and Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Points */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Recent Activities</span>
            </CardTitle>
            <CardDescription>Your latest point-earning activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3" data-testid="recent-activities">
              {status?.recentPoints && status.recentPoints.length > 0 ? (
                status.recentPoints.slice(0, 5).map((activity, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.earnedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="secondary" className="ml-2">
                      +{activity.points}
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Start your wellness journey to earn points!</p>
                  <p className="text-xs mt-1">Try meditation, assessments, or mood tracking</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Badges Earned */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="h-5 w-5" />
              <span>Achievements</span>
            </CardTitle>
            <CardDescription>Badges you've earned along the way</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3" data-testid="user-badges">
              {status?.badges && status.badges.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {status.badges.slice(0, 6).map((badge, index) => (
                    <div key={index} className="flex items-center space-x-2 p-2 border rounded-lg">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
                        <Trophy className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{badge.name || 'Achievement'}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(badge.earnedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Award className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No badges earned yet</p>
                  <p className="text-xs mt-1">Complete activities to unlock achievements!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Motivational Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Your Wellness Journey</span>
          </CardTitle>
          <CardDescription>Keep up the great work!</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600" data-testid="longest-streak">
                {userReward?.longestStreak || 0}
              </div>
              <p className="text-sm text-muted-foreground">Longest Streak</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600" data-testid="total-activities">
                {status?.recentPoints?.length || 0}
              </div>
              <p className="text-sm text-muted-foreground">Activities Completed</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600" data-testid="badges-earned">
                {status?.badges?.length || 0}
              </div>
              <p className="text-sm text-muted-foreground">Badges Earned</p>
            </div>
          </div>
          
          <Separator className="my-4" />
          
          <div className="text-center space-y-2">
            <h4 className="font-semibold">Ready for your next challenge?</h4>
            <p className="text-sm text-muted-foreground">
              Complete a meditation session, take an assessment, or log your mood to earn more points!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}