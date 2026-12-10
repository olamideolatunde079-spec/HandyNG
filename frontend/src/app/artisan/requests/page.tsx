'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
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
  ImageGallery,
  Input,
  LoadingState,
  Modal,
  StatusBadge,
  Textarea,
  formatNgn,
} from '@/components/ui';
import {
  CheckCircleIcon,
  ClipboardIcon,
  FileTextIcon,
  MapPinIcon,
} from '@/components/ui/Icons';
import {
  fetchMyRequests,
  updateServiceRequestStatus,
  PopulatedServiceRequest,
} from '@/services/requests';
import {
  getAttachmentsForRequest,
  getQuotationsForRequest,
  submitQuotationPreview,
} from '@/services/quotations';
import { RequestStatus } from '@/types/database';
import type { RequestQuotation } from '@/types/marketplace';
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
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<RequestStatus | 'all'>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [detailTarget, setDetailTarget] = useState<PopulatedServiceRequest | null>(null);
  const [quoteTarget, setQuoteTarget] = useState<PopulatedServiceRequest | null>(null);
  const [completeTarget, setCompleteTarget] = useState<PopulatedServiceRequest | null>(null);

  // Quotation form state
  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteDuration, setQuoteDuration] = useState('2 – 4 hours');
  const [quoteMaterials, setQuoteMaterials] = useState(true);
  const [quoteBreakdown, setQuoteBreakdown] = useState('');
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  const [sentQuotes, setSentQuotes] = useState<Record<string, RequestQuotation>>({});

  // Completion evidence preview
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');

  const loadRequests = useCallback(async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const filter = activeTab === 'all' ? undefined : activeTab;
      const data = await fetchMyRequests(token, filter, 'provider');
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

  function openQuoteModal(req: PopulatedServiceRequest) {
    const existing = sentQuotes[req.id] ?? getQuotationsForRequest(req.id)[0];
    setQuoteAmount(
      req.estimated_price != null
        ? String(req.estimated_price)
        : existing
          ? String(existing.amount_ngn)
          : '15000'
    );
    setQuoteDuration(existing?.estimated_duration ?? '2 – 4 hours');
    setQuoteMaterials(existing?.materials_included ?? true);
    setQuoteBreakdown(
      existing?.breakdown ?? 'Inspection, diagnostic testing, workmanship, and cleanup.'
    );
    setQuoteNotes(existing?.notes ?? '');
    setQuoteTarget(req);
  }

  async function handleSendQuotation(e: React.FormEvent) {
    e.preventDefault();
    if (!quoteTarget || !quoteAmount || Number(quoteAmount) <= 0) return;

    setQuoteSubmitting(true);
    try {
      const amount = Number(quoteAmount);
      const res = await submitQuotationPreview({
        request_id: quoteTarget.id,
        amount_ngn: amount,
        materials_included: quoteMaterials,
        estimated_duration: quoteDuration.trim() || 'Same day',
        breakdown: quoteBreakdown.trim() || 'Labour and inspection.',
        notes: quoteNotes.trim() || undefined,
      });

      const now = new Date().toISOString();
      setSentQuotes((prev) => ({
        ...prev,
        [quoteTarget.id]: {
          id: `qt-prov-${quoteTarget.id}`,
          request_id: quoteTarget.id,
          artisan_id: quoteTarget.artisan_id,
          amount_ngn: amount,
          materials_included: quoteMaterials,
          estimated_duration: quoteDuration.trim() || 'Same day',
          breakdown: quoteBreakdown.trim() || 'Labour and inspection.',
          notes: quoteNotes.trim() || null,
          status: 'pending',
          created_at: now,
          updated_at: now,
        },
      }));

      setInfoMsg(res.message);
      setQuoteTarget(null);
    } finally {
      setQuoteSubmitting(false);
    }
  }

  const attachments = detailTarget ? getAttachmentsForRequest() : [];
  const detailQuotes = detailTarget
    ? sentQuotes[detailTarget.id]
      ? [sentQuotes[detailTarget.id]]
      : getQuotationsForRequest(detailTarget.id)
    : [];

  return (
    <ArtisanDashboardLayout
      title="Incoming Service Requests"
      subtitle="Inspect client attachments, send itemized quotations, and upload completion evidence"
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
          {infoMsg && (
            <Alert variant="info" onClose={() => setInfoMsg(null)}>
              {infoMsg}
            </Alert>
          )}

          {/* Request Details & Attachments Modal */}
          <Modal
            open={Boolean(detailTarget)}
            onClose={() => setDetailTarget(null)}
            title={detailTarget?.title ?? 'Job Details'}
            description="Client issue attachments, quotation details, and job metadata"
            size="lg"
          >
            {detailTarget && (
              <div className="space-y-5">
                <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge
                      status={detailTarget.status}
                      label={STATUS_LABELS[detailTarget.status]}
                      size="sm"
                    />
                    <span className="text-xs text-ink-muted">{detailTarget.location}</span>
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                    {detailTarget.description}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Client Attachments &amp; Job Photos
                  </p>
                  <ImageGallery
                    columns={2}
                    items={attachments.map((att) => ({
                      id: att.id,
                      image_url: att.url,
                      caption: att.name,
                      description:
                        att.kind === 'client_issue'
                          ? 'Uploaded by customer'
                          : 'Completion photo sample',
                    }))}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Active Quotation
                  </p>
                  {detailQuotes.map((q) => (
                    <div
                      key={q.id}
                      className="rounded-xl border border-line bg-canvas p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-ink tabular-nums">
                          {formatNgn(q.amount_ngn)}
                        </span>
                        <StatusBadge status={q.status} size="sm" />
                      </div>
                      <p className="text-ink-secondary">{q.breakdown}</p>
                      <p className="text-ink-muted">
                        Est. duration: {q.estimated_duration} ·{' '}
                        {q.materials_included ? 'Materials included' : 'Labour only'}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const target = detailTarget;
                      setDetailTarget(null);
                      openQuoteModal(target);
                    }}
                  >
                    Send / Revise Quotation
                  </Button>
                  <Button type="button" size="sm" onClick={() => setDetailTarget(null)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </Modal>

          {/* Send / Revise Quotation Modal */}
          <Modal
            open={Boolean(quoteTarget)}
            onClose={() => setQuoteTarget(null)}
            title="Send / Revise Quotation"
            description={
              quoteTarget
                ? `Provide an itemized price breakdown for "${quoteTarget.title}".`
                : undefined
            }
            size="md"
          >
            <form onSubmit={handleSendQuotation} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Quoted Amount (₦)"
                  type="number"
                  min="500"
                  required
                  value={quoteAmount}
                  onChange={(e) => setQuoteAmount(e.target.value)}
                />
                <Input
                  label="Estimated Duration"
                  required
                  value={quoteDuration}
                  onChange={(e) => setQuoteDuration(e.target.value)}
                  placeholder="e.g. 2 – 3 hours"
                />
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={quoteMaterials}
                  onChange={(e) => setQuoteMaterials(e.target.checked)}
                  className="h-4 w-4 rounded border-line-strong text-brand focus:ring-brand"
                />
                <span>Materials &amp; replacement parts included in this quote</span>
              </label>

              <Textarea
                label="Scope & Price Breakdown"
                required
                rows={3}
                value={quoteBreakdown}
                onChange={(e) => setQuoteBreakdown(e.target.value)}
                placeholder="List materials, labour, and testing covered by this quotation."
              />

              <Textarea
                label="Notes for Customer (Optional)"
                rows={2}
                value={quoteNotes}
                onChange={(e) => setQuoteNotes(e.target.value)}
                placeholder="Availability window or warranty note…"
              />

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setQuoteTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={quoteSubmitting}>
                  Send Quotation
                </Button>
              </div>
            </form>
          </Modal>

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
                const customQuote = sentQuotes[r.id];

                return (
                  <Card key={r.id} padding="md" className="space-y-4">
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
                          {customQuote && (
                            <Badge variant="info" size="sm">
                              Quote Sent: {formatNgn(customQuote.amount_ngn)}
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
                          <span className="text-xs text-ink-muted">Customer Budget</span>
                          <p className="text-base font-bold text-ink tabular-nums">
                            {formatNgn(Number(r.estimated_price))}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl border border-line bg-canvas p-3.5">
                      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                        Job Description
                      </p>
                      <p className="whitespace-pre-line text-sm text-ink-secondary leading-relaxed">
                        {r.description}
                      </p>
                    </div>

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
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          leftIcon={<FileTextIcon size={13} />}
                          onClick={() => setDetailTarget(r)}
                        >
                          Attachments &amp; Scope
                        </Button>

                        {(isPending || isAccepted) && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => openQuoteModal(r)}
                          >
                            {customQuote ? 'Revise Quote' : 'Send Quote'}
                          </Button>
                        )}

                        {isPending && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              loading={isUpdating}
                              onClick={() => handleStatusChange(r.id, 'accepted')}
                            >
                              Accept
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
