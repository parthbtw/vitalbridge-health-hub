import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import type { Tables } from '@/integrations/supabase/types';

type HealthLog = Tables<'health_logs'>;

interface RealTimeChartProps {
  data: HealthLog[];
  isLoading?: boolean;
}

export function RealTimeChart({ data, isLoading }: RealTimeChartProps) {
  const chartData = useMemo(() => {
    return data.map((log) => ({
      time: format(new Date(log.created_at), 'HH:mm:ss'),
      bpm: log.bpm,
      status: log.status,
    }));
  }, [data]);

  const latestIndex = chartData.length - 1;

  if (isLoading) {
    return (
      <div className="h-48 w-full animate-pulse rounded-xl bg-muted/50" />
    );
  }

  if (chartData.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-xl bg-muted/50 border border-dashed border-border">
        <div className="text-center text-muted-foreground">
          <div className="mb-2 text-4xl opacity-30">📈</div>
          <p className="text-sm">No data yet</p>
          <p className="text-xs">Use the simulation panel to add readings</p>
        </div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart
        data={chartData}
        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
      >
        <defs>
          <linearGradient id="bpmGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(var(--border))"
          vertical={false}
        />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          domain={['dataMin - 10', 'dataMax + 10']}
          tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${value}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--background))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            fontSize: '12px',
          }}
          labelStyle={{ color: 'hsl(var(--foreground))' }}
          formatter={(value: number) => [`${value} BPM`, 'Heart Rate']}
        />
        <Area
          type="monotone"
          dataKey="bpm"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          fill="url(#bpmGradient)"
          dot={(props) => {
            const { cx, cy, index } = props;
            // Only show animated dot on the latest data point
            if (index === latestIndex) {
              return (
                <g key={`dot-${index}`}>
                  {/* Animated pulse ring */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={8}
                    fill="hsl(var(--primary))"
                    opacity={0.3}
                    className="animate-ping"
                  />
                  {/* Static dot */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={4}
                    fill="hsl(var(--primary))"
                    stroke="hsl(var(--background))"
                    strokeWidth={2}
                  />
                </g>
              );
            }
            return null;
          }}
          activeDot={{
            r: 6,
            fill: 'hsl(var(--primary))',
            stroke: 'hsl(var(--background))',
            strokeWidth: 2,
          }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
