import { Home, Activity, Pill, Bot, Settings, ChevronLeft, ChevronRight, Cable } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { title: 'Overview', url: '/dashboard', icon: Home },
  { title: 'My Vitals', url: '/dashboard/vitals', icon: Activity },
  { title: 'Medications', url: '/dashboard/meds', icon: Pill },
  { title: 'Guardian AI', url: '/dashboard/guardian', icon: Bot },
  { title: 'Integrations', url: '/dashboard/integrations', icon: Cable },
  { title: 'Settings', url: '/dashboard/settings', icon: Settings },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r border-border bg-card transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo - Links to Dashboard */}
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <Link 
          to="/dashboard" 
          className={cn('flex items-center gap-2 overflow-hidden hover:opacity-80 transition-opacity', collapsed && 'justify-center')}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            V
          </div>
          {!collapsed && (
            <span className="font-bold text-lg tracking-tight">
              <span className="text-primary">Vital</span>
              <span className="text-foreground">Bridge</span>
            </span>
          )}
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className={cn('h-8 w-8 shrink-0', collapsed && 'absolute -right-4 top-4 h-8 w-8 rounded-full border bg-card shadow-sm')}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 p-2">
        {navItems.map((item) => (
          <NavLink
            key={item.url}
            to={item.url}
            end={item.url === '/dashboard'}
            className={cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
              collapsed && 'justify-center px-2'
            )}
            activeClassName="bg-accent text-accent-foreground font-medium"
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="truncate">{item.title}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
