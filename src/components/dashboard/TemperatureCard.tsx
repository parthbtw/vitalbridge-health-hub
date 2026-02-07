import { Thermometer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface TemperatureCardProps {
  temperature: number | null;
  isLoading?: boolean;
}

export function TemperatureCard({ temperature, isLoading }: TemperatureCardProps) {
  // Temperature thresholds
  const isCritical = temperature !== null && temperature >= 40;
  const isFever = temperature !== null && temperature >= 38 && temperature < 40;
  const isHypothermia = temperature !== null && temperature < 35;
  const isNormal = temperature !== null && temperature >= 35 && temperature < 38;

  // Calculate fill percentage (range: 34°C to 42°C)
  const minTemp = 34;
  const maxTemp = 42;
  const fillPercentage = temperature 
    ? Math.min(100, Math.max(0, ((temperature - minTemp) / (maxTemp - minTemp)) * 100))
    : 0;

  // Calculate indicator position (inverted because 0% is at bottom)
  const indicatorPosition = 100 - fillPercentage;

  const getStatusLabel = () => {
    if (isCritical) return 'CRITICAL';
    if (isFever) return 'Fever';
    if (isHypothermia) return 'Hypothermia';
    return 'Normal';
  };

  const getStatusColor = () => {
    if (isCritical) return 'text-red-500';
    if (isFever) return 'text-amber-500';
    if (isHypothermia) return 'text-blue-500';
    return 'text-primary';
  };

  const getValueColor = () => {
    if (isCritical) return 'text-red-500';
    if (isFever) return 'text-amber-500';
    if (isHypothermia) return 'text-blue-500';
    return 'text-foreground';
  };

  // Scale marks for thermometer
  const scaleMarks = [42, 40, 38, 36, 34];

  return (
    <Card className={cn(
      "rounded-xl shadow-card transition-all duration-300 overflow-hidden relative",
      isCritical && "border-2 border-red-500 animate-pulse",
      // Subtle gradient background for depth
      "bg-gradient-to-br from-card via-card to-muted/30"
    )}>
      {/* Ambient glow for critical states */}
      {isCritical && (
        <div className="absolute inset-0 bg-red-500/5 pointer-events-none" />
      )}
      
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Body Temperature
        </CardTitle>
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
          isCritical && "bg-red-500/20",
          isFever && "bg-amber-500/20",
          isHypothermia && "bg-blue-500/20",
          isNormal && "bg-primary/10"
        )}>
          <Thermometer className={cn(
            "h-4 w-4 transition-colors",
            isCritical && "text-red-500",
            isFever && "text-amber-500",
            isHypothermia && "text-blue-500",
            isNormal && "text-primary"
          )} />
        </div>
      </CardHeader>
      
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-12 w-24 rounded bg-muted animate-pulse" />
              <div className="h-5 w-16 rounded bg-muted animate-pulse" />
            </div>
            <div className="h-28 w-8 rounded-full bg-muted animate-pulse" />
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4">
            {/* Left side: Value, Unit, Status */}
            <div className="flex flex-col justify-center space-y-1">
              <div className="flex items-baseline gap-1">
                <span className={cn(
                  "text-5xl font-bold tabular-nums tracking-tight transition-colors",
                  getValueColor()
                )}>
                  {temperature?.toFixed(1) ?? '--'}
                </span>
                <span className={cn(
                  "text-xl font-semibold text-muted-foreground"
                )}>
                  °C
                </span>
              </div>
              <div className={cn(
                "text-sm font-semibold uppercase tracking-wide",
                getStatusColor()
              )}>
                {temperature ? getStatusLabel() : 'No data'}
              </div>
            </div>

            {/* Right side: Professional Thermometer Gauge */}
            <div className="relative flex items-center h-28">
              {/* Scale labels */}
              <div className="flex flex-col justify-between h-full mr-1 py-1">
                {scaleMarks.map((mark) => (
                  <span 
                    key={mark} 
                    className={cn(
                      "text-[10px] font-medium tabular-nums leading-none",
                      mark >= 40 ? "text-red-400" : 
                      mark >= 38 ? "text-amber-400" : 
                      "text-muted-foreground"
                    )}
                  >
                    {mark}°
                  </span>
                ))}
              </div>

              {/* Thermometer body */}
              <div className="relative w-5 h-full">
                {/* Outer frame with glass effect */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-muted/80 via-muted to-muted/80 shadow-inner" />
                
                {/* Inner track */}
                <div className="absolute inset-[3px] rounded-full bg-background/80 overflow-hidden">
                  {/* Gradient fill - uses CSS gradient for smooth teal-to-red transition */}
                  <div 
                    className="absolute bottom-0 left-0 right-0 rounded-full transition-all duration-500 ease-out"
                    style={{ 
                      height: `${fillPercentage}%`,
                      background: temperature && temperature >= 38 
                        ? `linear-gradient(to top, hsl(var(--primary)), #f59e0b ${Math.min(100, ((38 - minTemp) / (temperature - minTemp)) * 100)}%, #ef4444)`
                        : `linear-gradient(to top, hsl(var(--primary)) 0%, hsl(var(--primary)) 100%)`
                    }}
                  />
                </div>

                {/* Tick marks overlay */}
                <div className="absolute inset-0 flex flex-col justify-between py-2">
                  {scaleMarks.map((mark, i) => (
                    <div 
                      key={mark}
                      className={cn(
                        "w-full flex items-center justify-end pr-1",
                        i === 0 ? "" : i === scaleMarks.length - 1 ? "" : ""
                      )}
                    >
                      <div className={cn(
                        "h-[1px] bg-border/50",
                        mark === 38 ? "w-3 bg-amber-400/50" : "w-2"
                      )} />
                    </div>
                  ))}
                </div>

                {/* Current reading indicator */}
                {temperature && (
                  <div 
                    className="absolute -left-1 transition-all duration-500 ease-out"
                    style={{ top: `${indicatorPosition}%`, transform: 'translateY(-50%)' }}
                  >
                    {/* Glow effect */}
                    <div className={cn(
                      "absolute inset-0 rounded-full blur-sm",
                      isCritical ? "bg-red-500/60" : 
                      isFever ? "bg-amber-500/60" : 
                      isHypothermia ? "bg-blue-500/60" : 
                      "bg-primary/60"
                    )} 
                    style={{ width: '10px', height: '10px', left: '-1px', top: '-1px' }}
                    />
                    {/* Indicator dot */}
                    <div className={cn(
                      "relative w-2 h-2 rounded-full border-2 border-background shadow-lg",
                      isCritical ? "bg-red-500" : 
                      isFever ? "bg-amber-500" : 
                      isHypothermia ? "bg-blue-500" : 
                      "bg-primary"
                    )} />
                    {/* Arrow pointer */}
                    <div className={cn(
                      "absolute left-2 top-1/2 -translate-y-1/2 w-0 h-0",
                      "border-t-[4px] border-t-transparent",
                      "border-b-[4px] border-b-transparent",
                      "border-l-[5px]",
                      isCritical ? "border-l-red-500" : 
                      isFever ? "border-l-amber-500" : 
                      isHypothermia ? "border-l-blue-500" : 
                      "border-l-primary"
                    )} />
                  </div>
                )}

                {/* Bulb at bottom */}
                <div className={cn(
                  "absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full shadow-md transition-colors",
                  "bg-gradient-to-br",
                  isCritical ? "from-red-400 to-red-600" : 
                  isFever ? "from-amber-400 to-amber-600" : 
                  isHypothermia ? "from-blue-400 to-blue-600" : 
                  "from-primary/80 to-primary"
                )}>
                  {/* Glass reflection */}
                  <div className="absolute top-1 left-1 w-2 h-2 rounded-full bg-white/30" />
                </div>
              </div>

              {/* Danger zone indicator */}
              <div className="absolute -right-1 top-0 h-[25%] w-1 rounded-full bg-gradient-to-b from-red-500/40 to-transparent" />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
