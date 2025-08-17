interface MessageBubbleProps {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isLoading?: boolean;
}

export default function MessageBubble({ role, content, timestamp, isLoading }: MessageBubbleProps) {
  return (
    <div
      className={`flex items-start space-x-3 ${
        role === 'user' ? 'justify-end' : ''
      }`}
      data-testid={`message-${role}`}
    >
      {role === 'assistant' && (
        <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-robot text-sm"></i>
        </div>
      )}
      
      <div
        className={`rounded-lg p-4 max-w-md ${
          role === 'user'
            ? 'bg-primary text-white'
            : 'bg-gray-100 text-gray-800'
        }`}
      >
        {isLoading ? (
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        ) : (
          <p>{content}</p>
        )}
        
        {!isLoading && (
          <p className={`text-xs mt-2 ${
            role === 'user' ? 'text-blue-200' : 'text-gray-500'
          }`}>
            {timestamp.toLocaleTimeString()}
          </p>
        )}
      </div>

      {role === 'user' && (
        <div className="w-8 h-8 bg-gray-300 text-gray-600 rounded-full flex items-center justify-center flex-shrink-0">
          <i className="fas fa-user text-sm"></i>
        </div>
      )}
    </div>
  );
}
