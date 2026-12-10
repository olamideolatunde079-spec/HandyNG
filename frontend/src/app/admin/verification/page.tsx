'use client';

import { useCallback, useEffect, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { Textarea } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/LoadingState';
import { ShieldCheckIcon } from '@/components/ui/Icons';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  fetchVerificationRequest,
  fetchVerificationRequests,
  reviewVerification,
  VerificationRequest,
} from '@/services/verification';
import { VerificationStatus } from '@/types/database';

const FILTERS: VerificationStatus[] = ['pending', 'verified', 'rejected'];

function artisanName(request: VerificationRequest): string {
  const user = request.artisan?.user;
  return user
    ? `${user.first_name} ${user.last_name}`.trim()
    : (request.artisan?.business_name ?? 'Artisan');
}

export default function AdminVerificationPage() {
  const { initialized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_verify_artisans',
  });
  const token = useAuthToken();

  const [filter, setFilter] = useState<VerificationStatus>('pending');
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [selected, setSelected] = useState<VerificationRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadRequests = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      setRequests(await fetchVerificationRequests(token, filter));
      setSelected(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load verification requests.');
    } finally {
      setLoading(false);
    }
  }, [token, filter]);

  useEffect(() => {
    if (initialized && token) {
      void loadRequests();
    }
  }, [initialized, token, loadRequests]);

  async function selectRequest(request: VerificationRequest) {
    if (!token) return;
    setError('');
    setSuccess('');
    try {
      setSelected(await fetchVerificationRequest(token, request.id));
      setRejectionReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not open this request.');
    }
  }

  async function decide(status: 'verified' | 'rejected') {
    if (!token || !selected) return;
    if (status === 'rejected' && !rejectionReason.trim()) {
      setError('Add a rejection reason before rejecting this application.');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await reviewVerification(token, selected.id, status, rejectionReason.trim() || undefined);
      setSuccess(
        status === 'verified'
          ? 'Application approved and artisan verified.'
          : 'Application rejected with feedback.'
      );
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the review.');
    } finally {
      setSaving(false);
    }
  }

  const isPdf = selected?.document_url.toLowerCase().endsWith('.pdf') ?? false;

  return (
    <AdminDashboardLayout
      title="Verification Queue"
      subtitle="Review artisan government ID documents and approve or reject verification applications"
    >
      {!initialized ? (
        <LoadingState label="Loading verification queue…" />
      ) : (
        <div className="space-y-5">
          {error && (
            <Alert variant="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}
          {success && (
            <Alert variant="success" onClose={() => setSuccess('')}>
              {success}
            </Alert>
          )}

          {/* Status Filter Tabs */}
          <div
            className="flex flex-wrap gap-2 border-b border-line pb-px"
            role="tablist"
            aria-label="Request status"
          >
            {FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={filter === status}
                onClick={() => setFilter(status)}
                className={`border-b-2 px-4 py-2.5 text-sm capitalize transition-colors ${
                  filter === status
                    ? 'border-brand font-semibold text-brand'
                    : 'border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="grid min-h-[28rem] grid-cols-1 lg:grid-cols-[20rem_minmax(0,1fr)]">
              {/* Left queue list */}
              <section
                aria-label="Verification requests"
                className="border-b border-line lg:border-b-0 lg:border-r"
              >
                {loading ? (
                  <LoadingState label="Loading requests…" className="py-10" />
                ) : requests.length === 0 ? (
                  <div className="p-6 text-center">
                    <p className="text-sm font-medium text-ink">No {filter} applications</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Applications in the {filter} state will appear here.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-line">
                    {requests.map((request) => {
                      const isSelected = selected?.id === request.id;
                      return (
                        <li key={request.id}>
                          <button
                            type="button"
                            onClick={() => void selectRequest(request)}
                            className={`w-full px-4 py-4 text-left transition-colors ${
                              isSelected ? 'bg-brand-light' : 'hover:bg-canvas'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-sm font-semibold text-ink">
                                {artisanName(request)}
                              </span>
                              <StatusBadge status={request.status} size="sm" />
                            </div>
                            <span className="mt-1 block text-xs text-ink-secondary">
                              {request.document_type}
                            </span>
                            <span className="mt-1 block text-xs text-ink-muted">
                              {new Date(request.submitted_at).toLocaleDateString('en-NG')}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Right detail inspection pane */}
              <section className="min-w-0 p-5 sm:p-6" aria-label="Request details">
                {!selected ? (
                  <EmptyState
                    icon={<ShieldCheckIcon size={22} />}
                    title="Select an application"
                    description="Choose a verification submission from the list to inspect the artisan profile and uploaded document."
                    className="border-0 py-14"
                  />
                ) : (
                  <div className="space-y-6">
                    <div className="border-b border-line pb-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                          Artisan Applicant
                        </p>
                        <StatusBadge status={selected.status} size="sm" />
                      </div>
                      <h2 className="mt-1 text-xl font-semibold text-ink">
                        {artisanName(selected)}
                      </h2>
                      <p className="mt-0.5 text-sm text-ink-secondary">
                        {selected.artisan?.business_name ?? 'Individual service provider'}
                      </p>
                      {selected.artisan?.bio && (
                        <p className="mt-3 max-w-2xl text-sm text-ink-secondary leading-relaxed">
                          {selected.artisan.bio}
                        </p>
                      )}
                      {selected.artisan?.years_experience != null && (
                        <p className="mt-2 text-xs font-medium text-ink-muted">
                          {selected.artisan.years_experience} years of experience
                        </p>
                      )}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Services</h3>
                        <ul className="mt-2 space-y-1 text-sm text-ink-secondary">
                          {(selected.artisan?.services ?? []).map((service) => (
                            <li key={service.id}>{service.name}</li>
                          ))}
                          {!selected.artisan?.services?.length && (
                            <li className="text-ink-muted">No active services listed</li>
                          )}
                        </ul>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Service Areas</h3>
                        <ul className="mt-2 space-y-1 text-sm text-ink-secondary">
                          {(selected.artisan?.service_areas ?? []).map((area, index) => (
                            <li key={`${area.city}-${area.state}-${index}`}>
                              {[area.area, area.city, area.state].filter(Boolean).join(', ')}
                            </li>
                          ))}
                          {!selected.artisan?.service_areas?.length && (
                            <li className="text-ink-muted">No service areas listed</li>
                          )}
                        </ul>
                      </div>
                    </div>

                    {(selected.artisan?.portfolio ?? []).length > 0 && (
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Portfolio Samples</h3>
                        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {selected.artisan?.portfolio?.map((item) => (
                            <a
                              key={item.id}
                              href={item.image_url}
                              target="_blank"
                              rel="noreferrer"
                              className="group block overflow-hidden rounded-xl border border-line bg-canvas p-1.5"
                            >
                              <img
                                src={item.image_url}
                                alt={item.title}
                                className="aspect-square w-full rounded-lg object-cover"
                              />
                              <span className="mt-1.5 block truncate px-1 text-xs font-medium text-ink-secondary">
                                {item.title}
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <h3 className="text-sm font-semibold text-ink">
                        Submitted Document: {selected.document_type}
                      </h3>
                      <p className="mt-1 text-xs text-ink-muted">
                        Submitted {new Date(selected.submitted_at).toLocaleString('en-NG')}
                      </p>
                      {selected.signed_url ? (
                        isPdf ? (
                          <iframe
                            title="Submitted verification document"
                            src={selected.signed_url}
                            className="mt-3 h-96 w-full rounded-xl border border-line"
                          />
                        ) : (
                          <img
                            src={selected.signed_url}
                            alt="Submitted government ID"
                            className="mt-3 max-h-96 max-w-full rounded-xl border border-line object-contain"
                          />
                        )
                      ) : (
                        <p className="mt-3 text-sm text-ink-muted">
                          The private document could not be opened.
                        </p>
                      )}
                    </div>

                    {filter === 'pending' && (
                      <div className="space-y-4 border-t border-line pt-5">
                        <Textarea
                          id="rejectionReason"
                          label="Rejection reason (required only when rejecting)"
                          rows={3}
                          maxLength={1000}
                          value={rejectionReason}
                          onChange={(event) => setRejectionReason(event.target.value)}
                          placeholder="Explain why the document cannot be accepted so the artisan can re-submit…"
                        />
                        <div className="flex flex-wrap gap-3">
                          <Button
                            type="button"
                            loading={saving}
                            onClick={() => void decide('verified')}
                          >
                            Approve &amp; Verify
                          </Button>
                          <Button
                            type="button"
                            variant="destructive"
                            disabled={saving || !rejectionReason.trim()}
                            onClick={() => void decide('rejected')}
                          >
                            Reject Application
                          </Button>
                        </div>
                      </div>
                    )}

                    {filter !== 'pending' && selected.admin_notes && (
                      <div className="border-t border-line pt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                          Review Note
                        </p>
                        <p className="mt-1 text-sm text-ink-secondary">{selected.admin_notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </Card>
        </div>
      )}
    </AdminDashboardLayout>
  );
}