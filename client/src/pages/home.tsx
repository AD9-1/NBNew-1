import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import type { User } from "@shared/schema";
import WellnessJourneyTracker from "@/components/wellness/WellnessJourneyTracker";
import MoodColorPalette from "@/components/wellness/MoodColorPalette";
import QuickActionWidget from "@/components/wellness/QuickActionWidget";
import { AccessibilityVoiceOver, useKeyboardNavigation, useScreenReaderAnnouncements } from "@/components/wellness/AccessibilityEnhancements";
import { useEffect } from "react";

export default function Home() {
  const { user } = useAuth() as { user: User | null | undefined };
  const { announceToScreenReader } = useScreenReaderAnnouncements();
  
  // Initialize keyboard navigation
  useKeyboardNavigation();

  useEffect(() => {
    // Announce page load for screen readers
    announceToScreenReader(`Welcome to NeuroBridge, ${user?.firstName || 'user'}. You are on the home dashboard.`);
  }, [user, announceToScreenReader]);

  return (
    <div className="p-6" id="main-content" role="main">
      {/* Accessibility Enhancements */}
      <AccessibilityVoiceOver />
      
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-welcome-header">
          Welcome back, {user?.firstName || 'there'}!
        </h1>
        <p className="text-gray-600 text-lg">
          How are you feeling today? Your mental health journey continues here.
        </p>
      </div>

      {/* Wellness Journey Tracker - Featured prominently at the top */}
      <div className="mb-8">
        <WellnessJourneyTracker />
      </div>

      {/* Mood Color Palette - Interactive personalization */}
      <div className="mb-8">
        <MoodColorPalette />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card className="border-primary/20 hover:border-primary/40 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span className="text-2xl" role="img" aria-label="Chat">💬</span>
              <span>NeuroBuddy</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Start a conversation with your personalized AI mental wellness companion
            </p>
            <Button asChild className="w-full bg-primary hover:bg-teal-700 transition-all duration-200 hover:shadow-md">
              <Link href="/chat" data-testid="link-chat">
                Start Chatting
              </Link>
            </Button>
          </CardContent>
        </Card>


        <Card className="border-warning/20 hover:border-warning/40 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span className="text-2xl" role="img" aria-label="Stress tracking">📊</span>
              <span>Stress Tracking</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Monitor your stress levels and identify patterns
            </p>
            <Button asChild variant="outline" className="w-full border-warning text-warning hover:bg-warning/10 transition-all duration-200">
              <Link href="/stress-tracking" data-testid="link-stress-tracking">
                Track Stress
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-purple-200 hover:border-purple-400 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span className="text-2xl" role="img" aria-label="Music">🎵</span>
              <span>Adaptive Music</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Personalized music therapy that adapts to your stress levels
            </p>
            <Button asChild className="w-full bg-purple-600 hover:bg-purple-700 transition-all duration-200 hover:shadow-md">
              <Link href="/adaptive-music" data-testid="link-adaptive-music">
                Listen Now
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-success/20 hover:border-success/40 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span className="text-2xl" role="img" aria-label="Meditation">🧘‍♀️</span>
              <span>Guided Meditation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Practice mindfulness with personalized meditation sessions
            </p>
            <Button asChild variant="outline" className="w-full border-success text-success hover:bg-success/10 transition-all duration-200">
              <Link href="/meditation" data-testid="link-meditation">
                Start Meditating
              </Link>
            </Button>
          </CardContent>
        </Card>

        {(user?.role === 'clinician' || user?.role === 'admin') && (
          <Card className="border-purple-200 hover:border-purple-400 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span className="text-2xl" role="img" aria-label="Dashboard">📈</span>
                <span>Clinical Dashboard</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Review patient assessments and risk alerts
              </p>
              <Button asChild variant="outline" className="w-full border-purple-600 text-purple-600 hover:bg-purple-50 transition-all duration-200">
                <Link href="/clinician-dashboard" data-testid="link-clinician-dashboard">
                  View Dashboard
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <Card className="border-red-200 hover:border-red-400 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span className="text-2xl" role="img" aria-label="Emergency help">🆘</span>
              <span>Crisis Resources</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Access immediate support and crisis hotlines
            </p>
            <Button asChild variant="outline" className="w-full border-red-600 text-red-600 hover:bg-red-50 transition-all duration-200">
              <Link href="/crisis-resources" data-testid="link-crisis-resources">
                Get Help Now
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-teal-50 border border-blue-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-blue-900 mb-3 flex items-center space-x-2">
          <span className="text-2xl" role="img" aria-label="Heart">💙</span>
          <span>Your Mental Health Matters</span>
        </h2>
        <p className="text-blue-800 text-sm mb-4">
          Remember: You are not alone in this journey. Every step you take towards better mental health is valuable, and seeking support is a sign of strength.
        </p>
        <div className="text-xs text-blue-700 bg-blue-100 rounded-lg p-3">
          <strong>Quick tip:</strong> Try the quick action widget in the bottom right corner for instant wellness tools, or use voice commands by clicking the accessibility panel.
        </div>
      </div>

      {/* Quick Action Widget - Always visible */}
      <QuickActionWidget />
    </div>
  );
}
