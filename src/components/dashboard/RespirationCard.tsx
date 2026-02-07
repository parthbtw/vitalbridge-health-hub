import { Wind } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { LiveBadge } from './LiveBadge';
import { cn } from '@/lib/utils';

interface RespirationCardProps {
  rate: number | null;
  isLoading?: boolean;
}

export function RespirationCard({ rate, isLoading }: RespirationCardProps) {
  // Normal respiration rate: 12-20 breaths/min
  const isLow = rate !== null && rate < 12;
  const isHigh = rate !== null && rate > 20;
  const isCritical = rate !== null && (rate < 8 || rate > 30);
  const isNormal = rate !== null && rate >= 12 && rate <= 20;

  const getStatus = () => {
    if (isCritical) return 'Critical';
    if (isLow) return 'Bradypnea';
    if (isHigh) return 'Tachypnea';
    return 'Normal';
  };

  const getStatusColor = () => {
    if (isCritical) return 'text-destructive';
    if (isLow || isHigh) return 'text-amber-500';
    return 'text-muted-foreground';
  };

  return (
    <Card className={cn(
      "rounded-xl shadow-card transition-all duration-300",
      isCritical && "border-2 border-destructive animate-pulse"
    )}>
      <CardContent className="p-6">
        {/* Standardized Header: Title + Live Badge + Icon */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <p className="text-sm font-medium text-muted-foreground truncate">Respiration Rate</p>
            <LiveBadge isAlert={isCritical} className="flex-shrink-0" />
          </div>
          <div className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            isCritical && "bg-destructive/10",
            (isLow || isHigh) && !isCritical && "bg-amber-500/10",
            isNormal && "bg-primary/10"
          )}>
            <Wind className={cn(
              "h-5 w-5",
              isCritical && "text-destructive animate-pulse",
              (isLow || isHigh) && !isCritical && "text-amber-500",
              isNormal && "text-primary"
            )} />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <div className="h-10 w-16 rounded bg-muted animate-pulse" />
            <div className="h-4 w-24 rounded bg-muted animate-pulse" />
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-baseline gap-1">
              <span className={cn(
                "text-4xl font-bold tabular-nums",
                isCritical && "text-destructive",
                (isLow || isHigh) && !isCritical && "text-amber-500",
                isNormal && "text-foreground"
              )}>
                {rate ?? '--'}
              </span>
              <span className="text-lg text-muted-foreground">br/min</span>
            </div>
            <span className={cn("text-xs font-medium", getStatusColor())}>
              {rate ? getStatus() : 'No data'}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
