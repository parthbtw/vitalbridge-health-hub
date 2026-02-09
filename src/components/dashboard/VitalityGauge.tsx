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
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const strokeDashoffset = circumference - progress;

  const scoreColor = getScoreColor(riskLevel);

  return (
    <Card className="col-span-1 md:col-span-2 rounded-xl shadow-card overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg font-semibold">Daily Vitality</CardTitle>
        </div>
        {/* Icon-only refresh on mobile, full button on desktop */}
        <Button
          variant="outline"
          size="icon"
          onClick={recalculateScore}
          disabled={isCalculating}
          className="rounded-xl md:hidden h-9 w-9"
          aria-label="Recalculate Score"
        >
          <RefreshCw className={`h-4 w-4 ${isCalculating ? 'animate-spin' : ''}`} />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={recalculateScore}
          disabled={isCalculating}
          className="rounded-xl hidden md:inline-flex"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isCalculating ? 'animate-spin' : ''}`} />
          {isCalculating ? 'Calculating...' : 'Recalculate'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Score circle — always centered */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative flex-shrink-0">
            <svg width="180" height="180" className="transform -rotate-90">
              <circle
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth="12"
              />
              <circle
                cx="90"
                cy="90"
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
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {isLoading ? (
                <div className="h-10 w-14 rounded bg-muted animate-pulse" />
              ) : (
                <>
                  <span
                    className="text-4xl font-bold transition-colors duration-500"
                    style={{ color: scoreColor }}
                  >
                    {score}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium">/ 100</span>
                </>
              )}
            </div>
          </div>

          {/* Risk badge directly below circle */}
          <Badge
            variant="outline"
            className={`${getRiskBgClass(riskLevel)} font-semibold`}
          >
            {riskLevel === 'Low' && <TrendingUp className="h-3 w-3 mr-1" />}
            {riskLevel === 'High' && <TrendingDown className="h-3 w-3 mr-1" />}
            {riskLevel} Risk
          </Badge>
        </div>

        {/* Summary text — clamped to 2 lines */}
        <p className="text-sm text-muted-foreground leading-relaxed text-center line-clamp-2">
          {isLoading ? (
            <span className="inline-block h-4 w-3/4 rounded bg-muted animate-pulse" />
          ) : (
            summaryText
          )}
        </p>

        {/* Penalty pills — horizontal row at bottom */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            Elevated BPM &minus;1 pt
          </span>
          <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            Low SpO₂ &minus;2 pts
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
