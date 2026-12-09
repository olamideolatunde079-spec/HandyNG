'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import BrandLogo from '@/components/ui/BrandLogo';
import InitialsAvatar from '@/components/ui/InitialsAvatar';
import DropdownMenu, { DropdownItem } from '@/components/ui/DropdownMenu';
import {
  BellIcon,
  ChevronDownIcon,
  CloseIcon,
  ExternalLinkIcon,
  GridIcon,
  LogOutIcon,
  MenuIcon,
  PanelLeftIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@/components/ui/Icons';

export interface DashboardNavItem {
  href: string;
  label: string;
  shortLabel?: string;
  icon: ReactNode;
  exact?: boolean;
  section?: string;
}

export interface DashboardNotification {
  id: string;
  title: string;
  description: string;
  href?: string;
  time?: string;
}

export interface DashboardShellProps {
  title: string;
  subtitle?: string;
  portalLabel: string;
  portalTone?: 'brand' | 'admin';
  navItems: DashboardNavItem[];
  bottomNavItems?: DashboardNavItem[];
  headerActions?: ReactNode;
  notifications?: DashboardNotification[];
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
  notifications = [],
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, user, signOut } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDrawerOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen && !notifOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setNotifOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, notifOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    function onClickOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [notifOpen]);

  async function handleSignOut() {
    await signOut();
    router.push(portalTone === 'admin' ? '/admin/login' : '/');
  }

  const displayName = profile
    ? `${profile.first_name} ${profile.last_name}`.trim()
    : (user?.email ?? 'Account');

  const roleLabel =
    profile?.role === 'admin'
      ? 'Administrator'
      : profile?.role === 'artisan'
        ? 'Account · Service Provider'
        : 'HandyNG Account';

  const accountMenuItems: DropdownItem[] =
    portalTone === 'admin'
      ? [
          {
            label: 'Admin Overview',
            icon: <ShieldCheckIcon size={15} />,
            onClick: () => router.push('/admin'),
          },
          {
            label: 'Platform Settings',
            icon: <GridIcon size={15} />,
            onClick: () => router.push('/admin/settings'),
          },
          {
            label: 'Public Marketplace',
            icon: <ExternalLinkIcon size={15} />,
            onClick: () => router.push('/'),
          },
          {
            label: 'Sign out',
            icon: <LogOutIcon size={15} />,
            onClick: () => void handleSignOut(),
            destructive: true,
          },
        ]
      : [
          {
            label: 'Account Overview',
            icon: <GridIcon size={15} />,
            onClick: () => router.push('/dashboard'),
          },
          {
            label: 'My Profile',
            icon: <UserIcon size={15} />,
            onClick: () => router.push('/dashboard/profile'),
          },
          {
            label: 'Capabilities',
            icon: <ShieldCheckIcon size={15} />,
            onClick: () => router.push('/dashboard/capabilities'),
          },
          {
            label: 'Public Marketplace',
            icon: <ExternalLinkIcon size={15} />,
            onClick: () => router.push('/'),
          },
          {
            label: 'Sign out',
            icon: <LogOutIcon size={15} />,
            onClick: () => void handleSignOut(),
            destructive: true,
          },
        ];

  const groupedSections = navItems.reduce<Array<{ section?: string; items: DashboardNavItem[] }>>(
    (acc, item) => {
      const last = acc[acc.length - 1];
      if (last && last.section === item.section) {
        last.items.push(item);
      } else {
        acc.push({ section: item.section, items: [item] });
      }
      return acc;
    },
    []
  );

  function renderSidebarContent(isMobileDrawer: boolean) {
    const isMini = collapsed && !isMobileDrawer;

    return (
      <div className="flex h-full flex-col bg-surface">
        {/* Sidebar header */}
        <div
          className={`flex items-center border-b border-line py-3.5 ${
            isMini ? 'justify-center px-2' : 'justify-between px-5'
          }`}
        >
          {isMini ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink hover:bg-brand-light hover:text-brand transition-colors"
            >
              <PanelLeftIcon size={18} />
            </button>
          ) : (
            <>
              <BrandLogo href="/" size="sm" />
              {isMobileDrawer ? (
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas hover:text-ink"
                >
                  <CloseIcon size={18} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                  className="hidden lg:inline-flex rounded-lg p-1.5 text-ink-muted hover:bg-canvas hover:text-ink transition-colors"
                >
                  <PanelLeftIcon size={17} />
                </button>
              )}
            </>
          )}
        </div>

        {/* Portal indicator */}
        {!isMini && (
          <div className="px-5 pt-4 pb-1">
            <span
              className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                portalTone === 'admin'
                  ? 'bg-ink text-white'
                  : 'bg-brand-light text-brand border border-brand-border'
              }`}
            >
              {portalLabel}
            </span>
          </div>
        )}

        {/* Primary navigation */}
        <nav
          aria-label={`${portalLabel} navigation`}
          className="flex-1 space-y-4 overflow-y-auto px-3 py-3"
        >
          {groupedSections.map((group, gIdx) => (
            <div key={group.section ?? `group-${gIdx}`} className="space-y-1">
              {group.section && !isMini && (
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  {group.section}
                </p>
              )}
              {group.items.map((item) => {
                const active = isRouteActive(pathname, item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isMini ? item.label : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[42px] items-center rounded-xl transition-colors ${
                      isMini ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
                    } text-sm font-medium ${
                      active
                        ? 'bg-brand-light text-brand font-semibold'
                        : 'text-ink-secondary hover:bg-canvas hover:text-ink'
                    }`}
                  >
                    <span className={active ? 'text-brand' : 'text-ink-muted'}>{item.icon}</span>
                    {!isMini && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar footer */}
        <div className="border-t border-line p-3 space-y-2">
          {!isMini && (
            <Link
              href="/"
              className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-ink-secondary hover:bg-canvas hover:text-ink transition-colors"
            >
              <ExternalLinkIcon size={15} className="text-ink-muted" />
              <span className="truncate">View Public Marketplace</span>
            </Link>
          )}

          <div
            className={`flex items-center rounded-xl bg-canvas py-2.5 ${
              isMini ? 'justify-center px-1.5' : 'gap-3 px-3'
            }`}
          >
            <InitialsAvatar
              name={displayName}
              size="sm"
              tone={portalTone === 'admin' ? 'admin' : 'brand'}
            />
            {!isMini && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink">{displayName}</p>
                  <p className="truncate text-[11px] text-ink-muted">{roleLabel}</p>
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
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const hasBottomNav = Boolean(bottomNavItems && bottomNavItems.length > 0);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop fixed sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col lg:border-r lg:border-line transition-all duration-150 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        {renderSidebarContent(false)}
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
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-150 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-line bg-surface">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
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

            <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
              {headerActions && <div className="hidden sm:flex items-center gap-2">{headerActions}</div>}

              {/* Notification entry point */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:bg-canvas hover:text-ink transition-colors"
                >
                  <BellIcon size={18} />
                  {notifications.length > 0 && (
                    <span className="sr-only">{notifications.length} notifications</span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    role="region"
                    aria-label="Notifications"
                    className="absolute right-0 z-40 mt-2 w-72 sm:w-80 rounded-2xl border border-line bg-surface shadow-elevated overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-line px-4 py-3">
                      <p className="text-sm font-semibold text-ink">Notifications</p>
                      <span className="text-xs text-ink-muted tabular-nums">
                        {notifications.length}
                      </span>
                    </div>
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center">
                        <p className="text-sm font-medium text-ink">No new notifications</p>
                        <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                          Updates on requests, verification, and account actions appear here when
                          connected.
                        </p>
                      </div>
                    ) : (
                      <ul className="max-h-72 divide-y divide-line overflow-y-auto">
                        {notifications.map((n) => (
                          <li key={n.id}>
                            {n.href ? (
                              <Link
                                href={n.href}
                                onClick={() => setNotifOpen(false)}
                                className="block px-4 py-3 hover:bg-canvas transition-colors"
                              >
                                <p className="text-xs font-semibold text-ink">{n.title}</p>
                                <p className="mt-0.5 text-xs text-ink-secondary leading-relaxed">
                                  {n.description}
                                </p>
                              </Link>
                            ) : (
                              <div className="px-4 py-3">
                                <p className="text-xs font-semibold text-ink">{n.title}</p>
                                <p className="mt-0.5 text-xs text-ink-secondary leading-relaxed">
                                  {n.description}
                                </p>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Account menu */}
              <DropdownMenu
                ariaLabel="Account menu"
                header={
                  <div>
                    <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
                    <p className="truncate text-xs text-ink-muted">{user?.email ?? roleLabel}</p>
                  </div>
                }
                items={accountMenuItems}
                trigger={
                  <button
                    type="button"
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface pl-1.5 pr-2.5 text-xs font-medium text-ink hover:bg-canvas transition-colors"
                  >
                    <InitialsAvatar
                      name={displayName}
                      size="xs"
                      tone={portalTone === 'admin' ? 'admin' : 'brand'}
                    />
                    <span className="hidden md:inline max-w-[110px] truncate font-semibold">
                      {profile?.first_name ?? 'Account'}
                    </span>
                    <ChevronDownIcon size={14} className="text-ink-muted" />
                  </button>
                }
              />
            </div>
          </div>

          {headerActions && (
            <div className="flex items-center justify-end gap-2 border-t border-line px-4 py-2 sm:hidden">
              {headerActions}
            </div>
          )}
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
