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

  const fetchData = useCallback(async () => {
    if (!user) {
      setData([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const { data: logs, error: fetchError } = await supabase
        .from('health_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(limit);

      if (fetchError) throw fetchError;
      setData(logs || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch health data'));
    } finally {
      setIsLoading(false);
    }
  }, [user, limit]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
            // Append new data and keep only the last `limit` records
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

  const latestReading = data.length > 0 ? data[data.length - 1] : null;

  return {
    data,
    latestReading,
    isLoading,
    error,
    refetch: fetchData,
  };
}
