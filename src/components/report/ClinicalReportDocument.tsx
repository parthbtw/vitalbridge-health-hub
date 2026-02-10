import { forwardRef } from 'react';
import { ReportHeader } from './ReportHeader';
import { ReportPatientSection } from './ReportPatientSection';
import { ReportVitalsSection } from './ReportVitalsSection';
import { ReportChartSection } from './ReportChartSection';
import { ReportEmergencySection } from './ReportEmergencySection';
import { ReportFooter } from './ReportFooter';
import type { Tables } from '@/integrations/supabase/types';

type HealthLog = Tables<'health_logs'>;
type EmergencyContact = Tables<'emergency_contacts'>;

interface ProfileData {
  full_name: string | null;
  date_of_birth: string | null;
  blood_type: string | null;
  weight_kg: number | null;
  height_cm: number | null;
  known_conditions: string[] | null;
  user_id: string;
}

interface VitalsStats {
  avgBpm: number | null;
  peakBpm: number | null;
  avgSpo2: number | null;
  dataPoints: number;
}

interface ClinicalReportDocumentProps {
  profile: ProfileData | null;
  vitalsStats: VitalsStats;
  recentLogs: HealthLog[];
  emergencyContacts: EmergencyContact[];
}

export const ClinicalReportDocument = forwardRef<HTMLDivElement, ClinicalReportDocumentProps>(
  function ClinicalReportDocument({ profile, vitalsStats, recentLogs, emergencyContacts }, ref) {
    return (
      <div
        ref={ref}
        className="bg-white text-slate-900 w-full max-w-[210mm] mx-auto p-4 sm:p-8 shadow-lg flex flex-col overflow-hidden"
        style={{
          fontFamily: 'Arial, sans-serif',
          fontSize: '12px',
          lineHeight: '1.5',
        }}
      >
        <ReportHeader />
        
        <ReportPatientSection data={profile} />
        
        <ReportVitalsSection stats={vitalsStats} />
        
        <ReportChartSection logs={recentLogs} />
        
        <ReportEmergencySection contacts={emergencyContacts} />
        
        <ReportFooter 
          userName={profile?.full_name} 
          userId={profile?.user_id} 
        />
      </div>
    );
  }
);
