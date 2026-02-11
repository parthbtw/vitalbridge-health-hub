import { useState } from 'react';
import { Check, X, Clock, Sparkles, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import type { MedicationWithLogs } from '@/hooks/useMedications';

interface DailyChecklistProps {
  medications: MedicationWithLogs[];
  isLoading: boolean;
  onMarkTaken: (medicationId: string) => Promise<void>;
  onMarkSkipped: (medicationId: string) => Promise<void>;
}

export function DailyChecklist({
  medications,
  isLoading,
  onMarkTaken,
  onMarkSkipped,
}: DailyChecklistProps) {
  const [celebratingId, setCelebratingId] = useState<string | null>(null);

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const handleMarkTaken = async (medId: string) => {
    setCelebratingId(medId);
    await onMarkTaken(medId);
    setTimeout(() => setCelebratingId(null), 1500);
  };

  const takenCount = medications.filter((m) => m.todayLog?.status === 'taken').length;
  const totalCount = medications.length;
  const allTaken = totalCount > 0 && takenCount === totalCount;

  if (isLoading) {
    return (
      <Card className="rounded-xl shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Today's Schedule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-xl shadow-card">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Today's Schedule
          </CardTitle>
          <Badge variant={allTaken ? 'default' : 'secondary'} className="gap-1">
            {allTaken ? (
              <>
                <Sparkles className="h-3 w-3" />
                All Done!
              </>
            ) : (
              `${takenCount}/${totalCount}`
            )}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
      </CardHeader>
      <CardContent>
        {medications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <p className="text-sm text-muted-foreground">
              No medications scheduled for today
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {medications.map((med) => {
              const isTaken = med.todayLog?.status === 'taken';
              const isSkipped = med.todayLog?.status === 'skipped';
              const isCelebrating = celebratingId === med.id;

              return (
                <div
                  key={med.id}
                  className={cn(
                    'relative overflow-hidden rounded-xl border p-4 transition-all duration-300',
                    isTaken && 'border-success bg-success/5',
                    isSkipped && 'border-muted bg-muted/50 opacity-60',
                    !isTaken && !isSkipped && 'border-border bg-card hover:border-primary/50',
                    isCelebrating && 'ring-2 ring-success ring-offset-2'
                  )}
                >
                  {/* Confetti effect */}
                  {isCelebrating && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                      {[...Array(12)].map((_, i) => (
                        <div
                          key={i}
                          className="absolute animate-confetti"
                          style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 0.5}s`,
                            backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'][i % 4],
                          }}
                        />
                      ))}
                    </div>
                  )}

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors',
                          isTaken
                            ? 'bg-success text-success-foreground'
                            : isSkipped
                            ? 'bg-muted text-muted-foreground'
                            : 'bg-primary/10 text-primary'
                        )}
                      >
                        {isTaken ? (
                          <Check className="h-5 w-5" />
                        ) : isSkipped ? (
                          <X className="h-5 w-5" />
                        ) : (
                          <Clock className="h-5 w-5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={cn('font-medium truncate', (isTaken || isSkipped) && 'line-through opacity-70')}>
                          {med.name}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{med.dosage}</span>
                          <span>•</span>
                          <span>{formatTime(med.time_of_day)}</span>
                        </div>
                      </div>
                      {(isTaken || isSkipped) && (
                        <Badge variant={isTaken ? 'default' : 'secondary'} className="shrink-0">
                          {isTaken ? '✓ Taken' : 'Skipped'}
                        </Badge>
                      )}
                    </div>

                    {!isTaken && !isSkipped && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1 min-h-[44px] text-muted-foreground hover:text-destructive"
                          onClick={() => onMarkSkipped(med.id)}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Skip
                        </Button>
                        <Button
                          className="flex-1 min-h-[44px] gap-1 bg-success hover:bg-success/90 text-success-foreground"
                          onClick={() => handleMarkTaken(med.id)}
                        >
                          <Check className="h-4 w-4" />
                          Mark as Taken
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
