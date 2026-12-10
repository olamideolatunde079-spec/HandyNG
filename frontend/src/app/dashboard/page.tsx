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
import ProfileCompletionIndicator from '@/components/ui/ProfileCompletionIndicator';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  ArrowRightIcon,
  BellIcon,
  BookmarkIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  ClipboardIcon,
  CreditCardIcon,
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
import { getAccountCapabilities } from '@/services/capabilities';
import { getNotificationsForScope } from '@/services/notifications';
import { readSavedJobIds } from '@/components/discovery/SaveJobButton';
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
  const [savedJobsCount, setSavedJobsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const hasOfferServices = capabilities.includes('offer_services') || profile?.role === 'artisan';
  const capabilityState = getAccountCapabilities(profile);
  const unreadNotifications = getNotificationsForScope('account').filter((n) => !n.read);

  useEffect(() => {
    setSavedJobsCount(readSavedJobIds().length);
  }, []);

  useEffect(() => {
    if (!initialized || !profile || !token) return;

    let active = true;
    setLoading(true);
    setLoadError('');

    const requestsPromise = fetchMyRequests(token, undefined, 'customer').catch(
      () => [] as PopulatedServiceRequest[]
    );
    const reviewsPromise = fetchMyReviews(token).catch(() => [] as PopulatedReview[]);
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
  }, [initialized, profile, token, hasOfferServices]);

  const activeRequestCount = requests.filter(
    (r) => r.status === 'pending' || r.status === 'accepted' || r.status === 'in_progress'
  ).length;
  const completedRequestCount = requests.filter((r) => r.status === 'completed').length;

  const extraCapabilities = CAPABILITY_DEFINITIONS.filter((cap) =>
    ['find_employment', 'hire_workers', 'business'].includes(cap.id)
  );

  const completionFields = [
    { label: 'First & Last Name', completed: Boolean(profile?.first_name && profile?.last_name) },
    { label: 'Phone Number', completed: Boolean(profile?.phone) },
    { label: 'City & State', completed: Boolean(profile?.city && profile?.state) },
    { label: 'Street Address', completed: Boolean(profile?.address) },
    { label: 'Profile Photo', completed: Boolean(profile?.avatar_url) },
  ];

  return (
    <CustomerDashboardLayout
      title={profile ? `Welcome, ${profile.first_name}` : 'Account Hub'}
      subtitle="Manage your HandyNG services, active capabilities, payments, and account activity"
      headerActions={
        <div className="flex items-center gap-2">
          {hasOfferServices && (
            <Link
              href="/artisan/dashboard"
              className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
            >
              Open Provider Studio
            </Link>
          )}
          <Link
            href="/dashboard/capabilities"
            className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
          >
            Manage Capabilities
          </Link>
        </div>
      }
    >
      {!initialized || !profile || loading ? (
        <LoadingState label="Loading your account overview…" />
      ) : (
        <div className="space-y-6">
          {loadError && <Alert variant="error">{loadError}</Alert>}

          {/* Profile completion & unread alerts row */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <ProfileCompletionIndicator
              fields={completionFields}
              ctaHref="/dashboard/profile"
              ctaLabel="Complete Profile"
              className="lg:col-span-2"
            />

            <Card padding="md" className="flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-light text-brand">
                    <BellIcon size={16} />
                  </span>
                  <p className="text-sm font-semibold text-ink">Unread Alerts</p>
                </div>
                <Badge variant={unreadNotifications.length > 0 ? 'primary' : 'neutral'} size="sm">
                  {unreadNotifications.length}
                </Badge>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                {unreadNotifications[0]?.title ??
                  'You have no unread alerts across your requests or payments.'}
              </p>
              <Link
                href="/dashboard/notifications"
                className="text-xs font-semibold text-brand hover:underline"
              >
                Open Notifications Center &rarr;
              </Link>
            </Card>
          </div>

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
                    const capStatus = capabilityState.statuses[capId];
                    return (
                      <div
                        key={capId}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-light px-3 py-1 text-xs font-semibold text-brand"
                      >
                        <CheckCircleIcon size={12} />
                        <span>{def.shortTitle}</span>
                        {capStatus === 'pending_setup' && (
                          <span className="text-[10px] text-amber-800">(Setup Pending)</span>
                        )}
                      </div>
                    );
                  })}
                  {profile.role === 'admin' && (
                    <Badge variant="info" size="md" icon={<ShieldCheckIcon size={13} />}>
                      Administrator
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <Link
                  href="/dashboard/payments"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
                >
                  <CreditCardIcon size={14} className="text-brand" />
                  <span>Payments</span>
                </Link>
                <Link
                  href="/dashboard/capabilities"
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-brand-border bg-brand-light px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-subtle transition-colors"
                >
                  <span>Manage Capabilities</span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>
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
                label="Active Requests"
                value={activeRequestCount}
                helper="Pending, accepted, or in progress"
                icon={<ClipboardIcon size={20} />}
              />
              <StatCard
                label="Completed Requests"
                value={completedRequestCount}
                helper="Finished service bookings"
                icon={<CheckCircleIcon size={20} />}
              />
              <StatCard
                label="Reviews Written"
                value={reviews.length}
                helper="Verified customer feedback"
                icon={<StarIcon size={20} />}
              />
              <StatCard
                label="Saved Jobs"
                value={savedJobsCount}
                helper="Bookmarked local vacancies"
                icon={<BookmarkIcon size={20} />}
              />
            </div>

            {/* Quick actions + Recent requests */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card padding="md" className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                  <h3 className="text-sm font-semibold text-ink">Recent Service Requests</h3>
                  <Link
                    href="/dashboard/requests"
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
                    href="/dashboard/requests"
                    className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                  >
                    <span>My Requests &amp; Quotes</span>
                    <ArrowRightIcon size={15} className="text-ink-muted" />
                  </Link>
                  <Link
                    href="/dashboard/payments"
                    className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                  >
                    <span>Payments &amp; Receipts</span>
                    <ArrowRightIcon size={15} className="text-ink-muted" />
                  </Link>
                  <Link
                    href="/dashboard/jobs"
                    className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                  >
                    <span>Employment &amp; Saved Jobs</span>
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
