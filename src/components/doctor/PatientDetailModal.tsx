import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RealTimeChart } from '@/components/dashboard/RealTimeChart';
import { PatientMedicationsTab } from '@/components/medications/PatientMedicationsTab';
import { usePatientHealthLogs } from '@/hooks/useDoctorData';
import { differenceInYears, format } from 'date-fns';
import { Activity, Droplets, Heart, Pill, Save, User } from 'lucide-react';
import type { Tables } from '@/integrations/supabase/types';
import { calculateDailyScore, getScoreColorClass, getRiskBgClass } from '@/lib/vitalityScore';

type Profile = Tables<'profiles'>;
type HealthLog = Tables<'health_logs'>;
type DailySummary = Tables<'daily_summaries'>;

interface PatientWithVitals extends Profile {
  latestVitals: HealthLog | null;
  latestSummary: DailySummary | null;
  status: 'Stable' | 'Critical';
}

interface PatientDetailModalProps {
  patient: PatientWithVitals | null;
  open: boolean;
  onClose: () => void;
  onSaveNote: (userId: string, note: string) => void;
  isSaving: boolean;
}

export function PatientDetailModal({
  patient,
  open,
  onClose,
  onSaveNote,
  isSaving,
}: PatientDetailModalProps) {
  const [clinicalNote, setClinicalNote] = useState('');
  const healthLogs = usePatientHealthLogs(patient?.user_id || '');

  if (!patient) return null;

  // Derive live vitals from realtime healthLogs (index 0 = newest)
  const liveVitals = healthLogs.length > 0 ? healthLogs[0] : patient.latestVitals;

  // Recalculate vitality score from live data
  const liveScore = calculateDailyScore(healthLogs.length > 0 ? healthLogs : (patient.latestVitals ? [patient.latestVitals] : []));

  // Derive live status
  const liveStatus: 'Stable' | 'Critical' =
    (liveVitals && liveVitals.bpm > 100) ||
    (liveVitals && liveVitals.spo2 !== null && Number(liveVitals.spo2) < 95)
      ? 'Critical'
      : patient.status;

  const handleSaveNote = () => {
    if (clinicalNote.trim()) {
      onSaveNote(patient.user_id, clinicalNote);
      setClinicalNote('');
    }
  };

  const age = patient.date_of_birth
    ? differenceInYears(new Date(), new Date(patient.date_of_birth))
    : null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div
              className={`h-3 w-3 rounded-full ${
                liveStatus === 'Critical' ? 'bg-destructive animate-pulse' : 'bg-success'
              }`}
            />
            <span>Patient Monitor: {patient.full_name || 'Unknown'}</span>
            <Badge variant={liveStatus === 'Critical' ? 'destructive' : 'default'}>
              {liveStatus}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
          {/* Left: Tabbed content */}
          <div className="lg:col-span-2 space-y-4">
            <Tabs defaultValue="vitals" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="vitals" className="gap-2">
                  <Activity className="h-4 w-4" />
                  Vitals
                </TabsTrigger>
                <TabsTrigger value="medications" className="gap-2">
                  <Pill className="h-4 w-4" />
                  Medications
                </TabsTrigger>
              </TabsList>

              <TabsContent value="vitals" className="space-y-4 mt-4">
                <div className="rounded-xl border bg-card p-4">
                  <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    Real-Time Heart Rate Monitor
                  </h3>
                  <RealTimeChart data={healthLogs} isLoading={false} />
                </div>

                {/* Current vitals cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl border bg-card p-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <Heart className="h-4 w-4" />
                      <span className="text-sm">Heart Rate</span>
                    </div>
                    <p
                      className={`text-3xl font-bold ${
                        liveVitals && liveVitals.bpm > 100
                          ? 'text-destructive'
                          : 'text-success'
                      }`}
                    >
                      {liveVitals?.bpm || '--'}
                      <span className="text-lg font-normal text-muted-foreground ml-1">BPM</span>
                    </p>
                  </div>
                  <div className="rounded-xl border bg-card p-4">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <Droplets className="h-4 w-4" />
                      <span className="text-sm">Blood Oxygen</span>
                    </div>
                    <p
                      className={`text-3xl font-bold ${
                        liveVitals?.spo2 && Number(liveVitals.spo2) < 95
                          ? 'text-warning'
                          : 'text-success'
                      }`}
                    >
                      {liveVitals?.spo2 || '--'}
                      <span className="text-lg font-normal text-muted-foreground ml-1">%</span>
                    </p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="medications" className="mt-4">
                <div className="rounded-xl border bg-card p-4">
                  <PatientMedicationsTab userId={patient.user_id} />
                </div>
              </TabsContent>
            </Tabs>

            {/* Clinical Notes */}
            <div className="rounded-xl border bg-card p-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">
                Add Clinical Note
              </h3>
              <Textarea
                placeholder="Enter clinical observations, recommendations, or notes..."
                value={clinicalNote}
                onChange={(e) => setClinicalNote(e.target.value)}
                className="min-h-[100px] resize-none"
              />
              <div className="flex justify-between items-center mt-3">
                <p className="text-xs text-muted-foreground">
                  Note will be added to patient's daily summary
                </p>
                <Button onClick={handleSaveNote} disabled={isSaving || !clinicalNote.trim()}>
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving ? 'Saving...' : 'Save Note'}
                </Button>
              </div>
            </div>
          </div>

          {/* Right: Medical ID */}
          <div className="space-y-4">
            <div className="rounded-xl border bg-card p-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-4 flex items-center gap-2">
                <User className="h-4 w-4" />
                Medical ID
              </h3>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">Full Name</p>
                  <p className="font-medium">{patient.full_name || 'Not recorded'}</p>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Age</p>
                    <p className="font-medium">{age ? `${age} years` : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Date of Birth</p>
                    <p className="font-medium">
                      {patient.date_of_birth
                        ? format(new Date(patient.date_of_birth), 'MMM d, yyyy')
                        : 'N/A'}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Blood Type</p>
                    <p className="font-medium text-destructive">
                      {patient.blood_type || 'Not recorded'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Weight</p>
                    <p className="font-medium">
                      {patient.weight_kg ? `${patient.weight_kg} kg` : 'N/A'}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">Height</p>
                  <p className="font-medium">
                    {patient.height_cm ? `${patient.height_cm} cm` : 'N/A'}
                  </p>
                </div>

                <Separator />

                <div>
                  <p className="text-xs text-muted-foreground mb-2">Known Conditions</p>
                  {patient.known_conditions && patient.known_conditions.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {patient.known_conditions.map((condition, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {condition}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">None recorded</p>
                  )}
                </div>
              </div>
            </div>

            {/* Live Summary — derived from realtime vitals */}
            <div className="rounded-xl border bg-card p-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-3">
                Live Summary
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Vitality Score</span>
                  <span className={`font-bold ${getScoreColorClass(liveScore.riskLevel)}`}>{liveScore.score}/100</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Risk Level</span>
                  <Badge className={getRiskBgClass(liveScore.riskLevel)}>
                    {liveScore.riskLevel}
                  </Badge>
                </div>
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Assessment</p>
                  <p className="text-sm">{liveScore.summaryText}</p>
                </div>
                {patient.latestSummary?.summary_text && (
                  <div className="pt-3 border-t">
                    <p className="text-xs text-muted-foreground mb-1">Clinical Notes</p>
                    <p className="text-sm">{patient.latestSummary.summary_text}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
