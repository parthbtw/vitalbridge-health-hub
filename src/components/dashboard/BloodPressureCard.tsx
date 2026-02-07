import { Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { LiveBadge } from './LiveBadge';
import { cn } from '@/lib/utils';

interface BloodPressureCardProps {
  systolic: number | null;
  diastolic: number | null;
  isLoading?: boolean;
}

export function BloodPressureCard({ systolic, diastolic, isLoading }: BloodPressureCardProps) {
  // Calculate Mean Arterial Pressure (MAP)
  const map = systolic && diastolic 
    ? Math.round(diastolic + (systolic - diastolic) / 3)
    : null;

  // Determine status based on BP values
  const getStatus = () => {
    if (!systolic || !diastolic) return 'normal';
    if (systolic < 90 || diastolic < 60) return 'low';
    if (systolic >= 140 || diastolic >= 90) return 'high';
    return 'normal';
  };

  const status = getStatus();

  return (
    <Card className={cn(
      "rounded-xl shadow-card transition-all duration-300",
      status === 'low' && "border-2 border-amber-500 animate-pulse",
      status === 'high' && "border-2 border-destructive animate-pulse"
    )}>
      <CardContent className="p-6">
        {/* Standardized Header: Title + Live Badge + Icon */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <p className="text-sm font-medium text-muted-foreground truncate">Blood Pressure</p>
            <LiveBadge isAlert={status === 'high' || status === 'low'} className="flex-shrink-0" />
          </div>
          <div className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            status === 'normal' && "bg-primary/10",
            status === 'low' && "bg-amber-500/10",
            status === 'high' && "bg-destructive/10"
          )}>
            <Heart className={cn(
              "h-5 w-5",
              status === 'normal' && "text-primary",
              status === 'low' && "text-amber-500",
              status === 'high' && "text-destructive"
            )} />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <div className="h-12 w-32 rounded bg-muted animate-pulse" />
            <div className="h-4 w-24 rounded bg-muted animate-pulse" />
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-baseline gap-1">
              <span className={cn(
                "text-4xl font-bold tabular-nums",
                status === 'normal' && "text-foreground",
                status === 'low' && "text-amber-500",
                status === 'high' && "text-destructive"
              )}>
                {systolic ?? '--'}/{diastolic ?? '--'}
              </span>
              <span className="text-lg text-muted-foreground">mmHg</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                MAP: <span className="font-semibold text-foreground">{map ?? '--'}</span> mmHg
              </span>
              {status === 'low' && (
                <span className="text-xs font-medium text-amber-500">⚠ Hypotension</span>
              )}
              {status === 'high' && (
                <span className="text-xs font-medium text-destructive">⚠ Hypertensive</span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
