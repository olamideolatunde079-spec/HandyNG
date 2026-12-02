'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faCheck, faShieldHalved, faXmark } from '@fortawesome/free-solid-svg-icons';
import Alert from '@/components/ui/Alert';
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
  return user ? `${user.first_name} ${user.last_name}`.trim() : request.artisan?.business_name ?? 'Artisan';
}

export default function AdminVerificationPage() {
  useRequireAuth('admin');
  const token = useAuthToken();
  const [filter, setFilter] = useState<VerificationStatus>('pending');
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [selected, setSelected] = useState<VerificationRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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
    void loadRequests();
  }, [loadRequests]);

  async function selectRequest(request: VerificationRequest) {
    if (!token) return;
    setError('');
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
    try {
      await reviewVerification(token, selected.id, status, rejectionReason.trim() || undefined);
      await loadRequests();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the review.');
    } finally {
      setSaving(false);
    }
  }

  const isPdf = selected?.document_url.toLowerCase().endsWith('.pdf') ?? false;

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4">
          <Link href="/" aria-label="Back" className="text-gray-500 hover:text-gray-800">
            <FontAwesomeIcon icon={faArrowLeft} className="h-4 w-4" />
          </Link>
          <FontAwesomeIcon icon={faShieldHalved} className="h-4 w-4 text-emerald-700" />
          <h1 className="text-lg font-semibold text-gray-900">Verification review</h1>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6">
        {error && <div className="mb-5"><Alert variant="error">{error}</Alert></div>}

        <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Request status">
          {FILTERS.map((status) => (
            <button
              key={status}
              role="tab"
              aria-selected={filter === status}
              onClick={() => setFilter(status)}
              className={`border-b-2 px-3 py-2 text-sm capitalize ${filter === status ? 'border-emerald-700 font-semibold text-emerald-800' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="grid min-h-[28rem] grid-cols-1 border-y border-gray-200 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <section aria-label="Verification requests" className="border-b border-gray-200 lg:border-b-0 lg:border-r">
            {loading ? (
              <p className="p-4 text-sm text-gray-500">Loading requests…</p>
            ) : requests.length === 0 ? (
              <p className="p-4 text-sm text-gray-500">No {filter} applications.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {requests.map((request) => (
                  <li key={request.id}>
                    <button
                      onClick={() => void selectRequest(request)}
                      className={`w-full px-4 py-4 text-left hover:bg-gray-50 ${selected?.id === request.id ? 'bg-emerald-50' : ''}`}
                    >
                      <span className="block text-sm font-semibold text-gray-900">{artisanName(request)}</span>
                      <span className="mt-1 block text-xs text-gray-500">{request.document_type}</span>
                      <span className="mt-1 block text-xs text-gray-400">{new Date(request.submitted_at).toLocaleDateString()}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="min-w-0 p-4 sm:p-6" aria-label="Request details">
            {!selected ? (
              <p className="py-10 text-sm text-gray-500">Select an application to review its document and profile.</p>
            ) : (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase text-gray-500">Artisan</p>
                  <h2 className="mt-1 text-xl font-semibold text-gray-900">{artisanName(selected)}</h2>
                  <p className="mt-1 text-sm text-gray-600">{selected.artisan?.business_name ?? 'Individual artisan'}</p>
                  {selected.artisan?.bio && <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">{selected.artisan.bio}</p>}
                  {selected.artisan?.years_experience != null && (
                    <p className="mt-2 text-sm text-gray-600">{selected.artisan.years_experience} years of experience</p>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Services</h3>
                    <ul className="mt-2 space-y-1 text-sm text-gray-600">
                      {(selected.artisan?.services ?? []).map((service) => <li key={service.id}>{service.name}</li>)}
                      {!selected.artisan?.services?.length && <li>No active services listed</li>}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-800">Service areas</h3>
                    <ul className="mt-2 space-y-1 text-sm text-gray-600">
                      {(selected.artisan?.service_areas ?? []).map((area, index) => (
                        <li key={`${area.city}-${area.state}-${index}`}>{[area.area, area.city, area.state].filter(Boolean).join(', ')}</li>
                      ))}
                      {!selected.artisan?.service_areas?.length && <li>No service areas listed</li>}
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-800">Portfolio</h3>
                  {(selected.artisan?.portfolio ?? []).length > 0 ? (
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {selected.artisan?.portfolio?.map((item) => (
                        <a key={item.id} href={item.image_url} target="_blank" rel="noreferrer">
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="aspect-square w-full border border-gray-200 object-cover"
                          />
                          <span className="mt-1 block text-xs text-gray-600">{item.title}</span>
                        </a>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-gray-600">No portfolio items listed</p>
                  )}
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-800">Submitted document: {selected.document_type}</h3>
                  <p className="mt-1 text-xs text-gray-500">Submitted {new Date(selected.submitted_at).toLocaleString()}</p>
                  {selected.signed_url ? (
                    isPdf ? (
                      <iframe title="Submitted verification document" src={selected.signed_url} className="mt-3 h-96 w-full border border-gray-200" />
                    ) : (
                      <img src={selected.signed_url} alt="Submitted government ID" className="mt-3 max-h-96 max-w-full border border-gray-200 object-contain" />
                    )
                  ) : (
                    <p className="mt-3 text-sm text-gray-500">The private document could not be opened.</p>
                  )}
                </div>

                {filter === 'pending' && (
                  <div className="border-t border-gray-200 pt-5">
                    <label htmlFor="rejectionReason" className="mb-1.5 block text-sm font-medium text-gray-700">
                      Rejection reason
                    </label>
                    <textarea
                      id="rejectionReason"
                      rows={3}
                      maxLength={1000}
                      value={rejectionReason}
                      onChange={(event) => setRejectionReason(event.target.value)}
                      className="w-full max-w-2xl rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                    />
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        onClick={() => void decide('verified')}
                        disabled={saving}
                        className="inline-flex items-center gap-2 rounded-md bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                      >
                        <FontAwesomeIcon icon={faCheck} /> Approve
                      </button>
                      <button
                        onClick={() => void decide('rejected')}
                        disabled={saving || !rejectionReason.trim()}
                        className="inline-flex items-center gap-2 rounded-md border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        <FontAwesomeIcon icon={faXmark} /> Reject
                      </button>
                    </div>
                  </div>
                )}
                {filter !== 'pending' && selected.admin_notes && (
                  <p className="border-t border-gray-200 pt-4 text-sm text-gray-600">Review note: {selected.admin_notes}</p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}