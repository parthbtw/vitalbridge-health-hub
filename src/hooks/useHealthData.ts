import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import type { Tables } from '@/integrations/supabase/types';

type HealthLog = Tables<'health_logs'>;

interface UseHealthDataReturn {
  data: HealthLog[];
  latestReading: HealthLog | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useHealthData(limit = 20): UseHealthDataReturn {
  const { user } = useAuth();
  const [data, setData] = useState<HealthLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(
    async ({ silent }: { silent?: boolean } = {}) => {
      if (!user) {
        setData([]);
        setError(null);
        setIsLoading(false);
        return;
      }

      try {
        if (!silent) setIsLoading(true);

        // Fetch the latest records (DESC), then reverse for chronological charts.
        const { data: logs, error: fetchError } = await supabase
          .from('health_logs')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(limit);

        if (fetchError) throw fetchError;

        const ordered = (logs || []).slice().reverse();
        setData(ordered);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch health data'));
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [user, limit]
  );

  const refetch = useCallback(async () => {
    await fetchData({ silent: false });
  }, [fetchData]);

  // Initial fetch
  useEffect(() => {
    refetch();
  }, [refetch]);

  // Real-time subscription for INSERT events
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('health_logs_realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'health_logs',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          const newLog = payload.new as HealthLog;

          setData((prevData) => {
            if (prevData.some((d) => d.id === newLog.id)) return prevData;
            const updated = [...prevData, newLog];
            return updated.slice(-limit);
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, limit]);

  // Fallback: silent polling in case Realtime misses events
  useEffect(() => {
    if (!user) return;

    const intervalId = window.setInterval(() => {
      fetchData({ silent: true });
    }, 4000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [user, fetchData]);

  const latestReading = data.length > 0 ? data[data.length - 1] : null;

  return {
    data,
    latestReading,
    isLoading,
    error,
    refetch,
  };
}
