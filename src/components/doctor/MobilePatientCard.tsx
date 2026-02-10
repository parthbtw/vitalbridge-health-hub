import { formatDistanceToNow, differenceInYears } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Activity, Eye, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Tables } from '@/integrations/supabase/types';

type Profile = Tables<'profiles'>;
type HealthLog = Tables<'health_logs'>;
type DailySummary = Tables<'daily_summaries'>;

interface PatientWithVitals extends Profile {
  latestVitals: HealthLog | null;
  latestSummary: DailySummary | null;
  status: 'Stable' | 'Critical';
}

interface MobilePatientCardProps {
  patient: PatientWithVitals;
  onMonitor: (patient: PatientWithVitals) => void;
  onRemove: (patient: PatientWithVitals) => void;
}

export function MobilePatientCard({ patient, onMonitor, onRemove }: MobilePatientCardProps) {
  const getInitials = (name: string | null) => {
    if (!name) return '??';
    return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const isCritical = patient.status === 'Critical';

  return (
    <Card className={cn(
      'rounded-xl overflow-hidden',
      isCritical && 'border-destructive/40 shadow-[0_0_12px_-3px_hsl(var(--destructive)/0.3)]'
    )}>
      <CardContent className="p-4 space-y-3">
        {/* Top: Name & Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={patient.avatar_url || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {getInitials(patient.full_name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">{patient.full_name || 'Unknown'}</p>
              <p className="text-xs text-muted-foreground">
                {patient.date_of_birth ? `${differenceInYears(new Date(), new Date(patient.date_of_birth))} yrs` : 'N/A'}
              </p>
            </div>
          </div>
          <Badge
            variant={isCritical ? 'destructive' : 'default'}
            className={!isCritical ? 'bg-success/20 text-success border-success/30' : ''}
          >
            {patient.status}
          </Badge>
        </div>

        {/* Middle: Vitals */}
        <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
          {patient.latestVitals ? (
            <>
              <div className="flex items-center gap-1.5">
                <Activity className={cn('h-4 w-4', patient.latestVitals.bpm > 100 ? 'text-destructive' : 'text-success')} />
                <span className={cn('font-mono font-bold text-sm', patient.latestVitals.bpm > 100 && 'text-destructive')}>
                  {patient.latestVitals.bpm} BPM
                </span>
              </div>
              {patient.latestVitals.spo2 && (
                <span className="text-sm text-muted-foreground">SpO₂: {patient.latestVitals.spo2}%</span>
              )}
              <span className="text-xs text-muted-foreground ml-auto">
                {formatDistanceToNow(new Date(patient.latestVitals.created_at), { addSuffix: true })}
              </span>
            </>
          ) : (
            <span className="text-sm text-muted-foreground">No readings</span>
          )}
        </div>

        {/* Bottom: Actions */}
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 h-11 min-h-[44px]" onClick={() => onMonitor(patient)}>
            <Eye className="h-4 w-4 mr-2" />
            Monitor
          </Button>
          <Button
            variant="ghost"
            className="h-11 min-h-[44px] w-11 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={() => onRemove(patient)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
