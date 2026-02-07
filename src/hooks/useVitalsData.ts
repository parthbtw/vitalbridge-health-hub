import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Tables } from '@/integrations/supabase/types';
import { subHours, subDays, startOfDay, getHours, getDay, format } from 'date-fns';
import type { MedicationLog, Medication } from './useMedications';

type HealthLog = Tables<'health_logs'>;

export type TimeRange = '24H' | '7D' | '30D';

interface HeatmapCell {
  hour: number;
  day: number; // 0 = Sunday, 1 = Monday, etc.
  avgBpm: number;
  count: number;
}

interface UseVitalsDataReturn {
  logs: HealthLog[];
  alerts: HealthLog[];
  heatmapData: HeatmapCell[];
  medicationLogs: MedicationLog[];
  medications: Medication[];
  isLoading: boolean;
  error: Error | null;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  refetch: () => Promise<void>;
}

export function useVitalsData(): UseVitalsDataReturn {
  const { user } = useAuth();
  const [logs, setLogs] = useState<HealthLog[]>([]);
  const [medicationLogs, setMedicationLogs] = useState<MedicationLog[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('7D');

  const getStartDate = useCallback((range: TimeRange): Date => {
    const now = new Date();
    switch (range) {
      case '24H':
        return subHours(now, 24);
      case '7D':
        return subDays(now, 7);
      case '30D':
        return subDays(now, 30);
      default:
        return subDays(now, 7);
    }
  }, []);

  const fetchData = useCallback(async () => {
    if (!user) {
      setLogs([]);
      setMedicationLogs([]);
      setMedications([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const startDate = getStartDate(timeRange);

      // Fetch health logs, medications, and medication logs in parallel
      const [healthResult, medsResult, medLogsResult] = await Promise.all([
        supabase
          .from('health_logs')
          .select('*')
          .eq('user_id', user.id)
          .gte('created_at', startDate.toISOString())
          .order('created_at', { ascending: true }),
        supabase
          .from('medications')
          .select('*')
          .eq('user_id', user.id)
          .eq('is_active', true),
        supabase
          .from('medication_logs')
          .select('*')
          .eq('user_id', user.id)
          .gte('taken_at', startDate.toISOString())
          .order('taken_at', { ascending: true }),
      ]);

      if (healthResult.error) throw healthResult.error;
      if (medsResult.error) throw medsResult.error;
      if (medLogsResult.error) throw medLogsResult.error;

      setLogs(healthResult.data || []);
      setMedications(medsResult.data || []);
      setMedicationLogs(medLogsResult.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch vitals data'));
    } finally {
      setIsLoading(false);
    }
  }, [user, timeRange, getStartDate]);

  const refetch = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  // Fetch on mount and when timeRange changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Filter alerts
  const alerts = useMemo(() => {
    return logs.filter((log) => log.status === 'Alert').reverse();
  }, [logs]);

  // Generate heatmap data
  const heatmapData = useMemo(() => {
    // Initialize grid: 7 days x 24 hours
    const grid: Map<string, { sum: number; count: number }> = new Map();

    // Initialize all cells
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        grid.set(`${day}-${hour}`, { sum: 0, count: 0 });
      }
    }

    // Populate with real data
    logs.forEach((log) => {
      const date = new Date(log.created_at);
      const hour = getHours(date);
      const day = getDay(date); // 0 = Sunday
      const key = `${day}-${hour}`;
      const cell = grid.get(key);
      if (cell) {
        cell.sum += log.bpm;
        cell.count += 1;
      }
    });

    // Generate dummy data for cells with no real data (for demo purposes)
    const result: HeatmapCell[] = [];
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        const key = `${day}-${hour}`;
        const cell = grid.get(key)!;
        
        let avgBpm: number;
        let count: number;
        
        if (cell.count > 0) {
          avgBpm = Math.round(cell.sum / cell.count);
          count = cell.count;
        } else {
          // Generate realistic dummy data based on typical circadian patterns
          // Higher during work hours (9-18), lower at night (23-6)
          const isNight = hour >= 23 || hour <= 6;
          const isWorkHours = hour >= 9 && hour <= 18;
          const isWeekend = day === 0 || day === 6;
          
          let baseRate = 72;
          if (isNight) baseRate = 62;
          else if (isWorkHours && !isWeekend) baseRate = 78;
          else if (isWeekend) baseRate = 70;
          
          // Add some variance
          avgBpm = baseRate + Math.floor(Math.random() * 15) - 7;
          count = 0; // Mark as dummy data
        }
        
        result.push({ hour, day, avgBpm, count });
      }
    }

    return result;
  }, [logs]);

  return {
    logs,
    alerts,
    heatmapData,
    medicationLogs,
    medications,
    isLoading,
    error,
    timeRange,
    setTimeRange,
    refetch,
  };
}

// CSV export utility
export function exportToCSV(logs: HealthLog[], filename: string = 'vitals-export.csv') {
  if (logs.length === 0) return;

  const headers = ['Date', 'Time', 'BPM', 'SpO2', 'Status', 'Source'];
  const rows = logs.map((log) => {
    const date = new Date(log.created_at);
    return [
      format(date, 'yyyy-MM-dd'),
      format(date, 'HH:mm:ss'),
      log.bpm.toString(),
      log.spo2?.toString() ?? '',
      log.status ?? '',
      log.source ?? '',
    ];
  });

  const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
