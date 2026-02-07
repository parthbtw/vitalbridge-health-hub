import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface EmergencyContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  relation: string;
  created_at: string;
  updated_at: string;
}

// Helper to access the emergency_contacts table (not yet in generated types)
const emergencyContactsTable = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (supabase as any).from('emergency_contacts');
};

export function useEmergencyContacts() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const contactsQuery = useQuery({
    queryKey: ['emergency-contacts', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await emergencyContactsTable()
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return (data ?? []) as EmergencyContact[];
    },
    enabled: !!user?.id,
  });

  const addContact = useMutation({
    mutationFn: async (contact: { name: string; phone: string; relation: string }) => {
      if (!user?.id) throw new Error('Not authenticated');
      
      const { data, error } = await emergencyContactsTable()
        .insert({
          user_id: user.id,
          name: contact.name,
          phone: contact.phone,
          relation: contact.relation,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data as EmergencyContact;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emergency-contacts', user?.id] });
    },
  });

  const deleteContact = useMutation({
    mutationFn: async (contactId: string) => {
      if (!user?.id) throw new Error('Not authenticated');
      
      const { error } = await emergencyContactsTable()
        .delete()
        .eq('id', contactId)
        .eq('user_id', user.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emergency-contacts', user?.id] });
    },
  });

  return {
    contacts: contactsQuery.data ?? [],
    isLoading: contactsQuery.isLoading,
    error: contactsQuery.error,
    addContact: addContact.mutateAsync,
    deleteContact: deleteContact.mutateAsync,
    isAdding: addContact.isPending,
    isDeleting: deleteContact.isPending,
  };
}
