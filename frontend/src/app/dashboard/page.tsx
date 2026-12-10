'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import { StatusBadge } from '@/components/ui/Badge';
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
  SearchIcon,
  ShieldCheckIcon,
  StarIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { fetchMyRequests, PopulatedServiceRequest } from '@/services/requests';
import { fetchMyReviews, PopulatedReview } from '@/services/reviews';
import { fetchMyArtisanProfile } from '@/services/profile';
import { getAccountCapabilities } from '@/services/capabilities';
import { getNotificationsForScope } from '@/services/notifications';
import { readSavedJobIds } from '@/components/discovery/SaveJobButton';
import { readSavedArtisanIds } from '@/components/discovery/SaveArtisanButton';
import { ArtisanProfile } from '@/types/database';
import { CAPABILITY_DEFINITIONS, CapabilityId } from '@/types/capabilities';

function WorkspaceIcon({ id }: { id: CapabilityId }) {
  switch (id) {
    case 'find_services':
      return <SearchIcon size={16} />;
    case 'offer_services':
      return <WrenchIcon size={16} />;
    case 'find_employment':
      return <BriefcaseIcon size={16} />;
    case 'hire_workers':
      return <UsersIcon size={16} />;
    case 'business':
      return <BuildingIcon size={16} />;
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
  const [savedArtisansCount, setSavedArtisansCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const hasOfferServices = capabilities.includes('offer_services') || profile?.role === 'artisan';
  const capabilityState = getAccountCapabilities(profile);
  const unreadCount = getNotificationsForScope('account').filter((n) => !n.read).length;

  useEffect(() => {
    setSavedJobsCount(readSavedJobIds().length);
    setSavedArtisansCount(readSavedArtisanIds().length);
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

  const completionFields = [
    { label: 'Name', completed: Boolean(profile?.first_name && profile?.last_name) },
    { label: 'Phone', completed: Boolean(profile?.phone) },
    { label: 'City & State', completed: Boolean(profile?.city && profile?.state) },
    { label: 'Address', completed: Boolean(profile?.address) },
    { label: 'Photo', completed: Boolean(profile?.avatar_url) },
  ];
  const isProfileIncomplete = completionFields.some((f) => !f.completed);

  const workspaces = CAPABILITY_DEFINITIONS.filter((cap) => cap.id !== 'find_services');

  return (
    <CustomerDashboardLayout
      title={profile ? `Welcome, ${profile.first_name}` : 'Account Hub'}
      subtitle="Requests, billing, and workspaces — settle jobs directly with zero commission"
    >
      {!initialized || !profile || loading ? (
        <LoadingState label="Loading your overview…" />
      ) : (
        <div className="space-y-6">
          {loadError && <Alert variant="error">{loadError}</Alert>}

          {/* Actionable top notices only when relevant */}
          {(isProfileIncomplete || unreadCount > 0 || profile.role === 'admin') && (
            <div className="space-y-3">
              {isProfileIncomplete && (
                <ProfileCompletionIndicator
                  fields={completionFields}
                  ctaHref="/dashboard/profile"
                  ctaLabel="Complete Profile"
                />
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                {unreadCount > 0 && (
                  <Link
                    href="/dashboard/notifications"
                    className="inline-flex items-center gap-2 rounded-xl border border-brand-border bg-brand-subtle/50 px-3.5 py-2 text-xs font-medium text-ink hover:bg-brand-light transition-colors"
                  >
                    <BellIcon size={14} className="text-brand" />
                    <span className="tabular-nums font-semibold">{unreadCount} unread alert{unreadCount === 1 ? '' : 's'}</span>
                    <span className="text-brand font-semibold">View &rarr;</span>
                  </Link>
                )}

                {profile.role === 'admin' && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white hover:bg-ink/90 transition-colors"
                  >
                    <ShieldCheckIcon size={14} />
                    <span>Admin Console</span>
                    <ArrowRightIcon size={13} />
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* KPI Strip */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Active Requests"
              value={activeRequestCount}
              icon={<ClipboardIcon size={19} />}
            />
            <StatCard
              label="Completed"
              value={completedRequestCount}
              icon={<CheckCircleIcon size={19} />}
            />
            <StatCard
              label="Reviews"
              value={reviews.length}
              icon={<StarIcon size={19} />}
            />
            <StatCard
              label="Saved Shortlist"
              value={savedJobsCount + savedArtisansCount}
              helper={`${savedArtisansCount} providers · ${savedJobsCount} jobs`}
              icon={<BookmarkIcon size={19} />}
            />
          </div>

          {/* Main 2-Column Content */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Recent Service Requests */}
            <Card padding="md" className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">Recent Requests</h2>
                <Link
                  href="/dashboard/requests"
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  View all &rarr;
                </Link>
              </div>

              {requests.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm text-ink-secondary">No service requests yet.</p>
                  <Link
                    href="/artisans"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                  >
                    <SearchIcon size={14} />
                    <span>Browse Artisans</span>
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {requests.slice(0, 5).map((req) => (
                    <li key={req.id}>
                      <Link
                        href="/dashboard/requests"
                        className="flex items-center justify-between gap-3 py-3 hover:bg-canvas/60 -mx-2 px-2 rounded-lg transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">{req.title}</p>
                          <p className="truncate text-xs text-ink-muted">{req.location}</p>
                        </div>
                        <StatusBadge status={req.status} size="sm" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {/* Unified Workspaces & Capabilities */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">Workspaces</h2>
                <Link
                  href="/dashboard/capabilities"
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  Manage &rarr;
                </Link>
              </div>

              <div className="divide-y divide-line">
                {workspaces.map((cap) => {
                  const isActive = capabilities.includes(cap.id);
                  const capStatus = capabilityState.statuses[cap.id];
                  const targetHref =
                    cap.id === 'offer_services'
                      ? hasOfferServices
                        ? '/artisan/dashboard'
                        : '/dashboard/capabilities?enable=offer_services'
                      : cap.workspaceHref ?? '/dashboard/capabilities';

                  return (
                    <Link
                      key={cap.id}
                      href={targetHref}
                      className="flex items-center justify-between gap-3 py-3 -mx-2 px-2 rounded-lg hover:bg-canvas transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                            isActive
                              ? 'border-brand-border bg-brand-light text-brand'
                              : 'border-line bg-canvas text-ink-muted'
                          }`}
                        >
                          <WorkspaceIcon id={cap.id} />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">
                            {cap.id === 'offer_services' && hasOfferServices
                              ? 'Provider Studio'
                              : cap.shortTitle}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            {cap.id === 'offer_services' && hasOfferServices
                              ? artisanProfile?.business_name || 'Manage services & jobs'
                              : capStatus === 'pending_setup'
                                ? 'Setup pending'
                                : isActive
                                  ? 'Active'
                                  : 'Tap to enable'}
                          </p>
                        </div>
                      </div>
                      <ArrowRightIcon size={14} className="shrink-0 text-ink-muted" />
                    </Link>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
