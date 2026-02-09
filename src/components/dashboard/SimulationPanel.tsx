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
  // Display-only fields (not in DB)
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
    if (!user) {
      toast.error('You must be logged in to simulate data');
      return;
    }

    try {
      const loadingType = data.status.includes('HEAT STROKE') ? 'heatstroke' : 
                         data.status === 'Alert' ? 'emergency' : 'normal';
      setIsLoading(loadingType);
      
      const { error } = await supabase.from('health_logs').insert({
        user_id: user.id,
        bpm: data.bpm,
        spo2: data.spo2,
        status: data.status,
        source: data.source,
        body_temp: data.body_temp,
        systolic_bp: data.systolic_bp,
        diastolic_bp: data.diastolic_bp,
        hrv: data.hrv,
        respiration_rate: data.respiration_rate,
      } as any);

      if (error) throw error;
      
      if (data.status.includes('HEAT STROKE')) {
        toast.error('🔥 CRITICAL: Heat Stroke Detected!', {
          description: `Temp: ${data.body_temp}°C | HR: ${data.bpm} BPM | BP: ${data.systolic_bp}/${data.diastolic_bp}`,
          duration: 5000,
        });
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

  const handleSimulateNormal = () => {
    insertHealthLog({
      bpm: 72,
      spo2: 98,
      status: 'Normal',
      source: 'Simulation',
      body_temp: 36.8,
      systolic_bp: 120,
      diastolic_bp: 80,
      hrv: 65,
      respiration_rate: 16,
    });
  };

  const handleTriggerEmergency = () => {
    insertHealthLog({
      bpm: 125,
      spo2: 94,
      status: 'Alert',
      source: 'Simulation',
      body_temp: 37.8,
      systolic_bp: 145,
      diastolic_bp: 95,
      hrv: 35,
      respiration_rate: 24,
    });
  };

  const handleHeatStroke = () => {
    insertHealthLog({
      bpm: 135,
      spo2: 91,
      status: 'CRITICAL - HEAT STROKE',
      source: 'Simulation',
      body_temp: 40.5, // Critical hyperthermia
      systolic_bp: 90, // Hypotension/shock
      diastolic_bp: 55,
      hrv: 22, // Severely stressed
      respiration_rate: 32, // Rapid breathing
    });
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className={cn(
        "w-80 overflow-hidden rounded-xl shadow-lg transition-all duration-300",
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
              Clinical Simulation Panel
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
              Simulate multi-parameter clinical scenarios for your ICU demo.
            </p>
            
            {/* Normal Reading */}
            <Button
              onClick={handleSimulateNormal}
              disabled={isLoading !== null}
              variant="outline"
              className="w-full justify-start gap-2 h-12"
            >
              <Activity className="h-4 w-4 text-green-600" />
              <div className="flex-1 text-left">
                <div className="font-medium">Normal Vitals</div>
                <div className="text-xs text-muted-foreground">72 BPM • 36.8°C • 120/80</div>
              </div>
            </Button>
            
            {/* Emergency Alert */}
            <Button
              onClick={handleTriggerEmergency}
              disabled={isLoading !== null}
              variant="outline"
              className="w-full justify-start gap-2 h-12 border-amber-500/50 hover:bg-amber-500/10"
            >
              <AlertTriangle className={cn(
                "h-4 w-4 text-amber-500",
                isLoading === 'emergency' && "animate-pulse"
              )} />
              <div className="flex-1 text-left">
                <div className="font-medium text-amber-600">Elevated Alert</div>
                <div className="text-xs text-muted-foreground">125 BPM • 37.8°C • 145/95</div>
              </div>
            </Button>

            {/* Heat Stroke Critical */}
            <Button
              onClick={handleHeatStroke}
              disabled={isLoading !== null}
              variant="destructive"
              className="w-full justify-start gap-2 h-14"
            >
              <div className="flex items-center gap-1">
                <Flame className={cn(
                  "h-5 w-5",
                  isLoading === 'heatstroke' && "animate-pulse"
                )} />
                <Thermometer className={cn(
                  "h-4 w-4",
                  isLoading === 'heatstroke' && "animate-pulse"
                )} />
              </div>
              <div className="flex-1 text-left">
                <div className="font-bold">🔥 HEAT STROKE</div>
                <div className="text-xs opacity-90">40.5°C • 135 BPM • BP: 90/55</div>
              </div>
            </Button>

            <div className="pt-2 border-t border-border">
              <p className="text-[10px] text-muted-foreground text-center">
                Dubai Climate Emergency Scenarios
              </p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
