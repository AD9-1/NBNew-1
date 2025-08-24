import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import type { Assessment, User } from "@shared/schema";

interface ChatMessage {
  id: string;
  role: string;
  content: string;
  sentiment?: string;
  riskFactors?: string[];
}

export default function Assessments() {
  const { user } = useAuth() as { user: User | null | undefined };

  // Get chat messages to generate assessment report from AI conversations
  const { data: chatMessages = [], isLoading } = useQuery<ChatMessage[]>({
    queryKey: ['/api/chat/messages'],
    retry: false,
  });

  // Get assessments data for historical reports
  const { data: assessments = [] } = useQuery<Assessment[]>({
    queryKey: ['/api/assessments'],
    retry: false,
  });

  const generateAssessmentReport = () => {
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Analyze chat messages for wellness insights
    const recentMessages = chatMessages.slice(-20); // Last 20 messages
    const userMessages = recentMessages.filter((msg) => msg.role === 'user');
    const aiResponses = recentMessages.filter((msg) => msg.role === 'assistant');

    // Calculate engagement metrics
    const totalSessions = Math.ceil(chatMessages.length / 10); // Approximate sessions
    const avgMessagesPerSession = chatMessages.length > 0 ? Math.round(chatMessages.length / totalSessions) : 0;
    
    // Analyze sentiment trends from recent messages
    const sentimentTrend = userMessages.length > 0 ? 
      userMessages.reduce((acc: number, msg) => acc + (parseFloat(msg.sentiment || '0') || 0), 0) / userMessages.length : 0;

    // Risk factors from recent conversations
    const allRiskFactors = recentMessages.reduce((acc: string[], msg) => {
      if (msg.riskFactors && Array.isArray(msg.riskFactors)) {
        return [...acc, ...msg.riskFactors];
      }
      return acc;
    }, []);

    const uniqueRiskFactors = Array.from(new Set(allRiskFactors));

    return {
      date: currentDate,
      totalSessions,
      avgMessagesPerSession,
      sentimentTrend: sentimentTrend > 0.1 ? 'Positive' : sentimentTrend < -0.1 ? 'Concerning' : 'Neutral',
      riskFactors: uniqueRiskFactors,
      recentActivity: userMessages.length,
      reportPeriod: '30 days'
    };
  };

  const reportData = generateAssessmentReport();

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "high": return "bg-red-100 text-red-800";
      case "moderate": return "bg-yellow-100 text-yellow-800";
      case "mild": return "bg-blue-100 text-blue-800";
      default: return "bg-green-100 text-green-800";
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "Positive": return "bg-green-100 text-green-800";
      case "Concerning": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          <div className="h-96 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* NeuroBridge Letterhead */}
      <div className="bg-white border-2 border-gray-200 rounded-lg shadow-lg">
        {/* Header with NeuroBridge Letterhead */}
        <div className="bg-gradient-to-r from-teal-600 to-blue-600 text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur">
                <span className="text-2xl">🧠</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold flex items-center gap-2">
                  NeuroBridge
                  <span className="flex items-center gap-1">
                    <i className="fas fa-heart text-red-400 text-xl"></i>
                    <i className="fas fa-plus text-red-400 text-sm"></i>
                  </span>
                </h1>
                <p className="text-teal-100 text-sm">Mental Wellness Platform • powered by InnovIA Technology</p>
                <p className="text-teal-200 text-xs mt-1">Privacy-First AI-Driven Mental Health Assessment Report</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-teal-100">Report Date</p>
              <p className="text-lg font-semibold">{reportData.date}</p>
            </div>
          </div>
        </div>

        {/* Patient Information */}
        <div className="p-6 border-b border-gray-200">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Patient Information</h3>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Name:</span> {user?.firstName || ''} {user?.lastName || ''}</p>
                <p><span className="font-medium">Email:</span> {user?.email || 'N/A'}</p>
                <p><span className="font-medium">Role:</span> {user?.role || 'User'}</p>
                <p><span className="font-medium">Language:</span> {user?.language?.toUpperCase() || 'EN'}</p>
                <p><span className="font-medium">Subscription:</span> {user?.subscriptionTier?.toUpperCase() || 'FREE'} TIER</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Report Summary</h3>
              <div className="space-y-2 text-sm">
                <p><span className="font-medium">Assessment Method:</span> AI Chat Analysis</p>
                <p><span className="font-medium">Report Period:</span> {reportData.reportPeriod}</p>
                <p><span className="font-medium">Total Sessions:</span> {reportData.totalSessions}</p>
                <p><span className="font-medium">Recent Activity:</span> {reportData.recentActivity} interactions</p>
                <p><span className="font-medium">Avg. Messages/Session:</span> {reportData.avgMessagesPerSession}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Wellness Assessment Results */}
        <div className="p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">AI-Based Wellness Assessment</h3>
          
          {/* Sentiment Analysis */}
          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-800 mb-3">Overall Mood Trend</h4>
            <div className="flex items-center space-x-4">
              <Badge className={`${getSentimentColor(reportData.sentimentTrend)} px-4 py-2 text-sm`}>
                {reportData.sentimentTrend}
              </Badge>
              <p className="text-sm text-gray-600">
                Based on sentiment analysis of recent chat interactions
              </p>
            </div>
          </div>

          {/* Risk Factors */}
          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-800 mb-3">Identified Wellness Areas</h4>
            {reportData.riskFactors.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-3">
                {reportData.riskFactors.slice(0, 6).map((factor, index) => (
                  <div key={index} className="flex items-center space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <i className="fas fa-exclamation-triangle text-amber-600"></i>
                    <span className="text-sm text-amber-800">{factor}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <i className="fas fa-check-circle text-green-600"></i>
                  <span className="text-sm text-green-800">No significant wellness concerns identified in recent conversations</span>
                </div>
              </div>
            )}
          </div>

          {/* Recommendations */}
          <div className="mb-6">
            <h4 className="text-lg font-medium text-gray-800 mb-3">AI-Generated Recommendations</h4>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <i className="fas fa-lightbulb text-blue-600 mt-1"></i>
                  <div>
                    <p className="font-medium text-blue-900">Continue Regular Check-ins</p>
                    <p className="text-sm text-blue-800">Maintain consistent engagement with the AI chat support for ongoing wellness monitoring.</p>
                  </div>
                </div>
              </div>
              
              {reportData.sentimentTrend === 'Concerning' && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <i className="fas fa-user-md text-red-600 mt-1"></i>
                    <div>
                      <p className="font-medium text-red-900">Professional Consultation Recommended</p>
                      <p className="text-sm text-red-800">Consider scheduling an appointment with a licensed mental health professional.</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <i className="fas fa-heart text-green-600 mt-1"></i>
                  <div>
                    <p className="font-medium text-green-900">Self-Care Practices</p>
                    <p className="text-sm text-green-800">Continue utilizing mindfulness, breathing exercises, and stress management techniques discussed in chat sessions.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Assessments */}
          {assessments.length > 0 && (
            <div className="mb-6">
              <h4 className="text-lg font-medium text-gray-800 mb-3">Previous Assessment History</h4>
              <div className="space-y-3">
                {assessments.slice(0, 5).map((assessment) => (
                  <div
                    key={assessment.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-gray-50"
                    data-testid={`assessment-history-${assessment.id}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                        <i className="fas fa-clipboard-check text-gray-600"></i>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{assessment.type}</p>
                        <p className="text-sm text-gray-500">
                          {assessment.completedAt ? new Date(assessment.completedAt).toLocaleDateString() : 'N/A'} • Score: {assessment.score}
                        </p>
                      </div>
                    </div>
                    <Badge className={getRiskLevelColor(assessment.riskLevel)}>
                      {assessment.riskLevel}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-6 rounded-b-lg border-t border-gray-200">
          <div className="text-center text-sm text-gray-600">
            <p className="mb-2">
              <i className="fas fa-shield-alt text-teal-600 mr-2"></i>
              This report is generated from AI chat interactions and is for wellness tracking purposes only.
            </p>
            <p className="mb-2">
              <i className="fas fa-user-md text-teal-600 mr-2"></i>
              This is not a medical diagnosis. Please consult with licensed healthcare professionals for medical advice.
            </p>
            <p className="text-xs text-gray-500">
              NeuroBridge AI Mental Wellness Platform • GDPR/HIPAA Compliant • Report ID: NB-{user?.id || 'GUEST'}-{new Date().getTime()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}