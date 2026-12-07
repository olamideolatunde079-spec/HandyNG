'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { fetchArtisanProfile, ArtisanFullProfile } from '@/services/artisans';
import { createServiceRequest } from '@/services/requests';
import { PublicLayout } from '@/components/layout';
import Alert from '@/components/ui/Alert';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input, { Select, Textarea } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  CheckCircleIcon,
  MapPinIcon,
  ShieldCheckIcon,
  StarIcon,
} from '@/components/ui/Icons';
import { getInitials } from '@/lib/categoryMedia';

function RequestFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const artisanId = searchParams.get('artisan_id');
  const preselectedServiceId = searchParams.get('service_id');

  const { initialized } = useRequireAuth();
  const { profile, session } = useAuth();

  const [artisanData, setArtisanData] = useState<ArtisanFullProfile | null>(null);
  const [loadingArtisan, setLoadingArtisan] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [serviceId, setServiceId] = useState<string>(preselectedServiceId || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [estimatedPrice, setEstimatedPrice] = useState<string>('');

  useEffect(() => {
    if (profile) {
      const locParts = [profile.city, profile.state].filter(Boolean);
      if (locParts.length > 0 && !location) {
        setLocation(locParts.join(', '));
      }
    }
  }, [profile, location]);

  useEffect(() => {
    if (!artisanId) {
      setLoadingArtisan(false);
      return;
    }
    fetchArtisanProfile(artisanId)
      .then((data) => {
        setArtisanData(data);
        if (preselectedServiceId) {
          const s = data.services.find((srv) => srv.id === preselectedServiceId);
          if (s) {
            setTitle(`Request for ${s.name}`);
            if (s.price_from) {
              setEstimatedPrice(String(s.price_from));
            }
          }
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load artisan information');
      })
      .finally(() => setLoadingArtisan(false));
  }, [artisanId, preselectedServiceId]);

  function handleServiceChange(selectedId: string) {
    setServiceId(selectedId);
    if (artisanData && selectedId) {
      const s = artisanData.services.find((srv) => srv.id === selectedId);
      if (s) {
        setTitle(`Request for ${s.name}`);
        if (s.price_from) {
          setEstimatedPrice(String(s.price_from));
        }
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!artisanId) {
      setError('No artisan selected');
      return;
    }
    if (!title.trim() || !description.trim() || !location.trim()) {
      setError('Please fill in all required fields (title, description, location)');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const token = session?.access_token;
      if (!token) throw new Error('You must be logged in to send a request');

      await createServiceRequest(token, {
        artisan_id: artisanId,
        service_id: serviceId || null,
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        preferred_date: preferredDate || null,
        preferred_time: preferredTime || null,
        estimated_price: estimatedPrice ? parseFloat(estimatedPrice) : null,
      });

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard/requests');
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit service request');
      setSubmitting(false);
    }
  }

  if (!initialized || loadingArtisan) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-4 py-16">
          <LoadingState label="Loading service request form…" />
        </div>
      </PublicLayout>
    );
  }

  if (!artisanId || !artisanData) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <Card padding="lg" className="space-y-4">
            <h1 className="text-xl font-bold text-ink">Artisan Not Found</h1>
            <p className="text-sm text-ink-secondary">
              Please choose an artisan from the directory to request a service.
            </p>
            <Link
              href="/artisans"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover transition-colors"
            >
              Browse Artisans
            </Link>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  const { artisan, profile: artisanProf, services } = artisanData;
  const displayName =
    artisan.business_name?.trim() || `${artisanProf.first_name} ${artisanProf.last_name}`.trim();
  const artisanLoc = [artisanProf.city, artisanProf.state].filter(Boolean).join(', ');
  const initials = getInitials(displayName);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">Request a Service</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Send your service details directly to {displayName}.
          </p>
        </div>

        {error && (
          <div className="mb-6">
            <Alert variant="error">{error}</Alert>
          </div>
        )}

        {success && (
          <Card padding="lg" className="mb-6 border-status-success-border bg-status-success-bg text-center">
            <CheckCircleIcon size={36} className="mx-auto text-status-success mb-2" />
            <h2 className="text-lg font-bold text-ink">Request Sent</h2>
            <p className="text-sm text-ink-secondary mt-1">
              Your service request was sent to {displayName}. Redirecting to your requests…
            </p>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-[1fr_300px] gap-8">
          <Card padding="lg">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {services.length > 0 && (
                <Select
                  label="Select Service (Optional)"
                  value={serviceId}
                  onChange={(e) => handleServiceChange(e.target.value)}
                >
                  <option value="">General Custom Request / Inquiry</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.pricing_type.replace('_', ' ')})
                      {s.price_from ? ` — from ₦${Number(s.price_from).toLocaleString()}` : ''}
                    </option>
                  ))}
                </Select>
              )}

              <Input
                label="Job Title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Repair bathroom tap leak & pipe replacement"
              />

              <Textarea
                label="Problem Description"
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what needs to be fixed or done, materials needed if known, etc."
              />

              <Input
                label="Service Location / Address"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                leftIcon={<MapPinIcon size={16} />}
                placeholder="e.g. Sabon Gari, Jalingo, Taraba State"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Preferred Date"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
                <Input
                  label="Preferred Time"
                  type="time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                />
              </div>

              <Input
                label="Proposed Budget / Estimated Price (₦)"
                type="number"
                min="0"
                step="100"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(e.target.value)}
                placeholder="Optional budget or initial offer"
              />

              <Button type="submit" loading={submitting} disabled={success} size="lg" fullWidth>
                Send Service Request
              </Button>
            </form>
          </Card>

          {/* Artisan Summary Card (initials-only avatar) */}
          <aside>
            <Card padding="md" className="sticky top-24 flex flex-col gap-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Artisan Summary
              </h2>
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-sm font-bold text-brand"
                >
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink truncate">{displayName}</p>
                  {artisan.verification_status === 'verified' && (
                    <Badge
                      variant="primary"
                      size="sm"
                      icon={<ShieldCheckIcon size={12} />}
                      className="mt-1"
                    >
                      Verified
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-ink-secondary pt-3 border-t border-line">
                <span className="inline-flex items-center gap-1 text-ink font-semibold">
                  <StarIcon size={13} className="text-status-warning fill-status-warning" />
                  {Number(artisan.average_rating).toFixed(1)}
                </span>
                <span>•</span>
                <span>{artisan.total_reviews} reviews</span>
                <span>•</span>
                <span>{artisan.completed_jobs} jobs</span>
              </div>

              {artisanLoc && (
                <p className="text-xs text-ink-secondary flex items-center gap-1.5">
                  <MapPinIcon size={14} className="text-brand shrink-0" />
                  {artisanLoc}
                </p>
              )}

              <div className="rounded-xl bg-canvas p-3 text-xs text-ink-secondary leading-relaxed border border-line">
                <strong className="text-ink">How it works:</strong>
                <ol className="list-decimal pl-4 mt-1.5 space-y-1">
                  <li>You submit your job details.</li>
                  <li>The artisan reviews and accepts or declines.</li>
                  <li>Once accepted, the artisan begins work.</li>
                  <li>Track progress and leave a review on completion.</li>
                </ol>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </PublicLayout>
  );
}

export default function NewRequestPage() {
  return (
    <Suspense
      fallback={
        <PublicLayout>
          <div className="mx-auto max-w-4xl px-4 py-16">
            <LoadingState label="Loading…" />
          </div>
        </PublicLayout>
      }
    >
      <RequestFormContent />
    </Suspense>
  );
}
