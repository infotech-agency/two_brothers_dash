import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ChefHat,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShoppingCart,
  Tags,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/features/auth/AuthContext';

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/customers', label: 'Customers', icon: Users },
];

function NavLinks({ onNavigate }) {
  return (
    <nav className="space-y-1">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-brand-600 text-white'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function AdminLayout() {
  const { admin, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col justify-between bg-brand-950 p-4 lg:flex">
        <div>
          <div className="mb-6 flex items-center gap-3 px-1">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-600 text-white">
              <ChefHat size={22} />
            </span>
            <div>
              <p className="text-sm font-bold text-white">Two Brothers</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-brand-300">Kitchen Industry</p>
            </div>
          </div>
          <NavLinks />
        </div>
        <div className="border-t border-white/10 pt-3">
          <p className="px-3 text-xs font-medium text-brand-200">{admin?.name || admin?.email || 'Admin'}</p>
          {admin?.email && admin?.name ? (
            <p className="px-3 text-[11px] text-brand-300">{admin.email}</p>
          ) : null}
          <button
            type="button"
            onClick={signOut}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-brand-950 px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white">
            <ChefHat size={18} />
          </span>
          <p className="text-sm font-bold text-white">2 Brother Admin</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      {mobileOpen ? (
        <div className="fixed inset-x-0 top-[52px] z-40 border-b border-white/10 bg-brand-950 p-3 shadow-lg lg:hidden">
          <NavLinks onNavigate={() => setMobileOpen(false)} />
          <button
            type="button"
            onClick={signOut}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={18} /> Sign out
          </button>
        </div>
      ) : null}

      <main className="px-4 py-6 lg:ml-60 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
