import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { isToday } from 'date-fns';

interface MedsAdherenceStatus {
  takenCount: number;
  totalCount: number;
  isLoading: boolean;
}

export function useTodayMedsStatus(userId?: string): MedsAdherenceStatus {
  const [status, setStatus] = useState<MedsAdherenceStatus>({
    takenCount: 0,
    totalCount: 0,
    isLoading: true,
  });

  useEffect(() => {
    if (!userId) {
      setStatus({ takenCount: 0, totalCount: 0, isLoading: false });
      return;
    }

    const fetchStatus = async () => {
      try {
        // Fetch active medications
        const { data: meds } = await supabase
          .from('medications')
          .select('id')
          .eq('user_id', userId)
          .eq('is_active', true);

        // Fetch today's logs
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const { data: logs } = await supabase
          .from('medication_logs')
          .select('medication_id, status')
          .eq('user_id', userId)
          .gte('taken_at', today.toISOString());

        const totalCount = meds?.length || 0;
        const takenCount = meds?.filter((med) =>
          logs?.some((log) => log.medication_id === med.id && log.status === 'taken')
        ).length || 0;

        setStatus({ takenCount, totalCount, isLoading: false });
      } catch {
        setStatus({ takenCount: 0, totalCount: 0, isLoading: false });
      }
    };

    fetchStatus();
  }, [userId]);

  return status;
}
