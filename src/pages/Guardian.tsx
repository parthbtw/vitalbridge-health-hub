import { useState, useRef, useEffect } from 'react';
import { Zap, Sparkles, Heart, Droplets, Pill } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from '@/components/guardian/ChatMessage';
import { ChatInput } from '@/components/guardian/ChatInput';
import { VitalsContext } from '@/components/guardian/VitalsContext';
import { WeatherWidget } from '@/components/guardian/WeatherWidget';
import { SuggestedQuestions } from '@/components/guardian/SuggestedQuestions';
import { MedsStatusIndicator } from '@/components/medications/MedsStatusIndicator';
import { useHealthData } from '@/hooks/useHealthData';
import { useAuth } from '@/contexts/AuthContext';
import { useTodayMedsStatus } from '@/hooks/useTodayMedsStatus';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Guardian() {
  const { user } = useAuth();
  const { data: healthData, latestReading, isLoading } = useHealthData(20);
  const medsStatus = useTodayMedsStatus(user?.id);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    const newMessage: Message = {
      id: crypto.randomUUID(),
      role,
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, newMessage]);
    return newMessage;
  };

  const callKimiAI = async (query: string) => {
    setIsThinking(true);
    try {
      const context = healthData.slice(-10).map(log => ({
        id: log.id,
        bpm: log.bpm,
        spo2: log.spo2,
        status: log.status,
        created_at: log.created_at,
      }));
      const conversationHistory = messages.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content,
      }));
      console.log('Calling guardian-chat with:', { query, contextLength: context.length });
      const { data, error } = await supabase.functions.invoke('guardian-chat', {
        body: { query, context, conversationHistory },
      });
      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Failed to get AI response');
      }
      if (data?.reply) {
        addMessage('assistant', data.reply);
      } else {
        throw new Error('No reply from AI');
      }
    } catch (error) {
      console.error('Kimi AI error:', error);
      toast({
        title: 'Connection Error',
        description: 'Could not reach Kimi. Please try again.',
        variant: 'destructive',
      });
      addMessage('assistant', "I'm having trouble connecting right now. Please try again in a moment.");
    } finally {
      setIsThinking(false);
    }
  };

  const handleRunDiagnostics = async () => {
    addMessage('user', '⚡ Run Guardian Diagnostics');
    await callKimiAI('Analyze my last 10 heart rate readings and give me a comprehensive risk assessment. Include trends, concerns, and actionable recommendations.');
  };

  const handleSendMessage = async (message: string) => {
    addMessage('user', message);
    await callKimiAI(message);
  };

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question);
  };

  const isAlert = latestReading?.status === 'Alert';

  return (
    <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-8rem)] flex gap-4">
      {/* Desktop Left Sidebar */}
      <div className="w-72 shrink-0 space-y-4 hidden lg:block">
        <VitalsContext latestReading={latestReading} isLoading={isLoading} />
        <WeatherWidget />
        <Card className="rounded-xl shadow-card">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Medications</span>
              <MedsStatusIndicator
                takenCount={medsStatus.takenCount}
                totalCount={medsStatus.totalCount}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col rounded-xl shadow-card overflow-hidden">
        {/* Header */}
        <CardHeader className="border-b border-border py-3 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base md:text-lg font-semibold flex items-center gap-2">
              <div className="relative">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              </div>
              Guardian AI
              <span className="text-xs font-normal text-muted-foreground ml-1 hidden md:inline">Health Assistant</span>
            </CardTitle>
            {/* Compact icon button on mobile, full button on desktop */}
            <Button
              onClick={handleRunDiagnostics}
              disabled={isThinking || isLoading}
              size="icon"
              className="rounded-lg lg:hidden h-9 w-9"
              aria-label="Run Diagnostics"
            >
              <Zap className="h-4 w-4" />
            </Button>
            <Button
              onClick={handleRunDiagnostics}
              disabled={isThinking || isLoading}
              size="sm"
              className="rounded-lg gap-1.5 hidden lg:inline-flex"
            >
              <Zap className="h-4 w-4" />
              {isThinking ? 'Analyzing...' : 'Run Diagnostics'}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          {/* Mobile Vitals Strip — only visible on small screens */}
          <div className="flex items-center gap-3 px-4 py-2 border-b border-border bg-muted/30 lg:hidden text-xs">
            <div className="flex items-center gap-1.5">
              <Heart className={`h-3 w-3 ${isAlert ? 'text-destructive' : 'text-primary'}`} />
              <span className="text-muted-foreground">BPM:</span>
              <span className={`font-semibold ${isAlert ? 'text-destructive' : 'text-foreground'}`}>
                {latestReading?.bpm ?? '--'}
              </span>
            </div>
            <span className="text-border">|</span>
            <div className="flex items-center gap-1.5">
              <Droplets className="h-3 w-3 text-primary" />
              <span className="text-muted-foreground">SpO₂:</span>
              <span className="font-semibold text-foreground">{latestReading?.spo2 ?? '--'}%</span>
            </div>
            <span className="text-border">|</span>
            <div className="flex items-center gap-1.5">
              <Pill className="h-3 w-3 text-muted-foreground" />
              <MedsStatusIndicator
                takenCount={medsStatus.takenCount}
                totalCount={medsStatus.totalCount}
                className="text-xs"
              />
            </div>
          </div>

          {/* Messages Area */}
          <ScrollArea className="flex-1 px-4" ref={scrollRef}>
            <div className="py-4">
              {messages.length === 0 ? (
                <SuggestedQuestions onSelect={handleSuggestedQuestion} />
              ) : (
                messages.map((message) => (
                  <ChatMessage
                    key={message.id}
                    role={message.role}
                    content={message.content}
                    timestamp={message.timestamp}
                  />
                ))
              )}
              {isThinking && (
                <div className="flex gap-3 mb-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-muted px-4 py-2.5">
                      <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground px-1">Guardian is thinking...</span>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area — pinned to bottom */}
          <ChatInput onSend={handleSendMessage} disabled={isThinking} />
        </CardContent>
      </Card>

      {/* REMOVED: old floating mobile vitals card that was covering the input */}
    </div>
  );
}
