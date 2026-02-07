import { Pill, Check, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface MedsStatusIndicatorProps {
  takenCount: number;
  totalCount: number;
  className?: string;
}

export function MedsStatusIndicator({
  takenCount,
  totalCount,
  className,
}: MedsStatusIndicatorProps) {
  const allTaken = totalCount > 0 && takenCount === totalCount;
  const hasMeds = totalCount > 0;

  if (!hasMeds) {
    return (
      <div className={cn('flex items-center gap-1.5 text-muted-foreground', className)}>
        <Pill className="h-4 w-4" />
        <span className="text-xs">No meds</span>
      </div>
    );
  }

  return (
    <Badge
      variant={allTaken ? 'default' : 'secondary'}
      className={cn('gap-1', className)}
    >
      {allTaken ? (
        <>
          <Check className="h-3 w-3" />
          <span>All meds taken</span>
        </>
      ) : (
        <>
          <Clock className="h-3 w-3" />
          <span>
            {takenCount}/{totalCount} meds
          </span>
        </>
      )}
    </Badge>
  );
}
