import { useState, useRef, useEffect } from 'react';
import { Zap, Bot } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from '@/components/guardian/ChatMessage';
import { ChatInput } from '@/components/guardian/ChatInput';
import { VitalsContext } from '@/components/guardian/VitalsContext';
import { WeatherWidget } from '@/components/guardian/WeatherWidget';
import { SuggestedQuestions } from '@/components/guardian/SuggestedQuestions';
import { useHealthData } from '@/hooks/useHealthData';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Guardian() {
  const { latestReading, isLoading } = useHealthData(20);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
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
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    
    // Add user action message
    addMessage('user', '⚡ Run Health Analysis');
    
    // Simulate AI processing delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Generate response based on current health data
    let response: string;
    
    if (!latestReading) {
      response = "I don't have any health data to analyze yet. Please ensure your wearable device is connected and syncing data.";
    } else if (latestReading.status === 'Alert' || latestReading.bpm > 100) {
      response = `⚠️ **Alert Detected**\n\nI noticed a spike to **${latestReading.bpm} BPM** just now. Your SpO2 is at ${latestReading.spo2 ?? 'N/A'}%.\n\nGiven the Dubai heat index today (41°C with high humidity), I recommend:\n\n1. **Find shade immediately** - Move to an air-conditioned space\n2. **Hydrate** - Drink cool water slowly\n3. **Rest** - Avoid physical exertion for the next 30 minutes\n4. **Monitor** - If symptoms persist, contact your emergency contact\n\nI'm continuing to monitor your vitals in real-time.`;
    } else {
      response = `✅ **All Clear**\n\nI've analyzed your latest vitals:\n\n• **Heart Rate:** ${latestReading.bpm} BPM (Normal range)\n• **SpO2:** ${latestReading.spo2 ?? 'N/A'}% (Healthy)\n• **Status:** Stable\n\nKeep up the good work! Remember to stay hydrated in the Dubai heat today. I'll alert you immediately if anything changes.`;
    }

    addMessage('assistant', response);
    setIsAnalyzing(false);
  };

  const handleSendMessage = (message: string) => {
    addMessage('user', message);
    
    // Simulate AI response
    setTimeout(() => {
      let response: string;
      
      if (message.toLowerCase().includes('heart')) {
        const bpm = latestReading?.bpm ?? 'unknown';
        const status = latestReading?.status ?? 'unknown';
        response = `Your current heart rate is **${bpm} BPM** and status is **${status}**. ${
          status === 'Alert' 
            ? 'I notice your heart rate is elevated. Would you like me to run a full analysis?' 
            : 'Everything looks healthy! Your resting heart rate is within normal range.'
        }`;
      } else if (message.toLowerCase().includes('stress')) {
        response = `Based on your heart rate variability patterns, your stress levels appear to be **${latestReading?.bpm && latestReading.bpm > 90 ? 'elevated' : 'moderate'}**. \n\nTip: Try the 4-7-8 breathing technique: inhale for 4 seconds, hold for 7, exhale for 8. This can help activate your parasympathetic nervous system.`;
      } else if (message.toLowerCase().includes('dizzy')) {
        response = `If you're feeling dizzy, here's what I recommend:\n\n1. **Sit or lie down immediately** to prevent falls\n2. **Hydrate** - Drink water slowly\n3. **Check your vitals** - Your current readings show ${latestReading?.bpm ?? '--'} BPM\n4. **Cool down** - Given it's 41°C in Dubai, heat may be a factor\n\nIf dizziness persists for more than 15 minutes or is accompanied by chest pain, please seek medical attention.`;
      } else {
        response = `I understand you're asking about "${message.slice(0, 50)}..."\n\nBased on your current vitals (${latestReading?.bpm ?? '--'} BPM, SpO2 ${latestReading?.spo2 ?? '--'}%), everything appears stable. Would you like me to run a comprehensive health analysis?`;
      }
      
      addMessage('assistant', response);
    }, 1000);
  };

  const handleSuggestedQuestion = (question: string) => {
    handleSendMessage(question);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4">
      {/* Left Sidebar - Context */}
      <div className="w-72 shrink-0 space-y-4 hidden lg:block">
        <VitalsContext latestReading={latestReading} isLoading={isLoading} />
        <WeatherWidget />
      </div>

      {/* Main Chat Area */}
      <Card className="flex-1 flex flex-col rounded-xl shadow-card overflow-hidden">
        <CardHeader className="border-b border-border py-3 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              Guardian AI
            </CardTitle>
            <Button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing || isLoading}
              size="sm"
              className="rounded-lg gap-1.5"
            >
              <Zap className="h-4 w-4" />
              {isAnalyzing ? 'Analyzing...' : 'Run Health Analysis'}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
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
              {isAnalyzing && (
                <div className="flex gap-3 mb-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-muted px-4 py-2.5">
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input Area */}
          <ChatInput onSend={handleSendMessage} disabled={isAnalyzing} />
        </CardContent>
      </Card>

      {/* Mobile Context - Shows on smaller screens */}
      <div className="fixed bottom-20 right-4 lg:hidden">
        <Card className="w-48 rounded-xl shadow-lg border-2">
          <CardContent className="p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">BPM</span>
              <span className={`font-bold ${latestReading?.status === 'Alert' ? 'text-destructive' : 'text-foreground'}`}>
                {latestReading?.bpm ?? '--'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs mt-1">
              <span className="text-muted-foreground">SpO2</span>
              <span className="font-bold">{latestReading?.spo2 ?? '--'}%</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
