import { QrCode, Heart, User } from 'lucide-react';

interface MedicalIdCardProps {
  fullName: string | null;
  bloodType: string | null;
}

export function MedicalIdCard({ fullName, bloodType }: MedicalIdCardProps) {
  return (
    <div className="relative w-full max-w-sm aspect-[1.586/1] rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-primary/80 p-6 shadow-xl overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-4 right-4 w-32 h-32 rounded-full border-4 border-primary-foreground" />
        <div className="absolute bottom-4 left-4 w-24 h-24 rounded-full border-4 border-primary-foreground" />
      </div>
      
      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between text-primary-foreground">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6" />
            <span className="font-bold text-lg tracking-wide">MEDICAL ID</span>
          </div>
          <div className="text-xs opacity-80">VitalBridge</div>
        </div>
        
        {/* Main Info */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm opacity-80">
            <User className="h-4 w-4" />
            <span>CARDHOLDER</span>
          </div>
          <div className="text-xl font-semibold tracking-wide">
            {fullName || 'Not Set'}
          </div>
        </div>
        
        {/* Footer */}
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs opacity-80 mb-1">BLOOD TYPE</div>
            <div className="text-2xl font-bold">
              {bloodType || '—'}
            </div>
          </div>
          
          <div className="flex flex-col items-center">
            <QrCode className="h-12 w-12 opacity-90" />
            <span className="text-[10px] opacity-70 mt-1">Scan for Vitals</span>
          </div>
        </div>
      </div>
    </div>
  );
}
