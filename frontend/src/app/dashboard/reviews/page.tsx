'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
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
import Modal from '@/components/ui/Modal';
import { CheckCircleIcon, ClipboardIcon, StarIcon } from '@/components/ui/Icons';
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
          placeholder="Describe your experience…"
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

export default function CustomerReviewsPage() {
  const { initialized } = useRequireAuth();
  const { profile } = useAuth();
  const token = useAuthToken();

  const isLegacyArtisan = profile?.role === 'artisan';

  const [completedRequests, setCompletedRequests] = useState<PopulatedServiceRequest[]>([]);
  const [myReviews, setMyReviews] = useState<PopulatedReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeForm, setActiveForm] = useState<PopulatedServiceRequest | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token || !profile) return;
    setLoading(true);
    setError('');
    try {
      if (isLegacyArtisan) {
        // Backend GET /api/v1/requests routes role === 'artisan' to incoming client jobs
        // rather than customer bookings, so never display those as reviewable bookings.
        const reviews = await fetchMyReviews(token);
        setCompletedRequests([]);
        setMyReviews(reviews);
      } else {
        const [reqs, reviews] = await Promise.all([
          fetchMyRequests(token, 'completed'),
          fetchMyReviews(token),
        ]);
        const customerOwned = reqs.filter((r) => r.customer_id === profile.user_id);
        setCompletedRequests(customerOwned);
        setMyReviews(reviews);
      }
    } catch {
      setError('Failed to load your reviews. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, [token, profile, isLegacyArtisan]);

  useEffect(() => {
    if (initialized && profile && token) {
      void load();
    }
  }, [initialized, profile, token, load]);

  const reviewedRequestIds = new Set(myReviews.map((r) => r.service_request_id));
  const pendingReviews = isLegacyArtisan
    ? []
    : completedRequests.filter((r) => !reviewedRequestIds.has(r.id));

  function handleReviewDone(requestId: string) {
    setActiveForm(null);
    setSuccessId(requestId);
    void load();
  }

  return (
    <CustomerDashboardLayout
      title="My Reviews"
      subtitle="Leave verified feedback for completed service requests"
    >
      {activeForm && token && !isLegacyArtisan && (
        <ReviewFormModal
          request={activeForm}
          token={token}
          onDone={() => handleReviewDone(activeForm.id)}
          onClose={() => setActiveForm(null)}
        />
      )}

      {!initialized || !profile || loading ? (
        <LoadingState label="Loading your reviews…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-8">
          {error && <Alert variant="error">{error}</Alert>}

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

            {isLegacyArtisan ? (
              <div className="space-y-3">
                <Alert variant="info">
                  Your account currently routes <code>/api/v1/requests</code> to your incoming
                  Service Provider jobs rather than customer bookings, so customer bookings awaiting
                  review cannot be listed here until dual-role request endpoints are connected.
                </Alert>
                <EmptyState
                  icon={<ClipboardIcon size={22} />}
                  title="Customer review queue unavailable for legacy artisan accounts"
                  description="Completed client jobs you delivered are managed inside your Service Provider Requests view."
                  actionLabel="View Incoming Jobs"
                  actionHref="/artisan/requests"
                  secondaryLabel="Account Overview"
                  secondaryHref="/dashboard"
                />
              </div>
            ) : pendingReviews.length === 0 ? (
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
                      className={`flex items-center gap-4 ${
                        isJustReviewed ? 'border-brand-border bg-brand-subtle/50' : ''
                      }`}
                    >
                      <div
                        aria-hidden="true"
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-xs font-bold text-brand"
                      >
                        {getInitials(artisanName)}
                      </div>

                      <div className="flex-1 min-w-0">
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
                  <Card key={rv.id} padding="md">
                    <div className="flex items-center gap-1.5 mb-2">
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

                    {rv.service_request?.title && (
                      <p className="text-xs text-ink-muted mb-1.5 font-medium">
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
