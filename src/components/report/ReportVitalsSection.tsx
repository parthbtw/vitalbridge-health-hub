interface VitalsStats {
  avgBpm: number | null;
  peakBpm: number | null;
  avgSpo2: number | null;
  dataPoints: number;
}

interface ReportVitalsSectionProps {
  stats: VitalsStats;
}

function formatValue(value: number | null, suffix?: string): string {
  if (value === null) return 'No Data';
  return suffix ? `${value} ${suffix}` : String(value);
}

export function ReportVitalsSection({ stats }: ReportVitalsSectionProps) {
  return (
    <section className="mb-6">
      <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 pb-1 border-b border-slate-300">
        Section B: Vitals Snapshot (7-Day Analysis)
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-lg border border-slate-300 p-3 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Avg Resting BPM</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {formatValue(stats.avgBpm)}
          </p>
        </div>
        
        <div className="rounded-lg border border-slate-300 p-3 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Peak BPM</p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {formatValue(stats.peakBpm)}
          </p>
        </div>
        
        <div className="rounded-lg border border-slate-300 p-3 text-center">
          <p className="text-xs text-slate-500 uppercase tracking-wide">Avg SpO2</p>
          <p className="text-2xl font-bold text-teal-600 mt-1">
            {stats.avgSpo2 !== null ? `${stats.avgSpo2}%` : 'No Data'}
          </p>
        </div>
      </div>
      
      <p className="text-xs text-slate-500 mt-2 text-right">
        Based on {stats.dataPoints} data points
      </p>
    </section>
  );
}
