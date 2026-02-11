import { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, LogOut, User, Moon, Sun, FileText, Settings as SettingsIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useTheme } from '@/components/ThemeProvider';
import { ClinicalReportModal } from '@/components/report/ClinicalReportModal';
const routeNames: Record<string, string> = {
  '/dashboard': 'Overview',
  '/dashboard/vitals': 'My Vitals',
  '/dashboard/meds': 'Medications',
  '/dashboard/guardian': 'Guardian AI',
  '/dashboard/integrations': 'Device Integrations',
  '/dashboard/settings': 'Settings',
};

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [reportOpen, setReportOpen] = useState(false);

  const currentRoute = routeNames[location.pathname] || 'Dashboard';
  const userEmail = user?.email || 'User';
  const userInitials = userEmail.substring(0, 2).toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };
  return (
    <header className="sticky top-0 z-30 flex h-14 md:h-16 items-center justify-between border-b border-border bg-card/80 backdrop-blur-sm px-4 md:px-6">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1 text-sm">
        <Link to="/dashboard" className="hidden sm:inline text-muted-foreground hover:text-foreground transition-colors">
          Home
        </Link>
        <ChevronRight className="h-4 w-4 text-muted-foreground hidden sm:block" />
        <span className="font-medium text-foreground">{currentRoute}</span>
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-1 md:gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setReportOpen(true)}
          className="rounded-xl h-10 w-10 min-h-[44px] md:w-auto md:px-3"
        >
          <FileText className="h-4 w-4 md:mr-2" />
          <span className="hidden md:inline text-sm">Export</span>
        </Button>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="h-10 w-10 min-h-[44px] rounded-xl"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {/* Settings - mobile only */}
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 min-h-[44px] rounded-xl md:hidden"
          asChild
        >
          <Link to="/dashboard/settings">
            <SettingsIcon className="h-4 w-4" />
          </Link>
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 rounded-xl px-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              <span className="hidden sm:inline-block text-sm font-medium truncate max-w-[150px]">
                {userEmail}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{userEmail}</p>
              <p className="text-xs text-muted-foreground">Signed in</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/dashboard/settings" className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-destructive cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Clinical Report Modal */}
      <ClinicalReportModal open={reportOpen} onOpenChange={setReportOpen} />
    </header>
  );
}
