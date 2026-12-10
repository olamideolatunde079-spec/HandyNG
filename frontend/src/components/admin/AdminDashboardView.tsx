'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import { Alert, Badge, Card, LoadingState, StatCard } from '@/components/ui';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  CreditCardIcon,
  FlagIcon,
  MegaphoneIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { formatNgn } from '@/components/ui/PaymentSummary';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { AdminOverviewData, fetchAdminOverview } from '@/services/admin';
import { fetchAdminRevenueWorkspace } from '@/services/monetization';
import type { RevenueSummaryMetrics } from '@/types/marketplace';

export default function AdminDashboardView() {
  const { authorized } = useRequireAuth('admin');
  const { adminTier, hasAdminPermission } = useAuth();
  const token = useAuthToken();

  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [revSummary, setRevSummary] = useState<RevenueSummaryMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const canViewRevenue = hasAdminPermission('can_view_revenue_centre');

  useEffect(() => {
    if (!authorized || !token) return;
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      fetchAdminOverview(token),
      canViewRevenue ? fetchAdminRevenueWorkspace(token).catch(() => null) : Promise.resolve(null),
    ])
      .then(([res, revRes]) => {
        if (!active) return;
        setData(res);
        if (revRes) setRevSummary(revRes.summary);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load admin summary.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authorized, token, canViewRevenue]);

  const queues = data
    ? [
        {
          href: '/admin/verification',
          label: 'ID Verifications',
          count: data.pendingVerifications.length,
          icon: ShieldCheckIcon,
          show: hasAdminPermission('can_verify_artisans'),
        },
        {
          href: '/admin/payments',
          label: 'Manual Transfers',
          count: data.pendingManualPaymentsCount,
          icon: CreditCardIcon,
          show: hasAdminPermission('can_confirm_manual_payments'),
        },
        {
          href: '/admin/job-requests',
          label: 'Job Queue',
          count: data.pendingJobRequests,
          icon: BriefcaseIcon,
          show: hasAdminPermission('can_manage_jobs_ads'),
        },
        {
          href: '/admin/advertisements',
          label: 'Ad Approvals',
          count: data.pendingAdRequests,
          icon: MegaphoneIcon,
          show: hasAdminPermission('can_manage_jobs_ads'),
        },
        {
          href: '/admin/disputes',
          label: 'Open Disputes',
          count: data.openDisputesCount,
          icon: ShieldAlertIcon,
          show: hasAdminPermission('can_moderate_reviews_reports'),
        },
        {
          href: '/admin/reports',
          label: 'Safety Reports',
          count: data.openReportsCount,
          icon: FlagIcon,
          show: hasAdminPermission('can_moderate_reviews_reports'),
        },
      ].filter((item) => item.show)
    : [];

  const totalPendingReviews = data
    ? data.pendingVerifications.length +
      data.pendingManualPaymentsCount +
      data.pendingJobRequests +
      data.pendingAdRequests
    : 0;

  return (
    <AdminDashboardLayout
      title="Admin Overview"
      subtitle={
        adminTier === 'super_admin'
          ? 'Platform metrics, approval queues, and moderation'
          : 'Your assigned moderation queues'
      }
      headerActions={
        hasAdminPermission('can_verify_artisans') ? (
          <Link
            href="/admin/verification"
            className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
          >
            Verification Queue
          </Link>
        ) : undefined
      }
    >
      {loading || !data ? (
        <LoadingState label="Loading platform overview…" />
      ) : (
        <div className="space-y-6">
          {error && <Alert variant="error">{error}</Alert>}

          {/* 4 High-Signal KPI Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Total Users"
              value={data.usersTotal}
              helper={`${data.servicesTotal} active services`}
              icon={<UsersIcon size={20} />}
            />
            <StatCard
              label="Providers"
              value={data.artisansTotal}
              helper={`${data.verifiedCount} verified`}
              icon={<WrenchIcon size={20} />}
            />
            <StatCard
              label="Pending Approvals"
              value={totalPendingReviews}
              helper={`${data.serviceRequestsTotal} total requests`}
              icon={<ShieldCheckIcon size={20} />}
            />
            <StatCard
              label="Disputes & Reports"
              value={data.openDisputesCount + data.openReportsCount}
              helper={`${data.publishedAdsCount} live ads`}
              icon={<ShieldAlertIcon size={20} />}
            />
          </div>

          {canViewRevenue && revSummary && (
            <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Platform Revenue (Earned)
                  </p>
                  <p className="mt-1 text-2xl font-bold text-brand tabular-nums">
                    {formatNgn(revSummary.totalPlatformRevenueNgn)}
                  </p>
                </div>
                <div className="border-l border-line pl-6">
                  <p className="text-xs text-ink-muted">Net After Gateway Fees</p>
                  <p className="mt-0.5 text-base font-semibold text-ink tabular-nums">
                    {formatNgn(revSummary.netPlatformRevenueNgn)}
                  </p>
                </div>
                <div className="border-l border-line pl-6">
                  <p className="text-xs text-ink-muted">Pending Verification</p>
                  <p className="mt-0.5 text-base font-semibold text-status-warning tabular-nums">
                    {formatNgn(revSummary.pendingPaymentsNgn)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/admin/revenue"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
                >
                  <TrendingUpIcon size={14} />
                  <span>Open Revenue Centre</span>
                </Link>
                {hasAdminPermission('can_manage_monetization_settings') && (
                  <Link
                    href="/admin/monetization"
                    className="inline-flex min-h-[36px] items-center rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:border-line-strong transition-colors whitespace-nowrap"
                  >
                    Configure Pricing
                  </Link>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Verification Queue */}
            <Card padding="md" className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">Pending Verifications</h2>
                {hasAdminPermission('can_verify_artisans') && (
                  <Link
                    href="/admin/verification"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    <span>Review all</span>
                    <ArrowRightIcon size={14} />
                  </Link>
                )}
              </div>

              {data.pendingVerifications.length === 0 ? (
                <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-5 text-sm text-ink-secondary">
                  <CheckCircleIcon size={18} className="text-brand shrink-0" />
                  <span>All pending verifications have been reviewed.</span>
                </div>
              ) : (
                <ul className="divide-y divide-line">
                  {data.pendingVerifications.slice(0, 5).map((item) => {
                    const user = item.artisan?.user;
                    const name = user
                      ? `${user.first_name} ${user.last_name}`.trim()
                      : (item.artisan?.business_name ?? 'Artisan');
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-ink">{name}</p>
                          <p className="text-xs text-ink-muted">
                            {item.document_type} &middot;{' '}
                            {new Date(item.submitted_at).toLocaleDateString('en-NG')}
                          </p>
                        </div>
                        {hasAdminPermission('can_verify_artisans') && (
                          <Link
                            href="/admin/verification"
                            className="text-xs font-semibold text-brand hover:underline"
                          >
                            Inspect &rarr;
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            {/* Attention Queues */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">Action Queues</h2>
                <Badge variant="primary" size="sm">
                  {adminTier === 'super_admin' ? 'Super Admin' : 'Admin'}
                </Badge>
              </div>
              <div className="space-y-2">
                {queues.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={16} className="text-brand" />
                        <span>{item.label}</span>
                      </span>
                      {item.count > 0 ? (
                        <Badge variant="warning" size="sm">
                          {item.count}
                        </Badge>
                      ) : (
                        <span className="text-xs text-ink-muted">0</span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
