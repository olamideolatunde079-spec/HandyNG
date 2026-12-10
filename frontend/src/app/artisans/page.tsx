'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { fetchArtisans, ArtisanListResult, ArtisanListItem } from '@/services/artisans';
import { fetchCategories } from '@/services/categories';
import { ServiceCategory } from '@/types/database';
import MarketplaceProtectedGuard from '@/components/auth/MarketplaceProtectedGuard';
import {
  Alert,
  Card,
  EmptyState,
  Input,
  LoadingState,
  Select,
} from '@/components/ui';
import { SearchIcon } from '@/components/ui/Icons';
import { ArtisanCard } from '@/components/discovery';
import { NIGERIA_STATES_SUGGESTIONS } from '@/lib/categoryMedia';

function ArtisansContent() {
  const searchParams = useSearchParams();
  const [artisans, setArtisans] = useState<ArtisanListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const search = searchParams.get('search') ?? searchParams.get('service') ?? '';
  const category = searchParams.get('category') ?? '';
  const state = searchParams.get('state') ?? '';
  const location = searchParams.get('location') ?? searchParams.get('city') ?? '';
  const verified = searchParams.get('verified') === 'true';
  const minRating = searchParams.get('min_rating') ? parseFloat(searchParams.get('min_rating')!) : undefined;
  const sort = searchParams.get('sort') ?? 'rating';

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetchArtisans({
        search: search || undefined,
        category: category || undefined,
        state: state || undefined,
        city: location || undefined,
        verified: verified ? true : undefined,
        min_rating: minRating && !Number.isNaN(minRating) ? minRating : undefined,
        page,
        limit: 12,
      }).catch(() => {
        setLoadError(true);
        return { items: [], total: 0, page: 1, limit: 12, hasMore: false };
      }),
      fetchCategories().catch(() => [] as ServiceCategory[]),
    ])
      .then(([res, cats]) => {
        if (!active) return;
        let sorted = [...res.items];
        if (sort === 'reviews') {
          sorted.sort((a, b) => (b.total_reviews ?? 0) - (a.total_reviews ?? 0));
        } else if (sort === 'completed') {
          sorted.sort((a, b) => (b.completed_jobs ?? 0) - (a.completed_jobs ?? 0));
        } else {
          sorted.sort((a, b) => Number(b.average_rating ?? 0) - Number(a.average_rating ?? 0));
        }
        setArtisans(sorted);
        setTotal(res.total);
        setCategories(cats);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, state, location, verified, minRating, page, sort]);

  return (
    <MarketplaceProtectedGuard
      title="Artisans Directory"
      subtitle="Find skilled and verified artisans across Jalingo, Taraba State and Nigeria"
    >
      <div className="space-y-6">
        <Card padding="md">
          <form method="GET" action="/artisans" className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-5">
              <Input
                name="search"
                label="Search"
                defaultValue={search}
                leftIcon={<SearchIcon size={16} />}
                placeholder="Search business name or trade..."
              />
              <input type="hidden" name="state" value={state} />
              <input type="hidden" name="sort" value={sort} />
            </div>
            <div className="sm:col-span-4">
              <Select name="category" defaultValue={category} label="Category">
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
              >
                Apply Filters
              </button>
            </div>
          </form>
        </Card>

        {loading ? (
          <LoadingState label="Loading artisans directory…" />
        ) : loadError ? (
          <Alert variant="error">Unable to load artisan directory right now.</Alert>
        ) : artisans.length === 0 ? (
          <EmptyState
            title="No artisans found"
            description="Try clearing your search filters or selecting another category."
            actionLabel="Reset Filters"
            actionHref="/artisans"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {artisans.map((artisan) => (
              <ArtisanCard key={artisan.id} artisan={artisan} />
            ))}
          </div>
        )}
      </div>
    </MarketplaceProtectedGuard>
  );
}

export default function ArtisansPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas">
          <LoadingState label="Loading artisans…" />
        </div>
      }
    >
      <ArtisansContent />
    </Suspense>
  );
}
