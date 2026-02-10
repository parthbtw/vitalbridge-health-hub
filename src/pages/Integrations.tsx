import { useState, useCallback } from 'react';
import { Activity, Circle, Watch, Heart, RefreshCw, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { IntegrationCard } from '@/components/integrations/IntegrationCard';
import { DataStreamConsole } from '@/components/integrations/DataStreamConsole';
import { useHealthData } from '@/hooks/useHealthData';
import { toast } from 'sonner';

const integrations = [
  {
    id: 'apple-health',
    name: 'Apple Health',
    icon: Heart,
    permissions: [
      { id: 'biometrics', label: 'Biometrics (Heart Rate, SpO2)', default: true },
      { id: 'activity', label: 'Activity (Steps, Calories)', default: true },
      { id: 'sleep', label: 'Sleep Analysis (REM, Deep Sleep)', default: false },
    ],
    batteryImpact: 'Low' as const,
  },
  {
    id: 'google-fit',
    name: 'Google Fit',
    icon: Activity,
    permissions: [
      { id: 'biometrics', label: 'Biometrics (Heart Rate)', default: true },
      { id: 'activity', label: 'Activity (Steps, Distance)', default: true },
      { id: 'sleep', label: 'Sleep Tracking', default: false },
    ],
    batteryImpact: 'Low' as const,
  },
  {
    id: 'oura-ring',
    name: 'Oura Ring',
    icon: Circle,
    permissions: [
      { id: 'biometrics', label: 'Biometrics (HRV, Temperature)', default: true },
      { id: 'activity', label: 'Activity (Calories, Steps)', default: false },
      { id: 'sleep', label: 'Sleep Stages (REM, Deep, Light)', default: true },
      { id: 'readiness', label: 'Readiness Score', default: true },
    ],
    batteryImpact: 'Low' as const,
  },
  {
    id: 'whoop',
    name: 'Whoop',
    icon: Watch,
    permissions: [
      { id: 'biometrics', label: 'Biometrics (Heart Rate, HRV)', default: true },
      { id: 'strain', label: 'Strain Score', default: true },
      { id: 'recovery', label: 'Recovery Score', default: true },
      { id: 'sleep', label: 'Sleep Performance', default: false },
    ],
    batteryImpact: 'High' as const,
  },
];

export default function Integrations() {
  const [connectedDevices, setConnectedDevices] = useState<string[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [syncingCards, setSyncingCards] = useState(false);
  const { refetch } = useHealthData();

  const handleConnectionChange = useCallback((name: string, connected: boolean) => {
    setConnectedDevices((prev) => {
      if (connected) {
        return prev.includes(name) ? prev : [...prev, name];
      }
      return prev.filter((d) => d !== name);
    });
  }, []);

  const handlePrivacyToggle = (checked: boolean) => {
    setPrivacyMode(checked);
    toast.info(checked ? 'PII Masking Enabled' : 'PII Masking Disabled', {
      description: checked ? 'All sensitive data will be anonymized.' : 'Showing full data values.',
    });
  };

  const handleForceSync = async () => {
    setSyncing(true);
    setSyncingCards(true);
    await refetch();
    
    // Simulate sync delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    setSyncing(false);
    setSyncingCards(false);
    setLastSyncTime(new Date());
    
    const activeCount = connectedDevices.length;
    const recordCount = 100 + Math.floor(Math.random() * 100);
    toast.success(`Synced ${recordCount} data points from ${activeCount} active source${activeCount !== 1 ? 's' : ''}`, {
      description: 'Dashboard data has been refreshed.',
    });
  };

  return (
    <div className="space-y-6 mt-4">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Device Integrations</h1>
          <p className="text-muted-foreground">
            Manage clinical data sources, API permissions, and sync frequency.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {/* Privacy Mode Toggle */}
          <div className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2">
            <EyeOff className="h-4 w-4 text-muted-foreground" />
            <Label htmlFor="privacy-mode" className="text-sm font-medium cursor-pointer">
              Anonymize Data
            </Label>
            <Switch
              id="privacy-mode"
              checked={privacyMode}
              onCheckedChange={handlePrivacyToggle}
            />
          </div>
          
          {/* Force Sync Button */}
          <Button
            onClick={handleForceSync}
            disabled={syncing || connectedDevices.length === 0}
            className="gap-2 min-h-[44px]"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing...' : 'Force Sync'}
          </Button>
        </div>
      </div>

      {/* Integration Cards Grid */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        {integrations.map((integration) => (
          <IntegrationCard
            key={integration.id}
            name={integration.name}
            icon={integration.icon}
            permissions={integration.permissions}
            batteryImpact={integration.batteryImpact}
            lastSyncTime={lastSyncTime}
            isSyncing={syncingCards}
            onConnectionChange={(connected) => handleConnectionChange(integration.name, connected)}
          />
        ))}
      </div>

      {/* Live Data Stream Console */}
      <DataStreamConsole 
        connectedDevices={connectedDevices} 
        privacyMode={privacyMode}
        onSyncTriggered={syncing}
      />
    </div>
  );
}
