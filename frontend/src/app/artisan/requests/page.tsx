'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  FileUploadField,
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
  FileTextIcon,
  MapPinIcon,
  MessageSquareIcon,
} from '@/components/ui/Icons';
import { NegotiationWorkspace, QuotationBuilderModal } from '@/components/requests';
import {
  fetchMyRequests,
  updateServiceRequestStatus,
  PopulatedServiceRequest,
} from '@/services/requests';
import { RequestStatus } from '@/types/database';
import { getInitials } from '@/lib/categoryMedia';
import { formatFullName } from '@/lib/nameUtils';

type ArtisanFilterTab =
  | 'all'
  | 'awaiting_quote'
  | 'negotiating'
  | 'agreed'
  | 'in_progress'
  | 'completed'
  | 'closed';

const STATUS_TABS: Array<{ label: string; value: ArtisanFilterTab }> = [
  { label: 'All Requests', value: 'all' },
  { label: 'New / Needs Quote', value: 'awaiting_quote' },
  { label: 'In Negotiation', value: 'negotiating' },
  { label: 'Agreed / Ready', value: 'agreed' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Declined / Cancelled', value: 'closed' },
];

function getArtisanNegotiationBadge(r: PopulatedServiceRequest): MarketplaceStatus {
  if (r.status === 'cancelled') return 'cancelled';
  if (r.status === 'rejected') return 'rejected';
  if (r.status === 'completed') return 'completed';
  if (r.status === 'in_progress') return 'in_progress';
  if (r.final_agreement?.locked && r.final_agreement.payment_handoff_status === 'ready_for_payment') {
    return 'ready_for_payment';
  }
  return r.negotiation_status ?? r.status;
}

function ArtisanRequestsContent() {
  const { initialized } = useRequireAuth('artisan');
  const token = useAuthToken();
  const searchParams = useSearchParams();
  const requestIdParam = searchParams.get('request_id');

  const [requests, setRequests] = useState<PopulatedServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ArtisanFilterTab>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [workspaceRequestId, setWorkspaceRequestId] = useState<string | null>(null);
  const [quoteTarget, setQuoteTarget] = useState<PopulatedServiceRequest | null>(null);
  const [completeTarget, setCompleteTarget] = useState<PopulatedServiceRequest | null>(null);

  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');

  const loadRequests = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMyRequests(token, undefined, 'provider');
      setRequests(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load incoming service requests.'
      );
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
      if (activeTab === 'closed') return r.status === 'rejected' || r.status === 'cancelled';
      if (activeTab === 'completed') return r.status === 'completed';
      if (activeTab === 'in_progress') return r.status === 'in_progress';
      if (activeTab === 'agreed') {
        return (
          Boolean(r.final_agreement?.locked) &&
          r.status !== 'completed' &&
          r.status !== 'cancelled'
        );
      }
      if (activeTab === 'negotiating') {
        return (
          r.negotiation_status === 'quotation_received' ||
          r.negotiation_status === 'counteroffer_sent' ||
          r.negotiation_status === 'counteroffer_received' ||
          r.negotiation_status === 'awaiting_customer_response'
        );
      }
      if (activeTab === 'awaiting_quote') {
        return (
          r.status === 'pending' &&
          (!r.negotiation_status || r.negotiation_status === 'awaiting_artisan_response')
        );
      }
      return true;
    });
  }, [requests, activeTab]);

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
      setCompleteTarget(null);
      setEvidenceFile(null);
      setCompletionNotes('');
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update request status.');
    } finally {
      setUpdatingId(null);
    }
  }

  const activeWorkspaceRequest = useMemo(
    () => requests.find((r) => r.id === workspaceRequestId) ?? null,
    [requests, workspaceRequestId]
  );

  return (
    <ArtisanDashboardLayout
      title="Incoming Requests"
      subtitle="Review requests, send formal quotations, and negotiate prices"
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
        <LoadingState label="Loading incoming requests…" />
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

          {workspaceRequestId && (
            <NegotiationWorkspace
              requestId={workspaceRequestId}
              role="provider"
              token={token}
              open={Boolean(workspaceRequestId)}
              onClose={() => setWorkspaceRequestId(null)}
              initialRequest={activeWorkspaceRequest}
              onChanged={loadRequests}
              onOpenCompleteModal={(req) => {
                setWorkspaceRequestId(null);
                setCompleteTarget(req);
              }}
            />
          )}

          {quoteTarget && token && (
            <QuotationBuilderModal
              open={Boolean(quoteTarget)}
              onClose={() => setQuoteTarget(null)}
              token={token}
              requestId={quoteTarget.id}
              requestTitle={quoteTarget.title}
              referenceNumber={quoteTarget.reference_number}
              initialBudgetNgn={quoteTarget.initial_budget_ngn ?? quoteTarget.estimated_price}
              existingOffer={quoteTarget.current_offer}
              agreementLocked={Boolean(quoteTarget.final_agreement?.locked)}
              onSubmitted={async (_q, msg) => {
                setSuccessMsg(msg);
                await loadRequests();
              }}
            />
          )}

          {/* Complete Job with Evidence Modal */}
          <Modal
            open={Boolean(completeTarget)}
            onClose={() => setCompleteTarget(null)}
            title="Complete Job & Upload Evidence"
            description={
              completeTarget
                ? `Confirm completion for "${completeTarget.title}". Adding a completion photo helps prevent disputes.`
                : undefined
            }
            size="md"
          >
            {completeTarget && (
              <div className="space-y-4">
                <FileUploadField
                  label="Completion Evidence Photo (Optional preview)"
                  accept="image/jpeg,image/png,image/webp"
                  file={evidenceFile}
                  onChange={setEvidenceFile}
                  hint="Photo of completed repair or installation."
                />

                <Textarea
                  label="Handover Notes (Optional)"
                  rows={3}
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="Summary of work completed and care instructions for the customer."
                />

                <div className="flex justify-end gap-2 border-t border-line pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCompleteTarget(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    loading={updatingId === completeTarget.id}
                    onClick={() => handleStatusChange(completeTarget.id, 'completed')}
                  >
                    Confirm &amp; Mark Completed
                  </Button>
                </div>
              </div>
            )}
          </Modal>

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
          ) : filteredRequests.length === 0 ? (
            <EmptyState
              icon={<ClipboardIcon size={22} />}
              title="No incoming requests found"
              description={
                activeTab === 'all'
                  ? 'You have not received any service requests yet. Keep your services and profile details up to date.'
                  : 'No requests match the selected filter.'
              }
              actionLabel={activeTab === 'all' ? 'Manage Services' : 'Show All Requests'}
              actionHref={activeTab === 'all' ? '/artisan/services' : undefined}
              onAction={activeTab !== 'all' ? () => setActiveTab('all') : undefined}
            />
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((r) => {
                const customerName = r.customer
                  ? formatFullName(r.customer.first_name, r.customer.last_name)
                  : 'Customer';
                const initials = getInitials(customerName);
                const refNum = r.reference_number ?? `REQ-HNG-${r.id.slice(-4).toUpperCase()}`;
                const badgeStatus = getArtisanNegotiationBadge(r);
                const isPending = r.status === 'pending';
                const isAccepted = r.status === 'accepted';
                const isInProgress = r.status === 'in_progress';
                const isCompleted = r.status === 'completed';
                const isLocked = Boolean(r.final_agreement?.locked);
                const isUpdating = updatingId === r.id;
                const customerSentCounter = r.negotiation_status === 'counteroffer_sent';

                return (
                  <Card key={r.id} padding="md" className="space-y-4">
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
                        {r.initial_budget_ngn != null && (
                          <div>
                            <span className="text-[11px] text-ink-muted block">Customer Budget</span>
                            <p className="text-sm font-semibold text-ink-secondary tabular-nums">
                              {formatNgn(Number(r.initial_budget_ngn))}
                            </p>
                          </div>
                        )}
                        <div>
                          <span className="text-[11px] text-ink-muted block">
                            {isLocked ? 'Agreed Price' : 'Active Offer'}
                          </span>
                          <p className="text-base font-bold text-brand tabular-nums">
                            {isLocked && r.final_agreement
                              ? formatNgn(r.final_agreement.agreed_amount_ngn)
                              : r.current_offer
                                ? formatNgn(r.current_offer.amount_ngn)
                                : r.estimated_price != null
                                  ? formatNgn(Number(r.estimated_price))
                                  : 'No quote yet'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-ink-secondary leading-relaxed line-clamp-2">
                      {r.description}
                    </p>

                    <div className="grid grid-cols-1 gap-2.5 border-t border-line pt-3 text-xs text-ink-secondary sm:grid-cols-3">
                      <span className="flex items-center gap-1.5">
                        <MapPinIcon size={14} className="shrink-0 text-brand" />
                        <span className="truncate">{r.location}</span>
                      </span>
                      <span className="flex items-center gap-1.5 text-ink-muted tabular-nums">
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
                      <span className="flex items-center gap-1.5 text-ink-muted tabular-nums">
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
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-canvas text-xs font-bold text-ink-secondary"
                        >
                          {initials}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-ink">{customerName}</p>
                          <p className="text-[11px] text-ink-muted tabular-nums">
                            {(r.offers_count ?? 0)} offer{(r.offers_count ?? 0) === 1 ? '' : 's'} ·{' '}
                            {(r.messages_count ?? 0)} message{(r.messages_count ?? 0) === 1 ? '' : 's'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant={customerSentCounter ? 'primary' : 'outline'}
                          size="sm"
                          leftIcon={<MessageSquareIcon size={13} />}
                          onClick={() => setWorkspaceRequestId(r.id)}
                        >
                          {customerSentCounter ? 'Review Counteroffer' : 'Open Negotiation'}
                        </Button>

                        {(isPending || isAccepted) && !isLocked && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            leftIcon={<FileTextIcon size={13} />}
                            onClick={() => setQuoteTarget(r)}
                          >
                            {r.current_offer ? 'Send Revised Quote' : 'Submit Quotation'}
                          </Button>
                        )}

                        {isPending && !isLocked && (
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
                            onClick={() => setCompleteTarget(r)}
                          >
                            Complete &amp; Upload Evidence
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

export default function ArtisanRequestsPage() {
  return (
    <Suspense
      fallback={
        <ArtisanDashboardLayout
          title="Incoming Requests"
          subtitle="Review requests, send formal quotations, and negotiate prices"
        >
          <LoadingState label="Loading incoming requests…" />
        </ArtisanDashboardLayout>
      }
    >
      <ArtisanRequestsContent />
    </Suspense>
  );
}
