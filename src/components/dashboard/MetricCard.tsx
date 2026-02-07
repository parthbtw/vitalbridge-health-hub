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
}: MetricCardProps) {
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
    <Card className="overflow-hidden rounded-xl shadow-card transition-shadow hover:shadow-md">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold tracking-tight text-foreground">{value}</span>
              {unit && <span className="text-lg text-muted-foreground">{unit}</span>}
            </div>
            <div className="flex items-center gap-2">
              {statusLabel && (
                <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', statusColors[status])}>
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
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
