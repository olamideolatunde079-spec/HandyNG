'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import { Alert, Badge, Card, LoadingState, StatCard, StatusBadge, formatNgn } from '@/components/ui';
import {
  ArrowRightIcon,
  BanknoteIcon,
  BellIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ClipboardIcon,
  ExternalLinkIcon,
  GridIcon,
  ShieldCheckIcon,
  StarIcon,
  UserIcon,
} from '@/components/ui/Icons';
import { fetchMyArtisanProfile, fetchMyServiceAreas } from '@/services/profile';
import { fetchMyServices } from '@/services/artisanServices';
import { fetchMyRequests, PopulatedServiceRequest } from '@/services/requests';
import { getArtisanEarningsSummary } from '@/services/payments';
import { getNotificationsForScope } from '@/services/notifications';
import { ArtisanProfile, Service, ServiceArea } from '@/types/database';

export default function ArtisanDashboardPage() {
  const { initialized } = useRequireAuth('artisan');
  const { profile } = useAuth();
  const token = useAuthToken();

  const [artisanProfile, setArtisanProfile] = useState<ArtisanProfile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [requests, setRequests] = useState<PopulatedServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const earningsSummary = getArtisanEarningsSummary();
  const unreadAlerts = getNotificationsForScope('provider').filter((n) => !n.read).length;

  useEffect(() => {
    if (!initialized || !token) return;
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      fetchMyArtisanProfile(token).catch(() => null),
      fetchMyServices(token).catch(() => [] as Service[]),
      fetchMyServiceAreas(token).catch(() => [] as ServiceArea[]),
      fetchMyRequests(token, undefined, 'provider').catch(() => [] as PopulatedServiceRequest[]),
    ])
      .then(([ap, svcs, ars, reqs]) => {
        if (!active) return;
        setArtisanProfile(ap);
        setServices(svcs);
        setAreas(ars);
        setRequests(reqs);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Could not load provider overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialized, token]);

  const activeJobs = requests.filter(
    (r) => r.status === 'pending' || r.status === 'accepted' || r.status === 'in_progress'
  ).length;
  const completedJobs = requests.filter((r) => r.status === 'completed').length;
  const activeServicesCount = services.filter((s) => s.is_active).length;

  const completionSteps = [
    {
      label: 'Business name & bio',
      done: Boolean(artisanProfile?.business_name && artisanProfile?.bio),
      href: '/artisan/profile',
    },
    {
      label: 'Phone & city',
      done: Boolean(profile?.phone && profile?.city),
      href: '/artisan/profile',
    },
    {
      label: 'Service areas',
      done: areas.length > 0,
      href: '/artisan/profile#service-areas',
    },
    {
      label: 'Published service',
      done: activeServicesCount > 0,
      href: '/artisan/services',
    },
    {
      label: 'Identity verified',
      done: artisanProfile?.verification_status === 'verified',
      href: '/artisan/verification',
    },
  ];
  const completionPct = Math.round(
    (completionSteps.filter((step) => step.done).length / completionSteps.length) * 100
  );

  return (
    <ArtisanDashboardLayout
      title={profile ? `Welcome, ${profile.first_name}` : 'Provider Studio'}
      subtitle="Manage incoming service requests, quotations, earnings, and verification"
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status="available" size="sm" />
          {artisanProfile && (
            <Link
              href={`/artisans/${artisanProfile.id}`}
              className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
            >
              <span>Public Profile</span>
              <ExternalLinkIcon size={13} />
            </Link>
          )}
          <Link
            href="/artisan/services"
            className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
          >
            Manage Services
          </Link>
        </div>
      }
    >
      {!initialized || !profile || loading ? (
        <LoadingState label="Loading provider studio…" />
      ) : (
        <div className="space-y-6">
          {error && <Alert variant="error">{error}</Alert>}

          {/* Verification Callout */}
          {artisanProfile && artisanProfile.verification_status !== 'verified' && (
            <Card padding="md" className="border-status-warning-border bg-status-warning-bg/50">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-amber-700 border border-status-warning-border">
                    <ShieldCheckIcon size={19} />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-ink">Identity Verification</h2>
                      <StatusBadge status={artisanProfile.verification_status} size="sm" />
                    </div>
                    <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                      {artisanProfile.verification_status === 'pending'
                        ? 'Your verification submission is currently under review by HandyNG administrators.'
                        : 'Submit a government-issued ID to earn a Verified badge and build trust with customers.'}
                    </p>
                  </div>
                </div>
                <Link
                  href="/artisan/verification"
                  className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-surface border border-line-strong px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
                >
                  <span>
                    {artisanProfile.verification_status === 'pending'
                      ? 'View Status'
                      : 'Submit Documents'}
                  </span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>
            </Card>
          )}

          {/* Profile Completion Checklist */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-ink">Provider Readiness</h2>
                <p className="text-xs text-ink-muted">
                  Complete your profile, service areas, and verification to rank higher across Jalingo &amp; Taraba State.
                </p>
              </div>
              <span className="text-sm font-bold text-brand tabular-nums">{completionPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-canvas border border-line">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
              {completionSteps.map((step) => (
                <Link
                  key={step.label}
                  href={step.href}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    step.done
                      ? 'border-brand-border bg-brand-subtle/60 text-brand'
                      : 'border-line bg-canvas text-ink-secondary hover:border-brand-border hover:text-ink'
                  }`}
                >
                  <CheckCircleIcon
                    size={14}
                    className={step.done ? 'text-brand shrink-0' : 'text-ink-muted shrink-0'}
                  />
                  <span className="truncate">{step.label}</span>
                </Link>
              ))}
            </div>
          </Card>

          {/* Key Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Active Jobs"
              value={activeJobs}
              helper="Pending, accepted, or in progress"
              icon={<ClipboardIcon size={20} />}
            />
            <StatCard
              label="Completed Jobs"
              value={completedJobs}
              helper={`${activeServicesCount} active services listed`}
              icon={<CheckCircleIcon size={20} />}
            />
            <StatCard
              label="Completed Earnings"
              value={formatNgn(earningsSummary.completedEarningsNgn)}
              helper={`${formatNgn(earningsSummary.pendingSettlementNgn)} pending settlement`}
              icon={<BanknoteIcon size={20} />}
            />
            <StatCard
              label="Customer Rating"
              value={artisanProfile ? Number(artisanProfile.average_rating).toFixed(1) : '0.0'}
              helper={
                artisanProfile
                  ? `${artisanProfile.total_reviews} review${artisanProfile.total_reviews !== 1 ? 's' : ''}`
                  : 'No reviews yet'
              }
              icon={<StarIcon size={20} />}
            />
          </div>

          {/* Recent Incoming Requests + Workspace Actions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card padding="md" className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">Incoming Service Requests</h2>
                  <p className="text-xs text-ink-muted">
                    Review client briefs, send quotations, and update job milestones.
                  </p>
                </div>
                <Link
                  href="/artisan/requests"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  <span>View all</span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>

              {requests.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-ink-secondary">
                    No incoming service requests yet. Keep your services and business profile up to
                    date so customers can find you.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <Link
                      href="/artisan/services"
                      className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                    >
                      Manage Services
                    </Link>
                    <Link
                      href="/artisan/profile"
                      className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
                    >
                      Update Business Profile
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {requests.slice(0, 5).map((req) => (
                    <li
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{req.title}</p>
                        <p className="truncate text-xs text-ink-muted">
                          {req.customer
                            ? `${req.customer.first_name} ${req.customer.last_name}`.trim()
                            : 'Customer'}{' '}
                          · {req.location}
                        </p>
                      </div>
                      <StatusBadge status={req.status} size="sm" />
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card padding="md" className="space-y-4">
              <h2 className="text-base font-semibold text-ink">Provider Tools</h2>
              <div className="space-y-2.5">
                <Link
                  href="/artisan/requests"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <ClipboardIcon size={17} className="text-brand" />
                    <span>Incoming Requests</span>
                  </span>
                  <ArrowRightIcon size={15} className="text-ink-muted" />
                </Link>
                <Link
                  href="/artisan/earnings"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <BanknoteIcon size={17} className="text-brand" />
                    <span>Earnings &amp; Payouts</span>
                  </span>
                  <ArrowRightIcon size={15} className="text-ink-muted" />
                </Link>
                <Link
                  href="/artisan/services"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <BriefcaseIcon size={17} className="text-brand" />
                    <span>My Services</span>
                  </span>
                  <ArrowRightIcon size={15} className="text-ink-muted" />
                </Link>
                <Link
                  href="/artisan/notifications"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <BellIcon size={17} className="text-brand" />
                    <span>Notifications</span>
                  </span>
                  {unreadAlerts > 0 ? (
                    <Badge variant="primary" size="sm">
                      {unreadAlerts}
                    </Badge>
                  ) : (
                    <ArrowRightIcon size={15} className="text-ink-muted" />
                  )}
                </Link>
                <Link
                  href="/artisan/profile"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <UserIcon size={17} className="text-brand" />
                    <span>Profile &amp; Portfolio</span>
                  </span>
                  <ArrowRightIcon size={15} className="text-ink-muted" />
                </Link>
                <Link
                  href="/dashboard"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <GridIcon size={17} className="text-brand" />
                    <span>Account Hub</span>
                  </span>
                  <ArrowRightIcon size={15} className="text-ink-muted" />
                </Link>
              </div>
            </Card>
          </div>
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
