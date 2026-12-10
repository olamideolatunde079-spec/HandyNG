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
  PercentIcon,
  SettingsIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  TrendingUpIcon,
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
    icon: <HomeIcon size={17} />,
    exact: true,
    section: 'Console',
  },
  {
    href: '/admin/notifications',
    label: 'Alerts',
    shortLabel: 'Alerts',
    icon: <BellIcon size={17} />,
    section: 'Console',
  },
  {
    href: '/admin/users',
    label: 'Users',
    shortLabel: 'Users',
    icon: <UsersIcon size={17} />,
    section: 'People & Stores',
    permission: 'can_view_users',
  },
  {
    href: '/admin/artisans',
    label: 'Providers',
    shortLabel: 'Providers',
    icon: <WrenchIcon size={17} />,
    section: 'People & Stores',
    permission: 'can_view_users',
  },
  {
    href: '/admin/businesses',
    label: 'Businesses',
    shortLabel: 'Businesses',
    icon: <BuildingIcon size={17} />,
    section: 'People & Stores',
    permission: 'can_manage_jobs_ads',
  },
  {
    href: '/admin/verification',
    label: 'Verifications',
    shortLabel: 'Verify',
    icon: <ShieldCheckIcon size={17} />,
    section: 'Moderation',
    permission: 'can_verify_artisans',
  },
  {
    href: '/admin/services',
    label: 'Services',
    shortLabel: 'Services',
    icon: <GridIcon size={17} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/requests',
    label: 'Requests',
    shortLabel: 'Requests',
    icon: <ClipboardIcon size={17} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/disputes',
    label: 'Disputes',
    shortLabel: 'Disputes',
    icon: <ShieldAlertIcon size={17} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/reviews',
    label: 'Reviews',
    shortLabel: 'Reviews',
    icon: <StarIcon size={17} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/reports',
    label: 'Safety Reports',
    shortLabel: 'Reports',
    icon: <FlagIcon size={17} />,
    section: 'Moderation',
    permission: 'can_moderate_reviews_reports',
  },
  {
    href: '/admin/revenue',
    label: 'Revenue Centre',
    shortLabel: 'Revenue',
    icon: <TrendingUpIcon size={17} />,
    section: 'Revenue & Ads',
    permission: 'can_view_revenue_centre',
  },
  {
    href: '/admin/subscriptions',
    label: 'Subscriptions',
    shortLabel: 'Plans',
    icon: <SparklesIcon size={17} />,
    section: 'Revenue & Ads',
    permission: 'can_confirm_manual_payments',
  },
  {
    href: '/admin/monetization',
    label: 'Monetization Rules',
    shortLabel: 'Pricing',
    icon: <PercentIcon size={17} />,
    section: 'Revenue & Ads',
    permission: 'can_manage_monetization_settings',
  },
  {
    href: '/admin/payments',
    label: 'Payments',
    shortLabel: 'Payments',
    icon: <CreditCardIcon size={17} />,
    section: 'Revenue & Ads',
    permission: 'can_confirm_manual_payments',
  },
  {
    href: '/admin/advertisements',
    label: 'Advertisements',
    shortLabel: 'Ads',
    icon: <MegaphoneIcon size={17} />,
    section: 'Revenue & Ads',
    permission: 'can_manage_jobs_ads',
  },
  {
    href: '/admin/jobs',
    label: 'Jobs',
    shortLabel: 'Jobs',
    icon: <BriefcaseIcon size={17} />,
    section: 'Revenue & Ads',
    permission: 'can_manage_jobs_ads',
  },
  {
    href: '/admin/job-requests',
    label: 'Job Queue',
    shortLabel: 'Job Queue',
    icon: <FileTextIcon size={17} />,
    section: 'Revenue & Ads',
    permission: 'can_manage_jobs_ads',
  },
  {
    href: '/admin/team',
    label: 'Team & Roles',
    shortLabel: 'Team',
    icon: <LockIcon size={17} />,
    section: 'System',
    superAdminOnly: true,
  },
  {
    href: '/admin/audit-logs',
    label: 'Audit Logs',
    shortLabel: 'Audit',
    icon: <HistoryIcon size={17} />,
    section: 'System',
    superAdminOnly: true,
  },
  {
    href: '/admin/settings',
    label: 'Settings',
    shortLabel: 'Settings',
    icon: <SettingsIcon size={17} />,
    section: 'System',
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
