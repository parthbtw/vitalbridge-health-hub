import { useVitalsData } from '@/hooks/useVitalsData';
import { VitalsControlBar } from '@/components/vitals/VitalsControlBar';
import { MasterTimeline } from '@/components/vitals/MasterTimeline';
import { CircadianHeatmap } from '@/components/vitals/CircadianHeatmap';
import { AnomalyLog } from '@/components/vitals/AnomalyLog';

export default function Vitals() {
  const { logs, alerts, heatmapData, medicationLogs, medications, isLoading, timeRange, setTimeRange } = useVitalsData();

  return (
    <div className="space-y-4 md:space-y-6">
      <VitalsControlBar timeRange={timeRange} onTimeRangeChange={setTimeRange} logs={logs} isLoading={isLoading} />

      <div className="min-h-[300px]">
        <MasterTimeline logs={logs} isLoading={isLoading} medicationLogs={medicationLogs} medications={medications} />
      </div>

      <div className="grid gap-4 md:gap-6 grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 min-h-[300px]">
          <CircadianHeatmap data={heatmapData} isLoading={isLoading} />
        </div>
        <div className="lg:col-span-1">
          <AnomalyLog alerts={alerts} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
