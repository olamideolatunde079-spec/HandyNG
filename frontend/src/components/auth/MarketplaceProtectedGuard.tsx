'use client';

import { ReactNode } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { CustomerDashboardLayout } from '@/components/layout';
import { LoadingState } from '@/components/ui';

export default function MarketplaceProtectedGuard({
  title,
  subtitle,
  headerActions,
  children,
}: {
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}) {
  const { authorized, initialized } = useRequireAuth();

  if (!initialized || !authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingState label="Verifying marketplace access…" />
      </div>
    );
  }

  return (
    <CustomerDashboardLayout title={title} subtitle={subtitle} headerActions={headerActions}>
      {children}
    </CustomerDashboardLayout>
  );
}
