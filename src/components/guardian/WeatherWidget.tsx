import { Sun, Droplets } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function WeatherWidget() {
  return (
    <Card className="rounded-xl shadow-card bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-amber-200/50 dark:border-amber-800/30">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold flex items-center gap-2 text-amber-800 dark:text-amber-200">
          <Sun className="h-4 w-4" />
          Weather Context
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-amber-700 dark:text-amber-300">Dubai, UAE</span>
          <span className="text-2xl font-bold text-amber-900 dark:text-amber-100">41°C</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
          <Droplets className="h-3 w-3" />
          <span>High Humidity</span>
        </div>
        <p className="text-[10px] text-amber-600/80 dark:text-amber-400/80 pt-1">
          ⚠️ Heat advisory in effect. Stay hydrated.
        </p>
      </CardContent>
    </Card>
  );
}
