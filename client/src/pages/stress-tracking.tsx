import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import StressChart from "@/components/stress/StressChart";
import { Clock, Heart, Activity, Brain, Zap, Info } from "lucide-react";
import type { StressLevel } from "@shared/schema";

export default function StressTracking() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentStressLevel, setCurrentStressLevel] = useState([5]);
  const [note, setNote] = useState("");
  const [timeFilter, setTimeFilter] = useState("7d");

  const { data: stressLevels = [], isLoading } = useQuery<StressLevel[]>({
    queryKey: ['/api/stress', timeFilter],
    queryFn: async () => {
      const days = timeFilter === "7d" ? 7 : timeFilter === "30d" ? 30 : 90;
      const response = await fetch(`/api/stress?days=${days}`, {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    },
    retry: false,
  });

  // Get stress insights including baseline period status
  const { data: stressInsights, isLoading: insightsLoading } = useQuery({
    queryKey: ['/api/stress/insights', timeFilter],
    queryFn: async () => {
      const days = timeFilter === "7d" ? 7 : timeFilter === "30d" ? 30 : 90;
      const response = await fetch(`/api/stress/insights?days=${days}`, {
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    },
    retry: false,
  });

  const recordStressMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/stress', {
        level: currentStressLevel[0],
        note: note.trim() || undefined,
      });
      return response.json();
    },
    onSuccess: () => {
      setNote("");
      setCurrentStressLevel([5]);
      queryClient.invalidateQueries({ queryKey: ['/api/stress'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stress', timeFilter] });
      toast({
        title: "Stress Level Recorded",
        description: "Your stress level has been saved successfully.",
      });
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
        description: "Failed to record stress level. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getStressLevelColor = (level: number) => {
    if (level <= 3) return "text-green-600";
    if (level <= 6) return "text-yellow-600";
    return "text-red-600";
  };

  const getStressLevelLabel = (level: number) => {
    if (level <= 3) return "Low Stress";
    if (level <= 6) return "Moderate Stress";
    return "High Stress";
  };

  const getInsights = () => {
    if (!stressLevels || stressLevels.length < 2) return [];
    
    const recent = stressLevels.slice(0, 7);
    const average = recent.reduce((sum: number, level: StressLevel) => sum + level.level, 0) / recent.length;
    const trend = recent.length >= 3 ? 
      (recent[0].level + recent[1].level) / 2 - (recent[recent.length-2].level + recent[recent.length-1].level) / 2 : 0;

    const insights = [];
    if (trend < -0.5) {
      insights.push({
        icon: "fas fa-chart-line text-green-600",
        text: "Stress levels are improving",
        subtext: "Great progress this week!"
      });
    } else if (trend > 0.5) {
      insights.push({
        icon: "fas fa-exclamation-triangle text-yellow-600",
        text: "Stress levels are increasing",
        subtext: "Consider stress management techniques"
      });
    }

    if (average > 7) {
      insights.push({
        icon: "fas fa-heart text-blue-600",
        text: "Consider professional support",
        subtext: "High stress levels detected"
      });
    }

    return insights;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-48 bg-gray-200 rounded-lg"></div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="h-32 bg-gray-200 rounded-lg"></div>
            <div className="h-32 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl" data-testid="stress-tracking-page">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="title-stress-tracking">Stress Tracking</h1>
        <p className="text-gray-600" data-testid="subtitle-stress-tracking">
          Advanced stress monitoring with wearable integration and AI-powered insights
        </p>
      </div>

      {/* Baseline Period Alert */}
      {stressInsights?.baselinePeriod && (
        <Alert className="mb-6 border-blue-300 bg-blue-50" data-testid="alert-baseline-period">
          <Clock className="h-4 w-4 text-blue-600" />
          <AlertDescription>
            <div className="text-blue-800">
              <h4 className="font-semibold mb-2">Building Your Personal Stress Baseline</h4>
              <p className="mb-3">
                We're collecting data for the next {stressInsights.daysRemaining} days to understand your unique stress patterns. 
                This helps us provide more accurate insights and personalized recommendations.
              </p>
              <div className="flex items-center gap-3">
                <Progress 
                  value={(stressInsights.entriesCollected / stressInsights.recommendedEntries) * 100} 
                  className="flex-1"
                />
                <span className="text-sm font-medium">
                  {stressInsights.entriesCollected}/{stressInsights.recommendedEntries} entries
                </span>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Enhanced Insights Cards - Only show after baseline period */}
      {stressInsights && !stressInsights.baselinePeriod && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
          <Card data-testid="card-avg-stress">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-blue-500" />
                <CardTitle className="text-lg">Avg Stress</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600" data-testid="value-avg-stress">
                {stressInsights.avgStress}/10
              </div>
              <p className="text-sm text-gray-600">Past {timeFilter === "7d" ? "7 days" : timeFilter === "30d" ? "30 days" : "90 days"}</p>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-heart-rate">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-500" />
                <CardTitle className="text-lg">Avg Heart Rate</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600" data-testid="value-avg-heart-rate">
                {stressInsights.avgHeartRate} BPM
              </div>
              <p className="text-sm text-gray-600">From wearable devices</p>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-hrv">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-green-500" />
                <CardTitle className="text-lg">Heart Rate Variability</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="value-avg-hrv">
                {stressInsights.avgHRV}ms
              </div>
              <p className="text-sm text-gray-600">Higher is better</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stress-trend">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-purple-500" />
                <CardTitle className="text-lg">Trend</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <Badge 
                  variant={stressInsights.trends?.trend === 'decreasing' ? 'default' : 
                          stressInsights.trends?.trend === 'increasing' ? 'destructive' : 'secondary'}
                  data-testid="badge-stress-trend"
                >
                  {stressInsights.trends?.trend === 'decreasing' ? '↓ Improving' :
                   stressInsights.trends?.trend === 'increasing' ? '↑ Increasing' : '→ Stable'}
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {stressInsights.trends?.change && `${Math.abs(stressInsights.trends.change)} point change`}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Correlations and Recommendations - Only show after baseline */}
      {stressInsights && !stressInsights.baselinePeriod && stressInsights.correlations && (
        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <Card data-testid="card-correlations">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                Stress Correlations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center" data-testid="correlation-sleep">
                  <span className="text-sm">Sleep Quality</span>
                  <Badge variant={Math.abs(stressInsights.correlations.sleepStress) > 0.5 ? 'default' : 'secondary'}>
                    {Math.round(Math.abs(stressInsights.correlations.sleepStress) * 100)}% correlation
                  </Badge>
                </div>
                <div className="flex justify-between items-center" data-testid="correlation-activity">
                  <span className="text-sm">Physical Activity</span>
                  <Badge variant={Math.abs(stressInsights.correlations.activityStress) > 0.3 ? 'default' : 'secondary'}>
                    {Math.round(Math.abs(stressInsights.correlations.activityStress) * 100)}% correlation
                  </Badge>
                </div>
                <div className="flex justify-between items-center" data-testid="correlation-heart-rate">
                  <span className="text-sm">Heart Rate</span>
                  <Badge variant={Math.abs(stressInsights.correlations.heartRateStress) > 0.5 ? 'default' : 'secondary'}>
                    {Math.round(Math.abs(stressInsights.correlations.heartRateStress) * 100)}% correlation
                  </Badge>
                </div>
                <div className="flex justify-between items-center" data-testid="correlation-hrv">
                  <span className="text-sm">Heart Rate Variability</span>
                  <Badge variant={Math.abs(stressInsights.correlations.hrvStress) > 0.4 ? 'default' : 'secondary'}>
                    {Math.round(Math.abs(stressInsights.correlations.hrvStress) * 100)}% correlation
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-recommendations">
            <CardHeader>
              <CardTitle>Personalized Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stressInsights.recommendations?.length > 0 ? (
                  stressInsights.recommendations.map((recommendation: string, index: number) => (
                    <div key={index} className="flex items-start gap-3" data-testid={`recommendation-${index}`}>
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                      <p className="text-sm text-gray-700">{recommendation}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">Keep tracking to get personalized recommendations.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Manual Stress Input */}

      <Card className="mb-6" data-testid="card-manual-stress-input">
        <CardHeader>
          <CardTitle>Record Your Current Stress Level</CardTitle>
          <p className="text-sm text-gray-600">
            {stressInsights?.baselinePeriod ? 
              "Help us understand your baseline stress patterns" : 
              "Track your stress levels with detailed insights"
            }
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-gray-600">Low stress</span>
                <span className={`text-lg font-semibold ${getStressLevelColor(currentStressLevel[0])}`}>
                  {currentStressLevel[0]} - {getStressLevelLabel(currentStressLevel[0])}
                </span>
                <span className="text-sm text-gray-600">High stress</span>
              </div>
              <Slider
                value={currentStressLevel}
                onValueChange={setCurrentStressLevel}
                min={1}
                max={10}
                step={1}
                className="w-full"
                data-testid="slider-stress-level"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>1</span>
                <span>5</span>
                <span>10</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Add a note (optional)
              </label>
              <Textarea
                placeholder="What's contributing to your stress level today?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                data-testid="textarea-stress-note"
              />
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={() => recordStressMutation.mutate()}
                disabled={recordStressMutation.isPending}
                className="bg-primary hover:bg-teal-700 text-white"
                data-testid="button-record-stress"
              >
                {recordStressMutation.isPending ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : null}
                Record Level
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stress Chart */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Stress Trends</CardTitle>
            <div className="flex space-x-2">
              <Button
                variant={timeFilter === "7d" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeFilter("7d")}
                className={timeFilter === "7d" ? "bg-primary text-white" : ""}
                data-testid="button-filter-7d"
              >
                7D
              </Button>
              <Button
                variant={timeFilter === "30d" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeFilter("30d")}
                className={timeFilter === "30d" ? "bg-primary text-white" : ""}
                data-testid="button-filter-30d"
              >
                30D
              </Button>
              <Button
                variant={timeFilter === "90d" ? "default" : "outline"}
                size="sm"
                onClick={() => setTimeFilter("90d")}
                className={timeFilter === "90d" ? "bg-primary text-white" : ""}
                data-testid="button-filter-90d"
              >
                90D
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <StressChart data={stressLevels} timeFilter={timeFilter} />
        </CardContent>
      </Card>

      {/* Insights and Recommendations */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Insights</CardTitle>
          </CardHeader>
          <CardContent>
            {getInsights().length === 0 ? (
              <div className="text-center py-4">
                <p className="text-gray-500">Record more stress levels to see insights</p>
              </div>
            ) : (
              <div className="space-y-4">
                {getInsights().map((insight, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <i className={`${insight.icon} mt-1 text-base`}></i>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{insight.text}</p>
                      <p className="text-xs text-gray-600">{insight.subtext}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <i className="fas fa-leaf text-blue-600"></i>
                  <span className="text-sm font-medium text-blue-900">Try Meditation</span>
                </div>
                <p className="text-xs text-blue-700 mb-2">5-minute breathing exercise recommended</p>
                <Button
                  size="sm"
                  className="text-xs bg-blue-600 hover:bg-blue-700 text-white"
                  asChild
                  data-testid="button-start-meditation"
                >
                  <a href="/meditation">Start Session</a>
                </Button>
              </div>
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <i className="fas fa-clipboard-check text-green-600"></i>
                  <span className="text-sm font-medium text-green-900">Take Assessment</span>
                </div>
                <p className="text-xs text-green-700 mb-2">Complete GAD-7 for detailed analysis</p>
                <Button
                  size="sm"
                  className="text-xs bg-green-600 hover:bg-green-700 text-white"
                  asChild
                  data-testid="button-take-assessment"
                >
                  <a href="/assessments">Take Assessment</a>
                </Button>
              </div>
              <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-center space-x-2 mb-2">
                  <i className="fas fa-comments text-purple-600"></i>
                  <span className="text-sm font-medium text-purple-900">AI Support Chat</span>
                </div>
                <p className="text-xs text-purple-700 mb-2">Get personalized support and coping strategies</p>
                <Button
                  size="sm"
                  className="text-xs bg-purple-600 hover:bg-purple-700 text-white"
                  asChild
                  data-testid="button-start-chat"
                >
                  <a href="/chat">Start Chat</a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
