import { differenceInYears } from 'date-fns';

interface PatientData {
  full_name: string | null;
  date_of_birth: string | null;
  blood_type: string | null;
  weight_kg: number | null;
  height_cm: number | null;
  known_conditions: string[] | null;
}

interface ReportPatientSectionProps {
  data: PatientData | null;
}

function formatValue(value: string | number | null | undefined, suffix?: string): string {
  if (value === null || value === undefined || value === '') {
    return 'Not Recorded';
  }
  return suffix ? `${value} ${suffix}` : String(value);
}

function calculateAge(dob: string | null): string {
  if (!dob) return 'Not Recorded';
  const age = differenceInYears(new Date(), new Date(dob));
  return `${age} years`;
}

export function ReportPatientSection({ data }: ReportPatientSectionProps) {
  const conditions = data?.known_conditions?.filter(c => c.trim()) || [];

  return (
    <section className="mb-6">
      <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide mb-3 pb-1 border-b border-slate-300">
        Section A: Patient Demographics
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-slate-600 shrink-0">Full Name:</span>
          <span className="font-medium text-slate-900 break-words text-right">{formatValue(data?.full_name)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600 shrink-0">Blood Type:</span>
          <span className="font-medium text-slate-900 break-words text-right">{formatValue(data?.blood_type)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600 shrink-0">Date of Birth:</span>
          <span className="font-medium text-slate-900 break-words text-right">
            {data?.date_of_birth ? new Date(data.date_of_birth).toLocaleDateString() : 'Not Recorded'}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600 shrink-0">Weight:</span>
          <span className="font-medium text-slate-900 break-words text-right">{formatValue(data?.weight_kg, 'kg')}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600 shrink-0">Age:</span>
          <span className="font-medium text-slate-900 break-words text-right">{calculateAge(data?.date_of_birth)}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600 shrink-0">Height:</span>
          <span className="font-medium text-slate-900 break-words text-right">{formatValue(data?.height_cm, 'cm')}</span>
        </div>
      </div>

      {/* Medical History */}
      <div className="mt-4">
        <span className="text-sm text-slate-600">Medical History:</span>
        {conditions.length > 0 ? (
          <ul className="mt-1 ml-4 list-disc text-sm text-slate-900">
            {conditions.map((condition, index) => (
              <li key={index}>{condition}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-slate-900">No conditions recorded</p>
        )}
      </div>
    </section>
  );
}
