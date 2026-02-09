import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeatmapCell {
  hour: number;
  day: number;
  avgBpm: number;
  count: number;
}

interface CircadianHeatmapProps {
  data: HeatmapCell[];
  isLoading: boolean;
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function getHeatmapColor(bpm: number): string {
  if (bpm < 70) return 'bg-primary/10';
  if (bpm <= 90) return 'bg-primary/40';
  return 'bg-destructive/60';
}

function getIntensityLabel(bpm: number): string {
  if (bpm < 70) return 'Low';
  if (bpm <= 90) return 'Medium';
  return 'High';
}

export function CircadianHeatmap({ data, isLoading }: CircadianHeatmapProps) {
  // Create a lookup map for quick access
  const dataMap = new Map<string, HeatmapCell>();
  data.forEach((cell) => {
    dataMap.set(`${cell.day}-${cell.hour}`, cell);
  });

  if (isLoading) {
    return (
      <Card className="rounded-xl shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Sun className="h-5 w-5 text-warning" />
            Circadian Stress Heatmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[280px] w-full rounded-lg bg-muted animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-xl shadow-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Sun className="h-5 w-5 text-warning" />
          Circadian Stress Heatmap
          <span className="ml-auto text-xs font-normal text-muted-foreground">
            When is your heart rate highest?
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="min-w-[700px]">
            {/* Hour labels */}
            <div className="flex mb-1">
              <div className="w-12 shrink-0" /> {/* Spacer for day labels */}
              <div className="flex flex-1 justify-between px-1">
                {HOURS.filter((h) => h % 3 === 0).map((hour) => (
                  <div key={hour} className="text-[10px] text-muted-foreground w-8 text-center">
                    {hour.toString().padStart(2, '0')}
                  </div>
                ))}
              </div>
            </div>

            {/* Heatmap grid */}
            <div className="space-y-1">
              {DAY_LABELS.map((dayLabel, dayIndex) => (
                <div key={dayLabel} className="flex items-center gap-1">
                  <div className="w-12 shrink-0 text-xs text-muted-foreground font-medium">
                    {dayLabel}
                  </div>
                  <div className="flex flex-1 gap-0.5">
                    {HOURS.map((hour) => {
                      const cell = dataMap.get(`${dayIndex}-${hour}`);
                      const bpm = cell?.avgBpm ?? 72;
                      const count = cell?.count ?? 0;
                      const isRealData = count > 0;

                      return (
                        <Tooltip key={`${dayIndex}-${hour}`}>
                          <TooltipTrigger asChild>
                            <div
                              className={cn(
                                'flex-1 h-4 rounded-sm cursor-pointer transition-all hover:ring-2 hover:ring-primary/50',
                                getHeatmapColor(bpm),
                                !isRealData && 'opacity-50'
                              )}
                            />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs">
                            <div className="space-y-1">
                              <p className="font-semibold">
                                {dayLabel} {hour.toString().padStart(2, '0')}:00
                              </p>
                              <p>
                                Avg BPM: <span className="font-mono">{bpm}</span>
                              </p>
                              <p className="text-muted-foreground">
                                Intensity: {getIntensityLabel(bpm)}
                              </p>
                              {!isRealData && (
                                <p className="text-warning text-[10px]">
                                  (Simulated data)
                                </p>
                              )}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Time period indicators */}
            <div className="flex mt-3 px-12">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Moon className="h-3 w-3" />
                <span>Night</span>
              </div>
              <div className="flex-1" />
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Sun className="h-3 w-3" />
                <span>Day</span>
              </div>
              <div className="flex-1" />
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Moon className="h-3 w-3" />
                <span>Night</span>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-primary/10" />
                <span>Low (&lt;70)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-primary/40" />
                <span>Medium (70-90)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-sm bg-destructive/60" />
                <span>High (&gt;90)</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
