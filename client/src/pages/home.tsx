import React from 'react';
import { Link } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MessageCircle, 
  FileText, 
  TrendingUp, 
  Brain, 
  Shield, 
  Users, 
  Globe, 
  Heart,
  Target,
  Lightbulb,
  Phone,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Hero Section */}
      <div className="px-6 py-12">
        <div className="max-w-7xl mx-auto text-center">
          {/* Hero Image */}
          <div className="mb-8">
            <img 
              src="/src/assets/neurobridge-hero.svg" 
              alt="NeuroBridge - Connecting Human Mind to AI Care" 
              className="w-full max-w-4xl mx-auto h-auto"
            />
          </div>
          
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
              <Brain className="h-7 w-7 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              NeuroBridge
            </h1>
          </div>
          
          <p className="text-xl md:text-2xl text-gray-700 mb-4 font-medium">
            Bridging Mental Health Through AI-Powered Care
          </p>
          
          <p className="text-lg text-gray-600 max-w-4xl mx-auto mb-8 leading-relaxed">
            A comprehensive, privacy-first platform providing multilingual AI support, crisis detection, 
            standardized assessments, and evidence-based interventions for youth, veterans, and Indigenous communities.
          </p>

          {/* Crisis Detection Notice */}
          <Alert className="max-w-2xl mx-auto mb-8 border-red-300 bg-red-50">
            <Shield className="h-4 w-4 text-red-600" />
            <AlertDescription>
              <div className="text-red-800 font-medium">
                Crisis Detection Active: Your safety is protected with immediate 988 Crisis Line 
                and emergency contact notifications when needed.
              </div>
            </AlertDescription>
          </Alert>
        </div>
      </div>

      {/* Our Vision & Mission */}
      <div className="px-6 py-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Vision & Mission</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Building bridges to mental wellness through innovative AI technology and compassionate care
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-blue-200 hover:shadow-lg transition-all duration-300">
              <CardHeader className="text-center">
                <Target className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                <CardTitle className="text-xl text-blue-900">Our Mission</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-700 leading-relaxed">
                  To democratize mental health support through AI-powered tools that detect early warning signs, 
                  provide immediate crisis intervention, and deliver personalized care pathways for underserved communities.
                </p>
              </CardContent>
            </Card>

            <Card className="border-indigo-200 hover:shadow-lg transition-all duration-300">
              <CardHeader className="text-center">
                <Lightbulb className="h-12 w-12 text-indigo-600 mx-auto mb-4" />
                <CardTitle className="text-xl text-indigo-900">Our Vision</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-700 leading-relaxed">
                  A world where mental health support is accessible, immediate, and culturally sensitive - 
                  where technology serves humanity's most vulnerable moments with dignity and effectiveness.
                </p>
              </CardContent>
            </Card>

            <Card className="border-purple-200 hover:shadow-lg transition-all duration-300">
              <CardHeader className="text-center">
                <Heart className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                <CardTitle className="text-xl text-purple-900">Our Values</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-700 leading-relaxed">
                  Privacy-first design, evidence-based interventions, cultural competency, immediate crisis response, 
                  and empowering individuals with tools for their mental wellness journey.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Why NeuroBridge */}
      <div className="px-6 py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why NeuroBridge?</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-8">
              Addressing critical gaps in mental health support with innovative technology and human-centered design
            </p>
            
            {/* Brain-AI Connection Visual */}
            <div className="mb-12">
              <img 
                src="/src/assets/brain-ai-connection.svg" 
                alt="Brain to AI Care Connection" 
                className="w-full max-w-2xl mx-auto h-auto"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Crisis Detection & Response</h3>
                <p className="text-gray-600">
                  Real-time AI monitoring with immediate 988 Crisis Line notification and emergency contact alerts 
                  when self-harm indicators are detected.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Globe className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Multilingual Support</h3>
                <p className="text-gray-600">
                  Available in English, French, and Inuktitut to serve diverse Canadian communities 
                  with culturally appropriate mental health care.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Privacy-First Design</h3>
                <p className="text-gray-600">
                  Full GDPR and Quebec Law 25 compliance with end-to-end encryption, 
                  consent management, and user data control.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Evidence-Based Assessments</h3>
                <p className="text-gray-600">
                  Standardized tools (PHQ-9, GAD-7, PC-PTSD-5, BDI-II) with clinical scoring 
                  and professional referral pathways.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Users className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Clinical Integration</h3>
                <p className="text-gray-600">
                  Professional dashboard for clinicians with prescription analysis, 
                  consultation notes, and comprehensive patient monitoring.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Brain className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">MBCT Program</h3>
                <p className="text-gray-600">
                  8-week evidence-based Mindfulness-Based Cognitive Therapy program 
                  with structured daily practice schedules.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Features */}
      <div className="px-6 py-12 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Your Mental Health Toolkit</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-8">
              Comprehensive tools designed to support your mental wellness journey
            </p>
            
            {/* Neural Network Care Visual */}
            <div className="mb-8">
              <img 
                src="/src/assets/neural-network-care.svg" 
                alt="Neural Network Care System" 
                className="w-full max-w-3xl mx-auto h-auto"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover:shadow-xl transition-all duration-300 border-blue-200">
              <CardHeader className="text-center">
                <MessageCircle className="h-12 w-12 text-blue-600 mx-auto mb-2" />
                <CardTitle className="text-xl">AI Chat Support</CardTitle>
                <Badge variant="secondary" className="bg-red-100 text-red-800">Crisis Detection</Badge>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-center mb-4">
                  24/7 supportive AI companion with real-time crisis monitoring and immediate intervention protocols.
                </p>
                <Link href="/chat">
                  <Button className="w-full bg-blue-600 hover:bg-blue-700" data-testid="button-start-chat">
                    Start Chatting
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 border-green-200">
              <CardHeader className="text-center">
                <FileText className="h-12 w-12 text-green-600 mx-auto mb-2" />
                <CardTitle className="text-xl">Mental Health Assessments</CardTitle>
                <Badge variant="secondary" className="bg-green-100 text-green-800">Evidence-Based</Badge>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-center mb-4">
                  Standardized clinical assessments (PHQ-9, GAD-7, PC-PTSD-5, BDI-II) with professional scoring.
                </p>
                <Link href="/assessments">
                  <Button className="w-full bg-green-600 hover:bg-green-700" data-testid="button-take-assessment">
                    Take Assessment
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 border-purple-200">
              <CardHeader className="text-center">
                <TrendingUp className="h-12 w-12 text-purple-600 mx-auto mb-2" />
                <CardTitle className="text-xl">Stress Tracking</CardTitle>
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">Analytics</Badge>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-center mb-4">
                  Monitor stress patterns, identify triggers, and track your mental health journey over time.
                </p>
                <Link href="/stress-tracking">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700" data-testid="button-track-stress">
                    Track Stress
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 border-indigo-200">
              <CardHeader className="text-center">
                <Brain className="h-12 w-12 text-indigo-600 mx-auto mb-2" />
                <CardTitle className="text-xl">MBCT Meditation</CardTitle>
                <Badge variant="secondary" className="bg-indigo-100 text-indigo-800">8-Week Program</Badge>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 text-center mb-4">
                  Evidence-based Mindfulness-Based Cognitive Therapy with structured daily practices.
                </p>
                <Link href="/meditation">
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-700" data-testid="button-start-meditation">
                    Start Program
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Emergency Resources */}
      <div className="px-6 py-12 bg-red-50 border-t border-red-200">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Phone className="h-8 w-8 text-red-600" />
              <h2 className="text-2xl font-bold text-red-900">Crisis Resources Always Available</h2>
            </div>
            <p className="text-red-800">
              If you're experiencing thoughts of self-harm or suicide, help is available immediately.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-red-300 bg-white">
              <CardContent className="text-center p-6">
                <Phone className="h-8 w-8 text-red-600 mx-auto mb-3" />
                <h3 className="font-bold text-red-900 mb-2">988 Crisis Line</h3>
                <p className="text-red-700 text-sm mb-3">24/7 Crisis Support</p>
                <Button 
                  onClick={() => window.location.href = 'tel:988'}
                  className="w-full bg-red-600 hover:bg-red-700"
                  data-testid="button-call-988-home"
                >
                  Call 988
                </Button>
              </CardContent>
            </Card>

            <Card className="border-red-300 bg-white">
              <CardContent className="text-center p-6">
                <Phone className="h-8 w-8 text-red-600 mx-auto mb-3" />
                <h3 className="font-bold text-red-900 mb-2">Emergency Services</h3>
                <p className="text-red-700 text-sm mb-3">Immediate Danger</p>
                <Button 
                  onClick={() => window.location.href = 'tel:911'}
                  variant="outline"
                  className="w-full border-red-300 text-red-700 hover:bg-red-50"
                  data-testid="button-call-911-home"
                >
                  Call 911
                </Button>
              </CardContent>
            </Card>

            <Card className="border-red-300 bg-white">
              <CardContent className="text-center p-6">
                <CheckCircle className="h-8 w-8 text-red-600 mx-auto mb-3" />
                <h3 className="font-bold text-red-900 mb-2">Your Emergency Contact</h3>
                <p className="text-red-700 text-sm mb-3">
                  {user?.emergencyContact || 'Contact Set Up'}
                </p>
                <p className="text-xs text-red-600">
                  Automatically notified during crisis detection
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Getting Started */}
      <div className="px-6 py-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Begin Your Wellness Journey?</h2>
          <p className="text-xl mb-8 opacity-90">
            Start with a quick assessment or jump into our supportive AI chat - your mental health matters.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/chat">
              <Button size="lg" variant="secondary" className="min-w-48" data-testid="button-start-journey-chat">
                Start with AI Chat
              </Button>
            </Link>
            <Link href="/assessments">
              <Button size="lg" variant="outline" className="min-w-48 text-white border-white hover:bg-white hover:text-blue-600" data-testid="button-start-journey-assessment">
                Take an Assessment
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}