'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/database';

/**
 * Redirects unauthenticated users to /login (or /admin/login for admin routes).
 * Enforces role access and redirects unauthorized users to their home dashboard.
 *
 * Usage:
 *   useRequireAuth();              // any authenticated user
 *   useRequireAuth('artisan');     // artisan only
 *   useRequireAuth('admin');       // admin only
 */
export function useRequireAuth(requiredRole?: UserRole) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, initialized } = useAuth();

  useEffect(() => {
    if (!initialized) return;

    if (!user) {
      const search = typeof window !== 'undefined' ? window.location.search : '';
      const destination = `${pathname}${search}`;
      const loginPath = requiredRole === 'admin' ? '/admin/login' : '/login';
      router.replace(`${loginPath}?redirect=${encodeURIComponent(destination)}`);
      return;
    }

    if (requiredRole && profile && profile.role !== requiredRole) {
      router.replace(profile.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, profile, initialized, requiredRole, router, pathname]);

  const authorized = Boolean(
    initialized &&
      user &&
      (!requiredRole || (profile && profile.role === requiredRole))
  );

  return { user, profile, initialized, authorized };
}
