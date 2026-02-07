import { useState, useEffect } from 'react';
import { Heart, Droplets, Moon, AlertCircle } from 'lucide-react';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

// Mock data for demonstration
const mockMetrics = {
  heartRate: { value: 72, unit: 'BPM', status: 'normal' as const, statusLabel: 'Normal', trend: 'up' as const, trendValue: '+3 from yesterday' },
  spo2: { value: 98, unit: '%', status: 'normal' as const, statusLabel: 'Excellent', trend: 'stable' as const, trendValue: '' },
  sleepScore: { value: 85, unit: '/100', status: 'normal' as const, statusLabel: 'Good', trend: 'up' as const, trendValue: '+5 from yesterday' },
};

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);

  // Simulate data loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Overview</h1>
        <p className="text-muted-foreground">Your health metrics at a glance</p>
      </div>

      {/* Metric cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          title="Heart Rate"
          value={mockMetrics.heartRate.value}
          unit={mockMetrics.heartRate.unit}
          icon={Heart}
          status={mockMetrics.heartRate.status}
          statusLabel={mockMetrics.heartRate.statusLabel}
          trend={mockMetrics.heartRate.trend}
          trendValue={mockMetrics.heartRate.trendValue}
          isLoading={isLoading}
        />
        <MetricCard
          title="Blood Oxygen (SpO2)"
          value={mockMetrics.spo2.value}
          unit={mockMetrics.spo2.unit}
          icon={Droplets}
          status={mockMetrics.spo2.status}
          statusLabel={mockMetrics.spo2.statusLabel}
          isLoading={isLoading}
        />
        <MetricCard
          title="Sleep Score"
          value={mockMetrics.sleepScore.value}
          unit={mockMetrics.sleepScore.unit}
          icon={Moon}
          status={mockMetrics.sleepScore.status}
          statusLabel={mockMetrics.sleepScore.statusLabel}
          trend={mockMetrics.sleepScore.trend}
          trendValue={mockMetrics.sleepScore.trendValue}
          isLoading={isLoading}
        />
      </div>

      {/* Real-Time Trends */}
      <Card className="rounded-xl shadow-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-semibold">Real-Time Trends</CardTitle>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="text-xs text-muted-foreground">Live</span>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          ) : (
            <div className="flex h-48 items-center justify-center rounded-xl bg-muted/50 border border-dashed border-border">
              <div className="text-center text-muted-foreground">
                <div className="mb-2 text-4xl opacity-30">📈</div>
                <p className="text-sm">Waiting for stream...</p>
                <p className="text-xs">Connect your device to see real-time data</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Alerts */}
      <Card className="rounded-xl shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-muted-foreground" />
            Recent Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ) : (
            <div className="flex h-24 items-center justify-center rounded-xl bg-muted/50 border border-dashed border-border">
              <div className="text-center text-muted-foreground">
                <p className="text-sm font-medium">No alerts today</p>
                <p className="text-xs">All your vitals are within healthy ranges</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
