'use client';

import { Suspense } from 'react';
import MarketplaceProtectedGuard from '@/components/auth/MarketplaceProtectedGuard';
import JobsDiscoveryClient from '@/components/discovery/JobsDiscoveryClient';
import { getPublishedJobs } from '@/services/opportunities';
import { LoadingState } from '@/components/ui';

function JobsContent() {
  const { items, isDemonstration } = getPublishedJobs();

  return (
    <MarketplaceProtectedGuard
      title="Employment Opportunities"
      subtitle="Browse direct-contact local job vacancies across Jalingo, Taraba State and Nigeria"
    >
      <JobsDiscoveryClient jobs={items} isDemonstration={isDemonstration} />
    </MarketplaceProtectedGuard>
  );
}

export default function JobsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <LoadingState label="Loading employment opportunities…" />
        </div>
      }
    >
      <JobsContent />
    </Suspense>
  );
}
