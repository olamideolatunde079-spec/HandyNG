'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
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
  ImageGallery,
  LoadingState,
  Modal,
  Spinner,
  StatusBadge,
  Textarea,
  Timeline,
  formatNgn,
} from '@/components/ui';
import type { TimelineStep } from '@/components/ui';
import {
  CheckCircleIcon,
  ClipboardIcon,
  CreditCardIcon,
  MapPinIcon,
  MessageSquareIcon,
  PhoneIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  StarIcon,
} from '@/components/ui/Icons';
import Input from '@/components/ui/Input';
import {
  fetchMyRequests,
  updateServiceRequestStatus,
  PopulatedServiceRequest,
} from '@/services/requests';
import {
  fetchQuotationsForRequest,
  fetchRequestMessages,
  getAttachmentsForRequest,
  respondToQuotation,
  sendRequestMessage,
  submitDisputePreview,
} from '@/services/quotations';
import type { RequestMessage } from '@/lib/mockStore';
import { RequestStatus } from '@/types/database';
import type { RequestQuotation } from '@/types/marketplace';
import { getInitials } from '@/lib/categoryMedia';

type DisplayRequestStatus =
  | RequestStatus
  | 'quotes_received'
  | 'awaiting_payment'
  | 'disputed';

const STATUS_TABS: Array<{ label: string; value: DisplayRequestStatus | 'all' }> = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Quotes Received', value: 'quotes_received' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Awaiting Payment', value: 'awaiting_payment' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
  { label: 'Disputed', value: 'disputed' },
  { label: 'Cancelled', value: 'cancelled' },
];

function buildRequestTimeline(status: DisplayRequestStatus, createdAt: string): TimelineStep[] {
  const submittedDate = new Date(createdAt).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
  });

  if (status === 'rejected' || status === 'cancelled' || status === 'disputed') {
    return [
      { id: 'submitted', label: 'Request Submitted', timestamp: submittedDate, state: 'completed' },
      {
        id: 'terminal',
        label:
          status === 'rejected'
            ? 'Declined by Provider'
            : status === 'cancelled'
              ? 'Cancelled by Customer'
              : 'Dispute Opened',
        description:
          status === 'disputed'
            ? 'Payment settlement is held while an administrator reviews evidence.'
            : 'Request workflow closed.',
        state: 'issue',
      },
    ];
  }

  const stageOrder: DisplayRequestStatus[] = [
    'pending',
    'quotes_received',
    'accepted',
    'awaiting_payment',
    'in_progress',
    'completed',
  ];
  const currentIdx = Math.max(0, stageOrder.indexOf(status));

  const stages: Array<{ id: DisplayRequestStatus; label: string; desc: string }> = [
    { id: 'pending', label: 'Request Submitted', desc: 'Sent to service provider for review.' },
    { id: 'quotes_received', label: 'Quotation Shared', desc: 'Review itemized labour and materials.' },
    { id: 'accepted', label: 'Quote Accepted', desc: 'Scope and schedule confirmed.' },
    { id: 'awaiting_payment', label: 'Payment Checkout', desc: 'Authorize service payment.' },
    { id: 'in_progress', label: 'Work In Progress', desc: 'Provider is executing the job.' },
    { id: 'completed', label: 'Completed', desc: 'Confirmed complete and ready for review.' },
  ];

  return stages.map((stage, idx) => ({
    id: stage.id,
    label: stage.label,
    description: stage.desc,
    timestamp: idx === 0 ? submittedDate : undefined,
    state: idx < currentIdx ? 'completed' : idx === currentIdx ? 'current' : 'upcoming',
  }));
}

