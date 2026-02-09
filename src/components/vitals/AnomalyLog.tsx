import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, Thermometer, Clock, CheckCircle2, ChevronDown } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import type { Tables } from '@/integrations/supabase/types';
import { cn } from '@/lib/utils';

type HealthLog = Tables<'health_logs'>;

interface AnomalyLogProps {
  alerts: HealthLog[];
  isLoading: boolean;
}

// Simulated weather context (in a real app, this would come from a weather API)
function getContextInfo(log: HealthLog): string {
  const hour = new Date(log.created_at).getHours();
  if (hour >= 12 && hour <= 16) return 'Peak afternoon heat period';
  if (hour >= 6 && hour <= 9) return 'Morning activity period';
  if (hour >= 17 && hour <= 20) return 'Evening exercise window';
  if (hour >= 21 || hour <= 5) return 'Rest period anomaly';
  return 'Routine monitoring';
}

function getSeverityLevel(bpm: number): { label: string; class: string } {
  if (bpm >= 140) return { label: 'Critical', class: 'bg-destructive text-destructive-foreground' };
  if (bpm >= 120) return { label: 'High', class: 'bg-destructive/80 text-destructive-foreground' };
  return { label: 'Elevated', class: 'bg-warning text-warning-foreground' };
}

export function AnomalyLog({ alerts, isLoading }: AnomalyLogProps) {
  const [isOpen, setIsOpen] = useState(alerts.length > 0);

  if (isLoading) {
    return (
      <Card className="rounded-xl shadow-card">
        <CardContent className="p-4">
          <div className="h-8 rounded-lg bg-muted animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (alerts.length === 0) {
    return (
      <Card className="rounded-xl shadow-card">
        <CardContent className="p-4">
          <div className="flex items-center gap-2" style={{ color: 'hsl(var(--primary))' }}>
            <CheckCircle2 className="h-5 w-5" />
            <span className="text-sm font-medium">No anomalies detected</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-xl shadow-card">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="pb-3 cursor-pointer hover:bg-muted/50 transition-colors">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Detected Anomalies
              <span className="ml-auto flex items-center gap-2">
                <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                  {alerts.length}
                </span>
                <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
              </span>
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <ScrollArea className="max-h-[250px] pr-4">
              <div className="space-y-3">
                {alerts.map((alert) => {
                  const date = new Date(alert.created_at);
                  const severity = getSeverityLevel(alert.bpm);
                  const context = getContextInfo(alert);
                  const timeAgo = formatDistanceToNow(date, { addSuffix: true });

                  return (
                    <div
                      key={alert.id}
                      className="group rounded-lg border border-destructive/20 bg-destructive/5 p-3 transition-all hover:border-destructive/40 hover:bg-destructive/10"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/20">
                          <AlertTriangle className="h-5 w-5 text-destructive" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-semibold', severity.class)}>
                              {severity.label}
                            </span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {timeAgo}
                            </span>
                          </div>
                          <p className="font-semibold text-foreground">
                            {alert.bpm} BPM
                            <span className="ml-2 text-sm font-normal text-muted-foreground">
                              (Spike detected)
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(date, 'MMM dd, yyyy')} at {format(date, 'HH:mm')}
                          </p>
                          <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                            <Thermometer className="h-3 w-3" />
                            <span>{context}</span>
                          </div>
                          {alert.spo2 !== null && Number(alert.spo2) < 95 && (
                            <div className="mt-1 text-xs text-warning">
                              ⚠️ Low SpO2: {alert.spo2}%
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
