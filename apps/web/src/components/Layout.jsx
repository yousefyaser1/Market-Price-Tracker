import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth.store.js';

const linkCls = ({ isActive }) =>
  'px-3 py-2 rounded-lg text-sm font-medium ' +
  (isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100');

export default function Layout() {
  const user   = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const nav    = useNavigate();

  function onLogout() {
    logout();
    nav('/login');
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <span className="text-brand-700 font-bold text-lg">🌱 MPT</span>
          <nav className="flex gap-1 ml-2">
            <NavLink to="/"        end className={linkCls}>Dashboard</NavLink>
            <NavLink to="/prices"     className={linkCls}>Prices</NavLink>
            <NavLink to="/trends"     className={linkCls}>Trends</NavLink>
            <NavLink to="/alerts"     className={linkCls}>Alerts</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-slate-600 hidden sm:inline">{user?.name}</span>
            <button onClick={onLogout} className="btn-ghost text-sm">Logout</button>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="text-center text-xs text-slate-400 py-4">
        Market Price Tracker · CSE5531 · MSA University
      </footer>
    </div>
  );
}
