import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { TimeRange, exportToCSV } from '@/hooks/useVitalsData';
import type { Tables } from '@/integrations/supabase/types';
import { toast } from 'sonner';

type HealthLog = Tables<'health_logs'>;

interface VitalsControlBarProps {
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
  logs: HealthLog[];
  isLoading: boolean;
}

export function VitalsControlBar({
  timeRange,
  onTimeRangeChange,
  logs,
  isLoading,
}: VitalsControlBarProps) {
  const handleExport = () => {
    if (logs.length === 0) {
      toast.error('No data to export');
      return;
    }
    exportToCSV(logs, `vitals-${timeRange.toLowerCase()}-${new Date().toISOString().split('T')[0]}.csv`);
    toast.success(`Exported ${logs.length} records to CSV`);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Biometric History</h1>
        <p className="text-muted-foreground">Deep dive into your health data patterns</p>
      </div>

      <div className="flex items-center gap-3">
        <ToggleGroup
          type="single"
          value={timeRange}
          onValueChange={(value) => value && onTimeRangeChange(value as TimeRange)}
          className="bg-muted rounded-lg p-1"
        >
          <ToggleGroupItem
            value="24H"
            aria-label="Last 24 hours"
            className="data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-md px-3 py-1.5 text-sm font-medium"
          >
            24H
          </ToggleGroupItem>
          <ToggleGroupItem
            value="7D"
            aria-label="Last 7 days"
            className="data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-md px-3 py-1.5 text-sm font-medium"
          >
            7D
          </ToggleGroupItem>
          <ToggleGroupItem
            value="30D"
            aria-label="Last 30 days"
            className="data-[state=on]:bg-background data-[state=on]:shadow-sm rounded-md px-3 py-1.5 text-sm font-medium"
          >
            30D
          </ToggleGroupItem>
        </ToggleGroup>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleExport}
          disabled={isLoading || logs.length === 0}
          className="gap-2"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Download CSV</span>
        </Button>
      </div>
    </div>
  );
}
