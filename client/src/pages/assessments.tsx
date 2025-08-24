import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@shared/schema";

interface ChatMessage {
  id: string;
  role: string;
  content: string;
  sentiment?: string;
  riskFactors?: string[];
  createdAt: string;
}

interface AIAssessment {
  id: string;
  date: string;
  sessionCount: number;
  overallSentiment: string;
  riskFactors: string[];
  summary: string;
}

export default function Assessments() {
  const { user } = useAuth() as { user: User | null | undefined };

  // Get chat messages to generate AI-based assessment history
  const { data: chatMessages = [], isLoading } = useQuery<ChatMessage[]>({
    queryKey: ['/api/chat/messages'],
    retry: false,
  });

  // Generate AI-based assessment history from chat sessions
  const generateAIAssessmentHistory = (): AIAssessment[] => {
    if (chatMessages.length === 0) return [];

    // Group messages by day to create assessment sessions
    const messagesByDay: { [key: string]: ChatMessage[] } = {};
    
    chatMessages.forEach(msg => {
      const date = new Date(msg.createdAt).toDateString();
      if (!messagesByDay[date]) {
        messagesByDay[date] = [];
      }
      messagesByDay[date].push(msg);
    });

    // Convert daily sessions into AI assessments
    return Object.entries(messagesByDay)
      .map(([date, messages]) => {
        const userMessages = messages.filter(msg => msg.role === 'user');
        const aiMessages = messages.filter(msg => msg.role === 'assistant');
        
        // Calculate sentiment for the day
        const avgSentiment = userMessages.length > 0 ? 
          userMessages.reduce((acc, msg) => acc + (parseFloat(msg.sentiment || '0') || 0), 0) / userMessages.length : 0;
        
        // Collect risk factors from the day
        const dayRiskFactors = messages.reduce((acc: string[], msg) => {
          if (msg.riskFactors && Array.isArray(msg.riskFactors)) {
            return [...acc, ...msg.riskFactors];
          }
          return acc;
        }, []);

        const uniqueRiskFactors = Array.from(new Set(dayRiskFactors));

        // Generate summary
        const sentimentLabel = avgSentiment > 0.1 ? 'Positive' : avgSentiment < -0.1 ? 'Concerning' : 'Neutral';
        const summary = `${userMessages.length} interactions, ${aiMessages.length} AI responses. Overall mood: ${sentimentLabel}`;

        return {
          id: `ai-assessment-${date}`,
          date: new Date(date).toLocaleDateString(),
          sessionCount: Math.ceil(messages.length / 6), // Approximate sessions
          overallSentiment: sentimentLabel,
          riskFactors: uniqueRiskFactors.slice(0, 3), // Top 3 risk factors
          summary
        };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) // Most recent first
      .slice(0, 10); // Last 10 assessment periods
  };

  const aiAssessmentHistory = generateAIAssessmentHistory();

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "Positive": return "bg-green-100 text-green-800 border-green-200";
      case "Concerning": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Assessment History</h1>
        <p className="text-gray-600">
          AI-powered wellness assessments based on your chat conversations
        </p>
      </div>

      {/* Assessment History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <i className="fas fa-robot text-teal-600"></i>
              AI Chat Screening History
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              {aiAssessmentHistory.length} Assessments
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {aiAssessmentHistory.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-comments text-gray-400 text-xl"></i>
              </div>
              <p className="text-gray-500 mb-4">No AI chat assessments yet</p>
              <p className="text-sm text-gray-400">
                Start chatting with our AI to begin generating your assessment history based on conversations
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {aiAssessmentHistory.map((assessment) => (
                <div
                  key={assessment.id}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                  data-testid={`ai-assessment-${assessment.id}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center">
                        <i className="fas fa-brain text-teal-600 text-lg"></i>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">AI Chat Assessment</p>
                        <p className="text-sm text-gray-500">{assessment.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getSentimentColor(assessment.overallSentiment)}>
                        {assessment.overallSentiment}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {assessment.sessionCount} Session{assessment.sessionCount > 1 ? 's' : ''}
                      </Badge>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm text-gray-700">{assessment.summary}</p>
                  </div>

                  {assessment.riskFactors.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      <span className="text-xs font-medium text-gray-500">Noted areas:</span>
                      {assessment.riskFactors.map((factor, index) => (
                        <Badge key={index} variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                          {factor}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card className="mt-6 bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            <i className="fas fa-info-circle text-blue-600 mt-1"></i>
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">About AI Chat Screening</p>
              <p className="text-xs text-blue-800">
                Your assessment history is automatically generated from AI chat conversations. 
                Each assessment analyzes sentiment, engagement patterns, and wellness indicators 
                discussed during your chat sessions. This is not a medical diagnosis.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}