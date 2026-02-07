import { cn } from '@/lib/utils';

interface LiveBadgeProps {
  className?: string;
  isAlert?: boolean;
}

export function LiveBadge({ className, isAlert = false }: LiveBadgeProps) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider",
      isAlert 
        ? "bg-destructive/10 text-destructive" 
        : "bg-green-500/10 text-green-600 dark:text-green-400",
      className
    )}>
      <span className="relative flex h-1.5 w-1.5">
        <span className={cn(
          "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
          isAlert ? "bg-destructive" : "bg-green-500"
        )} />
        <span className={cn(
          "relative inline-flex rounded-full h-1.5 w-1.5",
          isAlert ? "bg-destructive" : "bg-green-500"
        )} />
      </span>
      Live
    </span>
  );
}
