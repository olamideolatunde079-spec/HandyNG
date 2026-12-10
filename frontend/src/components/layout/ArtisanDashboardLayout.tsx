'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import {
  BanknoteIcon,
  BellIcon,
  BriefcaseIcon,
  ClipboardIcon,
  GridIcon,
  HomeIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@/components/ui/Icons';

const ARTISAN_SIDEBAR_NAV: DashboardNavItem[] = [
  {
    href: '/artisan/dashboard',
    label: 'Provider Overview',
    shortLabel: 'Home',
    icon: <HomeIcon size={18} />,
    exact: true,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/requests',
    label: 'Incoming Requests',
    shortLabel: 'Requests',
    icon: <ClipboardIcon size={18} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/services',
    label: 'My Services',
    shortLabel: 'Services',
    icon: <BriefcaseIcon size={18} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/earnings',
    label: 'Earnings & Payouts',
    shortLabel: 'Earnings',
    icon: <BanknoteIcon size={18} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/verification',
    label: 'Verification',
    shortLabel: 'Verify',
    icon: <ShieldCheckIcon size={18} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/profile',
    label: 'Provider Profile & Portfolio',
    shortLabel: 'Profile',
    icon: <UserIcon size={18} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/notifications',
    label: 'Notifications',
    shortLabel: 'Alerts',
    icon: <BellIcon size={18} />,
    section: 'Provider Studio',
  },
  {
    href: '/dashboard',
    label: 'Account Hub',
    shortLabel: 'Account',
    icon: <GridIcon size={18} />,
    exact: true,
    section: 'Switch Workspace',
  },
];

const ARTISAN_BOTTOM_NAV: DashboardNavItem[] = [
  ARTISAN_SIDEBAR_NAV[0],
  ARTISAN_SIDEBAR_NAV[1],
  ARTISAN_SIDEBAR_NAV[2],
  ARTISAN_SIDEBAR_NAV[3],
  ARTISAN_SIDEBAR_NAV[5],
];

export interface ArtisanDashboardLayoutProps {
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export default function ArtisanDashboardLayout({
  title,
  subtitle,
  headerActions,
  children,
}: ArtisanDashboardLayoutProps) {
  const defaultAction = (
    <Link
      href="/artisan/services"
      className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
    >
      Manage Services
    </Link>
  );

  const workspaceSwitcher = (
    <Link
      href="/dashboard"
      className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink hover:border-brand-border hover:text-brand transition-colors"
    >
      <span>Switch to Account Hub</span>
      <span>&rarr;</span>
    </Link>
  );

  return (
    <DashboardShell
      title={title}
      subtitle={subtitle}
      portalLabel="Provider Studio"
      portalTone="brand"
      notificationScope="provider"
      notificationsHref="/artisan/notifications"
      workspaceSwitcher={workspaceSwitcher}
      navItems={ARTISAN_SIDEBAR_NAV}
      bottomNavItems={ARTISAN_BOTTOM_NAV}
      headerActions={headerActions ?? defaultAction}
    >
      {children}
    </DashboardShell>
  );
}
