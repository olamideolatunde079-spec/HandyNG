'use client';

import { ReactNode } from 'react';
import AdminGuard from '@/components/auth/AdminGuard';
import { useAuth } from '@/contexts/AuthContext';
import type { AdminPermission } from '@/types/marketplace';
import DashboardShell, { DashboardNavItem } from './DashboardShell';
import {
  BellIcon,
  BriefcaseIcon,
  BuildingIcon,
  ClipboardIcon,
  CreditCardIcon,
  FileTextIcon,
  FlagIcon,
  GridIcon,
  HistoryIcon,
  HomeIcon,
  LockIcon,
  MegaphoneIcon,
  SettingsIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  StarIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';

interface AdminNavConfig extends DashboardNavItem {
  permission?: AdminPermission;
  superAdminOnly?: boolean;
}

const ADMIN_NAV_CONFIG: AdminNavConfig[] = [
  {
    href: '/admin',
    label: 'Overview',
    shortLabel: 'Home',
    icon: <HomeIcon size={18} />,
    exact: true,
    section: 'Overview',
  },
  {
    href: '/admin/notifications',
    label: 'Admin Alerts',
    shortLabel: 'Alerts',
    icon: <BellIcon size={18} />,
    section: 'Overview',
  },
  {
    href: '/admin/users',
    label: 'Users',
    shortLabel: 'Users',
    icon: <UsersIcon size={18} />,
    section: 'Directory',
    permission: 'can_view_users',
  },
  {
    href: '/admin/artisans',
    label: 'Service Providers',
    shortLabel: 'Providers',
    icon: <WrenchIcon size={18} />,
    section: 'Directory',
    permission: 'can_view_users',
  },
  {
    href: '/admin/businesses',
    label: 'Businesses & Stores',
    shortLabel: 'Businesses',
    icon: <BuildingIcon size={18} />,
    section: 'Directory',
    permission: 'can_manage_jobs_ads',
  },
  {
    href: '/admin/verification',
    label: 'Verification Queue',
    shortLabel: 'Verify',
    icon: <ShieldCheckIcon size={18} />,
    section: 'Moderation',
    permission: 'can_verify_artisans',
  },
  {
    href: '/admin/services',
    label: 'Service Listings',
    shortLabel: 'Services',
    icon: <GridIcon size={18} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/requests',
    label: 'Service Requests',
    shortLabel: 'Requests',
    icon: <ClipboardIcon size={18} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/disputes',
    label: 'Disputes',
    shortLabel: 'Disputes',
    icon: <ShieldAlertIcon size={18} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/reviews',
    label: 'Reviews',
    shortLabel: 'Reviews',
    icon: <StarIcon size={18} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/reports',
    label: 'Safety Reports',
    shortLabel: 'Reports',
    icon: <FlagIcon size={18} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/payments',
    label: 'Payments & Transfers',
    shortLabel: 'Payments',
    icon: <CreditCardIcon size={18} />,
    section: 'Finance & Opportunities',
    permission: 'can_confirm_manual_payments',
  },
  {
    href: '/admin/jobs',
    label: 'Published Jobs',
    shortLabel: 'Jobs',
    icon: <BriefcaseIcon size={18} />,
    section: 'Finance & Opportunities',
    permission: 'can_manage_jobs_ads',
  },
  {
    href: '/admin/job-requests',
    label: 'Job Requests',
    shortLabel: 'Job Queue',
    icon: <FileTextIcon size={18} />,
    section: 'Finance & Opportunities',
    permission: 'can_manage_jobs_ads',
  },
  {
    href: '/admin/advertisements',
    label: 'Advertisements',
    shortLabel: 'Ads',
    icon: <MegaphoneIcon size={18} />,
    section: 'Finance & Opportunities',
    permission: 'can_manage_jobs_ads',
  },
  {
    href: '/admin/team',
    label: 'Admin Team & Roles',
    shortLabel: 'Team',
    icon: <LockIcon size={18} />,
    section: 'Governance',
    superAdminOnly: true,
  },
  {
    href: '/admin/audit-logs',
    label: 'Audit Logs',
    shortLabel: 'Audit',
    icon: <HistoryIcon size={18} />,
    section: 'Governance',
    superAdminOnly: true,
  },
  {
    href: '/admin/settings',
    label: 'Platform Settings',
    shortLabel: 'Settings',
    icon: <SettingsIcon size={18} />,
    section: 'Governance',
    superAdminOnly: true,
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
  const { adminTier, hasAdminPermission } = useAuth();

  const filteredNav: DashboardNavItem[] = ADMIN_NAV_CONFIG.filter((item) => {
    if (adminTier === 'super_admin') return true;
    if (item.superAdminOnly) return false;
    if (item.permission) return hasAdminPermission(item.permission);
    return true;
  });

  const bottomNav = filteredNav.slice(0, 5);
  const tierBadge = adminTier === 'assigned_admin' ? 'Assigned Admin' : 'Super Admin';

  return (
    <AdminGuard>
      <DashboardShell
        title={title}
        subtitle={subtitle}
        portalLabel="Admin Console"
        portalTone="admin"
        portalBadgeSecondary={tierBadge}
        notificationScope="admin"
        notificationsHref="/admin/notifications"
        navItems={filteredNav}
        bottomNavItems={bottomNav}
        headerActions={headerActions}
      >
        {children}
      </DashboardShell>
    </AdminGuard>
  );
}
