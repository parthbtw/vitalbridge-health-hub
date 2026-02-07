import { Pill } from 'lucide-react';
import { useMedications } from '@/hooks/useMedications';
import { MedicationCabinet } from '@/components/medications/MedicationCabinet';
import { DailyChecklist } from '@/components/medications/DailyChecklist';

export default function Medications() {
  const {
    medications,
    isLoading,
    addMedication,
    updateMedication,
    deleteMedication,
    logMedication,
  } = useMedications();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Pill className="h-6 w-6 text-primary" />
            Medication Tracker
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your medications and track your daily adherence
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Checklist - Primary focus */}
        <DailyChecklist
          medications={medications}
          isLoading={isLoading}
          onMarkTaken={(id) => logMedication(id, 'taken')}
          onMarkSkipped={(id) => logMedication(id, 'skipped')}
        />

        {/* Medicine Cabinet */}
        <MedicationCabinet
          medications={medications}
          isLoading={isLoading}
          onAdd={addMedication}
          onUpdate={updateMedication}
          onDelete={deleteMedication}
        />
      </div>
    </div>
  );
}
