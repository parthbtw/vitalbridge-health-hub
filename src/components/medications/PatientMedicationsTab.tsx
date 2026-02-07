import { Pill, Check, X, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format, formatDistanceToNow, isToday } from 'date-fns';
import { usePatientMedications } from '@/hooks/useMedications';

interface PatientMedicationsTabProps {
  userId: string;
}

export function PatientMedicationsTab({ userId }: PatientMedicationsTabProps) {
  const { medications, logs, isLoading } = usePatientMedications(userId);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  // Get today's logs
  const todayLogs = logs.filter((log) => isToday(new Date(log.taken_at)));
  const takenToday = medications.filter((med) =>
    todayLogs.some((log) => log.medication_id === med.id && log.status === 'taken')
  ).length;

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
        <div className="flex items-center gap-2">
          <Pill className="h-5 w-5 text-primary" />
          <span className="font-medium">Today's Adherence</span>
        </div>
        <Badge variant={takenToday === medications.length ? 'default' : 'secondary'}>
          {takenToday}/{medications.length} taken
        </Badge>
      </div>

      {/* Medications List */}
      {medications.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          No medications prescribed
        </p>
      ) : (
        <div className="space-y-2">
          {medications.map((med) => {
            const todayLog = todayLogs.find((log) => log.medication_id === med.id);
            const isTaken = todayLog?.status === 'taken';
            const isSkipped = todayLog?.status === 'skipped';

            return (
              <div
                key={med.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      isTaken
                        ? 'bg-success/10 text-success'
                        : isSkipped
                        ? 'bg-destructive/10 text-destructive'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {isTaken ? (
                      <Check className="h-4 w-4" />
                    ) : isSkipped ? (
                      <X className="h-4 w-4" />
                    ) : (
                      <Clock className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{med.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {med.dosage} • {med.frequency}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="text-xs">
                    {formatTime(med.time_of_day)}
                  </Badge>
                  {todayLog && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {isTaken ? 'Taken' : 'Skipped'}{' '}
                      {formatDistanceToNow(new Date(todayLog.taken_at), { addSuffix: true })}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Separator />

      {/* Recent Logs */}
      <div>
        <h4 className="text-sm font-medium mb-2">Recent Activity</h4>
        {logs.length === 0 ? (
          <p className="text-xs text-muted-foreground">No medication logs yet</p>
        ) : (
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {logs.slice(0, 10).map((log) => {
              const med = medications.find((m) => m.id === log.medication_id);
              return (
                <div
                  key={log.id}
                  className="flex items-center justify-between text-xs py-1"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`h-1.5 w-1.5 rounded-full ${
                        log.status === 'taken' ? 'bg-success' : 'bg-destructive'
                      }`}
                    />
                    <span>{med?.name || 'Unknown'}</span>
                  </div>
                  <span className="text-muted-foreground">
                    {format(new Date(log.taken_at), 'MMM d, HH:mm')}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
