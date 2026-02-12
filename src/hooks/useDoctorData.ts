import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useEffect, useState } from 'react';
import type { Tables } from '@/integrations/supabase/types';

type Profile = Tables<'profiles'>;
type HealthLog = Tables<'health_logs'>;
type DailySummary = Tables<'daily_summaries'>;

interface PatientWithVitals extends Profile {
  latestVitals: HealthLog | null;
  latestSummary: DailySummary | null;
  status: 'Stable' | 'Critical';
}

export function useDoctorData() {
  const queryClient = useQueryClient();
  const [realtimeUpdates, setRealtimeUpdates] = useState(0);

  // Fetch all profiles
  const { data: profiles, isLoading: profilesLoading } = useQuery({
    queryKey: ['doctor-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('full_name');
      if (error) throw error;
      return data as Profile[];
    },
  });

  // Fetch latest health logs for all users
  const { data: healthLogs, isLoading: logsLoading } = useQuery({
    queryKey: ['doctor-health-logs', realtimeUpdates],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('health_logs')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as HealthLog[];
    },
  });

  // Fetch daily summaries
  const { data: summaries, isLoading: summariesLoading } = useQuery({
    queryKey: ['doctor-summaries'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('daily_summaries')
        .select('*')
        .order('date', { ascending: false });
      if (error) throw error;
      return data as DailySummary[];
    },
  });

  // Set up realtime subscription for health_logs — instant cache injection
  useEffect(() => {
    const channel = supabase
      .channel('doctor-health-logs-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'health_logs',
        },
        (payload) => {
          const newLog = payload.new as HealthLog;
          // Immediately prepend to cache — no round-trip
          queryClient.setQueryData<HealthLog[]>(
            ['doctor-health-logs', realtimeUpdates],
            (old) => (old ? [newLog, ...old] : [newLog])
          );
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'health_logs',
        },
        (payload) => {
          const updated = payload.new as HealthLog;
          queryClient.setQueryData<HealthLog[]>(
            ['doctor-health-logs', realtimeUpdates],
            (old) =>
              old?.map((log) => (log.id === updated.id ? updated : log)) || []
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, realtimeUpdates]);

  // Combine data into patients with vitals
  const patients: PatientWithVitals[] = (profiles || []).map((profile) => {
    // Get latest vitals for this user
    const userLogs = (healthLogs || []).filter((log) => log.user_id === profile.user_id);
    const latestVitals = userLogs[0] || null;

    // Get latest summary for this user
    const userSummaries = (summaries || []).filter((s) => s.user_id === profile.user_id);
    const latestSummary = userSummaries[0] || null;

    // Derive status from live vitals: Stable only if BPM 60-100 AND SpO2 > 95
    const isStable =
      latestVitals &&
      latestVitals.bpm >= 60 &&
      latestVitals.bpm <= 100 &&
      (latestVitals.spo2 == null || Number(latestVitals.spo2) > 95);
    const isCritical = !latestVitals || !isStable;

    return {
      ...profile,
      latestVitals,
      latestSummary,
      status: isCritical ? 'Critical' : 'Stable',
    };
  });

  // Sort critical patients to top
  const sortedPatients = [...patients].sort((a, b) => {
    if (a.status === 'Critical' && b.status !== 'Critical') return -1;
    if (a.status !== 'Critical' && b.status === 'Critical') return 1;
    return 0;
  });

  // Mutation to add clinical note
  const addClinicalNote = useMutation({
    mutationFn: async ({ userId, note }: { userId: string; note: string }) => {
      const today = new Date().toISOString().split('T')[0];
      
      // Try to update existing summary first
      const { data: existing } = await supabase
        .from('daily_summaries')
        .select('*')
        .eq('user_id', userId)
        .eq('date', today)
        .single();

      if (existing) {
        const { error } = await supabase
          .from('daily_summaries')
          .update({ summary_text: note })
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        // Create new summary with note
        const { error } = await supabase.from('daily_summaries').insert({
          user_id: userId,
          date: today,
          vitality_score: 75,
          risk_level: 'Moderate',
          summary_text: note,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-summaries'] });
    },
  });

  // Mutation to remove a patient (demo patient only - deletes profile and related data)
  const removePatient = useMutation({
    mutationFn: async (userId: string) => {
      // Delete health logs first (due to no FK, but for cleanup)
      await supabase.from('health_logs').delete().eq('user_id', userId);
      
      // Delete daily summaries
      await supabase.from('daily_summaries').delete().eq('user_id', userId);
      
      // Delete the profile
      const { error } = await supabase.from('profiles').delete().eq('user_id', userId);
      if (error) throw error;
    },
    onMutate: async (userId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['doctor-profiles'] });
      
      // Snapshot the previous value
      const previousProfiles = queryClient.getQueryData<Profile[]>(['doctor-profiles']);
      
      // Optimistically remove from the cache
      queryClient.setQueryData<Profile[]>(['doctor-profiles'], (old) =>
        old?.filter((p) => p.user_id !== userId) || []
      );
      
      return { previousProfiles };
    },
    onError: (_err, _userId, context) => {
      // Rollback on error
      if (context?.previousProfiles) {
        queryClient.setQueryData(['doctor-profiles'], context.previousProfiles);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-profiles'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-health-logs'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-summaries'] });
    },
  });

  return {
    patients: sortedPatients,
    isLoading: profilesLoading || logsLoading || summariesLoading,
    addClinicalNote,
    removePatient,
  };
}

export function usePatientHealthLogs(userId: string) {
  const [logs, setLogs] = useState<HealthLog[]>([]);

  useEffect(() => {
    // Initial fetch
    const fetchLogs = async () => {
      const { data } = await supabase
        .from('health_logs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      if (data) setLogs(data);
    };
    fetchLogs();

    // Realtime subscription
    const channel = supabase
      .channel(`patient-logs-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'health_logs',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setLogs((prev) => [payload.new as HealthLog, ...prev].slice(0, 50));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return logs;
}
