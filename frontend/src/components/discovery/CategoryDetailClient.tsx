'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArtisanProfile, PricingType, Service } from '@/types/database';
import {
  fetchPublishedAdvertisements,
  getPublishedAdvertisements,
} from '@/services/opportunities';
import type { AdvertisementRequest } from '@/types/opportunities';
import {
  Badge,
  Card,
  EmptyState,
  Input,
  Pagination,
  Select,
} from '@/components/ui';
import {
  ArrowRightIcon,
  MapPinIcon,
  MegaphoneIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { getInitials } from '@/lib/categoryMedia';
import SaveArtisanButton from './SaveArtisanButton';

export interface ServiceWithArtisan extends Service {
  artisan_profiles: (Pick<
    ArtisanProfile,
    | 'id'
    | 'business_name'
    | 'average_rating'
    | 'total_reviews'
    | 'verification_status'
    | 'service_radius'
  > & {
    is_featured_plan?: boolean;
    promoted_badge?: string | null;
  }) | null;
}

export interface CategoryDetailClientProps {
  categorySlug: string;
  categoryName: string;
  services: ServiceWithArtisan[];
  initialLocation?: string;
}

const PRICING_LABELS: Record<PricingType, string> = {
  fixed: 'Fixed price',
  starting_from: 'Starting from',
  negotiable: 'Negotiable',
  inspection_required: 'After inspection',
};

const PAGE_SIZE = 9;

function formatPrice(service: ServiceWithArtisan): string {
  if (service.pricing_type === 'fixed' && service.price_from != null) {
    return `₦${Number(service.price_from).toLocaleString()}`;
  }
  if (service.pricing_type === 'starting_from' && service.price_from != null) {
    return `From ₦${Number(service.price_from).toLocaleString()}`;
  }
  if (service.price_from != null && service.price_to != null) {
    return `₦${Number(service.price_from).toLocaleString()} – ₦${Number(service.price_to).toLocaleString()}`;
  }
  return PRICING_LABELS[service.pricing_type];
}

export default function CategoryDetailClient({
  categorySlug,
  categoryName,
  services,
  initialLocation = '',
}: CategoryDetailClientProps) {
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState(initialLocation);
  const [pricingFilter, setPricingFilter] = useState<string>('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'price_asc' | 'price_desc'>('rating');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [publishedAds, setPublishedAds] = useState<AdvertisementRequest[]>(() =>
    getPublishedAdvertisements()
  );

  useEffect(() => {
    let active = true;
    fetchPublishedAdvertisements().then((ads) => {
      if (active && ads.length > 0) setPublishedAds(ads);
    });
    return () => {
      active = false;
    };
  }, []);

  const sponsoredAd = publishedAds[0] ?? null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const loc = locationFilter.trim().toLowerCase();
    const min = minPrice.trim() ? Number(minPrice) : null;
    const max = maxPrice.trim() ? Number(maxPrice) : null;

    const matched = services.filter((item) => {
      const artisan = item.artisan_profiles;
      if (!artisan) return false;
      if (verifiedOnly && artisan.verification_status !== 'verified') return false;
      if (pricingFilter && item.pricing_type !== pricingFilter) return false;
      if (min != null && !Number.isNaN(min) && (item.price_from ?? 0) < min) return false;
      if (max != null && !Number.isNaN(max) && item.price_from != null && item.price_from > max) {
        return false;
      }
      if (loc) {
        const text = `${item.name} ${item.description ?? ''} ${artisan.business_name ?? ''}`.toLowerCase();
        // Keep items that mention the area or have broad service radius
        if (!text.includes(loc) && (artisan.service_radius ?? 0) < 5) return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description ?? '').toLowerCase().includes(q) ||
        (artisan.business_name ?? '').toLowerCase().includes(q)
      );
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'price_asc') {
        return (a.price_from ?? Number.MAX_SAFE_INTEGER) - (b.price_from ?? Number.MAX_SAFE_INTEGER);
      }
      if (sortBy === 'price_desc') {
        return (b.price_from ?? -1) - (a.price_from ?? -1);
      }
      return (
        Number(b.artisan_profiles?.average_rating ?? 0) -
        Number(a.artisan_profiles?.average_rating ?? 0)
      );
    });
  }, [services, search, locationFilter, pricingFilter, minPrice, maxPrice, sortBy, verifiedOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const artisanDirectoryHref = locationFilter.trim()
    ? `/artisans?category=${encodeURIComponent(categorySlug)}&location=${encodeURIComponent(locationFilter.trim())}`
    : `/artisans?category=${encodeURIComponent(categorySlug)}`;

  function resetFilters() {
    setSearch('');
    setLocationFilter('');
    setPricingFilter('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('rating');
    setVerifiedOnly(false);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <Card padding="md">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-3">
            <Input
              label={`Search ${categoryName}`}
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Service or business..."
              leftIcon={<SearchIcon size={16} />}
            />
          </div>

          <div className="lg:col-span-2">
            <Input
              label="Location"
              type="text"
              value={locationFilter}
              onChange={(e) => {
                setLocationFilter(e.target.value);
                setPage(1);
              }}
              placeholder="e.g. Jalingo"
              leftIcon={<MapPinIcon size={16} />}
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              label="Pricing type"
              value={pricingFilter}
              onChange={(e) => {
                setPricingFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All pricing</option>
              <option value="fixed">Fixed price</option>
              <option value="starting_from">Starting from</option>
              <option value="negotiable">Negotiable</option>
              <option value="inspection_required">After inspection</option>
            </Select>
          </div>

          <div className="lg:col-span-1">
            <Input
              label="Min (₦)"
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="0"
            />
          </div>

          <div className="lg:col-span-1">
            <Input
              label="Max (₦)"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Any"
            />
          </div>

          <div className="lg:col-span-2">
            <Select
              label="Sort by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'rating' | 'price_asc' | 'price_desc')}
            >
              <option value="rating">Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </Select>
          </div>

          <div className="lg:col-span-1 flex flex-col justify-end">
            <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas px-2.5 py-2 text-xs font-medium text-ink hover:border-brand-border transition-colors">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => {
                  setVerifiedOnly(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded border-line-strong text-brand focus:ring-brand"
              />
              <span>Verified</span>
            </label>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-xs sm:text-sm">
          <p className="text-ink-secondary">
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of{' '}
            <span className="font-semibold text-ink">{services.length}</span> listed{' '}
            {categoryName.toLowerCase()} {services.length === 1 ? 'service' : 'services'}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {(search || locationFilter || pricingFilter || minPrice || maxPrice || verifiedOnly) && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-ink-muted hover:text-ink transition-colors"
              >
                Reset filters
              </button>
            )}
            <Link
              href={artisanDirectoryHref}
              className="inline-flex items-center gap-1.5 font-semibold text-brand hover:text-brand-hover transition-colors"
            >
              <MapPinIcon size={15} />
              <span>
                {locationFilter.trim()
                  ? `Filter ${categoryName} artisans in ${locationFilter.trim()}`
                  : `Browse ${categoryName} artisans`}
              </span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>
        </div>
      </Card>

      {/* Approved Sponsored Category Placement */}
      {sponsoredAd && (
        <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-subtle/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
              <MegaphoneIcon size={18} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="info" size="sm">
                  {sponsoredAd.visibility_tier === 'spotlight'
                    ? 'Top Spotlight'
                    : sponsoredAd.visibility_tier === 'featured'
                    ? 'Featured Ad'
                    : 'Sponsored'}
                </Badge>
                <span className="text-xs font-medium text-ink-muted">
                  {sponsoredAd.business_name} · {sponsoredAd.target_location}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-ink">{sponsoredAd.title}</p>
              <p className="text-xs text-ink-secondary">{sponsoredAd.headline}</p>
            </div>
          </div>
          <Link
            href="/business"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-brand-border bg-surface px-3.5 py-2 text-xs font-semibold text-brand hover:bg-brand-light transition-colors"
          >
            <span>Promote Your Store</span>
            <ArrowRightIcon size={13} />
          </Link>
        </div>
      )}

      {/* Listings */}
      {services.length === 0 ? (
        <EmptyState
          icon={<WrenchIcon size={22} />}
          title={`No ${categoryName} services listed yet`}
          description={`Artisans offering ${categoryName.toLowerCase()} services in Jalingo and across Nigeria are still onboarding. Check the artisan directory or register your trade.`}
          actionLabel="Browse Artisan Directory"
          actionHref={artisanDirectoryHref}
          secondaryLabel="Create an Account"
          secondaryHref="/register"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={22} />}
          title="No listings match your filter"
          description="Try clearing your search keyword, pricing filter, or verified-only toggle."
          actionLabel="Reset filters"
          onAction={resetFilters}
          secondaryLabel="Browse Artisan Directory"
          secondaryHref={artisanDirectoryHref}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {paginated.map((service) => {
              const artisan = service.artisan_profiles;
              if (!artisan) return null;
              const businessName = artisan.business_name?.trim() || 'HandyNG Artisan';
              const isVerified = artisan.verification_status === 'verified';
              const hasReviews = artisan.total_reviews > 0;

              return (
                <Card key={service.id} padding="md" className="flex h-full flex-col gap-4">
                  {/* Artisan header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-xs font-bold text-brand"
                      >
                        {getInitials(businessName)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-ink truncate">{businessName}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          {isVerified && (
                            <Badge
                              variant="primary"
                              size="sm"
                              icon={<ShieldCheckIcon size={11} />}
                            >
                              Verified
                            </Badge>
                          )}
                          {artisan.promoted_badge && (
                            <Badge variant="featured" size="sm">
                              {artisan.promoted_badge}
                            </Badge>
                          )}
                          {!artisan.promoted_badge && artisan.is_featured_plan && (
                            <Badge variant="featured" size="sm">
                              Featured
                            </Badge>
                          )}
                          {hasReviews && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink">
                              <StarIcon
                                size={13}
                                className="text-status-warning fill-status-warning"
                              />
                              <span>{Number(artisan.average_rating).toFixed(1)}</span>
                              <span className="text-ink-muted">({artisan.total_reviews})</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <SaveArtisanButton artisanId={artisan.id} artisanName={businessName} compact />
                  </div>

                  {/* Individual service details */}
                  <div className="border-t border-line pt-3.5">
                    <p className="text-base font-semibold text-ink">{service.name}</p>
                    {service.description && (
                      <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed line-clamp-2">
                        {service.description}
                      </p>
                    )}
                  </div>

                  {/* Pricing + coverage radius */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas px-3.5 py-2.5 text-xs">
                    <div>
                      <span className="text-ink-muted">{PRICING_LABELS[service.pricing_type]}</span>
                      <p className="mt-0.5 text-sm font-semibold text-brand tabular-nums">
                        {formatPrice(service)}
                      </p>
                    </div>
                    {artisan.service_radius != null && artisan.service_radius > 0 && (
                      <span className="inline-flex items-center gap-1 text-ink-secondary">
                        <MapPinIcon size={13} className="text-brand" />
                        <span>Up to {artisan.service_radius} km</span>
                      </span>
                    )}
                  </div>

                  {/* Clear separation between viewing artisan profile & requesting service */}
                  <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-1">
                    <Link
                      href={`/artisans/${artisan.id}`}
                      className="inline-flex flex-1 min-h-[40px] items-center justify-center rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs sm:text-sm font-semibold text-ink hover:bg-canvas transition-colors whitespace-nowrap"
                    >
                      View Profile
                    </Link>
                    <Link
                      href={`/requests/new?artisan_id=${encodeURIComponent(artisan.id)}&service_id=${encodeURIComponent(service.id)}`}
                      className="inline-flex flex-1 min-h-[40px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
                    >
                      Request Service
                    </Link>
                  </div>
                </Card>
              );
            })}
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
