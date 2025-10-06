import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface ChatProps {
  user: any;
}

export default function Chat({ user }: ChatProps) {
  const [message, setMessage] = useState("");
  const [, setLocation] = useLocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch chat messages
  const { data: messages = [] } = useQuery({
    queryKey: ['/api/chat', user.id],
    enabled: !!user?.id,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      const response = await apiRequest("POST", "/api/chat", {
        userId: user.id,
        message: messageText,
        sender: "user"
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chat', user.id] });
      setMessage("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Auto-resize textarea
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = e.target.scrollHeight + 'px';
  };

  return (
    <div className="h-screen flex flex-col pt-0 -mt-16">
      {/* Chat Header */}
      <div className="flex items-center gap-3 py-4 border-b border-white/10 mb-4 mt-16">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/")}
          className="p-2 rounded-xl hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="font-semibold">AI Coach</h2>
            <p className="text-xs text-gray-400">Always here to help</p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto chat-scroll pb-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
        
        {messages.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <Zap className="w-12 h-12 mx-auto mb-4 text-emerald-400" />
            <h3 className="font-medium mb-2">Welcome to AI Coach!</h3>
            <p className="text-sm">Ask me anything about your wellness journey, nutrition, exercise, or how to stay motivated.</p>
          </div>
        )}

        {messages.map((msg: any) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}
          >
            {msg.sender === 'ai' && (
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 text-white" />
              </div>
            )}
            
            <div className={`flex-1 ${msg.sender === 'user' ? 'text-right' : ''}`}>
              <div className={`${
                msg.sender === 'user'
                  ? 'bg-emerald-600 rounded-2xl rounded-tr-md p-4 max-w-xs ml-auto'
                  : 'glass rounded-2xl rounded-tl-md p-4 max-w-xs'
              }`}>
                <p className={`text-sm ${msg.sender === 'user' ? 'text-white' : ''}`}>
                  {msg.message}
                </p>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {new Date(msg.timestamp).toLocaleTimeString('en-US', { 
                  hour: 'numeric', 
                  minute: '2-digit' 
                })}
              </div>
            </div>

            {msg.sender === 'user' && (
              <img 
                src="https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=100&h=100&fit=crop&crop=face" 
                alt="User" 
                className="w-8 h-8 rounded-full object-cover"
              />
            )}
          </div>
        ))}

        {/* Typing indicator */}
        {sendMessageMutation.isPending && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <div className="glass rounded-2xl rounded-tl-md p-4">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="sticky bottom-0 bg-gradient-to-t from-gray-900 to-transparent pt-4">
        <div className="flex items-end gap-3">
          <div className="flex-1 glass rounded-2xl p-3">
            <Textarea
              value={message}
              onChange={handleTextareaChange}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about your wellness plan..."
              className="w-full bg-transparent resize-none text-sm placeholder-gray-400 focus:outline-none border-none"
              rows={1}
            />
          </div>
          <Button
            onClick={handleSendMessage}
            disabled={!message.trim() || sendMessageMutation.isPending}
            className="w-10 h-10 bg-emerald-500 hover:bg-emerald-600 rounded-xl p-0"
          >
            <Send className="w-4 h-4 text-white" />
          </Button>
        </div>
      </div>
    </div>
  );
}
