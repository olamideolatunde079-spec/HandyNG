'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  LoadingState,
  Modal,
  StatusBadge,
  Textarea,
  formatNgn,
} from '@/components/ui';
import type { MarketplaceStatus } from '@/components/ui';
import {
  CalendarIcon,
  CheckCircleIcon,
  ClipboardIcon,
  ClockIcon,
  CreditCardIcon,
  MapPinIcon,
  MessageSquareIcon,
  ShieldCheckIcon,
  StarIcon,
} from '@/components/ui/Icons';
import { NegotiationWorkspace } from '@/components/requests';
import {
  fetchMyRequests,
  updateServiceRequestStatus,
  PopulatedServiceRequest,
} from '@/services/requests';
import { submitDisputePreview } from '@/services/quotations';
import { getInitials } from '@/lib/categoryMedia';
import { formatFullName } from '@/lib/nameUtils';

type RequestFilterTab =
  | 'all'
  | 'awaiting_artisan_response'
  | 'quotation_received'
  | 'counteroffers'
  | 'ready_for_payment'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

const STATUS_TABS: Array<{ label: string; value: RequestFilterTab }> = [
  { label: 'All Requests', value: 'all' },
  { label: 'Awaiting Quote', value: 'awaiting_artisan_response' },
  { label: 'Quotation Received', value: 'quotation_received' },
  { label: 'Counteroffers', value: 'counteroffers' },
  { label: 'Ready for Payment', value: 'ready_for_payment' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
];

function getCustomerNegotiationBadge(
  r: PopulatedServiceRequest,
  isDisputed: boolean
): MarketplaceStatus {
  if (isDisputed) return 'disputed';
  if (r.status === 'cancelled') return 'cancelled';
  if (r.status === 'rejected') return 'rejected';
  if (r.status === 'completed') return 'completed';
  if (r.status === 'in_progress') return 'in_progress';
  if (r.final_agreement?.locked && r.final_agreement.payment_handoff_status === 'ready_for_payment') {
    return 'ready_for_payment';
  }
  return r.negotiation_status ?? r.status;
}

function CustomerRequestsContent() {
  const { initialized } = useRequireAuth();
  const token = useAuthToken();
  const searchParams = useSearchParams();
  const requestIdParam = searchParams.get('request_id');

  const [requests, setRequests] = useState<PopulatedServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<RequestFilterTab>('all');
  const [workspaceRequestId, setWorkspaceRequestId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<PopulatedServiceRequest | null>(null);
  const [disputeTarget, setDisputeTarget] = useState<PopulatedServiceRequest | null>(null);

  const [cancelling, setCancelling] = useState(false);
  const [disputedIds, setDisputedIds] = useState<Record<string, boolean>>({});
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [submittingDispute, setSubmittingDispute] = useState(false);

  const loadRequests = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMyRequests(token, undefined, 'customer');
      setRequests(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your service requests');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (initialized && token) {
      void loadRequests();
    }
  }, [initialized, token, loadRequests]);

  useEffect(() => {
    if (requestIdParam && requests.some((r) => r.id === requestIdParam)) {
      setWorkspaceRequestId(requestIdParam);
    }
  }, [requestIdParam, requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (activeTab === 'all') return true;
      if (activeTab === 'cancelled') {
        return r.status === 'cancelled' || r.status === 'rejected';
      }
      if (activeTab === 'completed') return r.status === 'completed';
      if (activeTab === 'in_progress') return r.status === 'in_progress';
      if (activeTab === 'ready_for_payment') {
        return (
          Boolean(r.final_agreement?.locked) &&
          r.status !== 'completed' &&
          r.status !== 'cancelled'
        );
      }
      if (activeTab === 'counteroffers') {
        return (
          r.negotiation_status === 'counteroffer_sent' ||
          r.negotiation_status === 'counteroffer_received' ||
          r.negotiation_status === 'awaiting_customer_response'
        );
      }
      if (activeTab === 'quotation_received') {
        return r.negotiation_status === 'quotation_received';
      }
      if (activeTab === 'awaiting_artisan_response') {
        return (
          r.status === 'pending' &&
          (!r.negotiation_status || r.negotiation_status === 'awaiting_artisan_response')
        );
      }
      return true;
    });
  }, [requests, activeTab]);

  async function confirmCancelRequest() {
    if (!token || !cancelTarget) return;
    try {
      setCancelling(true);
      setError(null);
      await updateServiceRequestStatus(token, cancelTarget.id, { status: 'cancelled' });
      setSuccessMsg('Service request cancelled.');
      setCancelTarget(null);
      setWorkspaceRequestId(null);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel service request');
    } finally {
      setCancelling(false);
    }
  }

  async function handleSubmitDispute(e: React.FormEvent) {
    e.preventDefault();
    if (!disputeTarget || !disputeReason.trim() || !disputeDesc.trim()) return;
    setSubmittingDispute(true);
    try {
      const res = await submitDisputePreview({
        request_id: disputeTarget.id,
        reason: disputeReason.trim(),
        description: disputeDesc.trim(),
      });
      setDisputedIds((prev) => ({ ...prev, [disputeTarget.id]: true }));
      setInfoMsg(res.message);
      setDisputeTarget(null);
      setWorkspaceRequestId(null);
      setDisputeReason('');
      setDisputeDesc('');
    } finally {
      setSubmittingDispute(false);
    }
  }

  const activeWorkspaceRequest = useMemo(
    () => requests.find((r) => r.id === workspaceRequestId) ?? null,
    [requests, workspaceRequestId]
  );

  return (
    <CustomerDashboardLayout
      title="My Service Requests"
      subtitle="Track requests, negotiate quotations, and confirm agreed prices"
      headerActions={
        <Link
          href="/artisans"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
        >
          New Request
        </Link>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading your service requests…" />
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

          <Modal
            open={Boolean(disputeTarget)}
            onClose={() => setDisputeTarget(null)}
            title="Open Service Dispute"
            description={
              disputeTarget
                ? `Report an issue or scope disagreement for "${disputeTarget.title}".`
                : undefined
            }
            size="md"
          >
            <form onSubmit={handleSubmitDispute} className="space-y-4">
              <Input
                label="Dispute Reason"
                required
                value={disputeReason}
                onChange={(e) => setDisputeReason(e.target.value)}
                placeholder="e.g. Work incomplete or differs from agreed quotation"
              />
              <Textarea
                label="Detailed Explanation"
                required
                rows={4}
                value={disputeDesc}
                onChange={(e) => setDisputeDesc(e.target.value)}
                placeholder="Explain what happened, timeline, and requested resolution."
              />
              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setDisputeTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="danger" size="sm" loading={submittingDispute}>
                  Submit Dispute
                </Button>
              </div>
            </form>
          </Modal>

          {workspaceRequestId && (
            <NegotiationWorkspace
              requestId={workspaceRequestId}
              role="customer"
              token={token}
              open={Boolean(workspaceRequestId)}
              onClose={() => setWorkspaceRequestId(null)}
              initialRequest={activeWorkspaceRequest}
              onChanged={loadRequests}
              onOpenCancelModal={(req) => setCancelTarget(req)}
              onOpenDisputeModal={(req) => setDisputeTarget(req)}
            />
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
          {infoMsg && (
            <Alert variant="info" onClose={() => setInfoMsg(null)}>
              {infoMsg}
            </Alert>
          )}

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
                  className={`whitespace-nowrap px-3.5 py-2.5 text-sm font-medium transition-colors border-b-2 ${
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

          {loading ? (
            <LoadingState label="Loading your requests…" />
          ) : filteredRequests.length === 0 ? (
            <EmptyState
              icon={<ClipboardIcon size={24} />}
              title="No service requests found"
              description={
                activeTab === 'all'
                  ? "You haven't requested any services yet. Find trusted artisans in your area."
                  : 'No requests match the selected negotiation stage.'
              }
              actionLabel={activeTab === 'all' ? 'Browse Artisans' : 'View All Requests'}
              actionHref={activeTab === 'all' ? '/artisans' : undefined}
              onAction={activeTab !== 'all' ? () => setActiveTab('all') : undefined}
            />
          ) : (
            <div className="flex flex-col gap-4">
              {filteredRequests.map((r) => {
                const artisanName =
                  r.artisan?.business_name ??
                  (r.artisan?.user
                    ? formatFullName(r.artisan.user.first_name, r.artisan.user.last_name)
                    : 'Artisan');
                const initials = getInitials(artisanName);
                const refNum = r.reference_number ?? `REQ-HNG-${r.id.slice(-4).toUpperCase()}`;
                const badgeStatus = getCustomerNegotiationBadge(r, Boolean(disputedIds[r.id]));
                const initialBudget = r.initial_budget_ngn ?? null;
                const currentOfferAmount = r.final_agreement?.locked
                  ? r.final_agreement.agreed_amount_ngn
                  : (r.current_offer?.amount_ngn ?? r.estimated_price);
                const canPay =
                  Boolean(r.final_agreement?.locked) &&
                  r.status !== 'completed' &&
                  r.status !== 'cancelled' &&
                  r.status !== 'rejected';
                const canCancel = r.status === 'pending' || r.status === 'accepted';

                return (
                  <Card key={r.id} padding="md" className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                            {refNum}
                          </span>
                          <StatusBadge status={badgeStatus} size="sm" />
                          {r.service && (
                            <Badge variant="neutral" size="sm">
                              {r.service.name}
                            </Badge>
                          )}
                        </div>
                        <h2 className="text-base font-semibold text-ink">{r.title}</h2>
                      </div>

                      <div className="flex flex-wrap gap-5 text-left sm:text-right">
                        {initialBudget != null && (
                          <div>
                            <span className="text-[11px] text-ink-muted block">Initial Budget</span>
                            <p className="text-sm font-semibold text-ink-secondary tabular-nums">
                              {formatNgn(Number(initialBudget))}
                            </p>
                          </div>
                        )}
                        <div>
                          <span className="text-[11px] text-ink-muted block">
                            {r.final_agreement?.locked ? 'Agreed Price' : 'Current Quotation'}
                          </span>
                          <p className="text-base font-bold text-brand tabular-nums">
                            {currentOfferAmount != null
                              ? formatNgn(Number(currentOfferAmount))
                              : 'Awaiting Quote'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-ink-secondary leading-relaxed line-clamp-2">
                      {r.description}
                    </p>

                    <div className="grid grid-cols-1 gap-2.5 border-t border-line pt-3 text-xs text-ink-muted sm:grid-cols-3">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPinIcon size={14} className="shrink-0 text-brand" />
                        <span className="truncate">{r.location}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <CalendarIcon size={14} className="shrink-0 text-brand" />
                        {r.preferred_date
                          ? new Date(r.preferred_date).toLocaleDateString('en-NG', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Flexible'}
                        {r.preferred_time ? ` · ${r.preferred_time.slice(0, 5)}` : ''}
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <ClockIcon size={14} className="shrink-0 text-brand" />
                        Activity:{' '}
                        {new Date(r.last_activity_at ?? r.updated_at ?? r.created_at).toLocaleDateString(
                          'en-NG',
                          { month: 'short', day: 'numeric', year: 'numeric' }
                        )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-3">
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
                          <p className="text-[11px] text-ink-muted tabular-nums">
                            {(r.offers_count ?? 0)} offer{(r.offers_count ?? 0) === 1 ? '' : 's'} ·{' '}
                            {(r.messages_count ?? 0)} message{(r.messages_count ?? 0) === 1 ? '' : 's'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant={
                            r.negotiation_status === 'quotation_received' ||
                            r.negotiation_status === 'awaiting_customer_response'
                              ? 'primary'
                              : 'outline'
                          }
                          size="sm"
                          leftIcon={<MessageSquareIcon size={13} />}
                          onClick={() => setWorkspaceRequestId(r.id)}
                        >
                          {r.negotiation_status === 'awaiting_customer_response'
                            ? 'Confirm Agreement'
                            : 'Negotiate & Quotes'}
                        </Button>

                        {canPay && r.final_agreement && (
                          <Link
                            href={`/dashboard/payments?request_id=${encodeURIComponent(r.id)}&amount=${r.final_agreement.agreed_amount_ngn}&title=${encodeURIComponent(r.title)}&ref=${encodeURIComponent(refNum)}&source=negotiation`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                          >
                            <CreditCardIcon size={13} />
                            Proceed to Payment
                          </Link>
                        )}

                        {canCancel && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setCancelTarget(r)}
                            className="border-status-error-border text-status-error hover:bg-status-error-bg"
                          >
                            Cancel
                          </Button>
                        )}

                        {r.status === 'completed' && (
                          <>
                            <Badge
                              variant="success"
                              size="md"
                              icon={<CheckCircleIcon size={13} />}
                            >
                              Completed
                            </Badge>
                            <Link
                              href={`/dashboard/reviews?request_id=${r.id}`}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-brand-border bg-brand-light px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-subtle transition-colors"
                            >
                              <StarIcon size={13} />
                              Leave Review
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

export default function CustomerRequestsPage() {
  return (
    <Suspense
      fallback={
        <CustomerDashboardLayout
          title="My Service Requests"
          subtitle="Track requests, negotiate quotations, and confirm agreed prices"
        >
          <LoadingState label="Loading your service requests…" />
        </CustomerDashboardLayout>
      }
    >
      <CustomerRequestsContent />
    </Suspense>
  );
}
