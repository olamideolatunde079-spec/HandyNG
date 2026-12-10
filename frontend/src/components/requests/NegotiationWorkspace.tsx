'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Alert,
  Badge,
  Button,
  Input,
  LoadingState,
  Modal,
  StatusBadge,
  Textarea,
  formatNgn,
} from '@/components/ui';
import type { MarketplaceStatus } from '@/components/ui';
import {
  BanIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  CreditCardIcon,
  FileTextIcon,
  HistoryIcon,
  LockIcon,
  MapPinIcon,
  MessageSquareIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from '@/components/ui/Icons';
import {
  fetchNegotiationThread,
  respondToQuotation,
  sendRequestMessage,
  submitCounteroffer,
} from '@/services/quotations';
import { fetchAdminRequestDetail } from '@/services/admin';
import type { PopulatedServiceRequest } from '@/services/requests';
import { updateServiceRequestStatus } from '@/services/requests';
import type { RequestMessage } from '@/lib/mockStore';
import type {
  RequestFinalAgreement,
  RequestQuotation,
} from '@/types/marketplace';
import { formatFullName } from '@/lib/nameUtils';
import QuotationBuilderModal from './QuotationBuilderModal';

export type NegotiationRole = 'customer' | 'provider' | 'admin_readonly';

export interface NegotiationWorkspaceProps {
  requestId: string;
  role: NegotiationRole;
  token: string | null;
  open?: boolean;
  onClose?: () => void;
  embedded?: boolean;
  initialRequest?: PopulatedServiceRequest | null;
  onChanged?: () => void | Promise<void>;
  onOpenCancelModal?: (req: PopulatedServiceRequest) => void;
  onOpenCompleteModal?: (req: PopulatedServiceRequest) => void;
  onOpenDisputeModal?: (req: PopulatedServiceRequest) => void;
}

type TimelineItem =
  | { kind: 'message'; id: string; created_at: string; message: RequestMessage }
  | { kind: 'offer'; id: string; created_at: string; offer: RequestQuotation };

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function getEffectiveNegotiationBadge(
  request: PopulatedServiceRequest,
  finalAgreement: RequestFinalAgreement | null
): MarketplaceStatus {
  if (finalAgreement?.locked && finalAgreement.payment_handoff_status === 'ready_for_payment') {
    if (request.status === 'completed') return 'completed';
    if (request.status === 'in_progress') return 'in_progress';
    return 'ready_for_payment';
  }
  if (request.negotiation_status) return request.negotiation_status;
  return request.status;
}

export default function NegotiationWorkspace({
  requestId,
  role,
  token,
  open = true,
  onClose,
  embedded = false,
  initialRequest = null,
  onChanged,
  onOpenCancelModal,
  onOpenCompleteModal,
  onOpenDisputeModal,
}: NegotiationWorkspaceProps) {
  const isReadOnly = role === 'admin_readonly';
  const [request, setRequest] = useState<PopulatedServiceRequest | null>(initialRequest);
  const [offers, setOffers] = useState<RequestQuotation[]>([]);
  const [messages, setMessages] = useState<RequestMessage[]>([]);
  const [finalAgreement, setFinalAgreement] = useState<RequestFinalAgreement | null>(
    initialRequest?.final_agreement ?? null
  );

  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{
    variant: 'success' | 'error' | 'info' | 'warning';
    message: string;
  } | null>(null);

  // Message composer
  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  // Counteroffer composer
  const [counterOpen, setCounterOpen] = useState(false);
  const [counterAmount, setCounterAmount] = useState('');
  const [counterReason, setCounterReason] = useState('');
  const [counterDuration, setCounterDuration] = useState('');
  const [submittingCounter, setSubmittingCounter] = useState(false);

  // Offer response loading state
  const [respondingOfferId, setRespondingOfferId] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Formal quotation builder modal (artisan)
  const [quoteBuilderOpen, setQuoteBuilderOpen] = useState(false);

  const timelineEndRef = useRef<HTMLDivElement>(null);

  const loadThread = useCallback(async () => {
    if (!token || !requestId) return;
    setLoading(true);
    try {
      const payload = isReadOnly
        ? await fetchAdminRequestDetail(token, requestId)
        : await fetchNegotiationThread(token, requestId);
      setRequest(payload.request);
      setOffers(payload.offers);
      setMessages(payload.messages);
      setFinalAgreement(payload.final_agreement);
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err instanceof Error ? err.message : 'Unable to load negotiation thread.',
      });
    } finally {
      setLoading(false);
    }
  }, [token, requestId, isReadOnly]);

  useEffect(() => {
    if ((embedded || open) && token && requestId) {
      void loadThread();
    }
  }, [embedded, open, token, requestId, loadThread]);

  const timelineItems = useMemo<TimelineItem[]>(() => {
    const items: TimelineItem[] = [
      ...messages.map((m) => ({
        kind: 'message' as const,
        id: `msg-${m.id}`,
        created_at: m.created_at,
        message: m,
      })),
      ...offers.map((o) => ({
        kind: 'offer' as const,
        id: `off-${o.id}`,
        created_at: o.created_at,
        offer: o,
      })),
    ];
    return items.sort((a, b) => a.created_at.localeCompare(b.created_at));
  }, [messages, offers]);

  const activePendingOffer = useMemo(
    () => offers.find((o) => o.status === 'pending') ?? null,
    [offers]
  );

  const awaitingCustomerFinalConfirmOffer = useMemo(() => {
    if (!finalAgreement || finalAgreement.locked) return null;
    if (finalAgreement.payment_handoff_status !== 'pending_confirmation') return null;
    return offers.find((o) => o.id === finalAgreement.quotation_id) ?? null;
  }, [finalAgreement, offers]);

  const isTerminalRequest =
    request?.status === 'cancelled' ||
    request?.status === 'rejected' ||
    request?.status === 'completed';

  const isAgreementLocked = Boolean(finalAgreement?.locked);

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (isReadOnly || !token || !request || !messageText.trim() || sendingMessage) return;
    setSendingMessage(true);
    setFeedback(null);
    try {
      const created = await sendRequestMessage(token, request.id, messageText.trim());
      setMessages((prev) => [...prev, created]);
      setMessageText('');
      setFeedback({ variant: 'success', message: 'Message sent.' });
      await onChanged?.();
      setTimeout(() => timelineEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err instanceof Error ? err.message : 'Failed to send message.',
      });
    } finally {
      setSendingMessage(false);
    }
  }

  async function handleSubmitCounteroffer(e: React.FormEvent) {
    e.preventDefault();
    if (isReadOnly || !token || !request || submittingCounter || isAgreementLocked) return;

    const amount = Number(counterAmount);
    if (!amount || amount <= 0 || Number.isNaN(amount)) {
      setFeedback({ variant: 'error', message: 'Please enter a valid counteroffer amount in ₦.' });
      return;
    }
    if (!counterReason.trim()) {
      setFeedback({
        variant: 'error',
        message: 'Include an explanation or scope note with your counteroffer.',
      });
      return;
    }

    setSubmittingCounter(true);
    setFeedback(null);
    try {
      const res = await submitCounteroffer(token, {
        request_id: request.id,
        amount_ngn: Math.round(amount),
        breakdown: counterReason.trim(),
        estimated_duration: counterDuration.trim() || undefined,
      });
      setCounterOpen(false);
      setCounterAmount('');
      setCounterReason('');
      setCounterDuration('');
      await loadThread();
      await onChanged?.();
      setFeedback({ variant: 'success', message: res.message });
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err instanceof Error ? err.message : 'Failed to submit counteroffer.',
      });
    } finally {
      setSubmittingCounter(false);
    }
  }

  async function handleOfferAction(
    offer: RequestQuotation,
    decision: 'accepted' | 'rejected' | 'confirm_final'
  ) {
    if (isReadOnly || !token || respondingOfferId) return;
    setRespondingOfferId(offer.id);
    setFeedback(null);
    try {
      const res = await respondToQuotation(token, offer.id, decision);
      await loadThread();
      await onChanged?.();
      setFeedback({ variant: 'success', message: res.message });
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err instanceof Error ? err.message : 'Unable to process offer response.',
      });
    } finally {
      setRespondingOfferId(null);
    }
  }

  async function handleQuickStatusUpdate(newStatus: 'rejected' | 'in_progress' | 'completed') {
    if (isReadOnly || !token || !request || updatingStatus) return;
    setUpdatingStatus(true);
    setFeedback(null);
    try {
      await updateServiceRequestStatus(token, request.id, { status: newStatus });
      await loadThread();
      await onChanged?.();
      setFeedback({
        variant: 'success',
        message:
          newStatus === 'rejected'
            ? 'Service request declined.'
            : newStatus === 'in_progress'
              ? 'Job marked In Progress.'
              : 'Job marked Completed.',
      });
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err instanceof Error ? err.message : 'Unable to update request status.',
      });
    } finally {
      setUpdatingStatus(false);
    }
  }

  const artisanDisplayName = request
    ? request.artisan?.business_name ||
      (request.artisan?.user
        ? formatFullName(request.artisan.user.first_name, request.artisan.user.last_name)
        : 'Artisan')
    : 'Artisan';

  const customerDisplayName = request?.customer
    ? formatFullName(request.customer.first_name, request.customer.last_name)
    : 'Customer';

  const referenceNumber =
    request?.reference_number ?? `REQ-HNG-${requestId.slice(-4).toUpperCase()}`;

  const content = (
    <div className="space-y-5">
      {loading && !request ? (
        <LoadingState label="Loading negotiation workspace…" />
      ) : !request ? (
        <Alert variant="error">Service request details could not be loaded.</Alert>
      ) : (
        <>
          {/* Request Identification & Metadata Header */}
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                    {referenceNumber}
                  </span>
                  <StatusBadge
                    status={getEffectiveNegotiationBadge(request, finalAgreement)}
                    size="sm"
                  />
                  {isReadOnly && (
                    <Badge variant="neutral" size="sm" icon={<LockIcon size={11} />}>
                      Read-Only Oversight
                    </Badge>
                  )}
                  {request.service && (
                    <Badge variant="neutral" size="sm">
                      {request.service.name}
                    </Badge>
                  )}
                </div>
                <h3 className="text-base font-bold text-ink">{request.title}</h3>
                <p className="text-xs text-ink-secondary leading-relaxed">{request.description}</p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                  {finalAgreement?.locked ? 'Final Agreed Price' : 'Current Offer / Budget'}
                </p>
                <p className="mt-0.5 text-lg font-bold text-brand tabular-nums">
                  {finalAgreement?.locked
                    ? formatNgn(finalAgreement.agreed_amount_ngn)
                    : activePendingOffer
                      ? formatNgn(activePendingOffer.amount_ngn)
                      : request.estimated_price != null
                        ? formatNgn(Number(request.estimated_price))
                        : 'Pending quote'}
                </p>
                <p className="text-[11px] text-ink-muted tabular-nums">
                  Last activity:{' '}
                  {formatDateTime(request.last_activity_at ?? request.updated_at ?? request.created_at)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 border-t border-line pt-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-2">
                <ShieldCheckIcon size={14} className="mt-0.5 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-ink-muted">
                    {role === 'customer'
                      ? 'Assigned Artisan'
                      : role === 'provider'
                        ? 'Customer'
                        : 'Parties'}
                  </p>
                  <p className="font-semibold text-ink truncate">
                    {role === 'admin_readonly'
                      ? `${customerDisplayName} ↔ ${artisanDisplayName}`
                      : role === 'customer'
                        ? artisanDisplayName
                        : customerDisplayName}
                  </p>
                  {!isReadOnly &&
                    (role === 'customer'
                      ? request.artisan?.user?.phone
                      : request.customer?.phone) && (
                      <a
                        href={`tel:${
                          role === 'customer'
                            ? request.artisan?.user?.phone
                            : request.customer?.phone
                        }`}
                        className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:underline"
                      >
                        <PhoneIcon size={11} />
                        {role === 'customer'
                          ? request.artisan?.user?.phone
                          : request.customer?.phone}
                      </a>
                    )}
                </div>
              </div>

              <div className="flex items-start gap-2">
                <MapPinIcon size={14} className="mt-0.5 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-ink-muted">Service Location</p>
                  <p className="font-medium text-ink truncate">{request.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <CalendarIcon size={14} className="mt-0.5 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-ink-muted">Preferred Schedule</p>
                  <p className="font-medium text-ink tabular-nums">
                    {request.preferred_date
                      ? new Date(request.preferred_date).toLocaleDateString('en-NG', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })
                      : 'Flexible'}
                    {request.preferred_time ? ` · ${request.preferred_time.slice(0, 5)}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <ClockIcon size={14} className="mt-0.5 shrink-0 text-brand" />
                <div className="min-w-0">
                  <p className="text-ink-muted">Initial Proposed Budget</p>
                  <p className="font-medium text-ink tabular-nums">
                    {request.initial_budget_ngn != null
                      ? formatNgn(request.initial_budget_ngn)
                      : 'Not specified'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {feedback && (
            <Alert variant={feedback.variant} onClose={() => setFeedback(null)}>
              {feedback.message}
            </Alert>
          )}

          {/* Main 2-column Negotiation Grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_1fr] items-start">
            {/* Left Column: Unified Private Conversation & Inline Quotations/Counteroffers */}
            <div className="rounded-xl border border-line bg-surface flex flex-col overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/70 px-4 py-3">
                <div className="flex items-center gap-2">
                  <MessageSquareIcon size={15} className="text-brand" />
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink">
                    Negotiation Conversation &amp; Offers
                  </p>
                </div>
                {role === 'provider' && !isAgreementLocked && !isTerminalRequest && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    leftIcon={<FileTextIcon size={13} />}
                    onClick={() => setQuoteBuilderOpen(true)}
                  >
                    {offers.some((o) => o.offer_type === 'quotation')
                      ? 'Send Revised Quotation'
                      : 'Submit Formal Quotation'}
                  </Button>
                )}
              </div>

              {/* Chronological Conversation Stream */}
              <div className="max-h-[420px] overflow-y-auto p-4 space-y-3 bg-canvas/35">
                {timelineItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-line bg-surface p-5 text-center space-y-1.5">
                    <p className="text-sm font-medium text-ink">No messages or quotations yet</p>
                    <p className="text-xs text-ink-muted">
                      {role === 'provider'
                        ? 'Ask clarifying questions or submit a formal itemized quotation below.'
                        : role === 'customer'
                          ? 'Send a message to clarify the scope while waiting for the artisan quotation.'
                          : 'No negotiation activity has been recorded on this request yet.'}
                    </p>
                  </div>
                ) : (
                  timelineItems.map((item) => {
                    if (item.kind === 'message') {
                      const msg = item.message;
                      const isMine = !isReadOnly && msg.sender_role === role;
                      const roleTag = msg.sender_role === 'provider' ? 'Artisan' : 'Customer';
                      return (
                        <div
                          key={item.id}
                          className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                              isMine
                                ? 'bg-brand text-white'
                                : 'border border-line bg-surface text-ink'
                            }`}
                          >
                            <div
                              className={`flex items-center justify-between gap-3 text-[10px] mb-1 ${
                                isMine ? 'text-white/80' : 'text-ink-muted'
                              }`}
                            >
                              <span className="font-semibold">
                                {msg.sender_name} · {roleTag}
                              </span>
                              <span className="tabular-nums">{formatDateTime(msg.created_at)}</span>
                            </div>
                            <p className="leading-relaxed whitespace-pre-wrap">{msg.body}</p>
                          </div>
                        </div>
                      );
                    }

                    const offer = item.offer;
                    const isCounter = offer.offer_type === 'counteroffer';
                    const isAuthor = !isReadOnly && offer.author_role === role;
                    const canRespond =
                      !isReadOnly &&
                      !isAgreementLocked &&
                      !isTerminalRequest &&
                      offer.status === 'pending' &&
                      offer.author_role !== role;

                    const hasItemizedCosts =
                      (offer.labour_cost_ngn ?? 0) > 0 ||
                      (offer.material_cost_ngn ?? 0) > 0 ||
                      (offer.transport_cost_ngn ?? 0) > 0 ||
                      (offer.other_charges_ngn ?? 0) > 0;

                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border p-4 space-y-2.5 bg-surface ${
                          offer.status === 'pending'
                            ? 'border-brand-border ring-1 ring-brand/15'
                            : 'border-line'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant={isCounter ? 'warning' : 'primary'}
                                size="sm"
                              >
                                {isCounter
                                  ? offer.author_role === 'customer'
                                    ? 'Customer Counteroffer'
                                    : 'Artisan Counteroffer'
                                  : 'Formal Quotation'}
                              </Badge>
                              <StatusBadge status={offer.status} size="sm" />
                            </div>
                            <p className="mt-1 text-xs text-ink-muted">
                              By <span className="font-medium text-ink">{offer.author_name ?? 'Party'}</span> ·{' '}
                              <span className="tabular-nums">{formatDateTime(offer.created_at)}</span>
                            </p>
                          </div>
                          <p className="text-lg font-bold text-ink tabular-nums">
                            {formatNgn(offer.amount_ngn)}
                          </p>
                        </div>

                        {hasItemizedCosts && (
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg border border-line bg-canvas px-3 py-2 text-xs sm:grid-cols-4">
                            <div>
                              <span className="text-ink-muted block text-[10px]">Labour</span>
                              <span className="font-semibold text-ink tabular-nums">
                                {formatNgn(offer.labour_cost_ngn ?? 0)}
                              </span>
                            </div>
                            <div>
                              <span className="text-ink-muted block text-[10px]">Materials</span>
                              <span className="font-semibold text-ink tabular-nums">
                                {formatNgn(offer.material_cost_ngn ?? 0)}
                              </span>
                            </div>
                            <div>
                              <span className="text-ink-muted block text-[10px]">Transport</span>
                              <span className="font-semibold text-ink tabular-nums">
                                {formatNgn(offer.transport_cost_ngn ?? 0)}
                              </span>
                            </div>
                            <div>
                              <span className="text-ink-muted block text-[10px]">Other</span>
                              <span className="font-semibold text-ink tabular-nums">
                                {formatNgn(offer.other_charges_ngn ?? 0)}
                              </span>
                            </div>
                          </div>
                        )}

                        <p className="text-xs text-ink-secondary leading-relaxed whitespace-pre-line">
                          {offer.breakdown}
                        </p>

                        <div className="flex flex-wrap gap-3 text-[11px] text-ink-muted">
                          <span>Est. Completion: {offer.estimated_duration}</span>
                          {(offer.terms_notes || offer.notes) && (
                            <>
                              <span>·</span>
                              <span className="italic">{offer.terms_notes ?? offer.notes}</span>
                            </>
                          )}
                        </div>

                        {offer.response_note && (
                          <p className="rounded-lg bg-canvas px-2.5 py-1.5 text-[11px] text-ink-secondary">
                            {offer.response_note}
                          </p>
                        )}

                        {canRespond && (
                          <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2.5">
                            <Button
                              type="button"
                              size="sm"
                              loading={respondingOfferId === offer.id}
                              onClick={() => void handleOfferAction(offer, 'accepted')}
                            >
                              {isCounter && role === 'provider'
                                ? 'Accept Counteroffer'
                                : 'Accept Quotation'}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={respondingOfferId === offer.id}
                              onClick={() => void handleOfferAction(offer, 'rejected')}
                              className="border-status-error-border text-status-error hover:bg-status-error-bg"
                            >
                              Reject
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={respondingOfferId === offer.id}
                              onClick={() => {
                                setCounterAmount(String(offer.amount_ngn));
                                setCounterDuration(offer.estimated_duration || '');
                                setCounterOpen(true);
                              }}
                            >
                              Counteroffer
                            </Button>
                          </div>
                        )}

                        {offer.status === 'pending' && isAuthor && (
                          <p className="text-[11px] font-medium text-ink-muted border-t border-line pt-2">
                            Awaiting response from {role === 'customer' ? artisanDisplayName : customerDisplayName}.
                            Submitted offers cannot be edited directly; submit a new counteroffer or quotation to supersede it.
                          </p>
                        )}
                      </div>
                    );
                  })
                )}
                <div ref={timelineEndRef} />
              </div>

              {/* Message & Counteroffer Composers (hidden for admin_readonly) */}
              {!isReadOnly && !isTerminalRequest && (
                <div className="border-t border-line bg-surface p-4 space-y-3">
                  {isAgreementLocked && (
                    <div className="flex items-center gap-2 rounded-lg border border-brand-border bg-brand-subtle/40 px-3 py-2 text-xs text-ink-secondary">
                      <LockIcon size={13} className="shrink-0 text-brand" />
                      <span>
                        Final price is mutually agreed and locked. You can still send coordination
                        messages below, while price offers are locked.
                      </span>
                    </div>
                  )}

                  {!isAgreementLocked && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setCounterOpen((prev) => !prev)}
                        className="text-xs font-semibold text-brand hover:underline"
                      >
                        {counterOpen ? 'Hide Counteroffer Form' : '+ Make a Counteroffer (₦)'}
                      </button>
                      {role === 'customer' && (
                        <span className="text-[11px] text-ink-muted">
                          Propose a revised price with explanation
                        </span>
                      )}
                    </div>
                  )}

                  {counterOpen && !isAgreementLocked && (
                    <form
                      onSubmit={handleSubmitCounteroffer}
                      className="rounded-xl border border-brand-border bg-brand-subtle/25 p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-ink">Propose Counteroffer</p>
                        <span className="text-[11px] text-ink-muted">
                          Supersedes any pending offer
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Input
                          label="Counteroffer Amount (₦)"
                          type="number"
                          min="500"
                          step="100"
                          required
                          value={counterAmount}
                          onChange={(e) => setCounterAmount(e.target.value)}
                          placeholder="e.g. 18000"
                          disabled={submittingCounter}
                        />
                        <Input
                          label="Preferred Timeframe (Optional)"
                          value={counterDuration}
                          onChange={(e) => setCounterDuration(e.target.value)}
                          placeholder="e.g. 2 – 3 hours"
                          disabled={submittingCounter}
                        />
                      </div>
                      <Textarea
                        label="Explanation / Message with Counteroffer"
                        required
                        rows={2}
                        value={counterReason}
                        onChange={(e) => setCounterReason(e.target.value)}
                        placeholder="Explain your proposed price (e.g. supplying own materials or adjusted scope)."
                        disabled={submittingCounter}
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setCounterOpen(false)}
                          disabled={submittingCounter}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" size="sm" loading={submittingCounter}>
                          Send Counteroffer
                        </Button>
                      </div>
                    </form>
                  )}

                  <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder={
                        role === 'customer'
                          ? 'Ask a clarifying question or reply to the artisan…'
                          : 'Ask a question or coordinate arrival details…'
                      }
                      disabled={sendingMessage}
                      className="flex-1 min-h-[42px] rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      loading={sendingMessage}
                      disabled={!messageText.trim()}
                    >
                      Send
                    </Button>
                  </form>
                </div>
              )}
            </div>

            {/* Right Column: Two-Step Confirmation / Final Agreed Price Card / Offer History */}
            <div className="space-y-4">
              {/* Two-Step Mutual Confirmation Banner */}
              {awaitingCustomerFinalConfirmOffer && (
                <div className="rounded-xl border border-status-warning-border bg-status-warning-bg/70 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon size={16} className="mt-0.5 shrink-0 text-amber-800" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                        Pending Final Confirmation
                      </p>
                      <p className="text-xs text-amber-900 leading-relaxed">
                        Artisan accepted customer&apos;s{' '}
                        <strong className="tabular-nums">
                          {formatNgn(awaitingCustomerFinalConfirmOffer.amount_ngn)}
                        </strong>{' '}
                        counteroffer — awaiting customer&apos;s final confirmation to lock the price.
                      </p>
                    </div>
                  </div>

                  {role === 'customer' && (
                    <Button
                      type="button"
                      size="sm"
                      fullWidth
                      loading={respondingOfferId === awaitingCustomerFinalConfirmOffer.id}
                      onClick={() =>
                        void handleOfferAction(awaitingCustomerFinalConfirmOffer, 'confirm_final')
                      }
                    >
                      Confirm Final Agreement ({formatNgn(awaitingCustomerFinalConfirmOffer.amount_ngn)})
                    </Button>
                  )}
                </div>
              )}

              {/* Final Agreed Price Card (Locked Mutual Agreement & Payment Handoff) */}
              {finalAgreement && finalAgreement.locked && (
                <div className="rounded-xl border border-brand-border bg-surface p-4 shadow-card space-y-3.5">
                  <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">
                        Final Agreed Price
                      </p>
                      <p className="mt-0.5 text-2xl font-bold text-ink tabular-nums">
                        {formatNgn(finalAgreement.agreed_amount_ngn)}
                      </p>
                    </div>
                    <StatusBadge
                      status={
                        request.status === 'completed'
                          ? 'completed'
                          : 'ready_for_payment'
                      }
                      size="sm"
                    />
                  </div>

                  <dl className="space-y-1.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">Labour</dt>
                      <dd className="font-medium text-ink tabular-nums">
                        {formatNgn(finalAgreement.labour_cost_ngn)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">Materials</dt>
                      <dd className="font-medium text-ink tabular-nums">
                        {formatNgn(finalAgreement.material_cost_ngn)}
                      </dd>
                    </div>
                    {finalAgreement.transport_cost_ngn > 0 && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Transport</dt>
                        <dd className="font-medium text-ink tabular-nums">
                          {formatNgn(finalAgreement.transport_cost_ngn)}
                        </dd>
                      </div>
                    )}
                    {finalAgreement.other_charges_ngn > 0 && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Other Charges</dt>
                        <dd className="font-medium text-ink tabular-nums">
                          {formatNgn(finalAgreement.other_charges_ngn)}
                        </dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-2 pt-1 border-t border-line">
                      <dt className="text-ink-muted">Est. Completion</dt>
                      <dd className="font-medium text-ink">{finalAgreement.estimated_duration}</dd>
                    </div>
                    {finalAgreement.agreed_at && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Agreed Date</dt>
                        <dd className="font-medium text-ink tabular-nums">
                          {formatDateTime(finalAgreement.agreed_at)}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="rounded-lg border border-line bg-canvas p-2.5 text-xs text-ink-secondary space-y-1">
                    <p className="font-semibold text-ink">Agreed Work Scope</p>
                    <p className="leading-relaxed">{finalAgreement.work_description}</p>
                    {finalAgreement.terms_notes && (
                      <p className="text-[11px] text-ink-muted italic">{finalAgreement.terms_notes}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 rounded-md bg-status-success-bg px-2 py-1 font-medium text-status-success">
                      <CheckCircleIcon size={12} />
                      Customer Confirmed
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-status-success-bg px-2 py-1 font-medium text-status-success">
                      <CheckCircleIcon size={12} />
                      Artisan Confirmed
                    </span>
                  </div>

                  {role === 'customer' &&
                    request.status !== 'completed' &&
                    request.status !== 'cancelled' &&
                    request.status !== 'rejected' && (
                      <Link
                        href={`/dashboard/payments?request_id=${encodeURIComponent(request.id)}&amount=${finalAgreement.agreed_amount_ngn}&title=${encodeURIComponent(request.title)}&ref=${encodeURIComponent(referenceNumber)}&source=negotiation`}
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
                      >
                        <CreditCardIcon size={14} />
                        Proceed to Payment ({formatNgn(finalAgreement.agreed_amount_ngn)})
                      </Link>
                    )}
                </div>
              )}

              {/* Immutable Price & Offer History */}
              <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-line pb-2.5">
                  <HistoryIcon size={14} className="text-brand" />
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink">
                    Offer &amp; Price History
                  </p>
                </div>

                {offers.length === 0 ? (
                  <p className="text-xs text-ink-muted">No quotations or counteroffers submitted yet.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {offers.map((off) => (
                      <li
                        key={off.id}
                        className="rounded-lg border border-line bg-canvas px-3 py-2.5 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-ink tabular-nums">
                            {formatNgn(off.amount_ngn)}
                          </span>
                          <StatusBadge status={off.status} size="sm" />
                        </div>
                        <p className="text-[11px] text-ink-secondary">
                          {off.offer_type === 'counteroffer' ? 'Counteroffer' : 'Quotation'} by{' '}
                          <span className="font-medium text-ink">{off.author_name ?? 'Party'}</span>
                        </p>
                        <p className="text-[10px] text-ink-muted tabular-nums">
                          {formatDateTime(off.created_at)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Role-Specific Lifecycle Controls */}
              {!isReadOnly && (
                <div className="rounded-xl border border-line bg-surface p-4 space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Request Actions
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {role === 'customer' && (
                      <>
                        {(request.status === 'accepted' || request.status === 'in_progress') && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            loading={updatingStatus}
                            onClick={() => void handleQuickStatusUpdate('completed')}
                          >
                            Confirm Completion
                          </Button>
                        )}
                        {(request.status === 'pending' || request.status === 'accepted') &&
                          onOpenCancelModal && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => onOpenCancelModal(request)}
                              className="border-status-error-border text-status-error hover:bg-status-error-bg"
                            >
                              Cancel Request
                            </Button>
                          )}
                        {(request.status === 'in_progress' || request.status === 'completed') &&
                          onOpenDisputeModal && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => onOpenDisputeModal(request)}
                            >
                              Open Dispute
                            </Button>
                          )}
                        {request.status === 'completed' && (
                          <Link
                            href={`/dashboard/reviews?request_id=${request.id}`}
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-brand-border bg-brand-light px-3 py-1.5 text-xs font-semibold text-brand hover:bg-brand-subtle"
                          >
                            Leave a Review
                          </Link>
                        )}
                      </>
                    )}

                    {role === 'provider' && (
                      <>
                        {request.status === 'pending' && !isAgreementLocked && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            leftIcon={<BanIcon size={13} />}
                            loading={updatingStatus}
                            onClick={() => void handleQuickStatusUpdate('rejected')}
                            className="border-status-error-border text-status-error hover:bg-status-error-bg"
                          >
                            Decline Request
                          </Button>
                        )}
                        {request.status === 'accepted' && (
                          <Button
                            type="button"
                            size="sm"
                            loading={updatingStatus}
                            onClick={() => void handleQuickStatusUpdate('in_progress')}
                          >
                            Start Job
                          </Button>
                        )}
                        {request.status === 'in_progress' &&
                          (onOpenCompleteModal ? (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => onOpenCompleteModal(request)}
                            >
                              Complete Job
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              loading={updatingStatus}
                              onClick={() => void handleQuickStatusUpdate('completed')}
                            >
                              Mark Completed
                            </Button>
                          ))}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Artisan Structured Quotation Builder Modal */}
          {role === 'provider' && token && (
            <QuotationBuilderModal
              open={quoteBuilderOpen}
              onClose={() => setQuoteBuilderOpen(false)}
              token={token}
              requestId={request.id}
              requestTitle={request.title}
              referenceNumber={referenceNumber}
              initialBudgetNgn={request.initial_budget_ngn ?? request.estimated_price}
              existingOffer={offers.find((o) => o.offer_type === 'quotation') ?? null}
              agreementLocked={isAgreementLocked}
              onSubmitted={async (_quote, msg) => {
                await loadThread();
                await onChanged?.();
                setFeedback({ variant: 'success', message: msg });
              }}
            />
          )}
        </>
      )}
    </div>
  );

  if (embedded) {
    return content;
  }

  return (
    <Modal
      open={open}
      onClose={onClose ?? (() => {})}
      title={request ? `Negotiation · ${referenceNumber}` : 'Request Negotiation'}
      description={
        isReadOnly
          ? 'Read-only oversight of customer and artisan negotiation history'
          : 'Private conversation, formal quotations, counteroffers, and agreed price confirmation'
      }
      size="xl"
    >
      <div className="-mx-1">{content}</div>
    </Modal>
  );
}
