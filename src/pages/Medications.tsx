import { useState } from 'react';
import { Pill, Plus } from 'lucide-react';
import { useMedications } from '@/hooks/useMedications';
import { MedicationCabinet } from '@/components/medications/MedicationCabinet';
import { DailyChecklist } from '@/components/medications/DailyChecklist';
import { MedicationForm } from '@/components/medications/MedicationForm';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Medications() {
  const {
    medications,
    isLoading,
    addMedication,
    updateMedication,
    deleteMedication,
    logMedication,
  } = useMedications();

  const [showMobileFab, setShowMobileFab] = useState(false);

  const takenCount = medications.filter((m) => m.todayLog?.status === 'taken').length;
  const totalCount = medications.length;

  return (
    <div className="space-y-6 pb-32 md:pb-6 overflow-x-hidden">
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

      {/* Adherence Summary - Mobile prominent */}
      {totalCount > 0 && (
        <Card className="rounded-xl shadow-card md:hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Today's Progress</span>
              <Badge variant={takenCount === totalCount ? 'default' : 'secondary'}>
                {takenCount}/{totalCount}
              </Badge>
            </div>
            <Progress value={(takenCount / totalCount) * 100} className="h-3" />
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Checklist - Primary focus */}
        <DailyChecklist
          medications={medications}
          isLoading={isLoading}
          onMarkTaken={(id) => logMedication(id, 'taken')}
          onMarkSkipped={(id) => logMedication(id, 'skipped')}
        />

        {/* Medicine Cabinet - inventory */}
        <MedicationCabinet
          medications={medications}
          isLoading={isLoading}
          onAdd={addMedication}
          onUpdate={updateMedication}
          onDelete={deleteMedication}
        />
      </div>

      {/* Mobile FAB for adding medication */}
      <Button
        onClick={() => setShowMobileFab(true)}
        className="fixed bottom-20 right-4 z-40 h-14 w-14 rounded-full shadow-lg md:hidden p-0"
        size="icon"
      >
        <Plus className="h-6 w-6" />
      </Button>

      <MedicationForm
        open={showMobileFab}
        onClose={() => setShowMobileFab(false)}
        onSubmit={addMedication}
        mode="add"
      />
    </div>
  );
}
