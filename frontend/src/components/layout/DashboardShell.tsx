'use client';

import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BrandLogo from '@/components/ui/BrandLogo';
import { CloseIcon, ExternalLinkIcon, LogOutIcon, MenuIcon } from '@/components/ui/Icons';

export interface DashboardNavItem {
  href: string;
  label: string;
  shortLabel?: string;
  icon: ReactNode;
  exact?: boolean;
}

export interface DashboardShellProps {
  title: string;
  subtitle?: string;
  portalLabel: string;
  portalTone?: 'brand' | 'admin';
  navItems: DashboardNavItem[];
  bottomNavItems?: DashboardNavItem[];
  headerActions?: ReactNode;
  children: ReactNode;
}

function isRouteActive(pathname: string, item: DashboardNavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function DashboardShell({
  title,
  subtitle,
  portalLabel,
  portalTone = 'brand',
  navItems,
  bottomNavItems,
  headerActions,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, user, signOut } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  async function handleSignOut() {
    await signOut();
    router.push('/');
  }

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim()
    : (user?.email ?? 'Account');
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface">
      {/* Sidebar header */}
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <BrandLogo href="/" size="sm" />
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas hover:text-ink lg:hidden"
        >
          <CloseIcon size={18} />
        </button>
      </div>

      {/* Portal indicator */}
      <div className="px-5 pt-4 pb-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
            portalTone === 'admin'
              ? 'bg-ink text-white'
              : 'bg-brand-light text-brand border border-brand-border'
          }`}
        >
          {portalLabel}
        </span>
      </div>

      {/* Primary navigation */}
      <nav aria-label={`${portalLabel} navigation`} className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {navItems.map((item) => {
          const active = isRouteActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-[42px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? 'bg-brand-light text-brand font-semibold'
                  : 'text-ink-secondary hover:bg-canvas hover:text-ink'
              }`}
            >
              <span className={active ? 'text-brand' : 'text-ink-muted'}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar footer */}
      <div className="border-t border-line p-3 space-y-2">
        <Link
          href="/"
          className="flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-canvas hover:text-ink transition-colors"
        >
          <ExternalLinkIcon size={15} className="text-ink-muted" />
          <span>View Public Marketplace</span>
        </Link>

        <div className="flex items-center gap-3 rounded-xl bg-canvas px-3 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
            {initials || 'HN'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink">{displayName}</p>
            <p className="truncate text-[11px] text-ink-muted">
              {profile?.role === 'admin'
                ? 'Administrator'
                : profile?.role === 'artisan'
                  ? 'Account · Service Provider'
                  : 'HandyNG Account'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-lg p-1.5 text-ink-muted hover:bg-surface hover:text-status-error transition-colors"
          >
            <LogOutIcon size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  const hasBottomNav = Boolean(bottomNavItems && bottomNavItems.length > 0);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-line">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-ink/45"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] border-r border-line shadow-elevated">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-line bg-surface">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open dashboard menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-canvas transition-colors lg:hidden"
              >
                <MenuIcon size={20} />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold text-ink sm:text-lg">{title}</h1>
                {subtitle && (
                  <p className="hidden truncate text-xs text-ink-muted sm:block">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {headerActions}
              <button
                type="button"
                onClick={handleSignOut}
                className="hidden sm:inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-canvas hover:text-ink transition-colors lg:hidden"
              >
                <LogOutIcon size={14} />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className={`flex-1 px-4 py-6 sm:px-6 lg:py-8 ${hasBottomNav ? 'pb-24 lg:pb-8' : ''}`}>
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Mobile bottom navigation bar */}
      {hasBottomNav && bottomNavItems && (
        <nav
          aria-label="Mobile quick navigation"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface lg:hidden"
        >
          <div className="mx-auto flex max-w-lg items-center justify-around px-1 py-1.5">
            {bottomNavItems.map((item) => {
              const active = isRouteActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-medium transition-colors ${
                    active ? 'text-brand font-semibold' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <span className={active ? 'text-brand' : 'text-ink-muted'}>{item.icon}</span>
                  <span className="truncate">{item.shortLabel ?? item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
