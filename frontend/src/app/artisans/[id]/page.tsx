'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchArtisanProfile, ArtisanFullProfile } from '@/services/artisans';
import MarketplaceProtectedGuard from '@/components/auth/MarketplaceProtectedGuard';
import { Badge, Card, ImagePlaceholder, LoadingState, StatusBadge } from '@/components/ui';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  MapPinIcon,
  ShieldCheckIcon,
  StarIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { getInitials } from '@/lib/categoryMedia';

export default function ArtisanProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<ArtisanFullProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    let active = true;
    fetchArtisanProfile(id)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setNotFoundState(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (notFoundState) {
    notFound();
  }

  if (loading || !data) {
    return (
      <MarketplaceProtectedGuard title="Artisan Profile">
        <LoadingState label="Loading artisan profile…" />
      </MarketplaceProtectedGuard>
    );
  }

  const { artisan, profile, services, service_areas, portfolio, reviews } = data;
  const fullName = `${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim();
  const displayName = artisan.business_name?.trim() || fullName || 'HandyNG Artisan';
  const showPersonalSubtitle =
    Boolean(artisan.business_name?.trim()) &&
    Boolean(fullName) &&
    artisan.business_name?.trim().toLowerCase() !== fullName.toLowerCase();

  const location = [profile.city, profile.state].filter(Boolean).join(', ');
  const isVerified = artisan.verification_status === 'verified';
  const initials = getInitials(displayName);

  return (
    <MarketplaceProtectedGuard
      title={displayName}
      subtitle={location || 'Verified Artisan'}
      headerActions={
        <Link
          href={`/requests/new?artisan_id=${encodeURIComponent(id)}`}
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
        >
          Request Service
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/artisans"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-brand transition-colors"
          >
            <ArrowLeftIcon size={14} />
            <span>Back to Artisans Directory</span>
          </Link>
        </div>

        <Card padding="lg">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div
              aria-hidden="true"
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-2xl font-bold text-brand"
            >
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-ink">{displayName}</h1>
                {isVerified ? (
                  <Badge variant="primary" size="md" icon={<ShieldCheckIcon size={13} />}>
                    Verified Artisan
                  </Badge>
                ) : (
                  <StatusBadge status={artisan.verification_status} />
                )}
              </div>

              {showPersonalSubtitle && <p className="mt-1 text-sm text-ink-muted">{fullName}</p>}

              <div className="mt-2.5 flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon
                      key={n}
                      size={15}
                      className={
                        n <= Math.round(artisan.average_rating)
                          ? 'text-status-warning fill-status-warning'
                          : 'text-line-strong'
                      }
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-ink">
                  {Number(artisan.average_rating).toFixed(1)}
                </span>
                <span className="text-xs text-ink-muted">({artisan.total_reviews} reviews)</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-ink-secondary">
                {location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPinIcon size={15} className="text-brand" />
                    <span>{location}</span>
                  </span>
                )}
                {artisan.years_experience != null && artisan.years_experience > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseIcon size={15} className="text-brand" />
                    <span>{artisan.years_experience} years experience</span>
                  </span>
                )}
                {artisan.completed_jobs > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircleIcon size={15} className="text-brand" />
                    <span>{artisan.completed_jobs} completed jobs</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {artisan.bio && (
            <div className="mt-6 border-t border-line pt-5">
              <h2 className="text-sm font-semibold text-ink">About {displayName}</h2>
              <p className="mt-2 text-sm text-ink-secondary leading-relaxed">{artisan.bio}</p>
            </div>
          )}
        </Card>

        {/* Services offered */}
        <Card padding="lg" className="space-y-4">
          <h2 className="text-base font-semibold text-ink">Listed Services ({services.length})</h2>
          {services.length === 0 ? (
            <p className="text-sm text-ink-muted">No specific services listed yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {services.map((service) => (
                <div key={service.id} className="rounded-xl border border-line bg-canvas p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink">{service.name}</h3>
                    <Badge variant="neutral" size="sm">
                      {service.pricing_type.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  {service.description && (
                    <p className="text-xs text-ink-secondary line-clamp-2">{service.description}</p>
                  )}
                  {service.price_from != null && (
                    <p className="text-xs font-bold text-brand">
                      ₦{Number(service.price_from).toLocaleString()}
                    </p>
                  )}
                  <div className="pt-2">
                    <Link
                      href={`/requests/new?artisan_id=${encodeURIComponent(id)}&service_id=${encodeURIComponent(service.id)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                    >
                      <span>Request this service</span>
                      <ArrowRightIcon size={12} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Service areas */}
        {service_areas.length > 0 && (
          <Card padding="md" className="space-y-3">
            <h2 className="text-sm font-semibold text-ink">Coverage Areas</h2>
            <div className="flex flex-wrap gap-2">
              {service_areas.map((area) => (
                <Badge key={area.id} variant="primary" size="sm">
                  {[area.area, area.city, area.state].filter(Boolean).join(', ')}
                </Badge>
              ))}
            </div>
          </Card>
        )}
      </div>
    </MarketplaceProtectedGuard>
  );
}
