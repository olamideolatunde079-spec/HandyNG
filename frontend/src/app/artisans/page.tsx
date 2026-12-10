import Link from 'next/link';
import type { Metadata } from 'next';
import { fetchArtisans, ArtisanListResult } from '@/services/artisans';
import { fetchCategories } from '@/services/categories';
import { ServiceCategory } from '@/types/database';
import { PublicLayout } from '@/components/layout';
import {
  Alert,
  Card,
  EmptyState,
  Pagination,
} from '@/components/ui';
import {
  FilterIcon,
  MapPinIcon,
  SearchIcon,
  UsersIcon,
} from '@/components/ui/Icons';
import { ArtisanCard } from '@/components/discovery';
import { NIGERIA_STATES_SUGGESTIONS, TARABA_LOCATIONS } from '@/lib/categoryMedia';

export const metadata: Metadata = {
  title: 'Find Artisans',
  description:
    'Browse skilled and verified artisans across Jalingo, Taraba State and Nigeria on HandyNG.',
};

async function getDirectoryData(searchParams: Record<string, string>): Promise<{
  artisansRes: ArtisanListResult;
  categories: ServiceCategory[];
  loadError: boolean;
}> {
  let loadError = false;
  const pageNum = Math.max(1, parseInt(searchParams.page || '1', 10) || 1);
  const minRatingNum = searchParams.min_rating ? parseFloat(searchParams.min_rating) : undefined;

  const [artisansRes, categories] = await Promise.all([
    fetchArtisans({
      search: searchParams.search || searchParams.service || undefined,
      category: searchParams.category || undefined,
      state: searchParams.state || undefined,
      city: searchParams.location || searchParams.city || undefined,
      verified: searchParams.verified === 'true' ? true : undefined,
      min_rating: minRatingNum && !Number.isNaN(minRatingNum) ? minRatingNum : undefined,
      page: pageNum,
      limit: 12,
    }).catch(() => {
      loadError = true;
      return { items: [], total: 0, page: pageNum, limit: 12, hasMore: false };
    }),
    fetchCategories().catch(() => [] as ServiceCategory[]),
  ]);

  let sortedItems = [...artisansRes.items];
  const sortMode = searchParams.sort || 'rating';
  if (sortMode === 'reviews') {
    sortedItems.sort((a, b) => (b.total_reviews ?? 0) - (a.total_reviews ?? 0));
  } else if (sortMode === 'completed') {
    sortedItems.sort((a, b) => (b.completed_jobs ?? 0) - (a.completed_jobs ?? 0));
  } else {
    sortedItems.sort((a, b) => Number(b.average_rating ?? 0) - Number(a.average_rating ?? 0));
  }

  return {
    artisansRes: { ...artisansRes, items: sortedItems },
    categories,
    loadError,
  };
}

