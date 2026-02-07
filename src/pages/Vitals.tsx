import { useVitalsData } from '@/hooks/useVitalsData';
import { VitalsControlBar } from '@/components/vitals/VitalsControlBar';
import { MasterTimeline } from '@/components/vitals/MasterTimeline';
import { CircadianHeatmap } from '@/components/vitals/CircadianHeatmap';
import { AnomalyLog } from '@/components/vitals/AnomalyLog';

export default function Vitals() {
  const {
    logs,
    alerts,
    heatmapData,
    medicationLogs,
    medications,
    isLoading,
    timeRange,
    setTimeRange,
  } = useVitalsData();

  return (
    <div className="space-y-6">
      {/* Header Control Bar */}
      <VitalsControlBar
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        logs={logs}
        isLoading={isLoading}
      />

      {/* Master Timeline with Brush zoom + Medication markers */}
      <MasterTimeline
        logs={logs}
        isLoading={isLoading}
        medicationLogs={medicationLogs}
        medications={medications}
      />

      {/* Circadian Heatmap + Anomaly Log grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CircadianHeatmap data={heatmapData} isLoading={isLoading} />
        </div>
        <div className="lg:col-span-1">
          <AnomalyLog alerts={alerts} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
