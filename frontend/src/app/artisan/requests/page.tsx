'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge, { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  CheckCircleIcon,
  ClipboardIcon,
  MapPinIcon,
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
  { label: 'Declined / Cancelled', value: 'rejected' },
];

const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Needs Response',
  accepted: 'Accepted',
  in_progress: 'In Progress',
  completed: 'Completed',
  rejected: 'Declined',
  cancelled: 'Cancelled by Customer',
};

export default function ArtisanRequestsPage() {
  const { initialized } = useRequireAuth('artisan');
  const token = useAuthToken();

  const [requests, setRequests] = useState<PopulatedServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<RequestStatus | 'all'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const filter = activeTab === 'all' ? undefined : activeTab;
      const data = await fetchMyRequests(token, filter);
      setRequests(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load incoming service requests.'
      );
    } finally {
      setLoading(false);
    }
  }, [token, activeTab]);

  useEffect(() => {
    if (initialized && token) {
      void loadRequests();
    }
  }, [initialized, token, loadRequests]);

  async function handleStatusChange(requestId: string, newStatus: RequestStatus) {
    if (!token) {
      setError('Not authenticated.');
      return;
    }
    try {
      setUpdatingId(requestId);
      setError(null);
      await updateServiceRequestStatus(token, requestId, { status: newStatus });
      setSuccessMsg(`Request marked as ${newStatus.replace('_', ' ')}.`);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update request status.');
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <ArtisanDashboardLayout
      title="Service Requests"
      subtitle="Respond to customer requests, start accepted jobs, and mark work complete"
      headerActions={
        <Link
          href="/artisan/services"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
        >
          Manage Services
        </Link>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading service requests…" />
      ) : (
        <div className="space-y-6">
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
          <div
            className="flex overflow-x-auto border-b border-line pb-px gap-2"
            role="tablist"
            aria-label="Filter incoming requests by status"
          >
            {STATUS_TABS.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.value)}
                  className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'border-brand font-semibold text-brand'
                      : 'border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <LoadingState label="Loading incoming requests…" />
          ) : requests.length === 0 ? (
            <EmptyState
              icon={<ClipboardIcon size={22} />}
              title="No service requests found"
              description={
                activeTab === 'all'
                  ? 'You have not received any service requests yet. Keep your services and profile details up to date.'
                  : `No requests with status "${activeTab.replace('_', ' ')}".`
              }
              actionLabel={activeTab === 'all' ? 'Manage Services' : 'Show All Requests'}
              actionHref={activeTab === 'all' ? '/artisan/services' : undefined}
              onAction={activeTab !== 'all' ? () => setActiveTab('all') : undefined}
            />
          ) : (
            <div className="space-y-4">
              {requests.map((r) => {
                const customerName = r.customer
                  ? `${r.customer.first_name} ${r.customer.last_name}`.trim()
                  : 'Customer';
                const initials = getInitials(customerName);
                const isPending = r.status === 'pending';
                const isAccepted = r.status === 'accepted';
                const isInProgress = r.status === 'in_progress';
                const isCompleted = r.status === 'completed';
                const isUpdating = updatingId === r.id;

                return (
                  <Card key={r.id} padding="md" className="space-y-4">
                    {/* Header row */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge
                            status={r.status}
                            label={STATUS_LABELS[r.status]}
                            size="sm"
                          />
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
                        <div className="text-left sm:text-right">
                          <span className="text-xs text-ink-muted">Estimated Budget</span>
                          <p className="text-base font-bold text-ink">
                            ₦{Number(r.estimated_price).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Description */}
                    <div className="rounded-xl border border-line bg-canvas p-3.5">
                      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                        Job Description
                      </p>
                      <p className="whitespace-pre-line text-sm text-ink-secondary leading-relaxed">
                        {r.description}
                      </p>
                    </div>

                    {/* Metadata */}
                    <div className="grid grid-cols-1 gap-2.5 text-xs text-ink-secondary sm:grid-cols-3">
                      <span className="flex items-center gap-1.5">
                        <MapPinIcon size={14} className="shrink-0 text-brand" />
                        <span className="truncate">{r.location}</span>
                      </span>
                      <span className="text-ink-muted">
                        {r.preferred_date
                          ? `Date: ${new Date(r.preferred_date).toLocaleDateString('en-NG', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}`
                          : 'Date: Flexible'}
                      </span>
                      <span className="text-ink-muted">
                        {r.preferred_time
                          ? `Time: ${r.preferred_time.slice(0, 5)}`
                          : 'Time: Flexible'}
                      </span>
                    </div>

                    {/* Customer & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-3">
                      <div className="flex items-center gap-3">
                        <div
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-canvas text-xs font-bold text-ink-secondary"
                        >
                          {initials}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-ink">{customerName}</p>
                          {r.customer?.phone && (
                            <a
                              href={`tel:${r.customer.phone}`}
                              className="mt-0.5 inline-block text-xs font-medium text-brand hover:underline"
                            >
                              {r.customer.phone}
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isPending && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              loading={isUpdating}
                              onClick={() => handleStatusChange(r.id, 'accepted')}
                            >
                              Accept Request
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isUpdating}
                              onClick={() => handleStatusChange(r.id, 'rejected')}
                              className="text-status-error border-status-error-border hover:bg-status-error-bg"
                            >
                              Decline
                            </Button>
                          </>
                        )}

                        {isAccepted && (
                          <Button
                            type="button"
                            size="sm"
                            loading={isUpdating}
                            onClick={() => handleStatusChange(r.id, 'in_progress')}
                          >
                            Start Job
                          </Button>
                        )}

                        {isInProgress && (
                          <Button
                            type="button"
                            size="sm"
                            loading={isUpdating}
                            onClick={() => handleStatusChange(r.id, 'completed')}
                          >
                            Mark Completed
                          </Button>
                        )}

                        {isCompleted && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-status-success-bg px-3 py-1.5 text-xs font-semibold text-status-success">
                            <CheckCircleIcon size={14} />
                            <span>Job Completed</span>
                          </span>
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
    </ArtisanDashboardLayout>
  );
}
