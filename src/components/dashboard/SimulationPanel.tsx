import { useState } from 'react';
import { ChevronUp, ChevronDown, Activity, AlertTriangle, Flame, Thermometer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface SimulationScenario {
  bpm: number;
  spo2: number;
  status: string;
  source: string;
  body_temp?: number;
  systolic_bp?: number;
  diastolic_bp?: number;
  hrv?: number;
  respiration_rate?: number;
}

export function SimulationPanel() {
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState<'normal' | 'emergency' | 'heatstroke' | null>(null);

  const insertHealthLog = async (data: SimulationScenario) => {
    if (!user) { toast.error('You must be logged in to simulate data'); return; }
    try {
      const loadingType = data.status.includes('HEAT STROKE') ? 'heatstroke' : data.status === 'Alert' ? 'emergency' : 'normal';
      setIsLoading(loadingType);
      const { error } = await supabase.from('health_logs').insert({
        user_id: user.id, bpm: data.bpm, spo2: data.spo2, status: data.status, source: data.source,
        body_temp: data.body_temp, systolic_bp: data.systolic_bp, diastolic_bp: data.diastolic_bp, hrv: data.hrv, respiration_rate: data.respiration_rate,
      } as any);
      if (error) throw error;
      if (data.status.includes('HEAT STROKE')) {
        toast.error('🔥 CRITICAL: Heat Stroke Detected!', { description: `Temp: ${data.body_temp}°C | HR: ${data.bpm} BPM`, duration: 5000 });
      } else if (data.status === 'Alert') {
        toast.success('🚨 Emergency alert triggered!');
      } else {
        toast.success('✅ Normal reading recorded');
      }
    } catch (err) {
      console.error('Failed to insert health log:', err);
      toast.error('Failed to insert health data');
    } finally {
      setIsLoading(null);
    }
  };

  const handleSimulateNormal = () => insertHealthLog({ bpm: 72, spo2: 98, status: 'Normal', source: 'Simulation', body_temp: 36.8, systolic_bp: 120, diastolic_bp: 80, hrv: 65, respiration_rate: 16 });
  const handleTriggerEmergency = () => insertHealthLog({ bpm: 125, spo2: 94, status: 'Alert', source: 'Simulation', body_temp: 37.8, systolic_bp: 145, diastolic_bp: 95, hrv: 35, respiration_rate: 24 });
  const handleHeatStroke = () => insertHealthLog({ bpm: 135, spo2: 91, status: 'CRITICAL - HEAT STROKE', source: 'Simulation', body_temp: 40.5, systolic_bp: 90, diastolic_bp: 55, hrv: 22, respiration_rate: 32 });

  return (
    <div className="fixed bottom-20 md:bottom-4 right-4 z-40">
      <Card className={cn(
        "w-[calc(100vw-2rem)] sm:w-80 overflow-hidden rounded-xl shadow-lg transition-all duration-300",
        "border-2 border-primary/20 bg-background/95 backdrop-blur-sm"
      )}>
        <CardHeader className="cursor-pointer p-3 hover:bg-muted/50 transition-colors" onClick={() => setIsExpanded(!isExpanded)}>
          <CardTitle className="flex items-center justify-between text-sm font-medium">
            <span className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Clinical Simulation
            </span>
            {isExpanded ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronUp className="h-4 w-4 text-muted-foreground" />}
          </CardTitle>
        </CardHeader>

        {isExpanded && (
          <CardContent className="space-y-3 p-3 pt-0">
            <p className="text-xs text-muted-foreground">Simulate clinical scenarios for your demo.</p>

            <Button onClick={handleSimulateNormal} disabled={isLoading !== null} variant="outline" className="w-full justify-start gap-2 h-12 min-h-[44px]">
              <Activity className="h-4 w-4 text-green-600 shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-medium text-sm">Normal Vitals</div>
                <div className="text-xs text-muted-foreground">72 BPM • 36.8°C • 120/80</div>
              </div>
            </Button>

            <Button onClick={handleTriggerEmergency} disabled={isLoading !== null} variant="outline" className="w-full justify-start gap-2 h-12 min-h-[44px] border-amber-500/50 hover:bg-amber-500/10">
              <AlertTriangle className={cn("h-4 w-4 text-amber-500 shrink-0", isLoading === 'emergency' && "animate-pulse")} />
              <div className="flex-1 text-left">
                <div className="font-medium text-sm text-amber-600">Elevated Alert</div>
                <div className="text-xs text-muted-foreground">125 BPM • 37.8°C • 145/95</div>
              </div>
            </Button>

            <Button onClick={handleHeatStroke} disabled={isLoading !== null} variant="destructive" className="w-full justify-start gap-2 h-14 min-h-[44px]">
              <div className="flex items-center gap-1 shrink-0">
                <Flame className={cn("h-5 w-5", isLoading === 'heatstroke' && "animate-pulse")} />
                <Thermometer className={cn("h-4 w-4", isLoading === 'heatstroke' && "animate-pulse")} />
              </div>
              <div className="flex-1 text-left">
                <div className="font-bold text-sm">🔥 HEAT STROKE</div>
                <div className="text-xs opacity-90">40.5°C • 135 BPM • BP: 90/55</div>
              </div>
            </Button>

            <div className="pt-2 border-t border-border">
              <p className="text-[10px] text-muted-foreground text-center">Dubai Climate Emergency Scenarios</p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