export default function CustomerRequestsPage() {
  const { initialized } = useRequireAuth();
  const token = useAuthToken();

  const [requests, setRequests] = useState<PopulatedServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<DisplayRequestStatus | 'all'>('all');
  const [cancelTarget, setCancelTarget] = useState<PopulatedServiceRequest | null>(null);
  const [detailTarget, setDetailTarget] = useState<PopulatedServiceRequest | null>(null);
  const [disputeTarget, setDisputeTarget] = useState<PopulatedServiceRequest | null>(null);

  const [cancelling, setCancelling] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [quotesByRequest, setQuotesByRequest] = useState<Record<string, RequestQuotation[]>>({});
  const [messagesByRequest, setMessagesByRequest] = useState<Record<string, RequestMessage[]>>({});
  const [loadingThread, setLoadingThread] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [respondingQuoteId, setRespondingQuoteId] = useState<string | null>(null);
  const [disputedIds, setDisputedIds] = useState<Record<string, boolean>>({});
  const [disputeReason, setDisputeReason] = useState('');
  const [disputeDesc, setDisputeDesc] = useState('');
  const [submittingDispute, setSubmittingDispute] = useState(false);

  const loadRequests = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const isExtendedFilter =
        activeTab === 'all' ||
        activeTab === 'quotes_received' ||
        activeTab === 'awaiting_payment' ||
        activeTab === 'disputed';
      const data = await fetchMyRequests(
        token,
        isExtendedFilter ? undefined : activeTab,
        'customer'
      );

      if (activeTab === 'disputed') {
        setRequests(
          data.filter(
            (item) => (item.status as string) === 'disputed' || disputedIds[item.id]
          )
        );
      } else if (activeTab === 'quotes_received') {
        setRequests(data.filter((item) => item.status === 'pending' && item.estimated_price != null));
      } else if (activeTab === 'awaiting_payment') {
        setRequests(data.filter((item) => item.status === 'accepted'));
      } else {
        setRequests(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your service requests');
    } finally {
      setLoading(false);
    }
  }, [token, activeTab, disputedIds]);

  useEffect(() => {
    if (initialized && token) {
      void loadRequests();
    }
  }, [initialized, token, loadRequests]);

  useEffect(() => {
    if (!detailTarget || !token) return;
    const reqId = detailTarget.id;
    let active = true;
    setLoadingThread(true);
    Promise.all([
      fetchQuotationsForRequest(token, reqId).catch(() => [] as RequestQuotation[]),
      fetchRequestMessages(token, reqId).catch(() => [] as RequestMessage[]),
    ])
      .then(([quotes, msgs]) => {
        if (!active) return;
        setQuotesByRequest((prev) => ({ ...prev, [reqId]: quotes }));
        setMessagesByRequest((prev) => ({ ...prev, [reqId]: msgs }));
      })
      .finally(() => {
        if (active) setLoadingThread(false);
      });
    return () => {
      active = false;
    };
  }, [detailTarget, token]);

  async function confirmCancelRequest() {
    if (!token || !cancelTarget) return;
    try {
      setCancelling(true);
      setError(null);
      await updateServiceRequestStatus(token, cancelTarget.id, { status: 'cancelled' });
      setSuccessMsg('Service request cancelled.');
      setCancelTarget(null);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel service request');
    } finally {
      setCancelling(false);
    }
  }

  async function handleConfirmCompletion(req: PopulatedServiceRequest) {
    if (!token) return;
    try {
      setCompletingId(req.id);
      setError(null);
      await updateServiceRequestStatus(token, req.id, { status: 'completed' });
      setSuccessMsg(`"${req.title}" marked as completed. You can now leave a review.`);
      setDetailTarget(null);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark request as completed');
    } finally {
      setCompletingId(null);
    }
  }

  async function handleQuotationDecision(
    quotation: RequestQuotation,
    decision: 'accepted' | 'declined'
  ) {
    if (!token) return;
    setRespondingQuoteId(quotation.id);
    setError(null);
    try {
      const res = await respondToQuotation(token, quotation.id, decision);
      setQuotesByRequest((prev) => ({
        ...prev,
        [quotation.request_id]: (prev[quotation.request_id] ?? []).map((q) =>
          q.id === quotation.id ? res.quotation : q
        ),
      }));
      if (decision === 'accepted' && detailTarget?.id === quotation.request_id) {
        setDetailTarget((prev) =>
          prev
            ? {
                ...prev,
                status: prev.status === 'pending' ? 'accepted' : prev.status,
                estimated_price: quotation.amount_ngn,
              }
            : null
        );
      }
      setSuccessMsg(res.message);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update quotation');
    } finally {
      setRespondingQuoteId(null);
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !detailTarget || !newMessage.trim()) return;
    setSendingMessage(true);
    try {
      const created = await sendRequestMessage(token, detailTarget.id, newMessage.trim());
      setMessagesByRequest((prev) => ({
        ...prev,
        [detailTarget.id]: [...(prev[detailTarget.id] ?? []), created],
      }));
      setNewMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSendingMessage(false);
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
      setDetailTarget(null);
      setDisputeReason('');
      setDisputeDesc('');
    } finally {
      setSubmittingDispute(false);
    }
  }

  const detailQuotes = detailTarget ? (quotesByRequest[detailTarget.id] ?? []) : [];
  const detailMessages = detailTarget ? (messagesByRequest[detailTarget.id] ?? []) : [];
  const detailAttachments = detailTarget ? getAttachmentsForRequest() : [];

  return (
    <CustomerDashboardLayout
      title="My Service Requests"
      subtitle="Track quotations, workflow milestones, payments, and completed jobs"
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

          {/* Open Dispute Modal */}
          <Modal
            open={Boolean(disputeTarget)}
            onClose={() => setDisputeTarget(null)}
            title="Open Service Dispute"
            description={
              disputeTarget
                ? `Report an issue or billing disagreement for "${disputeTarget.title}".`
                : undefined
            }
            size="md"
          >
            <form onSubmit={handleSubmitDispute} className="space-y-4">
              <Input
                label="Dispute Reason"
                required
                value={disputeReason}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDisputeReason(e.target.value)}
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

          {/* Detail Modal */}
          <Modal
            open={Boolean(detailTarget)}
            onClose={() => setDetailTarget(null)}
            title={detailTarget?.title ?? 'Request Details'}
            description="Full scope, timeline, attachments, quotations, and payment options"
            size="lg"
          >
            {detailTarget && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-canvas p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-ink-muted">Location</p>
                    <p className="mt-0.5 text-sm font-medium text-ink">{detailTarget.location}</p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Agreed / Estimated Price</p>
                    <p className="mt-0.5 text-sm font-semibold text-ink tabular-nums">
                      {detailTarget.estimated_price != null
                        ? formatNgn(Number(detailTarget.estimated_price))
                        : 'Pending quotation'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Preferred Schedule</p>
                    <p className="mt-0.5 text-sm font-medium text-ink">
                      {detailTarget.preferred_date
                        ? new Date(detailTarget.preferred_date).toLocaleDateString('en-NG', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : 'Flexible'}
                      {detailTarget.preferred_time
                        ? ` at ${detailTarget.preferred_time.slice(0, 5)}`
                        : ''}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ink-muted">Service Category</p>
                    <p className="mt-0.5 text-sm font-medium text-ink">
                      {detailTarget.service?.name ?? 'General Service Request'}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted mb-2">
                    Workflow Progress
                  </p>
                  <Timeline
                    steps={buildRequestTimeline(
                      disputedIds[detailTarget.id] ? 'disputed' : detailTarget.status,
                      detailTarget.created_at
                    )}
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Job Description
                  </p>
                  <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                    {detailTarget.description}
                  </p>
                </div>

                {/* Quotations */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Provider Quotations
                  </p>
                  {loadingThread ? (
                    <div className="flex items-center gap-2 py-1 text-xs text-ink-muted">
                      <Spinner size="sm" label="Loading quotations" />
                      <span>Loading quotations…</span>
                    </div>
                  ) : detailQuotes.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-line bg-canvas p-4 text-xs text-ink-secondary">
                      Awaiting itemized quotation from the provider. You can message them below to
                      discuss scope or scheduling.
                    </div>
                  ) : (
                    detailQuotes.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-line bg-canvas p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-base font-bold text-ink tabular-nums">
                            {formatNgn(q.amount_ngn)}
                          </p>
                          <StatusBadge status={q.status} size="sm" />
                        </div>
                        <p className="text-xs text-ink-secondary leading-relaxed">{q.breakdown}</p>
                        <div className="flex flex-wrap gap-3 text-xs text-ink-muted">
                          <span>Duration: {q.estimated_duration}</span>
                          <span>•</span>
                          <span>
                            {q.materials_included ? 'Materials included' : 'Labour only'}
                          </span>
                        </div>
                        {q.notes && <p className="text-xs text-ink-muted italic">{q.notes}</p>}

                        {q.status === 'pending' && (
                          <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
                            <Button
                              type="button"
                              size="sm"
                              loading={respondingQuoteId === q.id}
                              onClick={() => handleQuotationDecision(q, 'accepted')}
                            >
                              Accept Quotation
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={respondingQuoteId === q.id}
                              onClick={() => handleQuotationDecision(q, 'declined')}
                            >
                              Decline
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Direct Provider Messages */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Messages with Provider
                    </p>
                    {detailTarget.artisan?.user?.phone && (
                      <a
                        href={`tel:${detailTarget.artisan.user.phone}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                      >
                        <PhoneIcon size={12} />
                        Call {detailTarget.artisan.user.phone}
                      </a>
                    )}
                  </div>

                  <div className="max-h-56 overflow-y-auto space-y-2.5 rounded-xl border border-line bg-canvas p-3">
                    {loadingThread ? (
                      <div className="flex items-center gap-2 py-1 text-xs text-ink-muted">
                        <Spinner size="sm" label="Loading messages" />
                        <span>Loading messages…</span>
                      </div>
                    ) : detailMessages.length === 0 ? (
                      <p className="text-xs text-ink-muted">
                        No messages yet. Send a message to clarify job details or timing.
                      </p>
                    ) : (
                      detailMessages.map((msg) => {
                        const isMine = msg.sender_role === 'customer';
                        return (
                          <div
                            key={msg.id}
                            className={`rounded-xl px-3 py-2 text-xs ${
                              isMine
                                ? 'ml-6 bg-brand text-white'
                                : 'mr-6 border border-line bg-surface text-ink'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 opacity-80 text-[10px] mb-0.5">
                              <span className="font-semibold">{msg.sender_name}</span>
                              <span>
                                {new Date(msg.created_at).toLocaleTimeString('en-NG', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="leading-relaxed whitespace-pre-wrap">{msg.body}</p>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Write a message to the service provider…"
                      className="flex-1 min-h-[40px] rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                    />
                    <Button type="submit" size="sm" loading={sendingMessage}>
                      Send
                    </Button>
                  </form>
                </div>

                {/* Reference Attachments */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Job Photos &amp; Completion Evidence
                  </p>
                  <ImageGallery
                    columns={2}
                    items={detailAttachments.map((att) => ({
                      id: att.id,
                      image_url: att.url,
                      caption: att.name,
                      description:
                        att.kind === 'completion_evidence'
                          ? 'Provider completion evidence'
                          : 'Customer issue attachment',
                    }))}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                  <div className="flex flex-wrap gap-2">
                    {(detailTarget.status === 'accepted' ||
                      detailTarget.status === 'in_progress') && (
                      <>
                        <Link
                          href={`/dashboard/payments?request_id=${detailTarget.id}&amount=${detailTarget.estimated_price ?? 15000}&title=${encodeURIComponent(detailTarget.title)}`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                        >
                          <CreditCardIcon size={14} />
                          Proceed to Payment
                        </Link>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          loading={completingId === detailTarget.id}
                          onClick={() => handleConfirmCompletion(detailTarget)}
                        >
                          Confirm Completion
                        </Button>
                      </>
                    )}

                    {(detailTarget.status === 'in_progress' ||
                      detailTarget.status === 'completed') &&
                      !disputedIds[detailTarget.id] && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          leftIcon={<ShieldAlertIcon size={14} />}
                          onClick={() => setDisputeTarget(detailTarget)}
                          className="border-status-error-border text-status-error hover:bg-status-error-bg"
                        >
                          Open Dispute
                        </Button>
                      )}

                    {detailTarget.status === 'completed' && (
                      <Link
                        href={`/dashboard/reviews?request_id=${detailTarget.id}`}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-brand-border bg-brand-light px-4 py-2 text-xs font-semibold text-brand hover:bg-brand-subtle"
                      >
                        <StarIcon size={14} />
                        Leave a Review
                      </Link>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/artisans/${detailTarget.artisan_id}`}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas"
                    >
                      Provider Profile
                    </Link>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setDetailTarget(null)}>
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Modal>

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
          ) : requests.length === 0 ? (
            <EmptyState
              icon={<ClipboardIcon size={24} />}
              title="No service requests found"
              description={
                activeTab === 'all'
                  ? "You haven't requested any services yet. Find trusted artisans in your area."
                  : `You don't have any requests in "${activeTab.replace(/_/g, ' ')}" status.`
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
                const effectiveStatus: DisplayRequestStatus = disputedIds[r.id]
                  ? 'disputed'
                  : r.status;
                const canCancel = r.status === 'pending' || r.status === 'accepted';
                const canPay = r.status === 'accepted' || r.status === 'in_progress';

                return (
                  <Card key={r.id} padding="md" className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <StatusBadge status={effectiveStatus} size="sm" />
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
                          <span className="text-xs text-ink-muted">Budget / Quotation</span>
                          <p className="text-base font-bold text-ink tabular-nums">
                            {formatNgn(Number(r.estimated_price))}
                          </p>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-ink-secondary leading-relaxed line-clamp-2">
                      {r.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted pt-2 border-t border-line">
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
                          })}
                        </span>
                      )}
                      {r.preferred_time && <span>Time: {r.preferred_time.slice(0, 5)}</span>}
                    </div>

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
                          {canPay && r.artisan?.user?.phone && (
                            <p className="text-xs font-medium text-brand mt-0.5">
                              {r.artisan.user.phone}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          leftIcon={<MessageSquareIcon size={13} />}
                          onClick={() => setDetailTarget(r)}
                        >
                          Messages &amp; Quotes
                        </Button>

                        {canPay && (
                          <Link
                            href={`/dashboard/payments?request_id=${r.id}&amount=${r.estimated_price ?? 15000}&title=${encodeURIComponent(r.title)}`}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                          >
                            <CreditCardIcon size={13} />
                            Pay Now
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
