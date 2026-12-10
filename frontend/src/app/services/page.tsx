'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { fetchCategories } from '@/services/categories';
import { ServiceCategory } from '@/types/database';
import MarketplaceProtectedGuard from '@/components/auth/MarketplaceProtectedGuard';
import ServicesDiscoveryClient from '@/components/discovery/ServicesDiscoveryClient';
import { ArrowRightIcon } from '@/components/ui/Icons';
import { LoadingState } from '@/components/ui';

function ServicesContent() {
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((cats) => {
        if (active) setCategories(cats);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const search =
    searchParams.get('search') ??
    searchParams.get('service') ??
    searchParams.get('category') ??
    '';
  const location = searchParams.get('location') ?? '';

  return (
    <MarketplaceProtectedGuard
      title="Browse Services"
      subtitle="Explore local service categories across Jalingo, Taraba State and Nigeria"
      headerActions={
        <Link
          href="/artisans"
          className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
        >
          <span>Browse Artisans Directory</span>
          <ArrowRightIcon size={14} />
        </Link>
      }
    >
      {loading ? (
        <LoadingState label="Loading service categories…" />
      ) : (
        <ServicesDiscoveryClient
          categories={categories}
          initialSearch={search}
          initialLocation={location}
          loadError={loadError}
        />
      )}
    </MarketplaceProtectedGuard>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <LoadingState label="Loading services…" />
        </div>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}
