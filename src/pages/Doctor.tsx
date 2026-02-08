import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/components/ThemeProvider';
import { useDoctorData } from '@/hooks/useDoctorData';
import { TriageTable } from '@/components/doctor/TriageTable';
import { PatientDetailModal } from '@/components/doctor/PatientDetailModal';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Activity, LogOut, Moon, RefreshCw, Sun, Users } from 'lucide-react';
import { useEffect } from 'react';
import type { Tables } from '@/integrations/supabase/types';

type Profile = Tables<'profiles'>;
type HealthLog = Tables<'health_logs'>;
type DailySummary = Tables<'daily_summaries'>;

interface PatientWithVitals extends Profile {
  latestVitals: HealthLog | null;
  latestSummary: DailySummary | null;
  status: 'Stable' | 'Critical';
}

const DEMO_PATIENTS = [
  { name: 'Alice Johnson', email: 'alice@demo.com', dob: '1985-03-15', blood_type: 'A+', conditions: ['Hypertension'], weight: 65, height: 165 },
  { name: 'Bob Smith', email: 'bob@demo.com', dob: '1972-08-22', blood_type: 'O-', conditions: ['Diabetes Type 2', 'Obesity'], weight: 98, height: 178 },
  { name: 'Carol White', email: 'carol@demo.com', dob: '1990-12-01', blood_type: 'B+', conditions: [], weight: 58, height: 160 },
  { name: 'David Brown', email: 'david@demo.com', dob: '1968-05-30', blood_type: 'AB+', conditions: ['Arrhythmia', 'High Cholesterol'], weight: 82, height: 175 },
  { name: 'Eva Martinez', email: 'eva@demo.com', dob: '1995-07-18', blood_type: 'O+', conditions: ['Asthma'], weight: 55, height: 158 },
];

export default function Doctor() {
  const { user, signOut, loading } = useAuth();
  const { setTheme, theme } = useTheme();
  const navigate = useNavigate();
  const { patients, isLoading, addClinicalNote, removePatient } = useDoctorData();
  const [selectedPatient, setSelectedPatient] = useState<PatientWithVitals | null>(null);
  const [isPopulating, setIsPopulating] = useState(false);

  // Set dark mode by default for doctor portal
  useEffect(() => {
    setTheme('dark');
  }, [setTheme]);

  // Redirect if not doctor
  useEffect(() => {
    if (!loading && (!user || user.email !== 'doctor@demo.com')) {
      toast.error('Access denied. Doctor credentials required.');
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const handlePopulateWaitingRoom = async () => {
    setIsPopulating(true);
    try {
      for (const patient of DEMO_PATIENTS) {
        // Generate a random UUID for user_id
        const userId = crypto.randomUUID();

        // Insert profile
        await supabase.from('profiles').insert({
          user_id: userId,
          full_name: patient.name,
          email: patient.email,
          date_of_birth: patient.dob,
          blood_type: patient.blood_type,
          known_conditions: patient.conditions,
          weight_kg: patient.weight,
          height_cm: patient.height,
        });

        // Insert some health logs with varied data
        const baseTime = new Date();
        for (let i = 0; i < 10; i++) {
          const timestamp = new Date(baseTime.getTime() - i * 5 * 60 * 1000); // Every 5 mins
          const isCritical = Math.random() > 0.7;
          await supabase.from('health_logs').insert({
            user_id: userId,
            bpm: isCritical ? Math.floor(Math.random() * 30) + 105 : Math.floor(Math.random() * 20) + 70,
            spo2: isCritical ? Math.floor(Math.random() * 5) + 90 : Math.floor(Math.random() * 3) + 97,
            status: isCritical ? 'Alert' : 'Normal',
            created_at: timestamp.toISOString(),
          });
        }
      }
      toast.success('Waiting room populated with 5 demo patients!');
    } catch (error) {
      console.error('Error populating patients:', error);
      toast.error('Failed to populate waiting room');
    } finally {
      setIsPopulating(false);
    }
  };

  const handleSaveNote = (userId: string, note: string) => {
    addClinicalNote.mutate(
      { userId, note },
      {
        onSuccess: () => toast.success('Clinical note saved'),
        onError: () => toast.error('Failed to save note'),
      }
    );
  };

  const handleRemovePatient = (patient: PatientWithVitals) => {
    removePatient.mutate(patient.user_id, {
      onSuccess: () => toast.success('Patient removed from monitoring.'),
      onError: () => toast.error('Failed to remove patient'),
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const criticalCount = patients.filter((p) => p.status === 'Critical').length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Activity className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">VitalBridge Command Center</h1>
              <p className="text-xs text-muted-foreground">Doctor Portal</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Stats Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Total Patients:</span>
              <span className="font-bold">{patients.length}</span>
            </div>
            {criticalCount > 0 && (
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-destructive animate-pulse" />
                <span className="text-sm text-destructive font-medium">
                  {criticalCount} Critical
                </span>
              </div>
            )}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handlePopulateWaitingRoom}
            disabled={isPopulating}
          >
            {isPopulating ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Users className="h-4 w-4 mr-2" />
            )}
            Populate Waiting Room
          </Button>
        </div>

        {/* Triage Table */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Live Triage</h2>
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <TriageTable
              patients={patients}
              onMonitor={setSelectedPatient}
              onRemove={handleRemovePatient}
              isRemoving={removePatient.isPending}
            />
          )}
        </div>
      </main>

      {/* Patient Detail Modal */}
      <PatientDetailModal
        patient={selectedPatient}
        open={!!selectedPatient}
        onClose={() => setSelectedPatient(null)}
        onSaveNote={handleSaveNote}
        isSaving={addClinicalNote.isPending}
      />
    </div>
  );
}
