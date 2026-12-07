'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import { useAuth } from '@/contexts/AuthContext';
import {
  BriefcaseIcon,
  ClipboardIcon,
  GridIcon,
  HomeIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  UserIcon,
} from '@/components/ui/Icons';

const BASE_NAV: DashboardNavItem[] = [
  {
    href: '/dashboard',
    label: 'Account Overview',
    shortLabel: 'Home',
    icon: <HomeIcon size={18} />,
    exact: true,
  },
  {
    href: '/artisans',
    label: 'Find Artisans',
    shortLabel: 'Find',
    icon: <SearchIcon size={18} />,
  },
  {
    href: '/dashboard/requests',
    label: 'My Requests',
    shortLabel: 'Requests',
    icon: <ClipboardIcon size={18} />,
  },
  {
    href: '/dashboard/reviews',
    label: 'My Reviews',
    shortLabel: 'Reviews',
    icon: <StarIcon size={18} />,
  },
  {
    href: '/dashboard/capabilities',
    label: 'Capabilities',
    shortLabel: 'Access',
    icon: <GridIcon size={18} />,
  },
  {
    href: '/dashboard/profile',
    label: 'My Profile',
    shortLabel: 'Profile',
    icon: <UserIcon size={18} />,
  },
];

const BOTTOM_NAV: DashboardNavItem[] = [
  BASE_NAV[0],
  BASE_NAV[1],
  BASE_NAV[2],
  BASE_NAV[4],
  BASE_NAV[5],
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

  const navItems: DashboardNavItem[] = [...BASE_NAV];

  if (capabilities.includes('offer_services')) {
    navItems.push({
      href: '/artisan/dashboard',
      label: 'Service Provider Portal',
      shortLabel: 'Provider',
      icon: <BriefcaseIcon size={18} />,
    });
  }

  if (profile?.role === 'admin') {
    navItems.push({
      href: '/admin',
      label: 'Admin Console',
      shortLabel: 'Admin',
      icon: <ShieldCheckIcon size={18} />,
    });
  }

  const defaultAction = (
    <Link
      href="/artisans"
      className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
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
      navItems={navItems}
      bottomNavItems={BOTTOM_NAV}
      headerActions={headerActions ?? defaultAction}
    >
      {children}
    </DashboardShell>
  );
}
