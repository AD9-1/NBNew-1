import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from 'framer-motion';
import { BreathingOrb, FloatingElements, CalmingButton } from '@/components/ui/micro-interactions';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="p-6 relative overflow-hidden">
      <FloatingElements />
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6 relative z-10"
      >
        <div className="flex items-center space-x-4 mb-4">
          <motion.h1 
            className="text-2xl font-bold text-gray-900"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Welcome back, {user?.firstName || 'there'}!
          </motion.h1>
          <BreathingOrb size={30} color="bg-blue-400" />
        </div>
        <motion.p 
          className="text-gray-600"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Take a deep breath. Your mental health journey continues here with gentle support.
        </motion.p>
      </motion.div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card className="border-primary/20 hover:border-primary/40 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-comments text-primary"></i>
              <span>AI Chat Support</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Start a conversation with your supportive AI companion
            </p>
            <CalmingButton 
              onClick={() => window.location.href = '/chat'}
              className="w-full bg-primary hover:bg-teal-700"
              data-testid="link-chat"
            >
              Start Chatting
            </CalmingButton>
          </CardContent>
        </Card>

        <Card className="border-secondary/20 hover:border-secondary/40 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-clipboard-list text-secondary"></i>
              <span>Mental Health Assessment</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Take standardized assessments to track your mental health
            </p>
            <Button asChild variant="outline" className="w-full border-secondary text-secondary hover:bg-secondary/10">
              <Link href="/assessments" data-testid="link-assessments">
                Take Assessment
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-warning/20 hover:border-warning/40 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-chart-line text-warning"></i>
              <span>Stress Tracking</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Monitor your stress levels and identify patterns
            </p>
            <Button asChild variant="outline" className="w-full border-warning text-warning hover:bg-warning/10">
              <Link href="/stress-tracking" data-testid="link-stress-tracking">
                Track Stress
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-success/20 hover:border-success/40 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-leaf text-success"></i>
              <span>Guided Meditation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Practice mindfulness with personalized meditation sessions
            </p>
            <Button asChild variant="outline" className="w-full border-success text-success hover:bg-success/10">
              <Link href="/meditation" data-testid="link-meditation">
                Start Meditating
              </Link>
            </Button>
          </CardContent>
        </Card>

        {(user?.role === 'clinician' || user?.role === 'admin') && (
          <Card className="border-purple-200 hover:border-purple-400 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-tachometer-alt text-purple-600"></i>
                <span>Clinical Dashboard</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Review patient assessments and risk alerts
              </p>
              <Button asChild variant="outline" className="w-full border-purple-600 text-purple-600 hover:bg-purple-50">
                <Link href="/clinician-dashboard" data-testid="link-clinician-dashboard">
                  View Dashboard
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <Card className="border-red-200 hover:border-red-400 transition-colors">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <i className="fas fa-phone text-red-600"></i>
              <span>Crisis Resources</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Access immediate support and crisis hotlines
            </p>
            <Button asChild variant="outline" className="w-full border-red-600 text-red-600 hover:bg-red-50">
              <Link href="/crisis-resources" data-testid="link-crisis-resources">
                Get Help Now
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-blue-900 mb-2">
          Your Mental Health Matters
        </h2>
        <p className="text-blue-800 text-sm">
          Remember that seeking help is a sign of strength. Our platform provides 
          evidence-based tools and culturally informed support to help you on your 
          mental health journey. Take your time, be kind to yourself, and know that 
          you're not alone.
        </p>
      </div>
    </div>
  );
}
