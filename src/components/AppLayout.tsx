import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChartColumnIncreasing,
  ChartNoAxesCombined,
  FileText,
  Globe2,
  LayoutDashboard,
  LogOut,
  Radar,
  ShieldCheck,
  Siren,
  Map,
  User,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import orbitalEarth from '@/assets/stitch-orbital-earth.jpg';
import commander from '@/assets/stitch-commander.jpg';

export const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [time, setTime] = useState('');

  useEffect(() => {
    const tick = () => {
      setTime(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      );
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Command Center', icon: LayoutDashboard },
    { to: '/requests', label: 'Insurance Requests', icon: FileText },
    { to: '/claims-verification', label: 'Claims Verification', icon: Siren },
    { to: '/forecast', label: 'Risk Forecast', icon: Radar },
    { to: '/risk-zones', label: 'Risk Zones Map', icon: Map },
    { to: '/contracts', label: 'Contracts Portfolio', icon: Globe2 },
    { to: '/analytics', label: 'Portfolio Analytics', icon: ChartNoAxesCombined },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#010e23] text-slate-100">
      <img src={orbitalEarth} alt="Orbital earth background" className="pointer-events-none fixed inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#010e23]/60 via-[#010e23]/20 to-[#010e23]/90" />
      <div
        className="pointer-events-none fixed inset-0 opacity-25"
        style={{
          backgroundImage: 'linear-gradient(to bottom, transparent 50%, rgba(123, 209, 250, 0.08) 50%)',
          backgroundSize: '100% 4px',
        }}
      />

      <aside className="fixed left-0 top-16 z-40 hidden h-[calc(100vh-64px)] w-64 flex-col border-r border-sky-400/10 bg-slate-950/60 px-4 py-6 backdrop-blur-2xl lg:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="h-10 w-10 overflow-hidden rounded-full border border-sky-400/30">
            <img src={commander} alt="Commander" className="h-full w-full object-cover" />
          </div>
          <div>
            <p className="font-headline text-xs uppercase tracking-[0.18em] text-sky-300">Orbital Observer</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Command Center</p>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                  isActive
                    ? 'border-r-2 border-sky-300 bg-sky-400/10 font-medium text-sky-200'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              <span className="font-headline text-xs uppercase tracking-[0.15em]">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto px-2">
          <button
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#7bd1fa] px-4 py-3 font-headline text-xs font-bold uppercase tracking-[0.16em] text-[#003a53] transition hover:brightness-110"
          >
            <ChartColumnIncreasing className="h-4 w-4" />
            Deploy Analysis
          </button>
          <div className="mt-4 border-t border-sky-400/10 pt-4 text-[11px] uppercase tracking-[0.13em] text-slate-400">
            <p className="truncate">{user?.name ?? user?.email ?? 'Administrator'}</p>
            <p className="mt-1 text-[10px] text-slate-500">Role: {user?.role ?? 'admin'}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-xs uppercase tracking-[0.12em] text-slate-300 transition hover:bg-white/5"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="relative z-20 min-w-0 flex-1 lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-sky-400/10 bg-slate-950/45 px-4 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-5">
            <div>
              <p className="font-headline text-lg font-bold uppercase tracking-[0.08em] text-sky-300">Star Assurance</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Management Dashboard</p>
            </div>
            <div className="hidden h-4 w-px bg-sky-400/20 md:block" />
            <p className="hidden text-[10px] uppercase tracking-[0.18em] text-sky-300/80 md:block">Satellite Link: Optimal</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-[10px] uppercase tracking-[0.15em] text-sky-200 md:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#81ecff]" />
              Live Sync
            </div>
            <button className="rounded-md p-2 text-slate-400 transition hover:bg-white/5 hover:text-sky-200">
              <Bell className="h-4 w-4" />
            </button>
            <div className="hidden items-center gap-2 text-xs text-slate-300 md:flex">
              <ShieldCheck className="h-4 w-4 text-sky-300" />
              {user?.name ?? user?.email ?? 'Administrator'}
            </div>
            <span className="text-xs uppercase tracking-[0.13em] text-slate-400">{time}</span>
          </div>
        </header>

        <main className="relative z-20 p-4 pb-24 md:p-8 md:pb-24">
          <Outlet />
        </main>

        <footer className="pointer-events-none fixed bottom-4 left-4 right-4 z-30 lg:left-[19rem]">
          <div className="pointer-events-auto mx-auto flex h-16 max-w-6xl items-center gap-6 rounded-xl border border-sky-400/10 bg-slate-950/60 px-6 backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <button className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7bd1fa] text-[#003a53]">
                <User className="h-4 w-4" />
              </button>
              <div>
                <p className="font-headline text-[10px] uppercase tracking-[0.15em] text-sky-300">Temporal Feed</p>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate-200">UTC {time}</p>
              </div>
            </div>
            <div className="relative h-6 flex-1">
              <div className="absolute inset-0 rounded-full bg-sky-400/5" />
              <div className="absolute left-3/4 h-full w-[2px] bg-[#7bd1fa] shadow-[0_0_10px_#7bd1fa]">
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] font-headline font-bold uppercase tracking-[0.13em] text-sky-300">
                  Now
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded border border-slate-700 px-3 py-1 text-[10px] uppercase tracking-[0.12em] text-slate-300 hover:bg-white/5"
            >
              Logout
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
