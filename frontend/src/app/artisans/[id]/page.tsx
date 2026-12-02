import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { fetchArtisanProfile } from '@/services/artisans';
import { PricingType } from '@/types/database';
import { PublicLayout } from '@/components/layout';
import {
  Badge,
  Card,
  ImagePlaceholder,
  StatusBadge,
} from '@/components/ui';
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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const { artisan, profile } = await fetchArtisanProfile(id);
    const name =
      artisan.business_name?.trim() || `${profile.first_name} ${profile.last_name}`.trim();
    return {
      title: name,
      description: artisan.bio ?? `View ${name}'s services and availability on HandyNG.`,
    };
  } catch {
    return { title: 'Artisan Profile' };
  }
}

const PRICING_LABELS: Record<PricingType, string> = {
  fixed: 'Fixed price',
  starting_from: 'Starting from',
  negotiable: 'Negotiable',
  inspection_required: 'After inspection',
};

function StarRatingSummary({ rating, total }: { rating: number; total: number }) {
  if (total <= 0) {
    return <span className="text-sm text-ink-muted">No customer reviews yet</span>;
  }

  const r = Number(rating);
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${r.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <StarIcon
            key={n}
            size={16}
            className={
              n <= Math.round(r)
                ? 'text-status-warning fill-status-warning'
                : 'text-line-strong'
            }
          />
        ))}
      </div>
      <span className="text-sm font-semibold text-ink">{r.toFixed(1)}</span>
      <span className="text-sm text-ink-muted">
        ({total} review{total !== 1 ? 's' : ''})
      </span>
    </div>
  );
}

