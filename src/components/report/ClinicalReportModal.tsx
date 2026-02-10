import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { FileDown, Share2, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ClinicalReportDocument } from './ClinicalReportDocument';
import { useReportData } from '@/hooks/useReportData';
import { toast } from 'sonner';

interface ClinicalReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClinicalReportModal({ open, onOpenChange }: ClinicalReportModalProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const { profile, emergencyContacts, vitalsStats, recentLogs, isLoading } = useReportData();

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: `VitalBridge_Clinical_Report_${new Date().toISOString().split('T')[0]}`,
  });

  const handleShareLink = () => {
    const fakeLink = `https://vitalbridge.health/report/${profile?.user_id?.slice(0, 8) || 'demo'}`;
    navigator.clipboard.writeText(fakeLink);
    toast.success('Secure link copied to clipboard', {
      description: fakeLink,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[900px] w-[95vw] h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-xl font-bold">Medical Summary Generation</DialogTitle>
        </DialogHeader>
        
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Loading report data...</p>
            </div>
          </div>
        ) : (
          <ScrollArea className="flex-1 bg-muted/50">
            <div className="p-6">
              <ClinicalReportDocument
                ref={contentRef}
                profile={profile}
                vitalsStats={vitalsStats}
                recentLogs={recentLogs}
                emergencyContacts={emergencyContacts}
              />
            </div>
          </ScrollArea>
        )}
        
        {/* Action buttons */}
        <div className="px-4 sm:px-6 py-4 border-t bg-background flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={handleShareLink}
            disabled={isLoading}
            className="min-h-[44px]"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share with Doctor
          </Button>
          <Button
            onClick={() => handlePrint()}
            disabled={isLoading}
            className="min-h-[44px]"
          >
            <FileDown className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
