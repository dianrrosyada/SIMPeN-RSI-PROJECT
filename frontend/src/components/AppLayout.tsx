import { useState, type ReactNode } from 'react';
import { useAuth } from '../context/authContext';
import { menuFor } from '../lib/menu';
import { roleLabels } from '../lib/permissions';
import type { Route } from '../lib/router';
import Icon from './Icon';
import Link from './Link';

interface AppLayoutProps {
  route: Route;
  children: ReactNode;
}

/** Kerangka halaman setelah login: menu samping ungu tua + area konten. */
export default function AppLayout({ route, children }: AppLayoutProps) {
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  if (!user) return null;
  const items = menuFor(user);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  const nav = (
    <nav aria-label="Menu utama" className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-3">
      {items.map((item) => {
        const active = item.activeOn.includes(route.name);
        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={active ? 'page' : undefined}
            onClick={() => setDrawerOpen(false)}
            className={`rounded-control px-4 py-3 text-[0.95rem] transition ${
              active
                ? 'bg-primary font-bold text-white'
                : 'text-sidebar-text/85 hover:bg-white/8 hover:text-white'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const brand = (
    <div className="px-7 pt-7 pb-6">
      <p className="text-2xl font-black tracking-tight text-white">SIMPeN</p>
      <p className="mt-1 text-sm text-sidebar-text/80">Masuk sebagai {roleLabels[user.peran]}</p>
    </div>
  );

  const logoutButton = (
    <div className="border-t border-white/10 px-3 py-3">
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="flex w-full items-center gap-3 rounded-control px-4 py-3 text-left text-[0.95rem] text-sidebar-text/85 transition hover:bg-white/8 hover:text-white disabled:opacity-60"
      >
        <Icon name="logout" size={17} />
        {loggingOut ? 'Keluar…' : 'Keluar'}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-control focus:bg-surface focus:px-4 focus:py-2 focus:font-bold"
      >
        Lewati ke konten
      </a>

      {/* Desktop: menu samping tetap */}
      <aside className="hidden w-[18.5rem] shrink-0 bg-sidebar lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        {brand}
        {nav}
        {logoutButton}
      </aside>

      {/* Ponsel/tablet: bilah atas + laci menu */}
      <div className="sticky top-0 z-30 flex items-center justify-between bg-sidebar px-4 py-3 lg:hidden">
        <div>
          <p className="text-lg font-black text-white">SIMPeN</p>
          <p className="text-xs text-sidebar-text/80">{roleLabels[user.peran]}</p>
        </div>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="rounded-control p-2 text-white hover:bg-white/10"
          aria-label="Buka menu"
          aria-expanded={drawerOpen}
        >
          <Icon name="menu" size={22} />
        </button>
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-sidebar/60" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 flex w-[min(18.5rem,85vw)] flex-col bg-sidebar shadow-dialog">
            <div className="flex items-start justify-between pr-3">
              {brand}
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="mt-6 rounded-control p-2 text-white hover:bg-white/10"
                aria-label="Tutup menu"
              >
                <Icon name="close" size={22} />
              </button>
            </div>
            {nav}
            {logoutButton}
          </aside>
        </div>
      ) : null}

      <main id="konten" className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-9 lg:px-11">
        <div className="mx-auto w-full max-w-[90rem]">{children}</div>
      </main>
    </div>
  );
}
