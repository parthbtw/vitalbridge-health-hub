import { Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

interface HRVCardProps {
  hrv: number | null;
  historicalHrv?: number[];
  isLoading?: boolean;
}

export function HRVCard({ hrv, historicalHrv = [], isLoading }: HRVCardProps) {
  // HRV < 50ms indicates high stress
  const isHighStress = hrv !== null && hrv < 50;
  const stressLevel = hrv === null ? 'Unknown' : hrv < 50 ? 'High' : hrv < 70 ? 'Moderate' : 'Low';

  // Generate sparkline path from historical data or mock data
  const sparklinePath = useMemo(() => {
    const data = historicalHrv.length >= 5 
      ? historicalHrv.slice(-20) 
      : Array.from({ length: 20 }, () => Math.floor(Math.random() * 30) + 40);
    
    const width = 120;
    const height = 40;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${x},${y}`;
    });

    return `M ${points.join(' L ')}`;
  }, [historicalHrv]);

  return (
    <Card className={cn(
      "rounded-xl shadow-card transition-all duration-300",
      isHighStress && "border-2 border-amber-500"
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Heart Rate Variability
        </CardTitle>
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full",
          isHighStress ? "bg-amber-500/20" : "bg-primary/10"
        )}>
          <Activity className={cn(
            "h-4 w-4",
            isHighStress ? "text-amber-500" : "text-primary"
          )} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <div className="h-10 w-20 rounded bg-muted animate-pulse" />
            <div className="h-10 w-full rounded bg-muted animate-pulse" />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-1">
                <span className={cn(
                  "text-4xl font-bold tabular-nums",
                  isHighStress ? "text-amber-500" : "text-foreground"
                )}>
                  {hrv ?? '--'}
                </span>
                <span className="text-sm text-muted-foreground">ms</span>
              </div>
              <div className={cn(
                "px-2 py-1 rounded-full text-xs font-medium",
                stressLevel === 'High' && "bg-amber-500/20 text-amber-500",
                stressLevel === 'Moderate' && "bg-yellow-500/20 text-yellow-600",
                stressLevel === 'Low' && "bg-green-500/20 text-green-600",
                stressLevel === 'Unknown' && "bg-muted text-muted-foreground"
              )}>
                Stress: {stressLevel}
              </div>
            </div>

            {/* Sparkline waveform */}
            <div className="h-10 w-full overflow-hidden rounded bg-muted/50">
              <svg 
                viewBox="0 0 120 40" 
                className="h-full w-full"
                preserveAspectRatio="none"
              >
                <path
                  d={sparklinePath}
                  fill="none"
                  stroke={isHighStress ? 'hsl(var(--amber-500, 38 92% 50%))' : 'hsl(var(--primary))'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-pulse"
                />
              </svg>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
