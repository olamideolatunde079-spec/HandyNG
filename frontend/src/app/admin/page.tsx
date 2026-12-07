'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Card, { StatCard } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  ArrowRightIcon,
  CheckCircleIcon,
  GridIcon,
  ShieldCheckIcon,
  UsersIcon,
} from '@/components/ui/Icons';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { fetchVerificationRequests, VerificationRequest } from '@/services/verification';

interface VerificationCounts {
  pending: number;
  verified: number;
  rejected: number;
}

export default function AdminOverviewPage() {
  const { initialized } = useRequireAuth('admin');
  const token = useAuthToken();

  const [counts, setCounts] = useState<VerificationCounts>({
    pending: 0,
    verified: 0,
    rejected: 0,
  });
  const [recentPending, setRecentPending] = useState<VerificationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      fetchVerificationRequests(token, 'pending'),
      fetchVerificationRequests(token, 'verified'),
      fetchVerificationRequests(token, 'rejected'),
    ])
      .then(([pending, verified, rejected]) => {
        if (!active) return;
        setCounts({
          pending: pending.length,
          verified: verified.length,
          rejected: rejected.length,
        });
        setRecentPending(pending.slice(0, 5));
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load admin summary.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <AdminDashboardLayout
      title="Admin Console"
      subtitle="Review artisan verification submissions and monitor marketplace listings"
      headerActions={
        <Link
          href="/admin/verification"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
        >
          Open Verification Queue
        </Link>
      }
    >
      {!initialized || loading ? (
        <LoadingState label="Loading admin console…" />
      ) : (
        <div className="space-y-6">
          {error && <Alert variant="error">{error}</Alert>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Pending Verifications"
              value={counts.pending}
              helper="Awaiting admin review"
              icon={<ShieldCheckIcon size={20} />}
            />
            <StatCard
              label="Approved Artisans"
              value={counts.verified}
              helper="Verified on HandyNG"
              icon={<CheckCircleIcon size={20} />}
            />
            <StatCard
              label="Rejected Submissions"
              value={counts.rejected}
              helper="Returned with feedback"
              icon={<UsersIcon size={20} />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card padding="md" className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">Pending Verification Queue</h2>
                  <p className="text-xs text-ink-muted">
                    Latest artisan ID applications requiring administrator review.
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

              {recentPending.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  No pending verification applications right now.
                </p>
              ) : (
                <ul className="divide-y divide-line">
                  {recentPending.map((item) => {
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
                            {item.document_type} · Submitted{' '}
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

            <Card padding="md" className="space-y-4">
              <h2 className="text-base font-semibold text-ink">Quick Access</h2>
              <div className="space-y-2.5">
                <Link
                  href="/admin/verification"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheckIcon size={17} className="text-brand" />
                    <span>Verification Queue</span>
                  </span>
                  <ArrowRightIcon size={15} className="text-ink-muted" />
                </Link>
                <Link
                  href="/artisans"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <UsersIcon size={17} className="text-brand" />
                    <span>Artisan Directory</span>
                  </span>
                  <ArrowRightIcon size={15} className="text-ink-muted" />
                </Link>
                <Link
                  href="/services"
                  className="flex items-center justify-between rounded-xl border border-line bg-canvas px-4 py-3 text-sm font-medium text-ink hover:border-brand-border hover:bg-brand-subtle transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <GridIcon size={17} className="text-brand" />
                    <span>Service Categories</span>
                  </span>
                  <ArrowRightIcon size={15} className="text-ink-muted" />
                </Link>
              </div>
            </Card>
          </div>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
