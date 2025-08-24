import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import MessageBubble from "./MessageBubble";
import type { ChatMessage } from "@shared/schema";

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  userLanguage?: string;
}

export default function ChatInterface({ 
  messages, 
  onSendMessage, 
  isLoading, 
  userLanguage = "en" 
}: ChatInterfaceProps) {
  const [message, setMessage] = useState("");
  const [shareWithClinician, setShareWithClinician] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;
    onSendMessage(message);
    setMessage("");
  };

  const startVoiceInput = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = userLanguage === 'fr' ? 'fr-FR' : 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setMessage(transcript);
      };

      recognition.onerror = () => {
        console.error('Voice recognition error');
      };

      recognition.start();
    }
  };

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
          <MessageBubble
            role="assistant"
            content="Hello! I'm NeuroBuddy, your personalized AI mental wellness companion. I remember our previous conversations and I'm here to provide tailored support. How are you feeling today?"
            timestamp={new Date()}
          />
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              role={msg.role as "user" | "assistant"}
              content={msg.content}
              timestamp={new Date(msg.createdAt || Date.now())}
            />
          ))
        )}
        {isLoading && (
          <MessageBubble
            role="assistant"
            content="..."
            timestamp={new Date()}
            isLoading={true}
          />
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
              disabled={!message.trim() || isLoading}
              className="bg-primary hover:bg-teal-700 text-white px-6 py-3"
              data-testid="button-send-message"
            >
              {isLoading ? (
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
