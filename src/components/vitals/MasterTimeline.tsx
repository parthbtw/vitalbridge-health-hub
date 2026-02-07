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
  ReferenceDot,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, Pill } from 'lucide-react';
import { format } from 'date-fns';
import type { Tables } from '@/integrations/supabase/types';
import type { MedicationLog, Medication } from '@/hooks/useMedications';

type HealthLog = Tables<'health_logs'>;

interface MasterTimelineProps {
  logs: HealthLog[];
  isLoading: boolean;
  medicationLogs?: MedicationLog[];
  medications?: Medication[];
}

interface ChartDataPoint {
  timestamp: number;
  bpm: number;
  spo2: number | null;
  date: string;
  time: string;
  status: string | null;
  medTaken?: { name: string; dosage: string } | null;
}

// Custom pill marker component for medication taken
const MedMarker = (props: any) => {
  const { cx, cy, payload } = props;
  if (!payload?.medTaken) return null;
  
  return (
    <g>
      <circle cx={cx} cy={cy} r={12} fill="hsl(var(--primary))" opacity={0.2} />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: 14 }}
      >
        💊
      </text>
    </g>
  );
};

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
        {data.medTaken && (
          <div className="mt-1 rounded bg-primary/10 px-2 py-1 text-xs text-primary font-medium flex items-center gap-1">
            <Pill className="h-3 w-3" />
            {data.medTaken.name} ({data.medTaken.dosage})
          </div>
        )}
        {data.status === 'Alert' && (
          <div className="mt-1 rounded bg-destructive/10 px-2 py-1 text-xs text-destructive font-medium">
            ⚠️ Alert Triggered
          </div>
        )}
      </div>
    </div>
  );
};

export function MasterTimeline({ logs, isLoading, medicationLogs = [], medications = [] }: MasterTimelineProps) {
  const chartData: ChartDataPoint[] = useMemo(() => {
    // Create a map of medication logs by timestamp (rounded to minute)
    const medLogMap = new Map<string, { name: string; dosage: string }>();
    medicationLogs.forEach((log) => {
      if (log.status === 'taken') {
        const timeKey = format(new Date(log.taken_at), 'yyyy-MM-dd HH:mm');
        const med = medications.find((m) => m.id === log.medication_id);
        if (med) {
          medLogMap.set(timeKey, { name: med.name, dosage: med.dosage });
        }
      }
    });

    return logs.map((log) => {
      const date = new Date(log.created_at);
      const timeKey = format(date, 'yyyy-MM-dd HH:mm');
      
      // Check if there's a med taken within 5 minutes of this reading
      let medTaken: { name: string; dosage: string } | null = null;
      medicationLogs.forEach((medLog) => {
        if (medLog.status === 'taken') {
          const medTime = new Date(medLog.taken_at).getTime();
          const logTime = date.getTime();
          // If medication was taken within 5 minutes of this reading
          if (Math.abs(medTime - logTime) < 5 * 60 * 1000) {
            const med = medications.find((m) => m.id === medLog.medication_id);
            if (med) {
              medTaken = { name: med.name, dosage: med.dosage };
            }
          }
        }
      });

      return {
        timestamp: date.getTime(),
        bpm: log.bpm,
        spo2: log.spo2,
        date: format(date, 'MMM dd'),
        time: format(date, 'HH:mm'),
        status: log.status,
        medTaken,
      };
    });
  }, [logs, medicationLogs, medications]);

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

  // Find data points where medication was taken
  const medPoints = chartData.filter((d) => d.medTaken);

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
              dot={(props: any) => {
                // Only show pill marker for medication events
                if (props.payload?.medTaken) {
                  return <MedMarker {...props} />;
                }
                return null;
              }}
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
          {medPoints.length > 0 && (
            <div className="flex items-center gap-1">
              <span>💊</span>
              <span>Medication Taken</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
