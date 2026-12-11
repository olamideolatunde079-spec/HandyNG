'use client';

import { Suspense } from 'react';
import MarketplaceProtectedGuard from '@/components/auth/MarketplaceProtectedGuard';
import JobsDiscoveryClient from '@/components/discovery/JobsDiscoveryClient';
import { useEffect, useState } from 'react';
import { fetchPublishedJobs, getPublishedJobs } from '@/services/opportunities';
import { LoadingState } from '@/components/ui';

function JobsContent() {
  const [data, setData] = useState(() => getPublishedJobs());

  useEffect(() => {
    let active = true;
    fetchPublishedJobs().then((res) => {
      if (active) setData(res);
    }).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <MarketplaceProtectedGuard
      title="Employment Opportunities"
      subtitle="Browse direct-contact local job vacancies across Jalingo, Taraba State and Nigeria"
    >
      <JobsDiscoveryClient jobs={data.items} isDemonstration={data.isDemonstration} />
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