export default async function ArtisanProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let data: Awaited<ReturnType<typeof fetchArtisanProfile>>;
  try {
    data = await fetchArtisanProfile(id);
  } catch {
    notFound();
  }

  const { artisan, profile, services, service_areas, portfolio, reviews } = data;

  const fullName = `${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim();
  const displayName = artisan.business_name?.trim() || fullName || 'HandyNG Artisan';
  const showPersonalSubtitle =
    Boolean(artisan.business_name?.trim()) &&
    Boolean(fullName) &&
    artisan.business_name?.trim().toLowerCase() !== fullName.toLowerCase();

  // Never expose profile.phone or private address fields publicly
  const location = [profile.city, profile.state].filter(Boolean).join(', ');
  const isVerified = artisan.verification_status === 'verified';
  const initials = getInitials(displayName);

  return (
    <PublicLayout>
      {/* Breadcrumb Bar */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            href="/artisans"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-brand transition-colors"
          >
            <ArrowLeftIcon size={16} />
            <span>Back to Artisans</span>
          </Link>

          <Link
            href={`/requests/new?artisan_id=${encodeURIComponent(id)}`}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
          >
            Request Service
          </Link>
        </div>
      </section>

      {/* Profile Body */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Profile Identity Card (Initials Avatar only — no human photo) */}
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
                      <Badge
                        variant="primary"
                        size="md"
                        icon={<ShieldCheckIcon size={13} />}
                      >
                        Verified Artisan
                      </Badge>
                    ) : (
                      <StatusBadge status={artisan.verification_status} />
                    )}
                  </div>

                  {showPersonalSubtitle && (
                    <p className="mt-1 text-sm text-ink-muted">{fullName}</p>
                  )}

                  <div className="mt-2.5">
                    <StarRatingSummary
                      rating={artisan.average_rating}
                      total={artisan.total_reviews}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-secondary">
                    {location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon size={16} className="text-brand" />
                        <span>{location}</span>
                      </span>
                    )}
                    {artisan.years_experience != null && artisan.years_experience > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <BriefcaseIcon size={16} className="text-brand" />
                        <span>
                          {artisan.years_experience} year
                          {artisan.years_experience !== 1 ? 's' : ''} experience
                        </span>
                      </span>
                    )}
                    {artisan.completed_jobs > 0 && (
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircleIcon size={16} className="text-brand" />
                        <span>
                          {artisan.completed_jobs} completed job
                          {artisan.completed_jobs !== 1 ? 's' : ''}
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {artisan.bio && (
                <div className="mt-6 border-t border-line pt-5">
                  <h2 className="text-sm font-semibold text-ink">About</h2>
                  <p className="mt-2 text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                    {artisan.bio}
                  </p>
                </div>
              )}

              {isVerified && (
                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-brand-border bg-brand-subtle px-4 py-3 text-xs text-ink-secondary">
                  <ShieldCheckIcon size={16} className="mt-0.5 shrink-0 text-brand" />
                  <p>
                    This artisan&apos;s identity verification submission has been reviewed by
                    HandyNG. Customers should still confirm job scope and pricing directly before
                    work begins.
                  </p>
                </div>
              )}
            </Card>

            {/* Services Offered */}
            <Card padding="lg">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
                  <WrenchIcon size={18} className="text-brand" />
                  <span>Services Offered</span>
                </h2>
                <span className="text-xs font-medium text-ink-muted">
                  {services.length} listed
                </span>
              </div>

              {services.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  This artisan has not published individual services yet. You can still send a
                  general service request using the button on this page.
                </p>
              ) : (
                <div className="divide-y divide-line">
                  {services.map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-col justify-between gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-semibold text-ink">{s.name}</h3>
                          {s.service_categories && (
                            <Link
                              href={`/services/${s.service_categories.slug}`}
                              className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink-secondary hover:border-brand-border hover:text-brand transition-colors"
                            >
                              {s.service_categories.name}
                            </Link>
                          )}
                        </div>
                        {s.description && (
                          <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                            {s.description}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-row items-center justify-between gap-4 sm:flex-col sm:items-end sm:text-right">
                        <div>
                          <p className="text-xs font-medium text-ink-muted">
                            {PRICING_LABELS[s.pricing_type]}
                          </p>
                          {s.price_from != null && (
                            <p className="mt-0.5 text-sm font-semibold text-brand">
                              ₦{Number(s.price_from).toLocaleString()}
                              {s.price_to != null && ` – ₦${Number(s.price_to).toLocaleString()}`}
                            </p>
                          )}
                        </div>

                        <Link
                          href={`/requests/new?artisan_id=${encodeURIComponent(id)}&service_id=${encodeURIComponent(s.id)}`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
                        >
                          <span>Request This</span>
                          <ArrowRightIcon size={14} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Portfolio (only if backend returned real items) */}
            {portfolio.length > 0 && (
              <Card padding="lg">
                <h2 className="mb-4 text-lg font-semibold text-ink">Work Samples</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                  {portfolio.map((item) => (
                    <div key={item.id} className="space-y-2">
                      <ImagePlaceholder
                        src={item.image_url}
                        alt={item.title}
                        aspectRatio="4:3"
                        rounded="xl"
                      />
                      <div>
                        <p className="text-sm font-medium text-ink">{item.title}</p>
                        {item.description && (
                          <p className="text-xs text-ink-muted line-clamp-2">{item.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Reviews */}
            <Card padding="lg">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-ink">
                <StarIcon size={18} className="text-status-warning fill-status-warning" />
                <span>Customer Reviews</span>
              </h2>

              {reviews.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No customer reviews yet. Reviews appear after a customer completes a service
                  request with this artisan.
                </p>
              ) : (
                <div className="divide-y divide-line">
                  {reviews.map((r) => (
                    <div key={r.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-0.5" aria-label={`${r.rating} stars`}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <StarIcon
                              key={n}
                              size={14}
                              className={
                                n <= r.rating
                                  ? 'text-status-warning fill-status-warning'
                                  : 'text-line-strong'
                              }
                            />
                          ))}
                        </div>
                        <span className="text-xs text-ink-muted">
                          {new Date(r.created_at).toLocaleDateString('en-NG', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      {r.comment && (
                        <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                          {r.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-5">
            {/* Primary Request CTA */}
            <Card padding="md" className="lg:sticky lg:top-24">
              <h2 className="text-base font-semibold text-ink">Request a Service</h2>
              <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                Send {displayName} your job description, location, and preferred schedule.
              </p>

              <Link
                href={`/requests/new?artisan_id=${encodeURIComponent(id)}`}
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
              >
                <span>Request Service</span>
                <ArrowRightIcon size={16} />
              </Link>

              <p className="mt-3 text-xs text-ink-muted leading-relaxed">
                Sign in with a customer account to submit and track your request. Private phone
                numbers are not displayed publicly.
              </p>
            </Card>

            {/* Coverage Areas */}
            {service_areas.length > 0 && (
              <Card padding="md">
                <h2 className="text-sm font-semibold text-ink">Service Coverage Areas</h2>
                <ul className="mt-3 space-y-2.5">
                  {service_areas.map((area) => (
                    <li
                      key={area.id}
                      className="flex items-start gap-2 text-sm text-ink-secondary"
                    >
                      <MapPinIcon size={16} className="mt-0.5 shrink-0 text-brand" />
                      <span>
                        {[area.area, area.city, area.state].filter(Boolean).join(', ')}
                        {area.radius_km != null && area.radius_km > 0 && (
                          <span className="ml-1 text-xs text-ink-muted">
                            (±{area.radius_km} km)
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            {/* Factual Profile Metrics */}
            <Card padding="md" className="bg-brand-subtle border-brand-border">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold text-ink">
                    {artisan.total_reviews > 0
                      ? Number(artisan.average_rating).toFixed(1)
                      : '—'}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">Rating</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-ink">{artisan.total_reviews}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">Reviews</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-ink">{artisan.completed_jobs}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">Jobs</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
