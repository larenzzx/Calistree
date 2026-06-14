import { Link, useLocation } from 'react-router-dom';
import { Compass, HelpCircle, Activity } from 'lucide-react';

export default function Navbar() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Assessment', icon: HelpCircle },
    { path: '/tree', label: 'Skill Tree', icon: Compass },
    { path: '/workout', label: 'Workout', icon: Activity },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-3 sm:px-6 sm:py-4">
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center space-x-2 shrink-0 group">
          <div className="relative flex h-8 w-8 overflow-hidden rounded-lg bg-slate-900 border border-white/10 shadow-lg transition-all duration-300 group-hover:scale-105 group-hover:border-emerald-500/30">
            <img 
              src="/logo.jpg" 
              alt="Calistree Logo" 
              className="h-full w-full object-cover"
            />
          </div>
          <span className="text-base sm:text-lg font-black tracking-tight text-white select-none">
            Calis<span className="text-emerald-400">tree</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center space-x-1 sm:space-x-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-1.5 rounded-lg px-2 py-1.5 sm:px-3 sm:py-2 text-[11px] sm:text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'text-emerald-400 bg-emerald-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
