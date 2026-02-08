import { useState } from 'react';
import { formatDistanceToNow, differenceInYears } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Activity, Eye, Trash2 } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';

type Profile = Tables<'profiles'>;
type HealthLog = Tables<'health_logs'>;
type DailySummary = Tables<'daily_summaries'>;

interface PatientWithVitals extends Profile {
  latestVitals: HealthLog | null;
  latestSummary: DailySummary | null;
  status: 'Stable' | 'Critical';
}

interface TriageTableProps {
  patients: PatientWithVitals[];
  onMonitor: (patient: PatientWithVitals) => void;
  onRemove: (patient: PatientWithVitals) => void;
  isRemoving?: boolean;
}

export function TriageTable({ patients, onMonitor, onRemove, isRemoving }: TriageTableProps) {
  const [patientToRemove, setPatientToRemove] = useState<PatientWithVitals | null>(null);
  const getInitials = (name: string | null) => {
    if (!name) return '??';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const calculateAge = (dob: string | null) => {
    if (!dob) return 'N/A';
    return differenceInYears(new Date(), new Date(dob));
  };

  const getTimeAgo = (timestamp: string | null) => {
    if (!timestamp) return 'No data';
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  if (patients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Activity className="h-12 w-12 mb-4 opacity-30" />
        <p className="text-lg">No patients in the system</p>
        <p className="text-sm">Use "Populate Waiting Room" to add demo patients</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[250px]">Patient</TableHead>
            <TableHead>Age</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Live Vitals</TableHead>
            <TableHead>Last Update</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.map((patient) => (
            <TableRow
              key={patient.id}
              className={patient.status === 'Critical' ? 'bg-destructive/5' : ''}
            >
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={patient.avatar_url || undefined} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {getInitials(patient.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{patient.full_name || 'Unknown'}</p>
                    <p className="text-xs text-muted-foreground">{patient.email}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <span className="text-sm">{calculateAge(patient.date_of_birth)} yrs</span>
              </TableCell>
              <TableCell>
                <Badge
                  variant={patient.status === 'Critical' ? 'destructive' : 'default'}
                  className={
                    patient.status === 'Stable'
                      ? 'bg-success/20 text-success border-success/30 hover:bg-success/30'
                      : ''
                  }
                >
                  {patient.status}
                </Badge>
              </TableCell>
              <TableCell>
                {patient.latestVitals ? (
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Activity
                        className={`h-4 w-4 ${
                          patient.latestVitals.bpm > 100 ? 'text-destructive' : 'text-success'
                        }`}
                      />
                      <span
                        className={`font-mono font-medium ${
                          patient.latestVitals.bpm > 100 ? 'text-destructive' : ''
                        }`}
                      >
                        {patient.latestVitals.bpm} BPM
                      </span>
                    </div>
                    {patient.latestVitals.spo2 && (
                      <span className="text-sm text-muted-foreground">
                        SpO₂: {patient.latestVitals.spo2}%
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-sm text-muted-foreground">No readings</span>
                )}
              </TableCell>
              <TableCell>
                <span className="text-sm text-muted-foreground">
                  {getTimeAgo(patient.latestVitals?.created_at || null)}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => onMonitor(patient)}>
                    <Eye className="h-4 w-4 mr-1" />
                    Monitor
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={() => setPatientToRemove(patient)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Remove Patient Confirmation Dialog */}
      <AlertDialog open={!!patientToRemove} onOpenChange={() => setPatientToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Patient?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{' '}
              <span className="font-semibold text-foreground">
                {patientToRemove?.full_name || 'this patient'}
              </span>{' '}
              from your monitoring list? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (patientToRemove) {
                  onRemove(patientToRemove);
                  setPatientToRemove(null);
                }
              }}
              disabled={isRemoving}
            >
              {isRemoving ? 'Removing...' : 'Remove'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
