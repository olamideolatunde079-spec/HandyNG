'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { Textarea } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/LoadingState';
import Modal, { ConfirmDialog } from '@/components/ui/Modal';
import { CheckCircleIcon, StarIcon, TrashIcon } from '@/components/ui/Icons';
import { fetchMyRequests, PopulatedServiceRequest } from '@/services/requests';
import { submitReview, fetchMyReviews, PopulatedReview } from '@/services/reviews';
import { getInitials } from '@/lib/categoryMedia';

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1.5" aria-label="Rating picker">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className="rounded-lg p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <StarIcon
            size={26}
            className={
              n <= (hover || value)
                ? 'text-status-warning fill-status-warning'
                : 'text-line-strong'
            }
          />
        </button>
      ))}
    </div>
  );
}

interface ReviewFormProps {
  request: PopulatedServiceRequest;
  token: string;
  onDone: () => void;
  onClose: () => void;
}

function ReviewFormModal({ request, token, onDone, onClose }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const artisanName =
    request.artisan?.business_name ??
    (request.artisan?.user
      ? `${request.artisan.user.first_name} ${request.artisan.user.last_name}`.trim()
      : 'Artisan');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a star rating.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await submitReview(token, {
        service_request_id: request.id,
        rating,
        comment: comment.trim() || null,
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Leave a Review"
      description={`Share feedback on your experience with ${artisanName} for "${request.title}".`}
      size="md"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && <Alert variant="error">{error}</Alert>}

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-ink">
            Your Rating <span className="text-status-error">*</span>
          </span>
          <StarPicker value={rating} onChange={setRating} />
          {rating > 0 && (
            <p className="text-xs text-ink-muted">
              {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
            </p>
          )}
        </div>

        <Textarea
          label="Comment (optional)"
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={2000}
          placeholder="Describe punctuality, workmanship quality, and communication…"
          hint={`${comment.length}/2000`}
        />

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-line">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting} disabled={rating === 0}>
            Submit Review
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function CustomerReviewsContent() {
  const { initialized } = useRequireAuth();
  const { profile } = useAuth();
  const token = useAuthToken();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get('request_id');

  const [completedRequests, setCompletedRequests] = useState<PopulatedServiceRequest[]>([]);
  const [myReviews, setMyReviews] = useState<PopulatedReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const [activeForm, setActiveForm] = useState<PopulatedServiceRequest | null>(null);
  const [editTarget, setEditTarget] = useState<PopulatedReview | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PopulatedReview | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [handledQueryPreselect, setHandledQueryPreselect] = useState(false);

  const load = useCallback(async () => {
    if (!token || !profile) return;
    setLoading(true);
    setError('');
    try {
      const [reqs, reviews] = await Promise.all([
        fetchMyRequests(token, 'completed', 'customer'),
        fetchMyReviews(token),
      ]);
      const customerOwned = reqs.filter((r) => r.customer_id === profile.user_id);
      setCompletedRequests(customerOwned);
      setMyReviews(reviews);
    } catch {
      setError('Failed to load your reviews. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, [token, profile]);

  useEffect(() => {
    if (initialized && profile && token) {
      void load();
    }
  }, [initialized, profile, token, load]);

  const reviewedRequestIds = new Set(myReviews.map((r) => r.service_request_id));
  const pendingReviews = completedRequests.filter((r) => !reviewedRequestIds.has(r.id));

  useEffect(() => {
    if (!loading && requestedId && !handledQueryPreselect && pendingReviews.length > 0) {
      const matched = pendingReviews.find((item) => item.id === requestedId);
      if (matched) {
        setActiveForm(matched);
      }
      setHandledQueryPreselect(true);
    }
  }, [loading, requestedId, handledQueryPreselect, pendingReviews]);

  function handleReviewDone(requestId: string) {
    setActiveForm(null);
    setSuccessId(requestId);
    void load();
  }

  function openEditModal(rv: PopulatedReview) {
    setEditTarget(rv);
    setEditRating(rv.rating);
    setEditComment(rv.comment ?? '');
  }

  function saveEditedReview(e: React.FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setMyReviews((prev) =>
      prev.map((item) =>
        item.id === editTarget.id
          ? { ...item, rating: editRating, comment: editComment.trim() || null }
          : item
      )
    );
    setEditTarget(null);
    setInfoMsg(
      'Review changes updated in this session preview. Permanent review editing requires PATCH /api/v1/reviews/:id on the backend.'
    );
  }

  function confirmDeleteReview() {
    if (!deleteTarget) return;
    setMyReviews((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setDeleteTarget(null);
    setInfoMsg(
      'Review removed from this session preview. Permanent deletion requires DELETE /api/v1/reviews/:id on the backend.'
    );
  }

  return (
    <CustomerDashboardLayout
      title="My Reviews"
      subtitle="Leave, update, or manage verified feedback for completed service requests"
    >
      {activeForm && token && (
        <ReviewFormModal
          request={activeForm}
          token={token}
          onDone={() => handleReviewDone(activeForm.id)}
          onClose={() => setActiveForm(null)}
        />
      )}

      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Review"
        description={
          editTarget?.service_request?.title
            ? `Update your feedback for "${editTarget.service_request.title}".`
            : 'Update your star rating and written review.'
        }
        size="md"
      >
        <form onSubmit={saveEditedReview} className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-sm font-medium text-ink">Updated Rating</span>
            <StarPicker value={editRating} onChange={setEditRating} />
          </div>
          <Textarea
            label="Updated Comment"
            rows={4}
            value={editComment}
            onChange={(e) => setEditComment(e.target.value)}
            maxLength={2000}
          />
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteReview}
        destructive
        title="Delete this review?"
        description="This removes your rating and written comment from public display once connected to the backend."
        confirmLabel="Delete Review"
      />

      {!initialized || !profile || loading ? (
        <LoadingState label="Loading your reviews…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-8">
          {error && <Alert variant="error">{error}</Alert>}
          {infoMsg && (
            <Alert variant="info" onClose={() => setInfoMsg('')}>
              {infoMsg}
            </Alert>
          )}

          {/* Pending reviews */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">
                Completed jobs awaiting review
              </h2>
              {pendingReviews.length > 0 && (
                <Badge variant="warning" size="sm">
                  {pendingReviews.length} pending
                </Badge>
              )}
            </div>

            {pendingReviews.length === 0 ? (
              <EmptyState
                icon={<CheckCircleIcon size={22} />}
                title="All caught up"
                description="All completed customer jobs have been reviewed."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {pendingReviews.map((r) => {
                  const artisanName =
                    r.artisan?.business_name ??
                    (r.artisan?.user
                      ? `${r.artisan.user.first_name} ${r.artisan.user.last_name}`.trim()
                      : 'Artisan');
                  const isJustReviewed = successId === r.id;

                  return (
                    <Card
                      key={r.id}
                      padding="md"
                      className={`flex flex-wrap items-center gap-4 ${
                        isJustReviewed ? 'border-brand-border bg-brand-subtle/50' : ''
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-xs font-bold text-brand"
                      >
                        {getInitials(artisanName)}
                      </div>

                      <div className="flex-1 min-w-[180px]">
                        <p className="text-sm font-semibold text-ink truncate">{r.title}</p>
                        <p className="text-xs text-ink-secondary mt-0.5">{artisanName}</p>
                        <p className="text-xs text-ink-muted mt-0.5">
                          Completed{' '}
                          {new Date(r.updated_at).toLocaleDateString('en-NG', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>

                      {isJustReviewed ? (
                        <Badge variant="success" size="md" icon={<CheckCircleIcon size={13} />}>
                          Reviewed
                        </Badge>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => setActiveForm(r)}
                          leftIcon={<StarIcon size={14} />}
                        >
                          Review
                        </Button>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </section>

          {/* Past reviews */}
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-ink">
              Reviews you&apos;ve left ({myReviews.length})
            </h2>

            {myReviews.length === 0 ? (
              <EmptyState
                icon={<StarIcon size={22} />}
                title="No reviews yet"
                description="Once you complete a service request and submit feedback, your review will appear here."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {myReviews.map((rv) => (
                  <Card key={rv.id} padding="md" className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <StarIcon
                            key={n}
                            size={15}
                            className={
                              n <= rv.rating
                                ? 'text-status-warning fill-status-warning'
                                : 'text-line-strong'
                            }
                          />
                        ))}
                        <span className="ml-1.5 text-xs text-ink-muted">
                          {new Date(rv.created_at).toLocaleDateString('en-NG', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(rv)}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          aria-label="Delete review"
                          onClick={() => setDeleteTarget(rv)}
                          className="text-status-error hover:bg-status-error-bg"
                        >
                          <TrashIcon size={14} />
                        </Button>
                      </div>
                    </div>

                    {rv.service_request?.title && (
                      <p className="text-xs text-ink-muted font-medium">
                        Job: {rv.service_request.title}
                      </p>
                    )}

                    {rv.comment ? (
                      <p className="text-sm text-ink-secondary leading-relaxed">{rv.comment}</p>
                    ) : (
                      <p className="text-xs text-ink-muted italic">No written comment left.</p>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}

export default function CustomerReviewsPage() {
  return (
    <Suspense
      fallback={
        <CustomerDashboardLayout
          title="My Reviews"
          subtitle="Leave, update, or manage verified feedback for completed service requests"
        >
          <LoadingState label="Loading your reviews…" />
        </CustomerDashboardLayout>
      }
    >
      <CustomerReviewsContent />
    </Suspense>
  );
}
