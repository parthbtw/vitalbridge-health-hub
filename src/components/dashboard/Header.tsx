import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Moon, Sun, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme } from '@/components/ThemeProvider';
import { ClinicalReportModal } from '@/components/report/ClinicalReportModal';

const routeNames: Record<string, string> = {
  '/': 'Overview',
  '/vitals': 'My Vitals',
  '/meds': 'Medications',
  '/guardian': 'Guardian AI',
  '/settings': 'Settings',
  '/integrations': 'Integrations',
};

export function Header() {
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [reportOpen, setReportOpen] = useState(false);

  const currentRoute = routeNames[location.pathname] || 'Dashboard';

  return (
    <header className="sticky top-0 z-30 flex h-14 md:h-16 items-center justify-between border-b border-border bg-card/80 backdrop-blur-sm px-4 md:px-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-sm">
        <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
          Home
        </Link>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
        <span className="font-medium text-foreground">{currentRoute}</span>
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setReportOpen(true)}
          className="rounded-xl hidden sm:flex"
        >
          <FileText className="h-4 w-4 mr-2" />
          Export Report
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="h-9 w-9 rounded-xl"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-primary text-primary-foreground text-xs">
            DP
          </AvatarFallback>
        </Avatar>
      </div>

      <ClinicalReportModal open={reportOpen} onOpenChange={setReportOpen} />
    </header>
  );
}
