import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useProfile } from './useProfile';
import { useEmergencyContacts } from './useEmergencyContacts';
import type { Tables } from '@/integrations/supabase/types';

type HealthLog = Tables<'health_logs'>;

interface VitalsStats {
  avgBpm: number | null;
  peakBpm: number | null;
  avgSpo2: number | null;
  dataPoints: number;
}

interface ReportData {
  profile: ReturnType<typeof useProfile>['profile'];
  emergencyContacts: ReturnType<typeof useEmergencyContacts>['contacts'];
  vitalsStats: VitalsStats;
  recentLogs: HealthLog[];
  isLoading: boolean;
}

export function useReportData(): ReportData {
  const { user } = useAuth();
  const { profile, isLoading: profileLoading } = useProfile();
  const { contacts, isLoading: contactsLoading } = useEmergencyContacts();
  
  const [vitalsStats, setVitalsStats] = useState<VitalsStats>({
    avgBpm: null,
    peakBpm: null,
    avgSpo2: null,
    dataPoints: 0,
  });
  const [recentLogs, setRecentLogs] = useState<HealthLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);

  useEffect(() => {
    async function fetchVitalsData() {
      if (!user?.id) return;

      setLogsLoading(true);
      
      // Get logs from the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      
      const { data: logs, error } = await supabase
        .from('health_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', sevenDaysAgo.toISOString())
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching vitals:', error);
        setLogsLoading(false);
        return;
      }

      if (logs && logs.length > 0) {
        const bpmValues = logs.map(l => l.bpm);
        const spo2Values = logs.filter(l => l.spo2 !== null).map(l => Number(l.spo2));
        
        setVitalsStats({
          avgBpm: Math.round(bpmValues.reduce((a, b) => a + b, 0) / bpmValues.length),
          peakBpm: Math.max(...bpmValues),
          avgSpo2: spo2Values.length > 0 
            ? Math.round(spo2Values.reduce((a, b) => a + b, 0) / spo2Values.length * 10) / 10
            : null,
          dataPoints: logs.length,
        });
        
        // Get last 24 hours for the chart
        const oneDayAgo = new Date();
        oneDayAgo.setDate(oneDayAgo.getDate() - 1);
        const last24Hours = logs.filter(l => new Date(l.created_at) >= oneDayAgo);
        setRecentLogs(last24Hours.length > 0 ? last24Hours : logs.slice(-20));
      }
      
      setLogsLoading(false);
    }

    fetchVitalsData();
  }, [user?.id]);

  return {
    profile,
    emergencyContacts: contacts,
    vitalsStats,
    recentLogs,
    isLoading: profileLoading || contactsLoading || logsLoading,
  };
}
