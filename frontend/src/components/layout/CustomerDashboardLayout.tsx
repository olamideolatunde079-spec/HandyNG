'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import {
  ClipboardIcon,
  HomeIcon,
  SearchIcon,
  StarIcon,
  UserIcon,
} from '@/components/ui/Icons';

const CUSTOMER_NAV: DashboardNavItem[] = [
  {
    href: '/dashboard',
    label: 'Overview',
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
    href: '/dashboard/profile',
    label: 'My Profile',
    shortLabel: 'Profile',
    icon: <UserIcon size={18} />,
  },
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
      portalLabel="Customer Portal"
      portalTone="brand"
      navItems={CUSTOMER_NAV}
      bottomNavItems={CUSTOMER_NAV}
      headerActions={headerActions ?? defaultAction}
    >
      {children}
    </DashboardShell>
  );
}
