import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { format } from 'date-fns';
import type { Tables } from '@/integrations/supabase/types';

type HealthLog = Tables<'health_logs'>;

interface ReportChartSectionProps {
  logs: HealthLog[];
}

export function ReportChartSection({ logs }: ReportChartSectionProps) {
  const chartData = useMemo(() => {
    return logs.map((log) => ({
      time: format(new Date(log.created_at), 'HH:mm'),
      bpm: log.bpm,
    }));
  }, [logs]);

  const maxBpm = useMemo(() => {
    if (logs.length === 0) return null;
    return Math.max(...logs.map(l => l.bpm));
  }, [logs]);

  if (logs.length === 0) {
    return (
      <section className="mb-6">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 pb-1 border-b border-slate-300">
          Section C: Visual Evidence (24-Hour Heart Rate)
        </h2>
        <div className="h-40 flex items-center justify-center bg-slate-50 rounded-lg border border-slate-200">
          <p className="text-sm text-slate-500">No heart rate data available for visualization</p>
        </div>
      </section>
    );
  }

  return (
    <section className="mb-6">
      <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 pb-1 border-b border-slate-300">
        Section C: Visual Evidence (24-Hour Heart Rate)
      </h2>
      
      <div className="h-44 bg-white">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="reportBpmGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0d9488" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#0d9488" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 9, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={['dataMin - 10', 'dataMax + 10']}
              tick={{ fontSize: 9, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '4px',
                fontSize: '11px',
              }}
              formatter={(value: number) => [`${value} BPM`, 'Heart Rate']}
            />
            {maxBpm && (
              <ReferenceLine
                y={maxBpm}
                stroke="#dc2626"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: `Max: ${maxBpm} BPM`,
                  position: 'insideTopRight',
                  fill: '#dc2626',
                  fontSize: 10,
                }}
              />
            )}
            <Area
              type="monotone"
              dataKey="bpm"
              stroke="#0d9488"
              strokeWidth={2}
              fill="url(#reportBpmGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
