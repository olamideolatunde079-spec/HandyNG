'use client';

import { ReactNode } from 'react';
import AdminGuard from '@/components/auth/AdminGuard';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import {
  BriefcaseIcon,
  BuildingIcon,
  ClipboardIcon,
  FileTextIcon,
  FlagIcon,
  GridIcon,
  HomeIcon,
  MegaphoneIcon,
  SettingsIcon,
  ShieldCheckIcon,
  StarIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';

const ADMIN_NAV: DashboardNavItem[] = [
  {
    href: '/admin/dashboard',
    label: 'Overview',
    shortLabel: 'Home',
    icon: <HomeIcon size={18} />,
    section: 'Overview',
  },
  {
    href: '/admin/users',
    label: 'Users',
    shortLabel: 'Users',
    icon: <UsersIcon size={18} />,
    section: 'Directory',
  },
  {
    href: '/admin/artisans',
    label: 'Service Providers',
    shortLabel: 'Providers',
    icon: <WrenchIcon size={18} />,
    section: 'Directory',
  },
  {
    href: '/admin/businesses',
    label: 'Businesses & Stores',
    shortLabel: 'Businesses',
    icon: <BuildingIcon size={18} />,
    section: 'Directory',
  },
  {
    href: '/admin/verification',
    label: 'Verification Queue',
    shortLabel: 'Verify',
    icon: <ShieldCheckIcon size={18} />,
    section: 'Moderation',
  },
  {
    href: '/admin/services',
    label: 'Service Listings',
    shortLabel: 'Services',
    icon: <GridIcon size={18} />,
    section: 'Moderation',
  },
  {
    href: '/admin/requests',
    label: 'Service Requests',
    shortLabel: 'Requests',
    icon: <ClipboardIcon size={18} />,
    section: 'Moderation',
  },
  {
    href: '/admin/reviews',
    label: 'Reviews',
    shortLabel: 'Reviews',
    icon: <StarIcon size={18} />,
    section: 'Moderation',
  },
  {
    href: '/admin/reports',
    label: 'Reports & Disputes',
    shortLabel: 'Reports',
    icon: <FlagIcon size={18} />,
    section: 'Moderation',
  },
  {
    href: '/admin/jobs',
    label: 'Published Jobs',
    shortLabel: 'Jobs',
    icon: <BriefcaseIcon size={18} />,
    section: 'Opportunities & Ads',
  },
  {
    href: '/admin/job-requests',
    label: 'Job Requests',
    shortLabel: 'Job Queue',
    icon: <FileTextIcon size={18} />,
    section: 'Opportunities & Ads',
  },
  {
    href: '/admin/advertisements',
    label: 'Advertisements',
    shortLabel: 'Ads',
    icon: <MegaphoneIcon size={18} />,
    section: 'Opportunities & Ads',
  },
  {
    href: '/admin/settings',
    label: 'Platform Settings',
    shortLabel: 'Settings',
    icon: <SettingsIcon size={18} />,
    section: 'System',
  },
];

const ADMIN_BOTTOM_NAV: DashboardNavItem[] = [
  ADMIN_NAV[0],
  ADMIN_NAV[4],
  ADMIN_NAV[1],
  ADMIN_NAV[10],
  ADMIN_NAV[12],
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
    <AdminGuard>
      <DashboardShell
        title={title}
        subtitle={subtitle}
        portalLabel="Admin Console"
        portalTone="admin"
        navItems={ADMIN_NAV}
        bottomNavItems={ADMIN_BOTTOM_NAV}
        headerActions={headerActions}
      >
        {children}
      </DashboardShell>
    </AdminGuard>
  );
}
