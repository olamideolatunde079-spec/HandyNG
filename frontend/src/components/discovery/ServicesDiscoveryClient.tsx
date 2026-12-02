'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ServiceCategory } from '@/types/database';
import {
  Alert,
  Card,
  EmptyState,
  Input,
  Pagination,
  Select,
} from '@/components/ui';
import {
  ArrowRightIcon,
  MapPinIcon,
  SearchIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { CategoryCard } from '@/components/discovery';
import { TARABA_LOCATIONS } from '@/lib/categoryMedia';

export interface ServicesDiscoveryClientProps {
  categories: ServiceCategory[];
  initialSearch?: string;
  initialLocation?: string;
  loadError?: boolean;
}

const PAGE_SIZE = 12;

export default function ServicesDiscoveryClient({
  categories,
  initialSearch = '',
  initialLocation = '',
  loadError = false,
}: ServicesDiscoveryClientProps) {
  const [search, setSearch] = useState(initialSearch);
  const [location, setLocation] = useState(initialLocation);
  const [sortBy, setSortBy] = useState<'name_asc' | 'name_desc'>('name_asc');
  const [page, setPage] = useState(1);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = categories.filter((cat) => {
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        (cat.description ?? '').toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) =>
      sortBy === 'name_asc' ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
  }, [categories, search, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedCategories = filteredCategories.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleSortChange(value: 'name_asc' | 'name_desc') {
    setSortBy(value);
    setPage(1);
  }

  function resetFilters() {
    setSearch('');
    setLocation('');
    setSortBy('name_asc');
    setPage(1);
  }

  const artisanSearchHref = (() => {
    const qs = new URLSearchParams();
    if (search.trim()) qs.set('search', search.trim());
    if (location.trim()) qs.set('location', location.trim());
    const str = qs.toString();
    return str ? `/artisans?${str}` : '/artisans';
  })();

  return (
    <div className="space-y-8">
      {/* Search & Sort Controls */}
      <Card padding="md">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <Input
              label="Search categories"
              type="text"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="e.g. Plumbing, Tailoring, Generator..."
              leftIcon={<SearchIcon size={16} />}
            />
          </div>

          <div className="md:col-span-4">
            <Input
              label="Preferred city or area (optional)"
              type="text"
              value={location}
              list="services-location-suggestions"
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Jalingo, Wukari, Abuja..."
              leftIcon={<MapPinIcon size={16} />}
            />
            <datalist id="services-location-suggestions">
              {TARABA_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div className="md:col-span-3">
            <Select
              label="Sort categories"
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as 'name_asc' | 'name_desc')}
            >
              <option value="name_asc">Name (A &ndash; Z)</option>
              <option value="name_desc">Name (Z &ndash; A)</option>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs sm:text-sm">
          <p className="text-ink-secondary">
            Showing <span className="font-semibold text-ink">{filteredCategories.length}</span> of{' '}
            <span className="font-semibold text-ink">{categories.length}</span> service{' '}
            {categories.length === 1 ? 'category' : 'categories'}
            {location.trim() ? ` · Location preference: ${location.trim()}` : ''}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {(search || location) && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-ink-muted hover:text-ink transition-colors"
              >
                Reset filters
              </button>
            )}
            <Link
              href={artisanSearchHref}
              className="inline-flex items-center gap-1.5 font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              <UsersIcon size={15} />
              <span>Search individual artisans directly</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>
        </div>
      </Card>

      {loadError && (
        <Alert variant="error">
          <p className="font-semibold">Could not load service categories</p>
          <p className="mt-0.5 text-ink-secondary">
            We ran into an issue loading categories from the server. Please refresh the page or
            browse the artisan directory directly.
          </p>
        </Alert>
      )}

      {/* Results Grid */}
      {!loadError && filteredCategories.length === 0 ? (
        <EmptyState
          icon={<WrenchIcon size={22} />}
          title="No matching categories found"
          description={
            search.trim()
              ? `No service categories matched "${search.trim()}". Try another keyword or search individual artisan profiles directly.`
              : 'No active service categories are available right now.'
          }
          actionLabel={search || location ? 'Clear filters' : undefined}
          onAction={search || location ? resetFilters : undefined}
          secondaryLabel="Search Artisans"
          secondaryHref={artisanSearchHref}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginatedCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                locationQuery={location}
              />
            ))}
          </div>

          <Pagination
            page={safePage}
            totalPages={totalPages}
            onPageChange={(nextPage) => {
              setPage(nextPage);
              if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          />
        </>
      )}
    </div>
  );
}
