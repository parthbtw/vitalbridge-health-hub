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
  Brush,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity } from 'lucide-react';
import { format } from 'date-fns';
import type { Tables } from '@/integrations/supabase/types';

type HealthLog = Tables<'health_logs'>;

interface MasterTimelineProps {
  logs: HealthLog[];
  isLoading: boolean;
}

interface ChartDataPoint {
  timestamp: number;
  bpm: number;
  spo2: number | null;
  date: string;
  time: string;
  status: string | null;
}

// Custom medical tooltip
const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload as ChartDataPoint;

  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{data.date}</span>
          <span className="text-foreground font-medium">{data.time}</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Heart Rate</p>
            <p className={`text-lg font-bold ${data.bpm > 100 ? 'text-destructive' : 'text-primary'}`}>
              {data.bpm} <span className="text-xs font-normal">BPM</span>
            </p>
          </div>
          {data.spo2 !== null && (
            <div>
              <p className="text-xs text-muted-foreground">SpO2</p>
              <p className={`text-lg font-bold ${Number(data.spo2) < 95 ? 'text-warning' : 'text-success'}`}>
                {data.spo2}%
              </p>
            </div>
          )}
        </div>
        {data.status === 'Alert' && (
          <div className="mt-1 rounded bg-destructive/10 px-2 py-1 text-xs text-destructive font-medium">
            ⚠️ Alert Triggered
          </div>
        )}
      </div>
    </div>
  );
};

export function MasterTimeline({ logs, isLoading }: MasterTimelineProps) {
  const chartData: ChartDataPoint[] = useMemo(() => {
    return logs.map((log) => {
      const date = new Date(log.created_at);
      return {
        timestamp: date.getTime(),
        bpm: log.bpm,
        spo2: log.spo2,
        date: format(date, 'MMM dd'),
        time: format(date, 'HH:mm'),
        status: log.status,
      };
    });
  }, [logs]);

  if (isLoading) {
    return (
      <Card className="rounded-xl shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Master Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[350px] w-full rounded-lg bg-muted animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (chartData.length === 0) {
    return (
      <Card className="rounded-xl shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Master Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-[350px] items-center justify-center rounded-xl bg-muted/50 border border-dashed border-border">
            <div className="text-center text-muted-foreground">
              <p className="text-sm font-medium">No data for this time range</p>
              <p className="text-xs">Use the Simulation Panel to add health readings</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-xl shadow-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Master Timeline
          <span className="ml-auto text-xs font-normal text-muted-foreground">
            Drag the brush below to zoom into specific time windows
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 40 }}>
            <defs>
              <linearGradient id="bpmGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[40, 160]}
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              tickLine={false}
              axisLine={{ stroke: 'hsl(var(--border))' }}
              label={{
                value: 'BPM',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 11, fill: 'hsl(var(--muted-foreground))' },
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Tachycardia threshold reference line */}
            <ReferenceLine
              y={100}
              stroke="hsl(var(--destructive))"
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{
                value: 'Tachycardia Threshold (100 BPM)',
                position: 'insideTopRight',
                style: { fontSize: 10, fill: 'hsl(var(--destructive))' },
              }}
            />
            
            <Area
              type="monotone"
              dataKey="bpm"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#bpmGradient)"
              dot={false}
              activeDot={{
                r: 6,
                stroke: 'hsl(var(--primary))',
                strokeWidth: 2,
                fill: 'hsl(var(--background))',
              }}
            />
            
            {/* Brush component for zooming */}
            <Brush
              dataKey="time"
              height={30}
              stroke="hsl(var(--primary))"
              fill="hsl(var(--muted))"
              travellerWidth={10}
              startIndex={Math.max(0, chartData.length - 20)}
            />
          </AreaChart>
        </ResponsiveContainer>
        
        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-primary" />
            <span>Heart Rate (BPM)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-destructive" style={{ borderStyle: 'dashed' }} />
            <span>Tachycardia Threshold</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
