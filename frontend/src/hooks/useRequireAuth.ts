'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/database';
import type { CapabilityId } from '@/types/capabilities';
import type { AdminPermission, AdminTier } from '@/types/marketplace';

export interface RequireAuthOptions {
  role?: UserRole;
  capability?: CapabilityId;
  adminPermission?: AdminPermission;
  adminTier?: AdminTier;
}

/**
 * Redirects unauthenticated users to /login (or /admin/login for admin routes).
 * Supports both legacy role checks and unified capability-based checks:
 *   useRequireAuth();
 *   useRequireAuth('artisan'); // checks offer_services capability OR artisan role
 *   useRequireAuth('admin');
 *   useRequireAuth({ capability: 'offer_services' });
 *   useRequireAuth({ role: 'admin', adminPermission: 'can_verify_artisans' });
 */
export function useRequireAuth(requirement?: UserRole | RequireAuthOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    profile,
    capabilities,
    adminTier: currentAdminTier,
    hasAdminPermission,
    initialized,
  } = useAuth();

  const opts: RequireAuthOptions =
    typeof requirement === 'string' ? { role: requirement } : (requirement ?? {});

  const requiredRole = opts.role;
  const requiredCapability =
    opts.capability ?? (requiredRole === 'artisan' ? 'offer_services' : undefined);

  const isRoleAuthorized = (() => {
    if (!profile) return !requiredRole;
    if (requiredRole === 'admin') return profile.role === 'admin';
    if (requiredRole === 'artisan') {
      return profile.role === 'artisan' || capabilities.includes('offer_services');
    }
    if (requiredRole) return profile.role === requiredRole;
    return true;
  })();

  const isCapabilityAuthorized = requiredCapability
    ? capabilities.includes(requiredCapability)
    : true;

  const isAdminTierAuthorized = opts.adminTier
    ? currentAdminTier === opts.adminTier
    : true;

  const isAdminPermissionAuthorized = opts.adminPermission
    ? hasAdminPermission(opts.adminPermission)
    : true;

  const accessGranted =
    Boolean(user) &&
    isRoleAuthorized &&
    isCapabilityAuthorized &&
    isAdminTierAuthorized &&
    isAdminPermissionAuthorized;

  useEffect(() => {
    if (!initialized) return;

    if (!user) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const destination = `${pathname}${search}`;
      const loginPath = requiredRole === 'admin' ? '/admin/login' : '/login';
      router.replace(`${loginPath}?redirect=${encodeURIComponent(destination)}`);
      return;
    }

    if (profile && (!isRoleAuthorized || !isCapabilityAuthorized)) {
      if (profile.role === 'admin') {
        router.replace('/admin');
      } else if (!isCapabilityAuthorized && requiredCapability === 'offer_services') {
        router.replace('/dashboard/capabilities');
      } else {
        router.replace('/dashboard');
      }
      return;
    }

    if (profile?.role === 'admin' && (!isAdminTierAuthorized || !isAdminPermissionAuthorized)) {
      router.replace('/admin');
    }
  }, [
    user,
    profile,
    initialized,
    requiredRole,
    requiredCapability,
    isRoleAuthorized,
    isCapabilityAuthorized,
    isAdminTierAuthorized,
    isAdminPermissionAuthorized,
    router,
    pathname,
  ]);

  const authorized = Boolean(initialized && accessGranted && (profile || !requiredRole));

  return { user, profile, capabilities, initialized, authorized };
}
