import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
// Crisis detection is handled server-side
import CrisisInterventionModal from "@/components/crisis/CrisisInterventionModal";
import type { ChatMessage } from "@shared/schema";

export default function Chat() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [shareWithClinician, setShareWithClinician] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [crisisData, setCrisisData] = useState<{
    riskLevel: 'moderate' | 'high' | 'immediate';
    triggeredKeywords?: string[];
    emergencyContacted?: boolean;
    hotline?: string;
  } | null>(null);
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
        language: user?.language || 'en',
      });
      return response.json();
    },
    onSuccess: (data: any) => {
      setMessage("");
      queryClient.invalidateQueries({ queryKey: ['/api/chat/history'] });
      scrollToBottom();
      
      // Handle crisis detection response
      if (data.crisisDetected || data.riskAssessment?.crisisDetected) {
        setCrisisData({
          riskLevel: data.riskAssessment?.crisisLevel || 'high',
          triggeredKeywords: data.riskAssessment?.triggeredKeywords,
          emergencyContacted: data.emergencyContacted,
          hotline: data.hotline || '988'
        });
        setShowCrisisModal(true);
      }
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
    
    // Check for crisis indicators before sending
    const crisisIndicators = CrisisDetectionService.detectCrisis(message);
    
    if (CrisisDetectionService.shouldBlockResponse(crisisIndicators)) {
      setCrisisData({
        assessmentType: 'crisis-chat',
        score: 25, // High crisis score
        severityLevel: crisisIndicators.severity
      });
      setShowCrisisModal(true);
      setMessage(""); // Clear the message
      return;
    }
    
    sendMessageMutation.mutate(message);
  };

  const startVoiceInput = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = user?.language === 'fr' ? 'fr-FR' : 'en-US';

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

  return (
    <div className="h-full flex flex-col">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">AI Chat Support</h1>
            <p className="text-sm text-gray-500">Your supportive mental health companion</p>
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
              <div className="bg-red-50 border border-red-200 rounded p-3 mt-3 text-sm">
                <p className="text-red-800 font-medium">🚨 Crisis Detection Active</p>
                <p className="text-red-700 text-xs mt-1">
                  Our AI monitors for self-harm indicators. If detected, 988 Crisis Line 
                  and your emergency contact will be notified immediately.
                </p>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg: ChatMessage) => (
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
                  {new Date(msg.createdAt).toLocaleTimeString()}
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

      {/* Crisis Intervention Modal */}
      {crisisData && (
        <CrisisInterventionModal 
          isOpen={showCrisisModal}
          onClose={() => {
            setShowCrisisModal(false);
            setCrisisData(null);
          }}
          assessmentType={crisisData.assessmentType}
          score={crisisData.score}
          severityLevel={crisisData.severityLevel}
          hasExistingPhysician={user?.hasExistingPhysician || false}
        />
      )}
    </div>
  );
}
