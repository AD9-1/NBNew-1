import { useState, useEffect, useRef } from "react";
import { Play, Pause, Volume2, VolumeX, SkipForward, RotateCcw, Settings, Music, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";

interface MusicTrack {
  id?: number;
  trackName: string;
  artist: string;
  genre: string;
  confidence: number;
  reasons: string[];
  duration?: number;
  ambientType?: string;
  isPlaying?: boolean;
}

interface MusicPreferences {
  id: number;
  userId: string;
  preferredGenres: string[];
  volumeLevel: number;
  enableAdaptiveMusic: boolean;
  ambientSoundsEnabled: boolean;
  preferredTempo: string;
  moodBasedRecommendations: boolean;
  stressReductionMode: boolean;
  binauralBeats: boolean;
  naturesSounds: boolean;
  instrumentalOnly: boolean;
}

interface StressAnalysis {
  currentStressLevel: number;
  stressTrend: 'increasing' | 'decreasing' | 'stable';
  recommendedMusicType: string;
  urgencyLevel: string;
}

export function AdaptiveMusicPlayer() {
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);
  const [volume, setVolume] = useState(50);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionStartTime] = useState(new Date());
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressInterval = useRef<NodeJS.Timeout>();

  // Fetch music preferences
  const { data: preferences, refetch: refetchPreferences } = useQuery({
    queryKey: ['/api/music/preferences'],
  });

  // Fetch adaptive recommendations
  const { data: recommendations = [], refetch: refetchRecommendations } = useQuery({
    queryKey: ['/api/music/recommendations'],
  });

  // Fetch stress analysis
  const { data: stressAnalysis } = useQuery({
    queryKey: ['/api/music/stress-analysis'],
  });

  // Update music preferences
  const updatePreferencesMutation = useMutation({
    mutationFn: (updates: Partial<MusicPreferences>) =>
      apiRequest('/api/music/preferences', { 
        method: 'PUT', 
        body: updates 
      }),
    onSuccess: () => {
      toast({ title: "Music preferences updated" });
      refetchPreferences();
      refetchRecommendations(); // Refresh recommendations based on new preferences
    },
    onError: () => {
      toast({ 
        title: "Failed to update preferences", 
        variant: "destructive" 
      });
    }
  });

  // Record music session
  const recordSessionMutation = useMutation({
    mutationFn: (sessionData: any) =>
      apiRequest('/api/music/sessions', { 
        method: 'POST', 
        body: sessionData 
      }),
    onSuccess: () => {
      console.log('Music session recorded successfully');
    },
  });

  // Rate track effectiveness
  const rateTrackMutation = useMutation({
    mutationFn: ({ trackId, rating }: { trackId: number; rating: number }) =>
      apiRequest(`/api/music/recommendations/${trackId}/feedback`, { 
        method: 'PUT', 
        body: { userFeedback: rating } 
      }),
    onSuccess: () => {
      toast({ title: "Thank you for your feedback!" });
    },
  });

  // Initialize audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Handle play/pause
  const togglePlayPause = () => {
    if (!currentTrack) return;

    if (isPlaying) {
      pauseCurrentTrack();
    } else {
      playCurrentTrack();
    }
  };

  const playCurrentTrack = () => {
    if (!currentTrack) return;

    // For demo purposes, we'll use a placeholder audio file
    // In production, this would connect to Spotify, YouTube, or ambient sound files
    setIsPlaying(true);
    
    // Start progress tracking
    progressInterval.current = setInterval(() => {
      setCurrentTime(prev => {
        if (currentTrack?.duration && prev >= currentTrack.duration) {
          handleTrackComplete();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    toast({
      title: `Now Playing: ${currentTrack.trackName}`,
      description: `by ${currentTrack.artist} • ${currentTrack.genre}`,
    });
  };

  const pauseCurrentTrack = () => {
    setIsPlaying(false);
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }
  };

  const selectTrack = (track: MusicTrack) => {
    // Stop current track
    pauseCurrentTrack();
    setCurrentTime(0);
    
    // Set new track
    setCurrentTrack(track);
    
    // Auto-play if adaptive music is enabled
    if ((preferences as MusicPreferences)?.enableAdaptiveMusic) {
      setTimeout(() => playCurrentTrack(), 500);
    }
  };

  const skipToNext = () => {
    if (!(recommendations as MusicTrack[]).length) return;
    
    const currentIndex = (recommendations as MusicTrack[]).findIndex(r => r.trackName === currentTrack?.trackName);
    const nextIndex = (currentIndex + 1) % (recommendations as MusicTrack[]).length;
    selectTrack((recommendations as MusicTrack[])[nextIndex]);
  };

  const handleTrackComplete = () => {
    if (!currentTrack) return;

    // Record session data
    const sessionData = {
      trackName: currentTrack.trackName,
      artist: currentTrack.artist,
      genre: currentTrack.genre,
      duration: currentTime,
      sessionType: 'background' as const,
      stressLevelBefore: (stressAnalysis as StressAnalysis)?.currentStressLevel,
      completed: true
    };

    recordSessionMutation.mutate(sessionData);

    // Auto-advance to next track if adaptive mode is on
    if ((preferences as MusicPreferences)?.enableAdaptiveMusic) {
      skipToNext();
    } else {
      setIsPlaying(false);
      setCurrentTime(0);
    }
  };

  const handleVolumeChange = (newVolume: number[]) => {
    const volumeValue = newVolume[0];
    setVolume(volumeValue);
    if (volumeValue === 0) {
      setIsMuted(true);
    } else {
      setIsMuted(false);
    }

    // Update preferences
    updatePreferencesMutation.mutate({ volumeLevel: volumeValue });
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? volume / 100 : 0;
    }
  };

  const rateCurrentTrack = (rating: number) => {
    if (!currentTrack?.id) return;
    rateTrackMutation.mutate({ trackId: currentTrack.id, rating });
  };

  const getStressLevelColor = (level: number) => {
    if (level <= 3) return 'text-green-600';
    if (level <= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return '📈';
      case 'decreasing': return '📉';
      default: return '➡️';
    }
  };

  return (
    <div className="space-y-6" data-testid="adaptive-music-player">
      <audio ref={audioRef} />
      
      {/* Current Track & Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Music className="w-5 h-5" />
              Adaptive Music Player
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowSettings(!showSettings)}
              data-testid="settings-button"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Current Track Display */}
          {currentTrack ? (
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg border">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg" data-testid="current-track-name">
                    {currentTrack.trackName}
                  </h3>
                  <p className="text-sm text-gray-600" data-testid="current-track-artist">
                    {currentTrack.artist} • {currentTrack.genre}
                  </p>
                  <Badge variant="secondary" className="mt-1">
                    {Math.round(currentTrack.confidence * 100)}% match
                  </Badge>
                </div>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map(rating => (
                    <Button
                      key={rating}
                      variant="ghost"
                      size="sm"
                      className="w-8 h-8 p-0"
                      onClick={() => rateCurrentTrack(rating)}
                      data-testid={`rating-${rating}`}
                    >
                      <Heart className="w-3 h-3" />
                    </Button>
                  ))}
                </div>
              </div>

              {/* Progress Bar */}
              {currentTrack.duration && (
                <div className="space-y-2">
                  <Progress 
                    value={(currentTime / currentTrack.duration) * 100} 
                    className="h-2"
                    data-testid="track-progress"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')}</span>
                    <span>{Math.floor(currentTrack.duration / 60)}:{(currentTrack.duration % 60).toString().padStart(2, '0')}</span>
                  </div>
                </div>
              )}

              {/* Recommendation Reasons */}
              <div className="mt-3">
                <p className="text-xs text-gray-600 mb-1">Why this track:</p>
                <div className="flex flex-wrap gap-1">
                  {currentTrack.reasons.map((reason, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {reason}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Music className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Select a track to start your wellness music session</p>
            </div>
          )}

          {/* Music Controls */}
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentTime(0)}
              disabled={!currentTrack}
              data-testid="restart-button"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            
            <Button
              size="icon"
              onClick={togglePlayPause}
              disabled={!currentTrack}
              className="w-12 h-12"
              data-testid="play-pause-button"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={skipToNext}
              disabled={!recommendations.length}
              data-testid="skip-button"
            >
              <SkipForward className="w-4 h-4" />
            </Button>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={toggleMute}>
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            <Slider
              value={[isMuted ? 0 : volume]}
              onValueChange={handleVolumeChange}
              max={100}
              step={1}
              className="flex-1"
              data-testid="volume-slider"
            />
            <span className="text-sm text-gray-500 w-10">{isMuted ? 0 : volume}%</span>
          </div>
        </CardContent>
      </Card>

      {/* Stress Analysis & Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Stress Analysis */}
        {stressAnalysis && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Current Wellness State</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Stress Level</span>
                <span className={`font-semibold ${getStressLevelColor(stressAnalysis.currentStressLevel)}`}>
                  {stressAnalysis.currentStressLevel}/10
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Trend</span>
                <span className="text-sm">
                  {getTrendIcon(stressAnalysis.stressTrend)} {stressAnalysis.stressTrend}
                </span>
              </div>
              <Badge variant={stressAnalysis.urgencyLevel === 'high' ? 'destructive' : 'secondary'} className="w-full justify-center">
                {stressAnalysis.recommendedMusicType} recommended
              </Badge>
            </CardContent>
          </Card>
        )}

        {/* Music Settings (when enabled) */}
        {showSettings && preferences && (
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm">Music Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={preferences.enableAdaptiveMusic}
                    onCheckedChange={(checked) => 
                      updatePreferencesMutation.mutate({ enableAdaptiveMusic: checked })
                    }
                    data-testid="adaptive-music-switch"
                  />
                  <Label className="text-sm">Adaptive Music</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={preferences.ambientSoundsEnabled}
                    onCheckedChange={(checked) => 
                      updatePreferencesMutation.mutate({ ambientSoundsEnabled: checked })
                    }
                  />
                  <Label className="text-sm">Ambient Sounds</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={preferences.stressReductionMode}
                    onCheckedChange={(checked) => 
                      updatePreferencesMutation.mutate({ stressReductionMode: checked })
                    }
                  />
                  <Label className="text-sm">Stress Reduction</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={preferences.binauralBeats}
                    onCheckedChange={(checked) => 
                      updatePreferencesMutation.mutate({ binauralBeats: checked })
                    }
                  />
                  <Label className="text-sm">Binaural Beats</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Music Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Personalized Recommendations</CardTitle>
          <p className="text-xs text-gray-600">
            Based on your current stress level and preferences
          </p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="calming">Calming</TabsTrigger>
              <TabsTrigger value="focus">Focus</TabsTrigger>
              <TabsTrigger value="ambient">Ambient</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {recommendations.map((track: MusicTrack, index: number) => (
                  <Card 
                    key={index} 
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      currentTrack?.trackName === track.trackName ? 'ring-2 ring-purple-500' : ''
                    }`}
                    onClick={() => selectTrack(track)}
                    data-testid={`recommendation-${index}`}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div>
                          <h4 className="font-medium text-sm line-clamp-1">{track.trackName}</h4>
                          <p className="text-xs text-gray-600 line-clamp-1">{track.artist}</p>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">
                            {track.genre}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {Math.round(track.confidence * 100)}%
                          </span>
                        </div>
                        
                        {track.duration && (
                          <p className="text-xs text-gray-500">
                            {Math.floor(track.duration / 60)} min
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Other tab contents would filter recommendations by type */}
            <TabsContent value="calming">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {recommendations
                  .filter((track: MusicTrack) => track.genre.includes('ambient') || track.genre.includes('meditation'))
                  .map((track: MusicTrack, index: number) => (
                    <Card 
                      key={index} 
                      className="cursor-pointer transition-all hover:shadow-md"
                      onClick={() => selectTrack(track)}
                    >
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div>
                            <h4 className="font-medium text-sm">{track.trackName}</h4>
                            <p className="text-xs text-gray-600">{track.artist}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {track.genre}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                }
              </div>
            </TabsContent>

            <TabsContent value="focus">
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">Focus tracks coming soon...</p>
              </div>
            </TabsContent>

            <TabsContent value="ambient">
              <div className="text-center py-8 text-gray-500">
                <p className="text-sm">Ambient sounds coming soon...</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}