'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import {
  BellIcon,
  BriefcaseIcon,
  ClipboardIcon,
  CreditCardIcon,
  GridIcon,
  HomeIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@/components/ui/Icons';

const ARTISAN_SIDEBAR_NAV: DashboardNavItem[] = [
  {
    href: '/artisan/dashboard',
    label: 'Overview',
    shortLabel: 'Home',
    icon: <HomeIcon size={17} />,
    exact: true,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/requests',
    label: 'Requests',
    shortLabel: 'Requests',
    icon: <ClipboardIcon size={17} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/services',
    label: 'My Services',
    shortLabel: 'Services',
    icon: <BriefcaseIcon size={17} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/subscription',
    label: 'Subscriptions & Visibility',
    shortLabel: 'Plan',
    icon: <CreditCardIcon size={17} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/verification',
    label: 'Verification',
    shortLabel: 'Verify',
    icon: <ShieldCheckIcon size={17} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/profile',
    label: 'Profile & Portfolio',
    shortLabel: 'Profile',
    icon: <UserIcon size={17} />,
    section: 'Provider Studio',
  },
  {
    href: '/artisan/notifications',
    label: 'Notifications',
    shortLabel: 'Alerts',
    icon: <BellIcon size={17} />,
    section: 'Provider Studio',
  },
  {
    href: '/dashboard',
    label: 'Account Hub',
    shortLabel: 'Account',
    icon: <GridIcon size={17} />,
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
      className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
    >
      Manage Services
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
      navItems={ARTISAN_SIDEBAR_NAV}
      bottomNavItems={ARTISAN_BOTTOM_NAV}
      headerActions={headerActions ?? defaultAction}
    >
      {children}
    </DashboardShell>
  );
}
