import { useState } from 'react';
import { ChevronUp, ChevronDown, Activity, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function SimulationPanel() {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState<'normal' | 'emergency' | null>(null);

  const insertHealthLog = async (bpm: number, spo2: number, status: string) => {
    if (!user) {
      toast.error('You must be logged in to simulate data');
      return;
    }

    try {
      setIsLoading(status === 'Alert' ? 'emergency' : 'normal');
      
      const { error } = await supabase.from('health_logs').insert({
        user_id: user.id,
        bpm,
        spo2,
        status,
        source: 'Simulation',
      });

      if (error) throw error;
      
      toast.success(
        status === 'Alert' 
          ? '🚨 Emergency alert triggered!' 
          : '✅ Normal reading recorded'
      );
    } catch (err) {
      console.error('Failed to insert health log:', err);
      toast.error('Failed to insert health data');
    } finally {
      setIsLoading(null);
    }
  };

  const handleSimulateNormal = () => {
    insertHealthLog(72, 98, 'Normal');
  };

  const handleTriggerEmergency = () => {
    insertHealthLog(125, 94, 'Alert');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className={cn(
        "w-72 overflow-hidden rounded-xl shadow-lg transition-all duration-300",
        "border-2 border-primary/20 bg-background/95 backdrop-blur-sm",
        isExpanded ? "h-auto" : "h-auto"
      )}>
        <CardHeader
          className="cursor-pointer p-3 hover:bg-muted/50 transition-colors"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <CardTitle className="flex items-center justify-between text-sm font-medium">
            <span className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Simulation Panel
            </span>
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            )}
          </CardTitle>
        </CardHeader>
        
        {isExpanded && (
          <CardContent className="space-y-3 p-3 pt-0">
            <p className="text-xs text-muted-foreground">
              Use these buttons to simulate real-time health data for your demo.
            </p>
            
            <Button
              onClick={handleSimulateNormal}
              disabled={isLoading !== null}
              variant="outline"
              className="w-full justify-start gap-2 h-10"
            >
              <Activity className="h-4 w-4 text-green-600" />
              <span className="flex-1 text-left">Simulate Normal</span>
              <span className="text-xs text-muted-foreground">72 BPM</span>
            </Button>
            
            <Button
              onClick={handleTriggerEmergency}
              disabled={isLoading !== null}
              variant="destructive"
              className="w-full justify-start gap-2 h-10"
            >
              <AlertTriangle className={cn(
                "h-4 w-4",
                isLoading === 'emergency' && "animate-pulse"
              )} />
              <span className="flex-1 text-left font-semibold">TRIGGER EMERGENCY</span>
              <span className="text-xs opacity-80">125 BPM</span>
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
