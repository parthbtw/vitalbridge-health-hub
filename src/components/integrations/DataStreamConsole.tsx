import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Terminal, Wifi } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface LogEntry {
  id: string;
  timestamp: string;
  source: string;
  message: string;
  type: 'data' | 'sync' | 'info';
}

interface DataStreamConsoleProps {
  connectedDevices: string[];
}

const generateLogEntry = (source: string): LogEntry => {
  const now = new Date();
  const timestamp = now.toLocaleTimeString('en-US', { hour12: false });
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const logTypes: Array<{ type: LogEntry['type']; message: string }> = [
    { type: 'data', message: `Packet Received: { bpm: ${60 + Math.floor(Math.random() * 40)}, spo2: ${95 + Math.floor(Math.random() * 5)}, status: 'nominal' }` },
    { type: 'sync', message: `Syncing... OK (${10 + Math.floor(Math.random() * 50)}ms)` },
    { type: 'data', message: `Sleep Data: { duration: ${6 + Math.random() * 2}h, deep: ${1 + Math.random()}h, rem: ${1.5 + Math.random()}h }` },
    { type: 'info', message: `Connection stable. Latency: ${5 + Math.floor(Math.random() * 20)}ms` },
    { type: 'data', message: `Activity: { steps: ${Math.floor(Math.random() * 500)}, calories: ${Math.floor(Math.random() * 50)}, active_min: ${Math.floor(Math.random() * 10)} }` },
  ];
  
  const selected = logTypes[Math.floor(Math.random() * logTypes.length)];
  
  return {
    id,
    timestamp,
    source,
    message: selected.message,
    type: selected.type,
  };
};

export function DataStreamConsole({ connectedDevices }: DataStreamConsoleProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isActive = connectedDevices.length > 0;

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

  const getTypeColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'data':
        return 'text-emerald-400';
      case 'sync':
        return 'text-cyan-400';
      case 'info':
        return 'text-yellow-400';
      default:
        return 'text-emerald-400';
    }
  };

  return (
    <Card className="bg-slate-950 border-slate-800 overflow-hidden">
      <CardHeader className="border-b border-slate-800 bg-slate-900/50 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <CardTitle className="text-sm font-medium text-slate-200">
              Incoming Data Stream (WebSocket)
            </CardTitle>
          </div>
          <Badge 
            variant="outline" 
            className={`text-xs border-0 ${isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}
          >
            <Wifi className={`h-3 w-3 mr-1 ${isActive ? 'animate-pulse' : ''}`} />
            {isActive ? 'LIVE' : 'OFFLINE'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-64" ref={scrollRef}>
          <div className="p-4 font-mono text-xs space-y-1">
            {!isActive ? (
              <p className="text-slate-600 italic">
                // Connect a device to start receiving data...
              </p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex gap-2 leading-relaxed">
                  <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                  <span className="text-primary shrink-0">&lt;{log.source}&gt;</span>
                  <span className={getTypeColor(log.type)}>{log.message}</span>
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
