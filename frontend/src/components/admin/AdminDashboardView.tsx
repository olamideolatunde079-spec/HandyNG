'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Card, { StatCard } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  ClipboardIcon,
  FileTextIcon,
  FlagIcon,
  GridIcon,
  MegaphoneIcon,
  ShieldCheckIcon,
  UsersIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { AdminOverviewData, fetchAdminOverview } from '@/services/admin';

export default function AdminDashboardView() {
  const { authorized } = useRequireAuth('admin');
  const token = useAuthToken();

  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authorized || !token) return;
    let active = true;
    setLoading(true);
    setError('');

    fetchAdminOverview(token)
      .then((res) => {
        if (active) setData(res);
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
  }, [authorized, token]);

  return (
    <AdminDashboardLayout
      title="Admin Console Overview"
      subtitle="Oversee verifications, marketplace operations, job publication requests, and sponsored ads"
      headerActions={
        <Link
          href="/admin/verification"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
        >
          Open Verification Queue
        </Link>
      }
    >
      {loading || !data ? (
        <LoadingState label="Loading platform overview…" />
      ) : (
        <div className="space-y-6">
          {error && <Alert variant="error">{error}</Alert>}

          {/* Primary KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total Users (Demo)"
              value={data.usersTotal}
              helper="Unified HandyNG accounts"
              icon={<UsersIcon size={20} />}
            />
            <StatCard
              label="Service Providers"
              value={data.artisansTotal}
              helper={`${data.verifiedCount} approved verifications`}
              icon={<WrenchIcon size={20} />}
            />
            <StatCard
              label="Pending Verifications"
              value={data.pendingVerifications.length}
              helper="IDs awaiting admin review"
              icon={<ShieldCheckIcon size={20} />}
            />
            <StatCard
              label="Published Services"
              value={data.servicesTotal}
              helper="Active trade listings"
              icon={<GridIcon size={20} />}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Service Requests"
              value={data.serviceRequestsTotal}
              helper="Tracked job requests"
              icon={<ClipboardIcon size={20} />}
            />
            <StatCard
              label="Pending Job Requests"
              value={data.pendingJobRequests}
              helper="Vacancies awaiting review"
              icon={<FileTextIcon size={20} />}
            />
            <StatCard
              label="Pending Ad Requests"
              value={data.pendingAdRequests}
              helper={`${data.publishedAdsCount} sponsored ads live`}
              icon={<MegaphoneIcon size={20} />}
            />
            <StatCard
              label="Open Reports"
              value={data.openReportsCount}
              helper="User disputes & flags"
              icon={<FlagIcon size={20} />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Verification Queue */}
            <Card padding="md" className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">Pending Verification Queue</h2>
                  <p className="text-xs text-ink-muted">
                    Latest government ID submissions requiring administrator decision.
                  </p>
                </div>
                <Link
                  href="/admin/verification"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  <span>Review all</span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>

              {data.pendingVerifications.length === 0 ? (
                <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-5 text-sm text-ink-secondary">
                  <CheckCircleIcon size={18} className="text-brand shrink-0" />
                  <span>All pending artisan verification applications have been reviewed.</span>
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
                            {item.document_type} &middot; Submitted{' '}
                            {new Date(item.submitted_at).toLocaleDateString('en-NG')}
                          </p>
                        </div>
                        <Link
                          href="/admin/verification"
                          className="text-xs font-semibold text-brand hover:underline"
                        >
                          Inspect &rarr;
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            {/* Moderation Shortcuts */}
            <Card padding="md" className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-ink">Moderation Shortcuts</h2>
                <Badge variant="neutral" size="sm">
                  Console
                </Badge>
              </div>
              <div className="space-y-2">
                {[
                  { href: '/admin/verification', label: 'Verification Queue', icon: ShieldCheckIcon },
                  { href: '/admin/users', label: 'User Accounts', icon: UsersIcon },
                  { href: '/admin/job-requests', label: 'Job Publication Queue', icon: BriefcaseIcon },
                  { href: '/admin/advertisements', label: 'Sponsored Ads & Payments', icon: MegaphoneIcon },
                  { href: '/admin/reports', label: 'Reports & Disputes', icon: FlagIcon },
                ].map((item) => {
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
                      <ArrowRightIcon size={14} className="text-ink-muted" />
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
