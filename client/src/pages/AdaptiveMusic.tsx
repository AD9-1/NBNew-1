import { AdaptiveMusicPlayer } from "@/components/AdaptiveMusicPlayer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Music, Brain, Heart, Target } from "lucide-react";

export default function AdaptiveMusic() {
  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-3">
          <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
            <Music className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Adaptive Music Therapy
          </h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Personalized music recommendations that adapt to your stress levels and mood in real-time, 
          helping you maintain optimal wellness throughout your day.
        </p>
      </div>

      {/* Feature Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-blue-600" />
              <CardTitle className="text-sm">Stress-Responsive</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Music automatically adapts based on your current stress levels and trends
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-600" />
              <CardTitle className="text-sm">Mood Enhancement</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Curated playlists designed to improve your emotional well-being
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-green-600" />
              <CardTitle className="text-sm">Evidence-Based</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Recommendations backed by music therapy research and user feedback
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Music Player */}
      <AdaptiveMusicPlayer />
    </div>
  );
}