'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import {
  BriefcaseIcon,
  ClipboardIcon,
  HomeIcon,
  ShieldCheckIcon,
  UserIcon,
} from '@/components/ui/Icons';

const ARTISAN_NAV: DashboardNavItem[] = [
  {
    href: '/artisan/dashboard',
    label: 'Overview',
    shortLabel: 'Home',
    icon: <HomeIcon size={18} />,
    exact: true,
  },
  {
    href: '/artisan/requests',
    label: 'Service Requests',
    shortLabel: 'Requests',
    icon: <ClipboardIcon size={18} />,
  },
  {
    href: '/artisan/services',
    label: 'My Services',
    shortLabel: 'Services',
    icon: <BriefcaseIcon size={18} />,
  },
  {
    href: '/artisan/verification',
    label: 'Verification',
    shortLabel: 'Verify',
    icon: <ShieldCheckIcon size={18} />,
  },
  {
    href: '/artisan/profile',
    label: 'Business Profile',
    shortLabel: 'Profile',
    icon: <UserIcon size={18} />,
  },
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

  return (
    <DashboardShell
      title={title}
      subtitle={subtitle}
      portalLabel="Artisan Portal"
      portalTone="brand"
      navItems={ARTISAN_NAV}
      bottomNavItems={ARTISAN_NAV}
      headerActions={headerActions ?? defaultAction}
    >
      {children}
    </DashboardShell>
  );
}
