import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity } from 'lucide-react';

export default function Vitals() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">My Vitals</h1>
        <p className="text-muted-foreground">Detailed view of your health metrics</p>
      </div>

      <Card className="rounded-xl shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Vitals History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-64 items-center justify-center rounded-xl bg-muted/50 border border-dashed border-border">
            <div className="text-center text-muted-foreground">
              <div className="mb-2 text-4xl opacity-30">📊</div>
              <p className="text-sm font-medium">Coming Soon</p>
              <p className="text-xs">Detailed vitals tracking will be available here</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
