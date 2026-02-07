import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Medication {
  id: string;
  user_id: string;
  name: string;
  dosage: string;
  frequency: string;
  time_of_day: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MedicationLog {
  id: string;
  medication_id: string;
  user_id: string;
  taken_at: string;
  status: string;
  created_at: string;
}

export interface MedicationWithLogs extends Medication {
  todayLog: MedicationLog | null;
}

interface UseMedicationsReturn {
  medications: MedicationWithLogs[];
  allLogs: MedicationLog[];
  isLoading: boolean;
  error: Error | null;
  addMedication: (med: Omit<Medication, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updateMedication: (id: string, updates: Partial<Medication>) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;
  logMedication: (medicationId: string, status: 'taken' | 'skipped') => Promise<void>;
  refetch: () => Promise<void>;
}

export function useMedications(): UseMedicationsReturn {
  const { user } = useAuth();
  const { toast } = useToast();
  const [medications, setMedications] = useState<MedicationWithLogs[]>([]);
  const [allLogs, setAllLogs] = useState<MedicationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!user) {
      setMedications([]);
      setAllLogs([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      // Fetch medications
      const { data: medsData, error: medsError } = await supabase
        .from('medications')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .order('time_of_day', { ascending: true });

      if (medsError) throw medsError;

      // Fetch today's logs
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { data: logsData, error: logsError } = await supabase
        .from('medication_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('taken_at', today.toISOString())
        .order('taken_at', { ascending: false });

      if (logsError) throw logsError;

      // Fetch all logs for timeline markers (last 7 days)
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const { data: allLogsData, error: allLogsError } = await supabase
        .from('medication_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('taken_at', weekAgo.toISOString())
        .order('taken_at', { ascending: true });

      if (allLogsError) throw allLogsError;

      // Map logs to medications
      const medsWithLogs: MedicationWithLogs[] = (medsData || []).map((med) => ({
        ...med,
        todayLog: (logsData || []).find((log) => log.medication_id === med.id) || null,
      }));

      setMedications(medsWithLogs);
      setAllLogs(allLogsData || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch medications'));
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addMedication = async (med: Omit<Medication, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user) return;

    const { error } = await supabase.from('medications').insert({
      ...med,
      user_id: user.id,
    });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to add medication',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Medication Added',
      description: `${med.name} has been added to your cabinet.`,
    });

    await fetchData();
  };

  const updateMedication = async (id: string, updates: Partial<Medication>) => {
    const { error } = await supabase
      .from('medications')
      .update(updates)
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to update medication',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Medication Updated',
      description: 'Your medication has been updated.',
    });

    await fetchData();
  };

  const deleteMedication = async (id: string) => {
    const { error } = await supabase
      .from('medications')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove medication',
        variant: 'destructive',
      });
      throw error;
    }

    toast({
      title: 'Medication Removed',
      description: 'Medication has been removed from your cabinet.',
    });

    await fetchData();
  };

  const logMedication = async (medicationId: string, status: 'taken' | 'skipped') => {
    if (!user) return;

    const { error } = await supabase.from('medication_logs').insert({
      medication_id: medicationId,
      user_id: user.id,
      status,
      taken_at: new Date().toISOString(),
    });

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to log medication',
        variant: 'destructive',
      });
      throw error;
    }

    await fetchData();
  };

  return {
    medications,
    allLogs,
    isLoading,
    error,
    addMedication,
    updateMedication,
    deleteMedication,
    logMedication,
    refetch: fetchData,
  };
}

// Hook for fetching a patient's medications (for doctors)
export function usePatientMedications(userId: string) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<MedicationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setMedications([]);
      setLogs([]);
      setIsLoading(false);
      return;
    }

    const fetchPatientMeds = async () => {
      setIsLoading(true);

      const [medsResult, logsResult] = await Promise.all([
        supabase
          .from('medications')
          .select('*')
          .eq('user_id', userId)
          .eq('is_active', true)
          .order('time_of_day'),
        supabase
          .from('medication_logs')
          .select('*')
          .eq('user_id', userId)
          .order('taken_at', { ascending: false })
          .limit(50),
      ]);

      setMedications(medsResult.data || []);
      setLogs(logsResult.data || []);
      setIsLoading(false);
    };

    fetchPatientMeds();
  }, [userId]);

  return { medications, logs, isLoading };
}
