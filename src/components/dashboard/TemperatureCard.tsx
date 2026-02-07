import { Thermometer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface TemperatureCardProps {
  temperature: number | null;
  isLoading?: boolean;
}

export function TemperatureCard({ temperature, isLoading }: TemperatureCardProps) {
  // Temperature thresholds
  const isCritical = temperature && temperature >= 40;
  const isFever = temperature && temperature >= 38 && temperature < 40;
  const isHypothermia = temperature && temperature < 35;
  const isNormal = temperature && temperature >= 35 && temperature < 38;

  // Calculate fill percentage (range: 34°C to 42°C)
  const minTemp = 34;
  const maxTemp = 42;
  const fillPercentage = temperature 
    ? Math.min(100, Math.max(0, ((temperature - minTemp) / (maxTemp - minTemp)) * 100))
    : 0;

  const getStatusLabel = () => {
    if (isCritical) return 'CRITICAL HYPERTHERMIA';
    if (isFever) return 'Fever';
    if (isHypothermia) return 'Hypothermia';
    return 'Normal';
  };

  const getBarColor = () => {
    if (isCritical) return 'bg-red-500';
    if (isFever) return 'bg-amber-500';
    if (isHypothermia) return 'bg-blue-500';
    return 'bg-primary';
  };

  return (
    <Card className={cn(
      "rounded-xl shadow-card transition-all duration-300",
      isCritical && "border-2 border-red-500 animate-pulse bg-red-500/5"
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Body Temperature
        </CardTitle>
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full",
          isCritical && "bg-red-500/20",
          isFever && "bg-amber-500/20",
          isHypothermia && "bg-blue-500/20",
          isNormal && "bg-primary/10"
        )}>
          <Thermometer className={cn(
            "h-4 w-4",
            isCritical && "text-red-500 animate-pulse",
            isFever && "text-amber-500",
            isHypothermia && "text-blue-500",
            isNormal && "text-primary"
          )} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center gap-4">
            <div className="h-24 w-6 rounded-full bg-muted animate-pulse" />
            <div className="space-y-2">
              <div className="h-10 w-20 rounded bg-muted animate-pulse" />
              <div className="h-4 w-16 rounded bg-muted animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            {/* Thermometer gauge */}
            <div className="relative h-24 w-6">
              {/* Background */}
              <div className="absolute inset-0 rounded-full bg-muted overflow-hidden">
                {/* Fill */}
                <div 
                  className={cn(
                    "absolute bottom-0 left-0 right-0 rounded-full transition-all duration-500",
                    getBarColor()
                  )}
                  style={{ height: `${fillPercentage}%` }}
                />
              </div>
              {/* Bulb at bottom */}
              <div className={cn(
                "absolute -bottom-1 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full",
                getBarColor()
              )} />
              {/* Scale markers */}
              <div className="absolute -right-3 top-0 text-[8px] text-muted-foreground">42°</div>
              <div className="absolute -right-3 top-1/2 -translate-y-1/2 text-[8px] text-muted-foreground">38°</div>
              <div className="absolute -right-3 bottom-4 text-[8px] text-muted-foreground">34°</div>
            </div>

            {/* Value display */}
            <div className="space-y-1">
              <div className="flex items-baseline gap-1">
                <span className={cn(
                  "text-4xl font-bold tabular-nums",
                  isCritical && "text-red-500",
                  isFever && "text-amber-500",
                  isHypothermia && "text-blue-500",
                  isNormal && "text-foreground"
                )}>
                  {temperature?.toFixed(1) ?? '--'}
                </span>
                <span className="text-sm text-muted-foreground">°C</span>
              </div>
              <span className={cn(
                "text-xs font-medium",
                isCritical && "text-red-500",
                isFever && "text-amber-500",
                isHypothermia && "text-blue-500",
                isNormal && "text-muted-foreground"
              )}>
                {temperature ? getStatusLabel() : 'No data'}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
