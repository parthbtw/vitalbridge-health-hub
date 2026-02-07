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

  // Calculate the stroke dash for the circular progress
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const strokeDashoffset = circumference - progress;

  const scoreColor = getScoreColor(riskLevel);

  return (
    <Card className="col-span-2 rounded-xl shadow-card overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg font-semibold">Daily Vitality</CardTitle>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={recalculateScore}
          disabled={isCalculating}
          className="rounded-xl"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isCalculating ? 'animate-spin' : ''}`} />
          {isCalculating ? 'Calculating...' : 'Recalculate Score'}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-8">
          {/* Radial Gauge */}
          <div className="relative flex-shrink-0">
            <svg width="200" height="200" className="transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth="12"
              />
              {/* Progress circle */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={scoreColor}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={isLoading ? circumference : strokeDashoffset}
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            {/* Center text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {isLoading ? (
                <div className="h-12 w-16 rounded bg-muted animate-pulse" />
              ) : (
                <>
                  <span 
                    className="text-5xl font-bold transition-colors duration-500"
                    style={{ color: scoreColor }}
                  >
                    {score}
                  </span>
                  <span className="text-sm text-muted-foreground font-medium">/ 100</span>
                </>
              )}
            </div>
          </div>

          {/* Score Details */}
          <div className="flex-1 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge 
                  variant="outline" 
                  className={`${getRiskBgClass(riskLevel)} font-semibold`}
                >
                  {riskLevel === 'Low' && <TrendingUp className="h-3 w-3 mr-1" />}
                  {riskLevel === 'High' && <TrendingDown className="h-3 w-3 mr-1" />}
                  {riskLevel} Risk
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isLoading ? (
                  <span className="inline-block h-4 w-full rounded bg-muted animate-pulse" />
                ) : (
                  summaryText
                )}
              </p>
            </div>

            {/* Score breakdown hints */}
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
