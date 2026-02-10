import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Terminal, Wifi } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface LogEntry {
  id: string;
  timestamp: string;
  source: string;
  type: 'data' | 'sync' | 'info' | 'system';
  payload: {
    label: string;
    value: string | number;
    unit?: string;
  }[];
  latency?: number;
}

interface DataStreamConsoleProps {
  connectedDevices: string[];
  privacyMode?: boolean;
  onSyncTriggered?: boolean;
}

const generateLogEntry = (source: string): LogEntry => {
  const now = new Date();
  const timestamp = now.toLocaleTimeString('en-US', { hour12: false });
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const logTemplates: Array<{ type: LogEntry['type']; payload: LogEntry['payload']; latency?: number }> = [
    { 
      type: 'data', 
      payload: [
        { label: 'bpm', value: 60 + Math.floor(Math.random() * 40) },
        { label: 'spo2', value: 95 + Math.floor(Math.random() * 5), unit: '%' },
        { label: 'status', value: 'nominal' },
      ],
      latency: 10 + Math.floor(Math.random() * 30),
    },
    { 
      type: 'sync', 
      payload: [
        { label: 'status', value: 'OK' },
      ],
      latency: 10 + Math.floor(Math.random() * 50),
    },
    { 
      type: 'data', 
      payload: [
        { label: 'duration', value: (6 + Math.random() * 2).toFixed(1), unit: 'h' },
        { label: 'deep', value: (1 + Math.random()).toFixed(1), unit: 'h' },
        { label: 'rem', value: (1.5 + Math.random()).toFixed(1), unit: 'h' },
      ],
    },
    { 
      type: 'info', 
      payload: [
        { label: 'connection', value: 'stable' },
      ],
      latency: 5 + Math.floor(Math.random() * 20),
    },
    { 
      type: 'data', 
      payload: [
        { label: 'steps', value: Math.floor(Math.random() * 500) },
        { label: 'calories', value: Math.floor(Math.random() * 50), unit: 'kcal' },
        { label: 'active_min', value: Math.floor(Math.random() * 10), unit: 'min' },
      ],
    },
  ];
  
  const selected = logTemplates[Math.floor(Math.random() * logTemplates.length)];
  
  return {
    id,
    timestamp,
    source,
    type: selected.type,
    payload: selected.payload,
    latency: selected.latency,
  };
};

const createSystemLog = (message: string): LogEntry => {
  const now = new Date();
  return {
    id: `${Date.now()}-system`,
    timestamp: now.toLocaleTimeString('en-US', { hour12: false }),
    source: 'SYSTEM',
    type: 'system',
    payload: [{ label: 'message', value: message }],
  };
};

export function DataStreamConsole({ connectedDevices, privacyMode = false, onSyncTriggered = false }: DataStreamConsoleProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isActive = connectedDevices.length > 0;

  // Handle sync triggered
  useEffect(() => {
    if (onSyncTriggered && isActive) {
      setLogs((prev) => [...prev, createSystemLog('Manual Batch Retrieval Initiated...')]);
    }
  }, [onSyncTriggered, isActive]);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    // Initial log
    const source = connectedDevices[Math.floor(Math.random() * connectedDevices.length)];
    setLogs([generateLogEntry(source)]);

    const interval = setInterval(() => {
      const randomSource = connectedDevices[Math.floor(Math.random() * connectedDevices.length)];
      setLogs((prev) => {
        const newLogs = [...prev, generateLogEntry(randomSource)];
        // Keep only last 50 logs
        return newLogs.slice(-50);
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [connectedDevices, isActive]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const maskValue = (value: string | number): string => {
    if (privacyMode && typeof value === 'number') return '***';
    if (privacyMode && typeof value === 'string' && !isNaN(parseFloat(value))) return '***';
    return String(value);
  };

  const renderPayload = (log: LogEntry) => {
    if (log.type === 'system') {
      return <span className="text-amber-400">{log.payload[0].value}</span>;
    }

    if (log.type === 'sync') {
      return (
        <>
          <span className="text-slate-400">Syncing... </span>
          <span className="text-emerald-400">OK</span>
          {log.latency && (
            <span className="text-amber-400"> ({log.latency}ms)</span>
          )}
        </>
      );
    }

    if (log.type === 'info') {
      return (
        <>
          <span className="text-slate-400">Connection </span>
          <span className="text-emerald-400">stable</span>
          {log.latency && (
            <>
              <span className="text-slate-400">. Latency: </span>
              <span className="text-amber-400">{log.latency}ms</span>
            </>
          )}
        </>
      );
    }

    // Data type
    return (
      <>
        <span className="text-slate-400">{'{ '}</span>
        {log.payload.map((item, idx) => (
          <span key={item.label}>
            <span className="text-slate-400">{item.label}: </span>
            <span className="text-emerald-400">
              {maskValue(item.value)}
              {item.unit && !privacyMode && ` ${item.unit}`}
            </span>
            {idx < log.payload.length - 1 && <span className="text-slate-400">, </span>}
          </span>
        ))}
        <span className="text-slate-400">{' }'}</span>
        {log.latency && (
          <span className="text-amber-400 ml-2">↳ {log.latency}ms</span>
        )}
      </>
    );
  };

  return (
    <Card className="bg-slate-950 border-slate-800 overflow-hidden">
      <CardHeader className="border-b border-slate-800 bg-slate-900/50 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <CardTitle className="text-sm font-medium text-slate-200">
              Real-Time WebSocket Ingestion
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {privacyMode && (
              <Badge 
                variant="outline" 
                className="text-xs border-0 bg-amber-500/20 text-amber-400"
              >
                PII MASKED
              </Badge>
            )}
            <Badge 
              variant="outline" 
              className={`text-xs border-0 ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}
            >
              <Wifi className={`h-3 w-3 mr-1 ${isActive ? 'animate-pulse' : ''}`} />
              {isActive ? 'LIVE' : 'OFFLINE'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-72" ref={scrollRef}>
          <div className="p-3 font-mono text-[10px] md:text-xs space-y-1 overflow-x-auto">
            {!isActive ? (
              <p className="text-slate-600 italic">
                // Connect a device to start receiving data...
              </p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex gap-2 leading-relaxed whitespace-nowrap">
                  <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                  <span className={`shrink-0 ${log.type === 'system' ? 'text-amber-400' : 'text-cyan-400'}`}>
                    &lt;{log.source}&gt;
                  </span>
                  <span className="flex-1">{renderPayload(log)}</span>
                </div>
              ))
            )}
            {isActive && (
              <div className="flex items-center gap-1 text-slate-600 mt-2">
                <span className="inline-block w-2 h-4 bg-emerald-400 animate-pulse" />
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
