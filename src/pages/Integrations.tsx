import { useState, useCallback } from 'react';
import { Activity, Circle, Watch, Heart, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { IntegrationCard } from '@/components/integrations/IntegrationCard';
import { DataStreamConsole } from '@/components/integrations/DataStreamConsole';
import { useHealthData } from '@/hooks/useHealthData';
import { toast } from 'sonner';

const integrations = [
  {
    id: 'apple-health',
    name: 'Apple Health',
    icon: Heart,
    permissions: ['Heart Rate', 'SpO2', 'Sleep', 'Steps'],
  },
  {
    id: 'google-fit',
    name: 'Google Fit',
    icon: Activity,
    permissions: ['Heart Rate', 'Activity', 'Sleep'],
  },
  {
    id: 'oura-ring',
    name: 'Oura Ring',
    icon: Circle,
    permissions: ['Heart Rate', 'HRV', 'Sleep Stages', 'Readiness'],
  },
  {
    id: 'whoop',
    name: 'Whoop',
    icon: Watch,
    permissions: ['Heart Rate', 'Strain', 'Recovery', 'Sleep'],
  },
];

export default function Integrations() {
  const [connectedDevices, setConnectedDevices] = useState<string[]>([]);
  const [syncing, setSyncing] = useState(false);
  const { refetch } = useHealthData();

  const handleConnectionChange = useCallback((name: string, connected: boolean) => {
    setConnectedDevices((prev) => {
      if (connected) {
        return prev.includes(name) ? prev : [...prev, name];
      }
      return prev.filter((d) => d !== name);
    });
  }, []);

  const handleForceSync = async () => {
    setSyncing(true);
    await refetch();
    
    // Simulate sync delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    setSyncing(false);
    const recordCount = 8 + Math.floor(Math.random() * 12);
    toast.success(`Synced ${recordCount} records from cloud`, {
      description: 'Dashboard data has been refreshed.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Connected Devices</h1>
          <p className="text-muted-foreground">
            Manage data sources and API permissions.
          </p>
        </div>
        <Button
          onClick={handleForceSync}
          disabled={syncing}
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Force Sync Now'}
        </Button>
      </div>

      {/* Integration Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {integrations.map((integration) => (
          <IntegrationCard
            key={integration.id}
            name={integration.name}
            icon={integration.icon}
            permissions={integration.permissions}
            onConnectionChange={(connected) => handleConnectionChange(integration.name, connected)}
          />
        ))}
      </div>

      {/* Live Data Stream Console */}
      <DataStreamConsole connectedDevices={connectedDevices} />
    </div>
  );
}
