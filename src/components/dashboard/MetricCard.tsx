import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  status?: 'normal' | 'warning' | 'alert';
  statusLabel?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  isLoading?: boolean;
  isLive?: boolean;
}

const statusColors = {
  normal: 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-950',
  warning: 'text-yellow-600 bg-yellow-50 dark:text-yellow-400 dark:bg-yellow-950',
  alert: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950',
};

export function MetricCard({
  title,
  value,
  unit,
  icon: Icon,
  status = 'normal',
  statusLabel,
  trend,
  trendValue,
  isLoading = false,
  isLive = false,
}: MetricCardProps) {
  const isAlert = status === 'alert';

  if (isLoading) {
    return (
      <Card className="overflow-hidden rounded-xl shadow-card">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-12 w-12 rounded-xl" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(
      "overflow-hidden rounded-xl shadow-card transition-all duration-300 hover:shadow-md",
      isAlert && "border-2 border-destructive shadow-destructive/20"
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              {isLive && (
                <span className="flex items-center gap-1">
                  <span className="relative flex h-2 w-2">
                    <span className={cn(
                      "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                      isAlert ? "bg-destructive" : "bg-primary"
                    )}></span>
                    <span className={cn(
                      "relative inline-flex rounded-full h-2 w-2",
                      isAlert ? "bg-destructive" : "bg-primary"
                    )}></span>
                  </span>
                  <span className="text-[10px] text-muted-foreground">LIVE</span>
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1">
              <span className={cn(
                "text-3xl font-bold tracking-tight transition-colors duration-300",
                isAlert ? "text-destructive" : "text-foreground"
              )}>
                {value}
              </span>
              {unit && <span className="text-lg text-muted-foreground">{unit}</span>}
            </div>
            <div className="flex items-center gap-2">
              {statusLabel && (
                <span className={cn(
                  'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium transition-colors duration-300',
                  statusColors[status]
                )}>
                  {statusLabel}
                </span>
              )}
              {trend && trendValue && (
                <span className={cn(
                  'inline-flex items-center gap-0.5 text-xs',
                  trend === 'up' ? 'text-accent-foreground' : 'text-destructive'
                )}>
                  {trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {trendValue}
                </span>
              )}
            </div>
          </div>
          <div className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors duration-300",
            isAlert 
              ? "bg-destructive/10 text-destructive" 
              : "bg-primary/10 text-primary"
          )}>
            <Icon className={cn(
              "h-6 w-6 transition-transform",
              isAlert && "animate-pulse"
            )} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
