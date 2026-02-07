import { Heart } from 'lucide-react';
import { format } from 'date-fns';

export function ReportHeader() {
  return (
    <div className="flex items-center justify-between border-b-2 border-slate-800 pb-4 mb-6">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600">
          <Heart className="h-5 w-5 text-white" />
        </div>
        <span className="text-xl font-bold text-slate-900">VitalBridge</span>
      </div>
      
      {/* Title and Date */}
      <div className="text-right">
        <h1 className="text-lg font-bold text-slate-900 uppercase tracking-wide">
          Clinical Status Report
        </h1>
        <p className="text-sm text-slate-600">
          Date: {format(new Date(), 'MMMM dd, yyyy')}
        </p>
      </div>
    </div>
  );
}
