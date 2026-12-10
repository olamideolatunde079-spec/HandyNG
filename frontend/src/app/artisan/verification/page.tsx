'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArtisanDashboardLayout } from '@/components/layout';
import {
  Alert,
  Button,
  Card,
  FileUploadField,
  LoadingState,
  Select,
  StatusBadge,
  Timeline,
} from '@/components/ui';
import type { TimelineStep } from '@/components/ui';
import { CheckCircleIcon, HistoryIcon, ShieldCheckIcon } from '@/components/ui/Icons';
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
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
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

  function handleFileChange(nextFile: File | null) {
    if (filePreviewUrl) URL.revokeObjectURL(filePreviewUrl);
    setFile(nextFile);
    if (nextFile && nextFile.type.startsWith('image/')) {
      setFilePreviewUrl(URL.createObjectURL(nextFile));
    } else {
      setFilePreviewUrl(null);
    }
  }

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
      handleFileChange(null);
      setSuccess('Your document was submitted for administrator review.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your document.');
    } finally {
      setSubmitting(false);
    }
  }

  const status = verification?.verification_status;
  const latest = verification?.latest_request;

  const timelineSteps: TimelineStep[] = [
    {
      id: 'upload',
      label: 'Document Uploaded',
      description: latest ? `${latest.document_type} submitted for review.` : 'Submit a valid government ID.',
      timestamp: latest?.submitted_at
        ? new Date(latest.submitted_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })
        : undefined,
      state: latest ? 'completed' : 'current',
    },
    {
      id: 'review',
      label: 'Administrator Review',
      description: 'HandyNG verifies identity details match your provider profile.',
      state:
        status === 'verified'
          ? 'completed'
          : status === 'rejected'
            ? 'issue'
            : latest
              ? 'current'
              : 'upcoming',
    },
    {
      id: 'badge',
      label: 'Verified Badge Active',
      description: 'Customers see a Verified badge across search and profile listings.',
      timestamp: latest?.reviewed_at
        ? new Date(latest.reviewed_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })
        : undefined,
      state: status === 'verified' ? 'completed' : 'upcoming',
    },
  ];

  return (
    <ArtisanDashboardLayout
      title="Identity Verification"
      subtitle="Submit a government-issued ID, inspect document previews, and track submission history"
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
          {latest?.status === 'rejected' && latest.admin_notes && (
            <Alert variant="error">
              Review feedback: {latest.admin_notes} — Please upload a clearer document below to
              resubmit.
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
            <Card padding="md" className="space-y-3">
              <p className="text-sm font-semibold text-ink">Application under review</p>
              <p className="text-sm text-ink-secondary leading-relaxed">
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

                <FileUploadField
                  label="ID document"
                  required
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  file={file}
                  onChange={handleFileChange}
                  hint="JPEG, PNG, WEBP, or PDF. Maximum file size: 10 MB."
                />

                {filePreviewUrl && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-ink-secondary">Document Preview</p>
                    <img
                      src={filePreviewUrl}
                      alt="Selected verification document preview"
                      className="max-h-56 w-auto rounded-xl border border-line object-contain bg-canvas"
                    />
                  </div>
                )}

                <Button type="submit" loading={submitting} disabled={!token || !file}>
                  {status === 'rejected' ? 'Resubmit Verification Document' : 'Submit for Review'}
                </Button>
              </form>
            </Card>
          )}

          {/* Verification Timeline & Submission History */}
          <Card padding="md" className="space-y-4">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <HistoryIcon size={16} className="text-brand" />
              <h2 className="text-base font-semibold text-ink">Verification Timeline &amp; History</h2>
            </div>

            <Timeline steps={timelineSteps} />

            {latest && (
              <div className="rounded-xl border border-line bg-canvas p-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-ink">Latest Submission: {latest.document_type}</span>
                  <StatusBadge status={latest.status} size="sm" />
                </div>
                <p className="text-ink-muted">
                  Submitted {new Date(latest.submitted_at).toLocaleString('en-NG')}
                </p>
                {latest.admin_notes && (
                  <p className="text-ink-secondary">Reviewer note: {latest.admin_notes}</p>
                )}
              </div>
            )}
          </Card>
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
