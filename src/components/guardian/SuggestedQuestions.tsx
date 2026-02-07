import { MessageCircle, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
}

const suggestions = [
  {
    question: "How is my heart health today?",
    icon: "❤️",
  },
  {
    question: "Analyze my stress levels based on my recent readings.",
    icon: "🧘",
  },
  {
    question: "What should I do if I feel dizzy in the Dubai heat?",
    icon: "🌡️",
  },
  {
    question: "Give me a quick wellness check.",
    icon: "✅",
  },
];

export function SuggestedQuestions({ onSelect }: SuggestedQuestionsProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full py-8">
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-1">
        Hi, I'm Guardian AI
      </h3>
      <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
        Your personal health AI. I can see your real-time vitals and the Dubai weather context. Ask me anything about your health.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
        {suggestions.map((suggestion, index) => (
          <Card
            key={index}
            className="cursor-pointer hover:bg-muted/50 transition-colors rounded-xl border-dashed"
            onClick={() => onSelect(suggestion.question)}
          >
            <CardContent className="p-4 flex items-start gap-3">
              <span className="text-xl">{suggestion.icon}</span>
              <p className="text-sm text-muted-foreground leading-tight">
                {suggestion.question}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-xs text-muted-foreground mt-6 flex items-center gap-1">
        <MessageCircle className="h-3 w-3" />
        Or type your own question below
      </p>
    </div>
  );
}
