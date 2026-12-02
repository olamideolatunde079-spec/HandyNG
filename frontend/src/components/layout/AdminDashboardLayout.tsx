'use client';

import { ReactNode } from 'react';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import { GridIcon, ShieldCheckIcon, UsersIcon } from '@/components/ui/Icons';

const ADMIN_NAV: DashboardNavItem[] = [
  {
    href: '/admin/verification',
    label: 'Verification Queue',
    shortLabel: 'Verify',
    icon: <ShieldCheckIcon size={18} />,
  },
  {
    href: '/artisans',
    label: 'Artisan Directory',
    shortLabel: 'Artisans',
    icon: <UsersIcon size={18} />,
  },
  {
    href: '/services',
    label: 'Service Categories',
    shortLabel: 'Categories',
    icon: <GridIcon size={18} />,
  },
];

export interface AdminDashboardLayoutProps {
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export default function AdminDashboardLayout({
  title,
  subtitle,
  headerActions,
  children,
}: AdminDashboardLayoutProps) {
  return (
    <DashboardShell
      title={title}
      subtitle={subtitle}
      portalLabel="Admin Console"
      portalTone="admin"
      navItems={ADMIN_NAV}
      headerActions={headerActions}
    >
      {children}
    </DashboardShell>
  );
}
