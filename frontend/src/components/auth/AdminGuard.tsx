'use client';

import { ReactNode } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { LoadingState } from '@/components/ui/LoadingState';

export default function AdminGuard({ children }: { children: ReactNode }) {
  const { authorized } = useRequireAuth('admin');

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="rounded-2xl border border-line bg-surface p-8 shadow-card">
          <LoadingState label="Verifying administrator access…" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
