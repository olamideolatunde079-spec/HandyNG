'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import { useAuth } from '@/contexts/AuthContext';
import {
  BriefcaseIcon,
  BuildingIcon,
  ClipboardIcon,
  GridIcon,
  HomeIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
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
  CORE_NAV[4],
  CORE_NAV[8],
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

  if (capabilities.includes('offer_services')) {
    navItems.push({
      href: '/artisan/dashboard',
      label: 'Provider Portal',
      shortLabel: 'Provider',
      icon: <BriefcaseIcon size={18} />,
      section: 'Service Provider',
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
      navItems={navItems}
      bottomNavItems={BOTTOM_NAV}
      headerActions={headerActions ?? defaultAction}
    >
      {children}
    </DashboardShell>
  );
}
