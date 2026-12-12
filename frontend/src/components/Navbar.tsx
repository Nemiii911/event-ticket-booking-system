import { Link, NavLink, useNavigate } from 'react-router-dom';
import { CalendarDays, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-indigo-600">
          <Ticket className="h-6 w-6" />
          <span>EventPulse</span>
        </Link>

        <nav className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <NavLink to="/" end className={linkClass}>
                <CalendarDays className="h-4 w-4" />
                <span>Events</span>
              </NavLink>
              <NavLink to="/bookings" className={linkClass}>
                <Ticket className="h-4 w-4" />
                <span>My Bookings</span>
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={linkClass}>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin</span>
                </NavLink>
              )}
              <div className="ml-2 hidden items-center gap-3 border-l border-slate-200 pl-3 sm:flex">
                <span className="text-xs font-medium text-slate-500">
                  {user?.name} ({user?.role})
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Sign In
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
