import { Wind } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

  return (
    <Card className={cn(
      "rounded-xl shadow-card transition-all duration-300",
      isCritical && "border-2 border-destructive animate-pulse"
    )}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Respiration Rate
        </CardTitle>
        <div className={cn(
          "flex h-8 w-8 items-center justify-center rounded-full",
          isCritical && "bg-destructive/20",
          (isLow || isHigh) && !isCritical && "bg-amber-500/20",
          isNormal && "bg-primary/10"
        )}>
          <Wind className={cn(
            "h-4 w-4",
            isCritical && "text-destructive animate-pulse",
            (isLow || isHigh) && !isCritical && "text-amber-500",
            isNormal && "text-primary"
          )} />
        </div>
      </CardHeader>
      <CardContent>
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
              <span className="text-sm text-muted-foreground">br/min</span>
            </div>
            <span className={cn(
              "text-xs font-medium",
              isCritical && "text-destructive",
              (isLow || isHigh) && !isCritical && "text-amber-500",
              isNormal && "text-muted-foreground"
            )}>
              {rate ? getStatus() : 'No data'}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
