import { NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Car, Gauge, History, LogOut, MapPinned, Radio, ShieldCheck, Ticket } from "lucide-react";
import { useStore } from "../store";

const NAV = {
  student: [["/", "Pick ride", MapPinned], ["/trip", "Live trip", Radio], ["/rides", "My rides", History], ["/pass", "Party pass", Ticket]],
  driver: [["/driver", "Cockpit", Gauge], ["/driver/history", "Past drives", History]],
  admin: [["/admin", "Dispatch", ShieldCheck]],
};

export default function Layout() {
  const { user, signOut } = useStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  if (!user) return <Navigate to="/login" replace />;
  const items = NAV[user.role];
  const out = () => { signOut(); navigate("/login"); };

  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink/8 bg-panel/90 p-4 lg:flex">
        <Brand />
        <div className="stripe my-5 rounded-full" />
        <nav className="space-y-2">
          {items.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `group flex items-center gap-3 rounded-2xl border px-4 py-3 font-sign text-sm tracking-wider uppercase transition ${isActive ? "border-amber/50 bg-amber/12 text-amber shadow-lg shadow-amber/10" : "border-transparent text-muted hover:bg-ink/5 hover:text-ink"}`}>
              <Icon size={19} className="transition group-hover:scale-125 group-hover:-rotate-6" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl border border-ink/10 bg-ink/3 p-3">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="flex items-center gap-1 text-xs text-teal"><ShieldCheck size={13} /><span className="capitalize">{user.role}</span> · demo</p>
          <button onClick={out} className="btn btn-ghost mt-3 w-full !py-2"><LogOut size={15} />Sign out</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 pb-24 lg:pb-0">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-ink/8 bg-asphalt/85 px-4 py-3 backdrop-blur lg:hidden">
          <Brand />
          <button onClick={out} aria-label="Sign out" className="rounded-full border border-ink/10 p-2.5"><LogOut size={17} /></button>
        </header>
        <main key={pathname} className="fade mx-auto max-w-6xl p-4 md:p-8"><Outlet /></main>
      </div>

      {items.length > 1 && (
        <nav className="fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-full border border-ink/12 bg-raised/95 p-1.5 shadow-2xl backdrop-blur lg:hidden">
          {items.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium transition ${isActive ? "bg-amber text-white" : "text-muted"}`}><Icon size={18} />{label}</NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}

export function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-chrome/70 bg-raised text-amber shadow-md"><Car size={20} /></span>
      <span><span className="neon block font-display text-2xl leading-none tracking-wider text-amber">Campus Drivers</span><span className="block text-[10px] tracking-[0.3em] text-muted uppercase">Vintage Cruisers</span></span>
    </div>
  );
}
