import { Button } from '@/components/ui/button';
import { LogOut, LayoutDashboard, Receipt, Settings } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  userEmail: string;
}

const Navbar = ({ currentPage, onNavigate, onLogout, userEmail }: NavbarProps) => {
  const links = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'expenses', label: 'Expenses', icon: Receipt },
    { key: 'features', label: 'Manage Features', icon: Settings },
  ];

  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <h1 className="text-lg font-bold text-foreground">💰 Expense Tracker</h1>
        <nav className="hidden gap-1 md:flex">
          {links.map(l => (
            <Button
              key={l.key}
              variant={currentPage === l.key ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onNavigate(l.key)}
            >
              <l.icon className="mr-1 h-4 w-4" />
              {l.label}
            </Button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-muted-foreground sm:inline">{userEmail}</span>
          <Button variant="ghost" size="icon" onClick={onLogout}><LogOut className="h-4 w-4" /></Button>
        </div>
      </div>
      {/* Mobile nav */}
      <div className="flex gap-1 overflow-x-auto border-t px-4 py-2 md:hidden">
        {links.map(l => (
          <Button
            key={l.key}
            variant={currentPage === l.key ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onNavigate(l.key)}
          >
            <l.icon className="mr-1 h-4 w-4" />
            {l.label}
          </Button>
        ))}
      </div>
    </header>
  );
};

export default Navbar;
