import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Loader2, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface IntegrationCardProps {
  name: string;
  icon: LucideIcon;
  permissions: string[];
  onConnectionChange?: (connected: boolean) => void;
}

export function IntegrationCard({ name, icon: Icon, permissions, onConnectionChange }: IntegrationCardProps) {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const handleToggle = async (checked: boolean) => {
    if (checked) {
      setConnecting(true);
      
      // Simulate API handshake
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      setConnecting(false);
      setConnected(true);
      onConnectionChange?.(true);
      toast.success(`Successfully linked ${name} Account`, {
        description: 'Data sync has been enabled.',
      });
    } else {
      setConnected(false);
      onConnectionChange?.(false);
      toast.warning(`Data sync paused for ${name}`, {
        description: 'You can reconnect at any time.',
      });
    }
  };

  return (
    <Card className="relative overflow-hidden transition-all hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg',
            connected ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
          )}>
            <Icon className="h-5 w-5" />
          </div>
          <CardTitle className="text-base font-semibold">{name}</CardTitle>
        </div>
        <Badge 
          variant={connected ? 'default' : 'secondary'}
          className={cn(
            'text-xs',
            connected && 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
          )}
        >
          {connecting ? 'Connecting...' : connected ? 'Connected' : 'Disconnected'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Enable Sync</span>
          <div className="flex items-center gap-2">
            {connecting && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
            <Switch
              checked={connected}
              onCheckedChange={handleToggle}
              disabled={connecting}
              className="data-[state=checked]:bg-primary"
            />
          </div>
        </div>
        
        <div className="border-t pt-3">
          <p className="text-xs font-medium text-muted-foreground mb-1.5">Permissions</p>
          <p className="text-xs text-muted-foreground/80">
            Read: {permissions.join(', ')}
          </p>
        </div>
      </CardContent>
      
      {connected && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
      )}
    </Card>
  );
}
