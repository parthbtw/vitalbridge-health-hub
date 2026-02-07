import { Heart, Droplets, MapPin, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { Tables } from '@/integrations/supabase/types';

type HealthLog = Tables<'health_logs'>;

interface VitalsContextProps {
  latestReading: HealthLog | null;
  isLoading: boolean;
}

export function VitalsContext({ latestReading, isLoading }: VitalsContextProps) {
  const isAlert = latestReading?.status === 'Alert';

  return (
    <Card className="rounded-xl shadow-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Current Vitals
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-12 rounded-lg bg-muted animate-pulse" />
            <div className="h-12 rounded-lg bg-muted animate-pulse" />
          </div>
        ) : (
          <>
            {/* Heart Rate */}
            <div className={cn(
              "flex items-center justify-between p-3 rounded-lg transition-colors",
              isAlert ? "bg-destructive/10 border border-destructive/20" : "bg-muted/50"
            )}>
              <div className="flex items-center gap-2">
                <Heart className={cn(
                  "h-4 w-4",
                  isAlert ? "text-destructive animate-pulse" : "text-primary"
                )} />
                <span className="text-xs font-medium text-muted-foreground">Heart Rate</span>
              </div>
              <div className="flex items-center gap-1">
                <span className={cn(
                  "text-lg font-bold",
                  isAlert ? "text-destructive" : "text-foreground"
                )}>
                  {latestReading?.bpm ?? '--'}
                </span>
                <span className="text-xs text-muted-foreground">BPM</span>
              </div>
            </div>

            {/* SpO2 */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground">SpO2</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-lg font-bold text-foreground">
                  {latestReading?.spo2 ?? '--'}
                </span>
                <span className="text-xs text-muted-foreground">%</span>
              </div>
            </div>

            {/* Status Badge */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <span className="text-xs font-medium text-muted-foreground">Status</span>
              <span className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                isAlert 
                  ? "bg-destructive/20 text-destructive" 
                  : "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
              )}>
                {latestReading?.status ?? 'N/A'}
              </span>
            </div>

            {/* Location */}
            <div className="flex items-center gap-2 pt-2 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>Dubai, UAE</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
