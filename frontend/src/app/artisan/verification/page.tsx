'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArtisanDashboardLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import { StatusBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Select } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/LoadingState';
import { CheckCircleIcon, ShieldCheckIcon } from '@/components/ui/Icons';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  fetchMyVerificationStatus,
  MyVerificationStatus,
  submitVerification,
} from '@/services/verification';

const STATUS_LABELS = {
  pending: 'Under review',
  verified: 'Verified',
  rejected: 'Needs another submission',
};

export default function ArtisanVerificationPage() {
  const { initialized } = useRequireAuth('artisan');
  const token = useAuthToken();

  const [verification, setVerification] = useState<MyVerificationStatus | null>(null);
  const [documentType, setDocumentType] = useState('National identity card');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchMyVerificationStatus(token)
      .then((data) => {
        if (active) setVerification(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load verification status.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !file) {
      setError('Choose a document to continue.');
      return;
    }

    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await submitVerification(token, documentType, file);
      setVerification(await fetchMyVerificationStatus(token));
      setFile(null);
      event.currentTarget.reset();
      setSuccess('Your document was submitted for administrator review.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your document.');
    } finally {
      setSubmitting(false);
    }
  }

  const status = verification?.verification_status;

  return (
    <ArtisanDashboardLayout
      title="Identity Verification"
      subtitle="Submit a government-issued ID so customers can trust your service listing"
      headerActions={
        <Link
          href="/artisan/profile"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
        >
          Business Profile
        </Link>
      }
    >
      {!initialized || loading ? (
        <LoadingState label="Loading verification status…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          <Card padding="md">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand border border-brand-border">
                <ShieldCheckIcon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-ink">Build customer confidence</h2>
                  {status && (
                    <StatusBadge status={status} label={STATUS_LABELS[status]} size="sm" />
                  )}
                </div>
                <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed">
                  Submit a government-issued ID. Your document remains private and is only visible to
                  HandyNG administrators reviewing your application.
                </p>
              </div>
            </div>
          </Card>

          {error && <Alert variant="error">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          {verification?.latest_request?.status === 'rejected' &&
            verification.latest_request.admin_notes && (
              <Alert variant="error">
                Review feedback: {verification.latest_request.admin_notes}
              </Alert>
            )}

          {status === 'verified' ? (
            <Card padding="md" className="border-brand-border bg-brand-subtle/40">
              <div className="flex items-start gap-3">
                <CheckCircleIcon size={20} className="mt-0.5 shrink-0 text-brand" />
                <div>
                  <p className="text-sm font-semibold text-ink">Your profile is verified</p>
                  <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                    Your Verified badge is active on your public service listings and artisan profile.
                  </p>
                </div>
              </div>
            </Card>
          ) : status === 'pending' ? (
            <Card padding="md">
              <p className="text-sm font-semibold text-ink">Application under review</p>
              <p className="mt-1 text-sm text-ink-secondary leading-relaxed">
                Your verification document is currently in the administrator review queue. You will
                see the updated decision here once reviewed.
              </p>
            </Card>
          ) : (
            <Card padding="md">
              <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
                <Select
                  id="documentType"
                  label="Document type"
                  value={documentType}
                  onChange={(event) => setDocumentType(event.target.value)}
                >
                  <option>National identity card</option>
                  <option>Voter&apos;s card</option>
                  <option>Driver&apos;s license</option>
                  <option>International passport</option>
                  <option>Other government-issued ID</option>
                </Select>

                <div>
                  <label htmlFor="document" className="mb-1.5 block text-sm font-medium text-ink">
                    ID document <span className="text-status-error">*</span>
                  </label>
                  <input
                    id="document"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                    required
                    className="block w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink file:mr-4 file:rounded-lg file:border-0 file:bg-brand-light file:px-3.5 file:py-1.5 file:text-xs file:font-semibold file:text-brand hover:file:bg-brand-subtle"
                  />
                  <p className="mt-1.5 text-xs text-ink-muted">
                    JPEG, PNG, WEBP, or PDF. Maximum file size: 10 MB.
                  </p>
                </div>

                <Button type="submit" loading={submitting} disabled={!token || !file}>
                  Submit for Review
                </Button>
              </form>
            </Card>
          )}
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}