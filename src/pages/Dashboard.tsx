import { Droplets, Heart, AlertCircle } from 'lucide-react';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { RealTimeChart } from '@/components/dashboard/RealTimeChart';
import { SimulationPanel } from '@/components/dashboard/SimulationPanel';
import { VitalityGauge } from '@/components/dashboard/VitalityGauge';
import { TrendForecast } from '@/components/dashboard/TrendForecast';
import { BloodPressureCard } from '@/components/dashboard/BloodPressureCard';
import { TemperatureCard } from '@/components/dashboard/TemperatureCard';
import { HRVCard } from '@/components/dashboard/HRVCard';
import { RespirationCard } from '@/components/dashboard/RespirationCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useHealthData } from '@/hooks/useHealthData';

export default function Dashboard() {
  const { data, latestReading, isLoading } = useHealthData(20);

  // Derive status from latest reading
  const heartRateStatus = latestReading?.status === 'Alert' || latestReading?.status?.includes('CRITICAL') ? 'alert' : 'normal';

  // Check if it's a critical situation (heat stroke, etc.)
  const isCritical = latestReading?.status?.includes('CRITICAL');

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Clinical Overview</h1>
        <p className="text-muted-foreground">Multi-Parameter Patient Monitor</p>
      </div>

      {/* Critical Alert Banner */}
      {isCritical && (
        <div className="rounded-xl border-2 border-destructive bg-destructive/10 p-4 animate-pulse">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <div>
              <p className="font-bold text-destructive">{latestReading?.status}</p>
              <p className="text-sm text-destructive/80">Immediate medical attention required</p>
            </div>
          </div>
        </div>
      )}

      {/* Vitality Score + Clinical Grid */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {/* Vitality Gauge spans full width on mobile, 1 col on larger */}
        <VitalityGauge />
        
        {/* Blood Pressure Card - Hemodynamics */}
        <BloodPressureCard
          systolic={(latestReading as any)?.systolic_bp ?? null}
          diastolic={(latestReading as any)?.diastolic_bp ?? null}
          isLoading={isLoading}
        />

        {/* Temperature Card - Critical for Dubai heat */}
        <TemperatureCard
          temperature={(latestReading as any)?.body_temp ?? null}
          isLoading={isLoading}
        />
      </div>

      {/* Second row of clinical metrics */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {/* Heart Rate card */}
        <MetricCard
          title="Heart Rate"
          value={latestReading?.bpm ?? '--'}
          unit="BPM"
          icon={Heart}
          status={heartRateStatus}
          statusLabel={heartRateStatus === 'alert' ? 'High' : 'Normal'}
          isLoading={isLoading}
          isLive={!!latestReading}
        />
        
        {/* SpO2 card */}
        <MetricCard
          title="Blood Oxygen (SpO2)"
          value={latestReading?.spo2 ?? '--'}
          unit="%"
          icon={Droplets}
          status={latestReading?.spo2 && Number(latestReading.spo2) < 95 ? 'alert' : 'normal'}
          statusLabel={latestReading?.spo2 ? (Number(latestReading.spo2) >= 95 ? 'Excellent' : 'Low') : 'N/A'}
          isLoading={isLoading}
          isLive={!!latestReading}
        />

        {/* HRV Card - Stress Analysis */}
        <HRVCard
          hrv={(latestReading as any)?.hrv ?? null}
          historicalHrv={data.map((d: any) => d.hrv).filter(Boolean)}
          isLoading={isLoading}
        />

        {/* Respiration Rate Card */}
        <RespirationCard
          rate={(latestReading as any)?.respiration_rate ?? null}
          isLoading={isLoading}
        />
      </div>

      {/* 7-Day Health Forecast */}
      <TrendForecast />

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
          <div className="min-h-[300px]">
            <RealTimeChart data={data} isLoading={isLoading} />
          </div>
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
              <div className="h-12 w-full rounded-lg bg-muted animate-pulse" />
              <div className="h-12 w-full rounded-lg bg-muted animate-pulse" />
            </div>
          ) : (
            <div className="space-y-2">
              {data.filter(log => log.status === 'Alert' || log.status?.includes('CRITICAL')).length > 0 ? (
                data
                  .filter(log => log.status === 'Alert' || log.status?.includes('CRITICAL'))
                  .slice(-3)
                  .reverse()
                  .map((alert) => (
                    <div
                      key={alert.id}
                      className="flex items-center justify-between rounded-lg bg-destructive/10 border border-destructive/20 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/20">
                          <Heart className="h-4 w-4 text-destructive" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {alert.status?.includes('CRITICAL') ? alert.status : 'High Heart Rate Detected'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {alert.bpm} BPM • {new Date(alert.created_at).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
              ) : (
                <div className="flex h-24 items-center justify-center rounded-xl bg-muted/50 border border-dashed border-border">
                  <div className="text-center text-muted-foreground">
                    <p className="text-sm font-medium">No alerts today</p>
                    <p className="text-xs">All your vitals are within healthy ranges</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Demo Simulation Panel */}
      <SimulationPanel />
    </div>
  );
}
