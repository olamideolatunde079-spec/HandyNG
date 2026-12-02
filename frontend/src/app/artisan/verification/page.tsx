'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import Alert from '@/components/ui/Alert';
import Button from '@/components/ui/Button';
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
  useRequireAuth('artisan');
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
    fetchMyVerificationStatus(token)
      .then(setVerification)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Could not load status'))
      .finally(() => setLoading(false));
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
      setSuccess('Your document was submitted for review.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your document.');
    } finally {
      setSubmitting(false);
    }
  }

  const status = verification?.verification_status;
  const canSubmit = status !== 'verified' && status !== 'pending';

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-4">
          <Link href="/artisan/profile" aria-label="Back to profile" className="text-gray-500 hover:text-gray-800">
            <FontAwesomeIcon icon={faArrowLeft} className="h-4 w-4" />
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">Artisan verification</h1>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8">
        <section className="border-b border-gray-200 pb-7">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <FontAwesomeIcon icon={faShieldHalved} className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Build customer confidence</h2>
              <p className="mt-1 text-sm leading-6 text-gray-600">
                Submit a government-issued ID. Your document stays private and is only available to HandyNG administrators reviewing your application.
              </p>
              {status && (
                <p className="mt-3 text-sm font-medium text-gray-800">
                  Status: <span className="text-emerald-700">{STATUS_LABELS[status]}</span>
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="mt-6 space-y-4">
          {error && <Alert variant="error">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          {verification?.latest_request?.status === 'rejected' && verification.latest_request.admin_notes && (
            <Alert variant="error">Review feedback: {verification.latest_request.admin_notes}</Alert>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-sm text-gray-500">Loading verification status…</div>
        ) : status === 'verified' ? (
          <div className="py-8 text-sm text-gray-700">Your artisan profile is verified.</div>
        ) : status === 'pending' ? (
          <div className="py-8 text-sm text-gray-700">Your application is in the review queue.</div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 max-w-xl space-y-5">
            <div>
              <label htmlFor="documentType" className="mb-1.5 block text-sm font-medium text-gray-700">
                Document type
              </label>
              <select
                id="documentType"
                value={documentType}
                onChange={(event) => setDocumentType(event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              >
                <option>National identity card</option>
                <option>Voter's card</option>
                <option>Driver's license</option>
                <option>International passport</option>
                <option>Other government-issued ID</option>
              </select>
            </div>

            <div>
              <label htmlFor="document" className="mb-1.5 block text-sm font-medium text-gray-700">
                ID document
              </label>
              <input
                id="document"
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                required
                className="block w-full text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
              />
              <p className="mt-1.5 text-xs text-gray-500">JPEG, PNG, WEBP or PDF. Maximum file size: 10 MB.</p>
            </div>

            <Button type="submit" loading={submitting} disabled={!token || !file}>
              Submit for review
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}