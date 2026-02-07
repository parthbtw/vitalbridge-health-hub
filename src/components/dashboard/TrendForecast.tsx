import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useVitalityScore } from '@/hooks/useVitalityScore';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Line,
  ComposedChart,
} from 'recharts';

export function TrendForecast() {
  const { weeklyData, isLoading } = useVitalityScore();

  // Prepare chart data with day labels
  const chartData = weeklyData.map((entry) => {
    const date = new Date(entry.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    return {
      day: dayName,
      score: entry.vitality_score,
      riskLevel: entry.risk_level,
      date: entry.date,
    };
  });

  // Calculate trend
  const calculateTrend = () => {
    if (chartData.length < 2) return 'stable';
    const firstHalf = chartData.slice(0, Math.floor(chartData.length / 2));
    const secondHalf = chartData.slice(Math.floor(chartData.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, d) => sum + d.score, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, d) => sum + d.score, 0) / secondHalf.length;
    
    if (secondAvg - firstAvg > 5) return 'improving';
    if (firstAvg - secondAvg > 5) return 'declining';
    return 'stable';
  };

  const trend = calculateTrend();

  const getBarColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low':
        return 'hsl(var(--success))';
      case 'Moderate':
        return 'hsl(var(--warning))';
      case 'High':
        return 'hsl(var(--destructive))';
      default:
        return 'hsl(var(--primary))';
    }
  };

  // Calculate trend line data
  const trendLineData = chartData.map((entry, index) => {
    if (chartData.length < 2) return { ...entry, trend: entry.score };
    
    // Simple linear regression for trend line
    const n = chartData.length;
    const sumX = chartData.reduce((sum, _, i) => sum + i, 0);
    const sumY = chartData.reduce((sum, d) => sum + d.score, 0);
    const sumXY = chartData.reduce((sum, d, i) => sum + i * d.score, 0);
    const sumXX = chartData.reduce((sum, _, i) => sum + i * i, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    return { ...entry, trend: intercept + slope * index };
  });

  return (
    <Card className="rounded-xl shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">7-Day Health Forecast</CardTitle>
        <Badge 
          variant="outline" 
          className={
            trend === 'improving' 
              ? 'bg-success/10 text-success border-success/20' 
              : trend === 'declining'
              ? 'bg-destructive/10 text-destructive border-destructive/20'
              : 'bg-muted text-muted-foreground'
          }
        >
          {trend === 'improving' && <TrendingUp className="h-3 w-3 mr-1" />}
          {trend === 'declining' && <TrendingDown className="h-3 w-3 mr-1" />}
          {trend === 'stable' && <Minus className="h-3 w-3 mr-1" />}
          {trend.charAt(0).toUpperCase() + trend.slice(1)}
        </Badge>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[200px] w-full rounded-lg bg-muted animate-pulse" />
        ) : chartData.length === 0 ? (
          <div className="flex h-[200px] items-center justify-center rounded-xl bg-muted/50 border border-dashed border-border">
            <div className="text-center text-muted-foreground">
              <p className="text-sm font-medium">No historical data yet</p>
              <p className="text-xs">Click "Recalculate Score" to start tracking</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={trendLineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
              <XAxis 
                dataKey="day" 
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={{ stroke: 'hsl(var(--border))' }}
              />
              <YAxis 
                domain={[0, 100]}
                tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }}
                tickLine={false}
                axisLine={{ stroke: 'hsl(var(--border))' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                formatter={(value: number, name: string) => {
                  if (name === 'score') return [value, 'Vitality Score'];
                  return [Math.round(value), 'Trend'];
                }}
              />
              <ReferenceLine y={80} stroke="hsl(var(--success))" strokeDasharray="5 5" opacity={0.5} />
              <ReferenceLine y={50} stroke="hsl(var(--warning))" strokeDasharray="5 5" opacity={0.5} />
              <Bar 
                dataKey="score" 
                radius={[4, 4, 0, 0]}
                fill="hsl(var(--primary))"
              />
              <Line
                type="monotone"
                dataKey="trend"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
        
        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-success" />
            <span>Low Risk (80+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-warning" />
            <span>Moderate (50-79)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-destructive" />
            <span>High Risk (&lt;50)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
