'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { ConfirmDialog } from '@/components/ui/Modal';
import {
  CheckCircleIcon,
  ClipboardIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from '@/components/ui/Icons';
import {
  fetchMyRequests,
  updateServiceRequestStatus,
  PopulatedServiceRequest,
} from '@/services/requests';
import { RequestStatus } from '@/types/database';
import { getInitials } from '@/lib/categoryMedia';

const STATUS_TABS: Array<{ label: string; value: RequestStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
];

export default function CustomerRequestsPage() {
  const { initialized } = useRequireAuth();
  const { profile } = useAuth();
  const token = useAuthToken();

  const [requests, setRequests] = useState<PopulatedServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<RequestStatus | 'all'>('all');
  const [cancelTarget, setCancelTarget] = useState<PopulatedServiceRequest | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const isLegacyArtisan = profile?.role === 'artisan';

  const loadRequests = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const filter = activeTab === 'all' ? undefined : activeTab;
      const data = await fetchMyRequests(token, filter);
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your service requests');
    } finally {
      setLoading(false);
    }
  }, [token, activeTab]);

  useEffect(() => {
    if (initialized && token) {
      void loadRequests();
    }
  }, [initialized, token, loadRequests]);

  async function confirmCancelRequest() {
    if (!token || !cancelTarget) return;
    try {
      setCancelling(true);
      setError(null);
      await updateServiceRequestStatus(token, cancelTarget.id, { status: 'cancelled' });
      setSuccessMsg('Request successfully cancelled');
      setCancelTarget(null);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel service request');
    } finally {
      setCancelling(false);
    }
  }

  return (
    <CustomerDashboardLayout
      title="My Service Requests"
      subtitle="Track and manage services you requested from artisans"
      headerActions={
        <Link
          href="/artisans"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
        >
          New Request
        </Link>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading service requests…" />
      ) : (
        <div className="space-y-6">
          <ConfirmDialog
            open={Boolean(cancelTarget)}
            onClose={() => setCancelTarget(null)}
            onConfirm={confirmCancelRequest}
            loading={cancelling}
            destructive
            title="Cancel service request?"
            description={
              cancelTarget
                ? `Are you sure you want to cancel "${cancelTarget.title}"? The artisan will be notified.`
                : ''
            }
            confirmLabel="Cancel request"
          />

          {isLegacyArtisan && (
            <Alert variant="info">
              Your account currently routes <code>/api/v1/requests</code> to your incoming Service
              Provider jobs. Visit{' '}
              <Link href="/artisan/requests" className="font-semibold text-brand hover:underline">
                Incoming Service Requests
              </Link>{' '}
              to respond to client jobs.
            </Alert>
          )}

          {error && (
            <Alert variant="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {successMsg && (
            <Alert variant="success" onClose={() => setSuccessMsg(null)}>
              {successMsg}
            </Alert>
          )}

          {/* Filter Tabs */}
          <div className="flex overflow-x-auto border-b border-line gap-2" role="tablist">
            {STATUS_TABS.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.value)}
                  className={`whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                    isActive
                      ? 'border-brand text-brand font-semibold'
                      : 'border-transparent text-ink-muted hover:text-ink hover:border-line-strong'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Requests List */}
          {loading ? (
            <LoadingState label="Loading your requests…" />
          ) : requests.length === 0 ? (
            <EmptyState
              icon={<ClipboardIcon size={24} />}
              title="No service requests found"
              description={
                activeTab === 'all'
                  ? "You haven't requested any services yet. Find trusted artisans in your area."
                  : `You don't have any requests in "${activeTab.replace('_', ' ')}" status.`
              }
              actionLabel="Browse Artisans"
              actionHref="/artisans"
            />
          ) : (
            <div className="flex flex-col gap-4">
              {requests.map((r) => {
                const artisanName =
                  r.artisan?.business_name ??
                  (`${r.artisan?.user?.first_name ?? ''} ${r.artisan?.user?.last_name ?? ''}`.trim() ||
                    'Artisan');
                const initials = getInitials(artisanName);
                const canCancel =
                  !isLegacyArtisan && (r.status === 'pending' || r.status === 'accepted');
                const isAccepted = r.status === 'accepted' || r.status === 'in_progress';

                return (
                  <Card key={r.id} padding="md" className="flex flex-col gap-4">
                    {/* Top row */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <StatusBadge status={r.status} size="sm" />
                          {r.service && (
                            <Badge variant="neutral" size="sm">
                              {r.service.name}
                            </Badge>
                          )}
                          <span className="text-xs text-ink-muted">
                            {new Date(r.created_at).toLocaleDateString('en-NG', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                        <h2 className="text-base font-semibold text-ink">{r.title}</h2>
                      </div>

                      {r.estimated_price != null && (
                        <div className="text-right">
                          <span className="text-xs text-ink-muted">Budget / Price</span>
                          <p className="text-base font-bold text-ink">
                            ₦{Number(r.estimated_price).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                      {r.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted pt-3 border-t border-line">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon size={14} className="text-brand" />
                        {r.location}
                      </span>
                      {r.preferred_date && (
                        <span>
                          Preferred:{' '}
                          {new Date(r.preferred_date).toLocaleDateString('en-NG', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                      {r.preferred_time && <span>Time: {r.preferred_time.slice(0, 5)}</span>}
                    </div>

                    {/* Artisan initials avatar + Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-line">
                      <div className="flex items-center gap-3">
                        <div
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-xs font-bold text-brand"
                        >
                          {initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/artisans/${r.artisan_id}`}
                              className="text-sm font-semibold text-ink hover:text-brand transition-colors"
                            >
                              {artisanName}
                            </Link>
                            {r.artisan?.verification_status === 'verified' && (
                              <ShieldCheckIcon size={14} className="text-brand" />
                            )}
                          </div>
                          {isAccepted && r.artisan?.user?.phone && (
                            <p className="text-xs font-medium text-brand mt-0.5">
                              {r.artisan.user.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {canCancel && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setCancelTarget(r)}
                            className="border-status-error-border text-status-error hover:bg-status-error-bg"
                          >
                            Cancel Request
                          </Button>
                        )}

                        {r.status === 'completed' && !isLegacyArtisan && (
                          <>
                            <Badge
                              variant="success"
                              size="md"
                              icon={<CheckCircleIcon size={13} />}
                            >
                              Service Completed
                            </Badge>
                            <Link
                              href="/dashboard/reviews"
                              className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-brand-border bg-brand-light px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-subtle transition-colors"
                            >
                              Leave a Review
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
