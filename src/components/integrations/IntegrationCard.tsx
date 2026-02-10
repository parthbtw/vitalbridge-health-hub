import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, LucideIcon, ChevronDown, Clock, Battery } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface Permission {
  id: string;
  label: string;
  default: boolean;
}

interface IntegrationCardProps {
  name: string;
  icon: LucideIcon;
  permissions: Permission[];
  batteryImpact: 'Low' | 'High';
  lastSyncTime: Date | null;
  isSyncing?: boolean;
  onConnectionChange?: (connected: boolean) => void;
}

export function IntegrationCard({ 
  name, 
  icon: Icon, 
  permissions, 
  batteryImpact,
  lastSyncTime,
  isSyncing = false,
  onConnectionChange 
}: IntegrationCardProps) {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const [enabledPermissions, setEnabledPermissions] = useState<Record<string, boolean>>(
    permissions.reduce((acc, p) => ({ ...acc, [p.id]: p.default }), {})
  );

  const handleToggle = async (checked: boolean) => {
    if (checked) {
      setConnecting(true);
      
      // Simulate API handshake
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      setConnecting(false);
      setConnected(true);
      setPermissionsOpen(true);
      onConnectionChange?.(true);
      toast.success(`Successfully linked ${name} Account`, {
        description: 'Data sync has been enabled.',
      });
    } else {
      setConnected(false);
      setPermissionsOpen(false);
      onConnectionChange?.(false);
      toast.warning(`Data sync paused for ${name}`, {
        description: 'You can reconnect at any time.',
      });
    }
  };

  const handlePermissionChange = (id: string, checked: boolean) => {
    setEnabledPermissions((prev) => ({ ...prev, [id]: checked }));
  };

  const getLastSyncText = () => {
    if (!lastSyncTime) return 'Never';
    const diff = Math.floor((Date.now() - lastSyncTime.getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} min${Math.floor(diff / 60) > 1 ? 's' : ''} ago`;
    return `${Math.floor(diff / 3600)} hour${Math.floor(diff / 3600) > 1 ? 's' : ''} ago`;
  };

  return (
    <Card className="relative overflow-hidden transition-all hover:shadow-md w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className={cn(
            'flex h-10 w-10 items-center justify-center rounded-lg transition-all',
            connected ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
            isSyncing && connected && 'animate-pulse'
          )}>
            <Icon className={cn('h-5 w-5', isSyncing && connected && 'animate-spin')} />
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
          {connecting ? 'Connecting...' : connected ? 'Live' : 'Offline'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main Connection Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Enable Connection</span>
          <div className="flex items-center gap-2">
            {connecting && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
            <Switch
              checked={connected}
              onCheckedChange={handleToggle}
              disabled={connecting}
              className="h-6 w-11 data-[state=checked]:bg-cyan-500 data-[state=unchecked]:bg-slate-700 [&>span]:h-4 [&>span]:w-4"
            />
          </div>
        </div>
        
        {/* Granular Permissions */}
        <Collapsible open={permissionsOpen && connected} onOpenChange={setPermissionsOpen}>
          <CollapsibleTrigger 
            className={cn(
              "flex w-full items-center justify-between rounded-md border px-3 py-2 text-sm transition-colors",
              connected ? "hover:bg-muted cursor-pointer" : "opacity-50 cursor-not-allowed"
            )}
            disabled={!connected}
          >
            <span className="font-medium">Data Permissions</span>
            <ChevronDown className={cn(
              "h-4 w-4 transition-transform",
              permissionsOpen && connected && "rotate-180"
            )} />
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <div className="space-y-2 rounded-md border bg-muted/30 p-3">
              {permissions.map((permission) => (
                <div key={permission.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`${name}-${permission.id}`}
                    checked={enabledPermissions[permission.id]}
                    onCheckedChange={(checked) => handlePermissionChange(permission.id, !!checked)}
                    disabled={!connected}
                  />
                  <label 
                    htmlFor={`${name}-${permission.id}`}
                    className="text-xs text-muted-foreground cursor-pointer"
                  >
                    {permission.label}
                  </label>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
        
        {/* Footer Metadata */}
        <div className="flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="h-3 w-3" />
            <span>Last Sync: {connected ? getLastSyncText() : '—'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Battery className="h-3 w-3" />
            <span>Battery Impact: </span>
            <span className={cn(
              'font-medium',
              batteryImpact === 'Low' ? 'text-emerald-500' : 'text-amber-500'
            )}>
              {batteryImpact}
            </span>
          </div>
        </div>
      </CardContent>
      
      {connected && (
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
      )}
    </Card>
  );
}
