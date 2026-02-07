import type { Tables } from '@/integrations/supabase/types';

type EmergencyContact = Tables<'emergency_contacts'>;

interface ReportEmergencySectionProps {
  contacts: EmergencyContact[];
}

export function ReportEmergencySection({ contacts }: ReportEmergencySectionProps) {
  const primaryContact = contacts[0];

  return (
    <section className="mb-6">
      <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 pb-1 border-b border-slate-300">
        Section D: Emergency Network
      </h2>
      
      {primaryContact ? (
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-slate-500">Primary Contact:</span>
            <p className="font-medium text-slate-900">{primaryContact.name}</p>
          </div>
          <div>
            <span className="text-slate-500">Relation:</span>
            <p className="font-medium text-slate-900">{primaryContact.relation}</p>
          </div>
          <div>
            <span className="text-slate-500">Phone:</span>
            <p className="font-medium text-slate-900">{primaryContact.phone}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">No emergency contacts registered</p>
      )}
    </section>
  );
}
