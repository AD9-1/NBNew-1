import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface ConversationalMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  assessmentInsight?: string;
  severity?: 'low' | 'moderate' | 'high';
  suggestedActions?: string[];
}

interface ConversationalAssessmentResponse {
  botMessage: string;
  nextQuestion?: string;
  followUpSuggestion?: string;
  assessmentInsight?: string;
  severity?: 'low' | 'moderate' | 'high';
  riskFactors?: string[];
  needsEscalation: boolean;
  suggestedActions?: string[];
  conversationComplete?: boolean;
}

export default function ConversationalAssessmentChat() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ConversationalMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initialize conversation
    const welcomeMessage: ConversationalMessage = {
      id: 'welcome',
      content: "Hi! I'm here to have a friendly conversation about your wellness. There's no pressure - we can chat about how you've been feeling lately, and I'll ask some gentle questions to better understand how to support you. How are you doing today?",
      role: 'assistant',
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  }, []);

  // Get wellness report query
  const { data: wellnessReport } = useQuery({
    queryKey: ['/api/chat/conversational-report'],
    enabled: messages.length > 6, // Only fetch after some conversation
    staleTime: 5 * 60 * 1000 // 5 minutes
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat/conversational-assessment", {
        message,
        conversationContext: messages.slice(-6).map(m => m.content)
      });
      return response.json() as Promise<ConversationalAssessmentResponse>;
    },
    onSuccess: (response) => {
      const botMessage: ConversationalMessage = {
        id: `bot-${Date.now()}`,
        content: response.botMessage,
        role: 'assistant',
        timestamp: new Date(),
        assessmentInsight: response.assessmentInsight,
        severity: response.severity,
        suggestedActions: response.suggestedActions
      };

      setMessages(prev => [...prev, botMessage]);

      if (response.needsEscalation) {
        toast({
          title: "Important Resources",
          description: "Please consider reaching out to professional support. Your wellbeing matters.",
          variant: "destructive",
          duration: 8000
        });
      }

      if (response.suggestedActions && response.suggestedActions.length > 0) {
        setTimeout(() => {
          toast({
            title: "Wellness Suggestions 🌟",
            description: response.suggestedActions![0],
            variant: "default",
            duration: 6000
          });
        }, 2000);
      }
    },
    onError: (error) => {
      console.error("Error sending message:", error);
      toast({
        title: "Connection Issue",
        description: "Having trouble connecting. Please try again in a moment.",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsLoading(false);
    }
  });

  const handleSendMessage = () => {
    if (!currentMessage.trim() || isLoading) return;

    const userMessage: ConversationalMessage = {
      id: `user-${Date.now()}`,
      content: currentMessage,
      role: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    
    sendMessageMutation.mutate(currentMessage);
    setCurrentMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col">
      {/* Header */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <i className="fas fa-comments text-purple-600"></i>
            Conversational Wellness Check-In
            <Badge variant="outline" className="bg-purple-50 text-purple-700">Premium</Badge>
          </CardTitle>
          <p className="text-sm text-gray-600">
            A friendly, natural conversation about your mental wellness using evidence-based questions
          </p>
        </CardHeader>
      </Card>

      {/* Wellness Report Summary */}
      {wellnessReport && (
        <Card className="mb-4">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900">Current Wellness Snapshot</h3>
              <Badge variant="outline" className={getSeverityColor(wellnessReport.riskLevel)}>
                {wellnessReport.riskLevel} risk
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Overall Wellness:</span>
                <div className="flex items-center mt-1">
                  <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                    <div 
                      className="bg-purple-600 h-2 rounded-full" 
                      style={{ width: `${(wellnessReport.overallWellness / 10) * 100}%` }}
                    ></div>
                  </div>
                  <span className="font-medium">{wellnessReport.overallWellness}/10</span>
                </div>
              </div>
              <div>
                <span className="text-gray-600">Key Insight:</span>
                <p className="text-gray-900 mt-1">{wellnessReport.keyInsights[0]}</p>
              </div>
              <div>
                <span className="text-gray-600">Recommendation:</span>
                <p className="text-gray-900 mt-1">{wellnessReport.recommendations[0]}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Chat Messages */}
      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-4">
            {messages.map((message, index) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-3xl ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                  {message.role === 'assistant' && (
                    <div className="flex items-center mb-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full flex items-center justify-center mr-2">
                        <i className="fas fa-sparkles text-xs"></i>
                      </div>
                      <span className="text-sm text-gray-600">AI Wellness Assistant</span>
                      {message.severity && (
                        <Badge 
                          variant="outline" 
                          className={`ml-2 text-xs ${getSeverityColor(message.severity)}`}
                        >
                          {message.severity} severity
                        </Badge>
                      )}
                    </div>
                  )}
                  
                  <div
                    className={`p-4 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    <p className="text-xs opacity-70 mt-2">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>

                  {message.assessmentInsight && (
                    <div className="mt-2 p-3 bg-blue-50 border-l-4 border-blue-400 rounded">
                      <div className="flex items-center">
                        <i className="fas fa-lightbulb text-blue-500 mr-2"></i>
                        <span className="font-semibold text-blue-700">Assessment Insight:</span>
                      </div>
                      <p className="text-blue-700 text-sm mt-1">{message.assessmentInsight}</p>
                    </div>
                  )}

                  {message.suggestedActions && message.suggestedActions.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {message.suggestedActions.slice(0, 2).map((action, actionIndex) => (
                        <div key={actionIndex} className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded border border-green-200">
                          💡 {action}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-4">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                  <span className="text-gray-600 text-sm">AI is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </CardContent>

        {/* Message Input */}
        <CardContent className="border-t p-4">
          <div className="flex space-x-2">
            <Input
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Share how you're feeling... I'm here to listen and support you"
              disabled={isLoading}
              className="flex-1"
              data-testid="input-assessment-message"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!currentMessage.trim() || isLoading}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              data-testid="button-send-message"
            >
              <i className="fas fa-paper-plane mr-2"></i>
              Send
            </Button>
          </div>
          <div className="text-xs text-gray-500 mt-2">
            This is a supportive conversation. Press Enter to send, or take your time - there's no rush.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}