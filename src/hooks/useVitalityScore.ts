import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useHealthData } from '@/hooks/useHealthData';
import { calculateDailyScore, VitalityResult } from '@/lib/vitalityScore';

interface DailySummary {
  id: string;
  user_id: string;
  date: string;
  vitality_score: number;
  risk_level: 'Low' | 'Moderate' | 'High';
  summary_text: string | null;
  created_at: string;
  updated_at: string;
}

interface UseVitalityScoreReturn {
  currentScore: VitalityResult | null;
  weeklyData: DailySummary[];
  isLoading: boolean;
  isCalculating: boolean;
  error: Error | null;
  recalculateScore: () => Promise<void>;
}

export function useVitalityScore(): UseVitalityScoreReturn {
  const { user } = useAuth();
  const { data: healthLogs, isLoading: healthLoading } = useHealthData(100);
  const [currentScore, setCurrentScore] = useState<VitalityResult | null>(null);
  const [weeklyData, setWeeklyData] = useState<DailySummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Fetch weekly summaries
  const fetchWeeklyData = useCallback(async () => {
    if (!user) return;

    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { data, error: fetchError } = await supabase
        .from('daily_summaries')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', sevenDaysAgo.toISOString().split('T')[0])
        .order('date', { ascending: true });

      if (fetchError) throw fetchError;
      
      // Type cast since the generated types might not be updated yet
      setWeeklyData((data as unknown as DailySummary[]) || []);
    } catch (err) {
      console.error('Error fetching weekly data:', err);
    }
  }, [user]);

  // Calculate current score from health logs
  useEffect(() => {
    if (!healthLoading && healthLogs) {
      const result = calculateDailyScore(healthLogs);
      setCurrentScore(result);
      setIsLoading(false);
    }
  }, [healthLogs, healthLoading]);

  // Fetch weekly data on mount
  useEffect(() => {
    fetchWeeklyData();
  }, [fetchWeeklyData]);

  // Recalculate and save score
  const recalculateScore = useCallback(async () => {
    if (!user) return;

    setIsCalculating(true);
    setError(null);

    try {
      // Calculate from current health logs
      const result = calculateDailyScore(healthLogs);
      setCurrentScore(result);

      const today = new Date().toISOString().split('T')[0];

      // Upsert into daily_summaries
      const { error: upsertError } = await supabase
        .from('daily_summaries')
        .upsert({
          user_id: user.id,
          date: today,
          vitality_score: result.score,
          risk_level: result.riskLevel,
          summary_text: result.summaryText,
        }, {
          onConflict: 'user_id,date',
        });

      if (upsertError) throw upsertError;

      // Refresh weekly data
      await fetchWeeklyData();
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to save score'));
      console.error('Error saving vitality score:', err);
    } finally {
      setIsCalculating(false);
    }
  }, [user, healthLogs, fetchWeeklyData]);

  return {
    currentScore,
    weeklyData,
    isLoading: isLoading || healthLoading,
    isCalculating,
    error,
    recalculateScore,
  };
}