export default async function ArtisansPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const sp = await searchParams;
  const { artisansRes, categories, loadError } = await getDirectoryData(sp);
  const { items: artisans, total, page, limit, hasMore } = artisansRes;

  const activeFilterCount = [
    sp.search || sp.service,
    sp.category,
    sp.state,
    sp.location || sp.city,
    sp.min_rating,
    sp.availability,
    sp.verified === 'true' ? 'true' : '',
  ].filter(Boolean).length;

  const totalPages = total > 0 ? Math.ceil(total / Math.max(1, limit)) : undefined;

  function pageUrl(targetPage: number) {
    const q = new URLSearchParams();
    Object.entries(sp).forEach(([k, v]) => {
      if (v && k !== 'page') q.set(k, v);
    });
    q.set('page', String(targetPage));
    return `/artisans?${q.toString()}`;
  }

  return (
    <PublicLayout>
      {/* Page Header */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-light px-3 py-1 text-xs font-semibold text-brand">
            <MapPinIcon size={13} />
            <span>Jalingo, Taraba State &amp; Nationwide Directory</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Find Trusted Artisans
          </h1>
          <p className="mt-2 text-sm sm:text-base text-ink-secondary">
            {loadError
              ? 'Unable to load directory right now.'
              : total > 0
                ? `${total} artisan${total !== 1 ? 's' : ''} matched your search criteria.`
                : 'Search local artisans by trade, location, rating, or verification status.'}
          </p>
        </div>
      </section>

      {/* Main Layout */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[290px_1fr]">
          {/* Filter Sidebar */}
          <aside>
            <Card padding="md" className="lg:sticky lg:top-24">
              <form method="GET" action="/artisans" className="space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div className="flex items-center gap-2">
                    <FilterIcon size={16} className="text-brand" />
                    <h2 className="text-sm font-semibold text-ink">
                      Filter Artisans
                      {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </h2>
                  </div>
                  {activeFilterCount > 0 && (
                    <Link
                      href="/artisans"
                      className="text-xs font-medium text-brand hover:underline"
                    >
                      Clear all
                    </Link>
                  )}
                </div>

                {/* Search */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="filter-search" className="text-xs font-medium text-ink-secondary">
                    Search name or business
                  </label>
                  <div className="relative">
                    <SearchIcon
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                    />
                    <input
                      id="filter-search"
                      type="text"
                      name="search"
                      defaultValue={sp.search ?? sp.service ?? ''}
                      placeholder="Business or artisan name..."
                      className="w-full min-h-[42px] rounded-xl border border-line bg-surface pl-9 pr-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                    />
                  </div>
                </div>

                {/* Category */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="filter-category" className="text-xs font-medium text-ink-secondary">
                    Service category
                  </label>
                  <select
                    id="filter-category"
                    name="category"
                    defaultValue={sp.category ?? ''}
                    className="w-full min-h-[42px] rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  >
                    <option value="">All categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* State */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="filter-state" className="text-xs font-medium text-ink-secondary">
                    State
                  </label>
                  <input
                    id="filter-state"
                    type="text"
                    name="state"
                    list="directory-state-suggestions"
                    defaultValue={sp.state ?? ''}
                    placeholder="e.g. Taraba"
                    className="w-full min-h-[42px] rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  />
                  <datalist id="directory-state-suggestions">
                    {NIGERIA_STATES_SUGGESTIONS.map((st) => (
                      <option key={st} value={st} />
                    ))}
                  </datalist>
                </div>

                {/* City / Area */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="filter-location" className="text-xs font-medium text-ink-secondary">
                    City / Area
                  </label>
                  <input
                    id="filter-location"
                    type="text"
                    name="location"
                    list="directory-city-suggestions"
                    defaultValue={sp.location ?? sp.city ?? ''}
                    placeholder="e.g. Jalingo"
                    className="w-full min-h-[42px] rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  />
                  <datalist id="directory-city-suggestions">
                    {TARABA_LOCATIONS.map((city) => (
                      <option key={city} value={city} />
                    ))}
                  </datalist>
                </div>

                {/* Minimum rating */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="filter-rating" className="text-xs font-medium text-ink-secondary">
                    Minimum rating
                  </label>
                  <select
                    id="filter-rating"
                    name="min_rating"
                    defaultValue={sp.min_rating ?? ''}
                    className="w-full min-h-[42px] rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  >
                    <option value="">Any rating</option>
                    <option value="4">4.0+ stars</option>
                    <option value="4.5">4.5+ stars</option>
                  </select>
                </div>

                {/* Availability & Sort */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="filter-availability" className="text-xs font-medium text-ink-secondary">
                    Availability
                  </label>
                  <select
                    id="filter-availability"
                    name="availability"
                    defaultValue={sp.availability ?? ''}
                    className="w-full min-h-[42px] rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  >
                    <option value="">Any availability</option>
                    <option value="available">Available now</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="filter-sort" className="text-xs font-medium text-ink-secondary">
                    Sort results
                  </label>
                  <select
                    id="filter-sort"
                    name="sort"
                    defaultValue={sp.sort ?? 'rating'}
                    className="w-full min-h-[42px] rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  >
                    <option value="rating">Highest Rated</option>
                    <option value="reviews">Most Reviewed</option>
                    <option value="completed">Most Completed Jobs</option>
                  </select>
                </div>

                {/* Verified only */}
                <label className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2 text-sm text-ink hover:border-brand-border transition-colors">
                  <input
                    type="checkbox"
                    name="verified"
                    value="true"
                    defaultChecked={sp.verified === 'true'}
                    className="h-4 w-4 rounded border-line-strong text-brand focus:ring-brand"
                  />
                  <span className="font-medium">Verified artisans only</span>
                </label>

                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
                >
                  Apply Filters
                </button>
              </form>
            </Card>
          </aside>

          {/* Directory Results */}
          <div className="space-y-6">
            {loadError ? (
              <Alert variant="error">
                <p className="font-semibold">Unable to load artisans</p>
                <p className="mt-0.5 text-ink-secondary">
                  We encountered a problem fetching the artisan directory. Please try refreshing the
                  page.
                </p>
              </Alert>
            ) : artisans.length === 0 ? (
              <EmptyState
                icon={<UsersIcon size={22} />}
                title="No artisans match your search"
                description={
                  activeFilterCount > 0
                    ? 'Try widening your city/state filter or clearing some filters to see more service providers.'
                    : 'No artisan profiles are currently listed. Skilled tradespeople can register to appear here.'
                }
                actionLabel={activeFilterCount > 0 ? 'Clear all filters' : 'Create an Account'}
                actionHref={activeFilterCount > 0 ? '/artisans' : '/register'}
                secondaryLabel="Browse Services"
                secondaryHref="/services"
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {artisans.map((artisan) => (
                    <ArtisanCard key={artisan.id} artisan={artisan} />
                  ))}
                </div>

                <Pagination
                  page={page}
                  hasNext={hasMore}
                  totalPages={totalPages}
                  buildHref={pageUrl}
                  className="pt-2"
                />
              </>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
