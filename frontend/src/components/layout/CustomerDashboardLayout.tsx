'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import { useAuth } from '@/contexts/AuthContext';
import {
  BellIcon,
  BriefcaseIcon,
  BuildingIcon,
  ClipboardIcon,
  CreditCardIcon,
  GridIcon,
  HomeIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';

const CORE_NAV: DashboardNavItem[] = [
  {
    href: '/dashboard',
    label: 'Account Overview',
    shortLabel: 'Home',
    icon: <HomeIcon size={18} />,
    exact: true,
    section: 'Workspace',
  },
  {
    href: '/artisans',
    label: 'Find Artisans',
    shortLabel: 'Find',
    icon: <SearchIcon size={18} />,
    section: 'Workspace',
  },
  {
    href: '/dashboard/requests',
    label: 'My Requests',
    shortLabel: 'Requests',
    icon: <ClipboardIcon size={18} />,
    section: 'Workspace',
  },
  {
    href: '/dashboard/payments',
    label: 'Payments & Receipts',
    shortLabel: 'Payments',
    icon: <CreditCardIcon size={18} />,
    section: 'Workspace',
  },
  {
    href: '/dashboard/reviews',
    label: 'My Reviews',
    shortLabel: 'Reviews',
    icon: <StarIcon size={18} />,
    section: 'Workspace',
  },
  {
    href: '/dashboard/jobs',
    label: 'Employment',
    shortLabel: 'Jobs',
    icon: <BriefcaseIcon size={18} />,
    section: 'Opportunities',
  },
  {
    href: '/dashboard/hire',
    label: 'Hire Workers',
    shortLabel: 'Hire',
    icon: <UsersIcon size={18} />,
    section: 'Opportunities',
  },
  {
    href: '/dashboard/business',
    label: 'Business & Ads',
    shortLabel: 'Business',
    icon: <BuildingIcon size={18} />,
    section: 'Opportunities',
  },
  {
    href: '/dashboard/capabilities',
    label: 'Capabilities',
    shortLabel: 'Access',
    icon: <GridIcon size={18} />,
    section: 'Account',
  },
  {
    href: '/dashboard/notifications',
    label: 'Notifications',
    shortLabel: 'Alerts',
    icon: <BellIcon size={18} />,
    section: 'Account',
  },
  {
    href: '/dashboard/profile',
    label: 'My Profile',
    shortLabel: 'Profile',
    icon: <UserIcon size={18} />,
    section: 'Account',
  },
];

const BOTTOM_NAV: DashboardNavItem[] = [
  CORE_NAV[0],
  CORE_NAV[1],
  CORE_NAV[2],
  CORE_NAV[3],
  CORE_NAV[10],
];

export interface CustomerDashboardLayoutProps {
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export default function CustomerDashboardLayout({
  title,
  subtitle,
  headerActions,
  children,
}: CustomerDashboardLayoutProps) {
  const { capabilities, profile } = useAuth();

  const navItems: DashboardNavItem[] = [...CORE_NAV];
  const hasProviderAccess = capabilities.includes('offer_services') || profile?.role === 'artisan';

  if (hasProviderAccess) {
    navItems.push({
      href: '/artisan/dashboard',
      label: 'Provider Studio',
      shortLabel: 'Provider',
      icon: <WrenchIcon size={18} />,
      section: 'Provider Mode',
    });
  }

  if (profile?.role === 'admin') {
    navItems.push({
      href: '/admin',
      label: 'Admin Console',
      shortLabel: 'Admin',
      icon: <ShieldCheckIcon size={18} />,
      section: 'Administration',
    });
  }

  const workspaceSwitcher = hasProviderAccess ? (
    <Link
      href="/artisan/dashboard"
      className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-subtle/60 px-3 py-2 text-xs font-semibold text-brand hover:bg-brand-light transition-colors"
    >
      <span>Switch to Provider Studio</span>
      <span>&rarr;</span>
    </Link>
  ) : undefined;

  const defaultAction = (
    <Link
      href="/artisans"
      className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
    >
      Find an Artisan
    </Link>
  );

  return (
    <DashboardShell
      title={title}
      subtitle={subtitle}
      portalLabel="Account Hub"
      portalTone="brand"
      notificationScope="account"
      notificationsHref="/dashboard/notifications"
      workspaceSwitcher={workspaceSwitcher}
      navItems={navItems}
      bottomNavItems={BOTTOM_NAV}
      headerActions={headerActions ?? defaultAction}
    >
      {children}
    </DashboardShell>
  );
}
