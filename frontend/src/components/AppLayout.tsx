import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import { buttonClass } from '../lib/buttonClass.ts';
import { formatRole, initials } from '../lib/format.ts';
import type { UserRole } from '../types/api.ts';
import { Spinner } from './ui.tsx';

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

function navItemsFor(role?: UserRole): NavItem[] {
  const items: NavItem[] = [{ to: '/', label: 'Warung', end: true }];

  if (role === 'customer') {
    items.push({ to: '/reviews', label: 'Ulasan Saya' });
  } else if (role === 'owner') {
    items.push({ to: '/owner', label: 'Kelola' });
  } else if (role === 'admin') {
    items.push(
      { to: '/admin/kelola', label: 'Kelola' },
      { to: '/admin/pengguna', label: 'Pengguna' },
      { to: '/admin/laporan', label: 'Laporan' },
      { to: '/admin/audit', label: 'Audit' },
    );
  }

  return items;
}

function navClass({ isActive }: { isActive: boolean }): string {
  return `inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-sm font-semibold transition ${
    isActive
      ? 'bg-primary/15 text-primary'
      : 'text-text-muted hover:bg-surface-muted hover:text-text'
  }`;
}

function PrimaryNav({
  role,
  className,
  label,
}: {
  role?: UserRole;
  className: string;
  label: string;
}) {
  return (
    <nav className={className} aria-label={label}>
      {navItemsFor(role).map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}

export function AppLayout() {
  const { user, isReady, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout(): Promise<void> {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/');
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-page text-text">
      <header className="sticky top-0 z-40 border-b border-border bg-page/90 backdrop-blur">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="flex min-h-[3.25rem] items-center gap-5 py-2">
            <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Maem, ke beranda">
              <span className="text-2xl leading-none" aria-hidden="true">
                🍜
              </span>
              <span className="font-heading text-base font-extrabold">Maem</span>
            </Link>

            <PrimaryNav
              role={user?.role}
              className="hidden flex-1 items-center gap-1 md:flex"
              label="Navigasi utama"
            />

            <div className="ml-auto flex shrink-0 items-center gap-3">
              {!isReady ? (
                <span
                  className="block h-9 w-28 animate-pulse rounded-full bg-surface-muted"
                  role="status"
                  aria-label="Memeriksa sesi login"
                />
              ) : user ? (
                <>
                  <Link to="/profile" className="flex items-center gap-2.5 rounded-full">
                    <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                      {initials(user.name)}
                    </span>
                    <span className="hidden text-left sm:block">
                      <span className="block max-w-40 truncate text-sm font-bold leading-tight">
                        {user.name}
                      </span>
                      <span className="block text-[11px] leading-tight text-text-muted">
                        {formatRole(user.role)}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    disabled={isLoggingOut}
                    className={buttonClass('secondary', 'h-9')}
                  >
                    {isLoggingOut ? <Spinner /> : null}
                    Keluar
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className={buttonClass('secondary', 'h-9')}>
                    Masuk
                  </Link>
                  <Link to="/register" className={buttonClass('primary', 'h-9')}>
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>

          <PrimaryNav
            role={user?.role}
            className="flex gap-1 overflow-x-auto pb-2 md:hidden"
            label="Navigasi utama seluler"
          />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6">
        <div className="border-t border-border pt-5 text-xs text-text-muted">
          Maem · Review kantin &amp; warung kampus
        </div>
      </footer>
    </div>
  );
}
