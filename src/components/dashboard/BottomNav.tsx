import { Home, Activity, Pill, Bot, Cable } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { cn } from '@/lib/utils';

const navItems = [
  { title: 'Home', url: '/dashboard', icon: Home, end: true },
  { title: 'Vitals', url: '/dashboard/vitals', icon: Activity, end: false },
  { title: 'Meds', url: '/dashboard/meds', icon: Pill, end: false },
  { title: 'Guardian', url: '/dashboard/guardian', icon: Bot, end: false },
  { title: 'Connect', url: '/dashboard/integrations', icon: Cable, end: false },
];

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-sm md:hidden">
      <div className="grid grid-cols-5 h-16 px-1">
        {navItems.map((item) => (
          <NavLink
            key={item.url}
            to={item.url}
            end={item.end}
            className="flex flex-col items-center justify-center gap-0.5 py-2 text-muted-foreground transition-colors"
            activeClassName="text-primary"
          >
            <item.icon className="h-5 w-5" />
            <span className="text-[10px] font-medium leading-none">{item.title}</span>
          </NavLink>
        ))}
      </div>
      {/* Safe area for iOS */}
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
