import { RefreshCw, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useVitalityScore } from '@/hooks/useVitalityScore';
import { getScoreColor, getRiskBgClass } from '@/lib/vitalityScore';

export function VitalityGauge() {
  const { currentScore, isLoading, isCalculating, recalculateScore } = useVitalityScore();

  const score = currentScore?.score ?? 0;
  const riskLevel = currentScore?.riskLevel ?? 'Low';
  const summaryText = currentScore?.summaryText ?? 'Loading...';

  const radius = 80;
  const mobileRadius = 60;
  const circumference = 2 * Math.PI * radius;
  const mobileCircumference = 2 * Math.PI * mobileRadius;
  const progress = (score / 100) * circumference;
  const mobileProgress = (score / 100) * mobileCircumference;
  const strokeDashoffset = circumference - progress;
  const mobileStrokeDashoffset = mobileCircumference - mobileProgress;

  const scoreColor = getScoreColor(riskLevel);

  return (
    <Card className="col-span-1 md:col-span-2 rounded-xl shadow-card overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <CardTitle className="text-base md:text-lg font-semibold">Daily Vitality</CardTitle>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={recalculateScore}
          disabled={isCalculating}
          className="rounded-xl h-11 min-h-[44px]"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isCalculating ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{isCalculating ? 'Calculating...' : 'Recalculate'}</span>
          <span className="sm:hidden">{isCalculating ? '...' : 'Refresh'}</span>
        </Button>
      </CardHeader>
      <CardContent>
        {/* Mobile: centered stacked layout */}
        <div className="flex flex-col items-center gap-4 md:flex-row md:items-center md:gap-8">
          {/* Radial Gauge */}
          <div className="relative flex-shrink-0">
            {/* Mobile gauge */}
            <svg width="160" height="160" className="transform -rotate-90 md:hidden">
              <circle cx="80" cy="80" r={mobileRadius} fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
              <circle cx="80" cy="80" r={mobileRadius} fill="none" stroke={scoreColor} strokeWidth="10" strokeLinecap="round" strokeDasharray={mobileCircumference} strokeDashoffset={isLoading ? mobileCircumference : mobileStrokeDashoffset} className="transition-all duration-1000 ease-out" />
            </svg>
            {/* Desktop gauge */}
            <svg width="200" height="200" className="transform -rotate-90 hidden md:block">
              <circle cx="100" cy="100" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="12" />
              <circle cx="100" cy="100" r={radius} fill="none" stroke={scoreColor} strokeWidth="12" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={isLoading ? circumference : strokeDashoffset} className="transition-all duration-1000 ease-out" />
            </svg>
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {isLoading ? (
                <div className="h-10 w-14 rounded bg-muted animate-pulse" />
              ) : (
                <>
                  <span className="text-4xl md:text-5xl font-bold transition-colors duration-500" style={{ color: scoreColor }}>
                    {score}
                  </span>
                  <span className="text-xs md:text-sm text-muted-foreground font-medium">/ 100</span>
                </>
              )}
            </div>
          </div>

          {/* Score Details */}
          <div className="flex-1 space-y-3 w-full">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Badge variant="outline" className={`${getRiskBgClass(riskLevel)} font-semibold`}>
                {riskLevel === 'Low' && <TrendingUp className="h-3 w-3 mr-1" />}
                {riskLevel === 'High' && <TrendingDown className="h-3 w-3 mr-1" />}
                {riskLevel} Risk
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed text-center md:text-left">
              {isLoading ? (
                <span className="inline-block h-4 w-full rounded bg-muted animate-pulse" />
              ) : (
                summaryText
              )}
            </p>

            {/* Penalty pills */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">Elevated BPM</p>
                <p className="text-sm font-semibold text-foreground">-1 pt each</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">Low SpO2</p>
                <p className="text-sm font-semibold text-foreground">-2 pts each</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
