'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Card, { StatCard } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClipboardIcon,
  GridIcon,
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { fetchMyRequests, PopulatedServiceRequest } from '@/services/requests';
import { fetchMyReviews, PopulatedReview } from '@/services/reviews';
import { fetchMyArtisanProfile } from '@/services/profile';
import { ArtisanProfile } from '@/types/database';
import {
  CAPABILITY_DEFINITIONS,
  CapabilityId,
  getCapabilityDefinition,
} from '@/types/capabilities';

function CapabilityIcon({ id }: { id: CapabilityId }) {
  switch (id) {
    case 'find_services':
      return <SearchIcon size={18} />;
    case 'offer_services':
      return <WrenchIcon size={18} />;
    case 'find_employment':
      return <BriefcaseIcon size={18} />;
    case 'hire_workers':
      return <UsersIcon size={18} />;
    case 'business':
      return <BuildingIcon size={18} />;
  }
}

export default function UnifiedDashboardPage() {
  const { initialized } = useRequireAuth();
  const { profile, capabilities } = useAuth();
  const token = useAuthToken();

  const [requests, setRequests] = useState<PopulatedServiceRequest[]>([]);
  const [reviews, setReviews] = useState<PopulatedReview[]>([]);
  const [artisanProfile, setArtisanProfile] = useState<ArtisanProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const hasOfferServices = capabilities.includes('offer_services');
  const isLegacyArtisan = profile?.role === 'artisan';

  useEffect(() => {
    if (!initialized || !profile || !token) return;

    let active = true;
    setLoading(true);
    setLoadError('');

    const requestsPromise = fetchMyRequests(token).catch(() => [] as PopulatedServiceRequest[]);
    const reviewsPromise = isLegacyArtisan
      ? Promise.resolve([] as PopulatedReview[])
      : fetchMyReviews(token).catch(() => [] as PopulatedReview[]);
    const artisanPromise = hasOfferServices
      ? fetchMyArtisanProfile(token).catch(() => null)
      : Promise.resolve(null);

    Promise.all([requestsPromise, reviewsPromise, artisanPromise])
      .then(([reqs, revs, art]) => {
        if (!active) return;
        setRequests(reqs);
        setReviews(revs);
        setArtisanProfile(art);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load dashboard summary.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialized, profile, token, hasOfferServices, isLegacyArtisan]);

  const activeRequestCount = requests.filter(
    (r) => r.status === 'pending' || r.status === 'accepted' || r.status === 'in_progress'
  ).length;
  const completedRequestCount = requests.filter((r) => r.status === 'completed').length;

  const extraCapabilities = CAPABILITY_DEFINITIONS.filter((cap) =>
    ['find_employment', 'hire_workers', 'business'].includes(cap.id)
  );

  return (
    <CustomerDashboardLayout
      title={profile ? `Welcome, ${profile.first_name}` : 'Account Overview'}
      subtitle="Manage your HandyNG services, active capabilities, and account activity"
      headerActions={
        <Link
          href="/dashboard/capabilities"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
        >
          Manage Capabilities
        </Link>
      }
    >
      {!initialized || !profile || loading ? (
        <LoadingState label="Loading your account overview…" />
      ) : (
        <div className="space-y-6">
          {loadError && <Alert variant="error">{loadError}</Alert>}

          {/* Active Capabilities Banner */}
          <Card padding="md">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  <GridIcon size={14} className="text-brand" />
                  <span>Active Account Capabilities</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {capabilities.map((capId) => {
                    const def = getCapabilityDefinition(capId);
                    return (
                      <Badge
                        key={capId}
                        variant="primary"
                        size="md"
                        icon={<CheckCircleIcon size={13} />}
                      >
                        {def.shortTitle}
                      </Badge>
                    );
                  })}
                  {profile.role === 'admin' && (
                    <Badge variant="info" size="md" icon={<ShieldCheckIcon size={13} />}>
                      Administrator
                    </Badge>
                  )}
                </div>
              </div>

              <Link
                href="/dashboard/capabilities"
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-brand-border bg-brand-light px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-subtle transition-colors"
              >
                <span>Manage Capabilities</span>
                <ArrowRightIcon size={14} />
              </Link>
            </div>
          </Card>

          {/* Admin shortcut if admin */}
          {profile.role === 'admin' && (
            <Card padding="md" className="border-brand-border bg-brand-subtle/50">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-white">
                    <ShieldCheckIcon size={18} />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-ink">Administrator Access</h2>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Review artisan verification documents and oversee marketplace records.
                    </p>
                  </div>
                </div>
                <Link
                  href="/admin"
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-ink/90 transition-colors"
                >
                  <span>Open Admin Console</span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>
            </Card>
          )}

          {/* Find Services Section (always active) */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-ink">Find &amp; Hire Artisans</h2>
                <p className="text-xs text-ink-muted">
                  Browse local service providers across Jalingo, Taraba State, and Nigeria.
                </p>
              </div>
              <Link
                href="/artisans"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
              >
                <span>Browse Artisans</span>
                <ArrowRightIcon size={15} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label={isLegacyArtisan ? 'Incoming Active Jobs' : 'Active Requests'}
                value={activeRequestCount}
                helper="Pending, accepted, or in progress"
                icon={<ClipboardIcon size={20} />}
              />
              <StatCard
                label={isLegacyArtisan ? 'Completed Jobs' : 'Completed Requests'}
                value={completedRequestCount}
                helper="Finished service jobs"
                icon={<CheckCircleIcon size={20} />}
              />
              {!isLegacyArtisan ? (
                <StatCard
                  label="Reviews Written"
                  value={reviews.length}
                  helper="Verified customer feedback"
                  icon={<StarIcon size={20} />}
                />
              ) : (
                <StatCard
                  label="Customer Rating"
                  value={artisanProfile ? Number(artisanProfile.average_rating).toFixed(1) : '0.0'}
                  helper={
                    artisanProfile
                      ? `${artisanProfile.total_reviews} review${artisanProfile.total_reviews !== 1 ? 's' : ''}`
                      : 'Provider metrics'
                  }
                  icon={<StarIcon size={20} />}
                />
              )}
              <Card padding="md" className="flex flex-col justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-brand">
                    <UserIcon size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink-muted">Account Profile</p>
                    <p className="truncate text-sm font-semibold text-ink">
                      {[profile.city, profile.state].filter(Boolean).join(', ') || 'Location not set'}
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard/profile"
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  Edit profile &rarr;
                </Link>
              </Card>
            </div>

            {/* Quick actions + Recent requests */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card padding="md" className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                  <h3 className="text-sm font-semibold text-ink">
                    {isLegacyArtisan ? 'Recent Incoming Requests' : 'Recent Service Requests'}
                  </h3>
                  <Link
                    href={isLegacyArtisan ? '/artisan/requests' : '/dashboard/requests'}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    View all &rarr;
                  </Link>
                </div>

                {requests.length === 0 ? (
                  <div className="py-6 text-center">
                    <p className="text-sm text-ink-secondary">No service requests yet.</p>
                    <Link
                      href="/artisans"
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                    >
                      <SearchIcon size={14} />
                      <span>Find an Artisan</span>
                    </Link>
                  </div>
                ) : (
                  <ul className="divide-y divide-line">
                    {requests.slice(0, 4).map((req) => (
                      <li
                        key={req.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">{req.title}</p>
                          <p className="truncate text-xs text-ink-muted">{req.location}</p>
                        </div>
                        <StatusBadge status={req.status} size="sm" />
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card padding="md" className="space-y-3">
                <h3 className="text-sm font-semibold text-ink">Quick Actions</h3>
                <div className="space-y-2">
                  <Link
                    href="/artisans"
                    className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                  >
                    <span>Find an Artisan</span>
                    <ArrowRightIcon size={15} className="text-ink-muted" />
                  </Link>
                  <Link
                    href="/services"
                    className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                  >
                    <span>Browse Categories</span>
                    <ArrowRightIcon size={15} className="text-ink-muted" />
                  </Link>
                  {!isLegacyArtisan && (
                    <Link
                      href="/dashboard/requests"
                      className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                    >
                      <span>My Requests</span>
                      <ArrowRightIcon size={15} className="text-ink-muted" />
                    </Link>
                  )}
                  <Link
                    href="/dashboard/reviews"
                    className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                  >
                    <span>My Reviews</span>
                    <ArrowRightIcon size={15} className="text-ink-muted" />
                  </Link>
                </div>
              </Card>
            </div>
          </section>

          {/* Offer Services Section (capability-driven) */}
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-ink">Service Provider Workspace</h2>

            {hasOfferServices ? (
              <Card padding="md" className="border-brand-border">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                      <WrenchIcon size={20} />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-ink">
                          {artisanProfile?.business_name ||
                            `${profile.first_name} ${profile.last_name}`.trim()}
                        </h3>
                        {artisanProfile && (
                          <StatusBadge status={artisanProfile.verification_status} size="sm" />
                        )}
                      </div>
                      <p className="mt-1 text-sm text-ink-secondary">
                        Manage your listed services, incoming customer requests, verification status,
                        and business profile.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    <Link
                      href="/artisan/dashboard"
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                    >
                      <span>Open Provider Portal</span>
                      <ArrowRightIcon size={14} />
                    </Link>
                    <Link
                      href="/artisan/services"
                      className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
                    >
                      My Services
                    </Link>
                  </div>
                </div>
              </Card>
            ) : (
              <Card padding="md">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-canvas text-ink-secondary border border-line">
                      <WrenchIcon size={20} />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-ink">
                        Offer services on HandyNG
                      </h3>
                      <p className="mt-1 text-sm text-ink-secondary">
                        Activate the Offer Services capability to publish your trade listings,
                        verify your identity, and receive service requests.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/dashboard/capabilities"
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-brand-border bg-brand-light px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-subtle transition-colors"
                  >
                    <span>Manage Capabilities</span>
                    <ArrowRightIcon size={14} />
                  </Link>
                </div>
              </Card>
            )}
          </section>

          {/* Additional Marketplace Capabilities */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-ink">Additional Opportunities</h2>
              <Link
                href="/dashboard/capabilities"
                className="text-xs font-semibold text-brand hover:underline"
              >
                Capability Settings &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {extraCapabilities.map((cap) => {
                const isActive = capabilities.includes(cap.id);
                return (
                  <Card key={cap.id} padding="md" className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas text-brand border border-line">
                        <CapabilityIcon id={cap.id} />
                      </span>
                      <Badge variant={isActive ? 'primary' : 'neutral'} size="sm">
                        {isActive ? 'Active' : 'Available'}
                      </Badge>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{cap.title}</h3>
                      <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5">
                      <Link
                        href={cap.workspaceHref ?? '/dashboard/capabilities'}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                      >
                        <span>{cap.workspaceLabel ?? 'Open workspace'}</span>
                        <ArrowRightIcon size={13} />
                      </Link>
                      <Link
                        href="/dashboard/capabilities"
                        className="text-xs text-ink-muted hover:text-ink"
                      >
                        Settings
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
