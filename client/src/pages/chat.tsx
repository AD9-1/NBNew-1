import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { ChatMessage, User } from "@shared/schema";
import ThirtyDayExperience from "@/components/chat/ThirtyDayExperience";
import PremiumThirtyDayExperience from "@/components/chat/PremiumThirtyDayExperience";
import ConversationalAssessmentChat from "@/components/chat/ConversationalAssessmentChat";

export default function Chat() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [shareWithClinician, setShareWithClinician] = useState(false);
  const [premiumView, setPremiumView] = useState<'thirty-day' | 'assessment' | 'chat'>('thirty-day');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch chat history
  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['/api/chat/history'],
    retry: false,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      const response = await apiRequest('POST', '/api/chat/message', {
        message: messageText,
        language: (user as User)?.language || 'en',
      });
      return response.json();
    },
    onSuccess: () => {
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ['/api/chat/history'] });
      scrollToBottom();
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
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sendMessageMutation.isPending) return;
    sendMessageMutation.mutate(message);
  };

  const startVoiceInput = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = (user as User)?.language === 'fr' ? 'fr-FR' : 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setMessage(transcript);
      };

      recognition.onerror = () => {
        toast({
          title: "Voice Input Error",
          description: "Could not capture voice input. Please try again.",
          variant: "destructive",
        });
      };

      recognition.start();
    } else {
      toast({
        title: "Voice Input Not Supported",
        description: "Your browser doesn't support voice input.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  // Show appropriate experience based on user tier
  const userTyped = user as User | null;
  
  if (userTyped?.subscriptionTier === 'free') {
    return (
      <div className="h-full flex flex-col">
        {/* Chat Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Your Wellness Journey</h1>
              <p className="text-sm text-gray-500">30-day interactive wellness experience</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-blue-100 text-blue-600 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                <span className="text-sm font-medium">Free Tier</span>
              </div>
            </div>
          </div>
        </div>

        {/* 30-Day Experience */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          <ThirtyDayExperience />
        </div>
      </div>
    );
  }

  if (userTyped?.subscriptionTier === 'premium') {
    return (
      <div className="h-full flex flex-col">
        {/* Premium Chat Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">Premium Wellness Experience</h1>
              <p className="text-sm opacity-90">Choose your preferred wellness interaction</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                <span className="text-sm font-medium">Premium</span>
              </div>
            </div>
          </div>
          
          {/* Premium Options Menu */}
          <div className="flex space-x-3 mt-4">
            <button
              onClick={() => setPremiumView('thirty-day')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                premiumView === 'thirty-day' 
                  ? 'bg-white text-purple-700' 
                  : 'bg-white bg-opacity-20 hover:bg-opacity-30'
              }`}
              data-testid="button-thirty-day-view"
            >
              <i className="fas fa-calendar-days mr-2"></i>
              30-Day Journey
            </button>
            <button
              onClick={() => setPremiumView('assessment')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                premiumView === 'assessment' 
                  ? 'bg-white text-purple-700' 
                  : 'bg-white bg-opacity-20 hover:bg-opacity-30'
              }`}
              data-testid="button-assessment-view"
            >
              <i className="fas fa-comments mr-2"></i>
              Wellness Check-In
            </button>
            <button
              onClick={() => setPremiumView('chat')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                premiumView === 'chat' 
                  ? 'bg-white text-purple-700' 
                  : 'bg-white bg-opacity-20 hover:bg-opacity-30'
              }`}
              data-testid="button-unlimited-chat-view"
            >
              <i className="fas fa-infinity mr-2"></i>
              Unlimited Chat
            </button>
          </div>
        </div>

        {/* Premium Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          {premiumView === 'thirty-day' && <PremiumThirtyDayExperience />}
          {premiumView === 'assessment' && <ConversationalAssessmentChat />}
          {premiumView === 'chat' && (
            <div className="p-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <i className="fas fa-infinity text-purple-600"></i>
                    Unlimited AI Chat
                  </CardTitle>
                  <p className="text-gray-600">
                    Full access to AI-powered mental wellness support with no daily limits.
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-6 text-center">
                    <i className="fas fa-tools text-4xl text-purple-600 mb-4"></i>
                    <h3 className="text-lg font-semibold text-purple-800 mb-2">Coming Soon!</h3>
                    <p className="text-purple-700">
                      Unlimited AI chat is being enhanced with your conversational assessment insights. 
                      Use the Wellness Check-In for personalized AI conversations right now!
                    </p>
                    <Button 
                      onClick={() => setPremiumView('assessment')}
                      className="mt-4 bg-purple-600 hover:bg-purple-700"
                      data-testid="button-try-assessment"
                    >
                      Try Wellness Check-In
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show unlimited chat for premium users
  return (
    <div className="h-full flex flex-col">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">NeuroBuddy</h1>
            <p className="text-sm text-gray-500">Your personalized AI mental wellness companion</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 bg-success bg-opacity-10 text-success px-3 py-1 rounded-full">
              <div className="w-2 h-2 bg-success rounded-full"></div>
              <span className="text-sm font-medium">Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4" data-testid="chat-messages">
        {messages.length === 0 ? (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0">
              <i className="fas fa-robot text-sm"></i>
            </div>
            <div className="bg-gray-100 rounded-lg p-4 max-w-md">
              <p className="text-gray-800">
                Hello! I'm NeuroBridge, your supportive mental health companion. 
                I'm here to listen and provide guidance. How are you feeling today?
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
        ) : (
          (messages as ChatMessage[]).map((msg: ChatMessage) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${
                msg.role === 'user' ? 'justify-end' : ''
              }`}
              data-testid={`message-${msg.role}-${msg.id}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-robot text-sm"></i>
                </div>
              )}
              
              <div
                className={`rounded-lg p-4 max-w-md ${
                  msg.role === 'user'
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <p>{msg.content}</p>
                <p className={`text-xs mt-2 ${
                  msg.role === 'user' ? 'text-blue-200' : 'text-gray-500'
                }`}>
                  {new Date(msg.createdAt || Date.now()).toLocaleTimeString()}
                </p>
              </div>

              {msg.role === 'user' && (
                <div className="w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-user text-sm"></i>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSubmit}>
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Textarea
                  placeholder="Type your message here... or use voice input"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="resize-none pr-12"
                  rows={3}
                  data-testid="input-message"
                />
                
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={startVoiceInput}
                  className="absolute bottom-3 right-3 p-2 text-gray-400 hover:text-primary"
                  data-testid="button-voice-input"
                >
                  <i className="fas fa-microphone"></i>
                </Button>
              </div>
              
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareWithClinician}
                      onChange={(e) => setShareWithClinician(e.target.checked)}
                      className="rounded border-gray-300 text-primary focus:ring-primary"
                      data-testid="checkbox-share-clinician"
                    />
                    <span>Share with my clinician</span>
                  </label>
                </div>
                <div className="text-xs text-gray-400">
                  <span data-testid="text-character-count">{message.length}</span>/1000 characters
                </div>
              </div>
            </div>
            
            <Button
              type="submit"
              disabled={!message.trim() || sendMessageMutation.isPending}
              className="bg-primary hover:bg-teal-700 text-white px-6 py-3"
              data-testid="button-send-message"
            >
              {sendMessageMutation.isPending ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <>
                  <i className="fas fa-paper-plane mr-2"></i>
                  <span>Send</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
