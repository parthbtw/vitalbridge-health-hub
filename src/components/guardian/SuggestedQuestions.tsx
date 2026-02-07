import { MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
}

const suggestions = [
  "How is my heart health today?",
  "Show me my stress levels.",
  "What should I do if I feel dizzy?",
];

export function SuggestedQuestions({ onSelect }: SuggestedQuestionsProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
        <MessageSquare className="h-8 w-8 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        Hi! I'm Guardian AI
      </h3>
      <p className="text-sm text-muted-foreground mb-6 max-w-sm">
        Your personal health assistant. Ask me anything about your vitals or click "Run Health Analysis" for a detailed report.
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion}
            variant="outline"
            size="sm"
            onClick={() => onSelect(suggestion)}
            className="rounded-full text-xs hover:bg-primary/10 hover:text-primary hover:border-primary/30"
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
}
