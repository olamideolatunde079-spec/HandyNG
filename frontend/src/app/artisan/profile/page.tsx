'use client';

import { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import {
  addMyServiceArea,
  deleteMyServiceArea,
  fetchMyArtisanProfile,
  fetchMyServiceAreas,
  updateMyArtisanProfile,
  updateMyProfile,
} from '@/services/profile';
import { fetchArtisanProfile } from '@/services/artisans';
import { ArtisanProfile, ServiceArea } from '@/types/database';
import Input, { Textarea } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import Card from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import {
  ArrowRightIcon,
  MapPinIcon,
  PlusIcon,
  ShieldCheckIcon,
  StarIcon,
  TrashIcon,
} from '@/components/ui/Icons';
import { getInitials } from '@/lib/categoryMedia';

interface PortfolioSample {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
}

export default function ArtisanProfilePage() {
  const { initialized } = useRequireAuth('artisan');
  const { user, profile, refreshProfile } = useAuth();
  const token = useAuthToken();

  const [artisan, setArtisan] = useState<ArtisanProfile | null>(null);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioSample[]>([]);
  const [loading, setLoading] = useState(true);

  const [base, setBase] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    city: '',
    state: '',
  });
  const [biz, setBiz] = useState({
    business_name: '',
    bio: '',
    years_experience: '',
    service_radius: '',
  });
  const [newArea, setNewArea] = useState({
    city: 'Jalingo',
    state: 'Taraba',
    area: '',
    radius_km: '20',
  });

  const [saving, setSaving] = useState(false);
  const [savingArea, setSavingArea] = useState(false);
  const [removingAreaId, setRemovingAreaId] = useState<string | null>(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [areaFeedback, setAreaFeedback] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([
      fetchMyArtisanProfile(token).catch(() => null),
      fetchMyServiceAreas(token).catch(() => [] as ServiceArea[]),
    ])
      .then(async ([ap, areaRows]) => {
        if (!active) return;
        setArtisan(ap);
        setAreas(areaRows);
        if (ap) {
          setBiz({
            business_name: ap.business_name ?? '',
            bio: ap.bio ?? '',
            years_experience: ap.years_experience?.toString() ?? '',
            service_radius: ap.service_radius?.toString() ?? '',
          });
          try {
            const fullPublic = await fetchArtisanProfile(ap.id);
            if (active) setPortfolio(fullPublic.portfolio ?? []);
          } catch {
            // Public portfolio optional
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!profile) return;
    setBase({
      first_name: profile.first_name ?? '',
      last_name: profile.last_name ?? '',
      phone: profile.phone ?? '',
      city: profile.city ?? '',
      state: profile.state ?? '',
    });
  }, [profile]);

  function setB(key: keyof typeof base) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setBase((prev) => ({ ...prev, [key]: e.target.value }));
  }

  function setA(key: keyof typeof biz) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setBiz((prev) => ({ ...prev, [key]: e.target.value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError('');
    setSuccess('');

    if (!base.first_name.trim() || !base.last_name.trim()) {
      setError('First name and last name are required.');
      return;
    }

    setSaving(true);
    try {
      await updateMyProfile(token, {
        first_name: base.first_name.trim(),
        last_name: base.last_name.trim(),
        phone: base.phone.trim() || null,
        city: base.city.trim() || null,
        state: base.state.trim() || null,
      });

      await updateMyArtisanProfile(token, {
        business_name: biz.business_name.trim() || null,
        bio: biz.bio.trim() || null,
        years_experience: biz.years_experience ? parseInt(biz.years_experience, 10) : null,
        service_radius: biz.service_radius ? parseInt(biz.service_radius, 10) : null,
      });

      await refreshProfile();
      const updated = await fetchMyArtisanProfile(token);
      setArtisan(updated);
      setSuccess('Business and personal profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddArea(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setAreaFeedback('');
    setError('');

    if (!newArea.city.trim() || !newArea.state.trim()) {
      setError('City and state are required to add a service area.');
      return;
    }

    setSavingArea(true);
    try {
      const created = await addMyServiceArea(token, {
        city: newArea.city.trim(),
        state: newArea.state.trim(),
        area: newArea.area.trim() || null,
        radius_km: newArea.radius_km ? parseInt(newArea.radius_km, 10) : null,
      });
      setAreas((prev) => [...prev, created]);
      setNewArea((prev) => ({ ...prev, area: '' }));
      setAreaFeedback('Service area added to your coverage list.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add service area.');
    } finally {
      setSavingArea(false);
    }
  }

  async function handleRemoveArea(areaId: string) {
    if (!token) return;
    setAreaFeedback('');
    setError('');
    setRemovingAreaId(areaId);
    try {
      await deleteMyServiceArea(token, areaId);
      setAreas((prev) => prev.filter((item) => item.id !== areaId));
      setAreaFeedback('Service area removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove service area.');
    } finally {
      setRemovingAreaId(null);
    }
  }

  const displayName =
    biz.business_name.trim() ||
    (profile ? `${profile.first_name} ${profile.last_name}`.trim() : 'Artisan');
  const initials = getInitials(displayName);

  return (
    <ArtisanDashboardLayout
      title="Business Profile"
      subtitle="Keep your personal details, trade summary, and coverage areas up to date"
      headerActions={
        artisan ? <StatusBadge status={artisan.verification_status} /> : undefined
      }
    >
      {!initialized || loading || !profile ? (
        <LoadingState label="Loading your business profile…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          <Card padding="none" className="overflow-hidden">
            {/* Initials-based identity header (never human avatar photos) */}
            <div className="flex flex-col items-center gap-5 border-b border-line bg-canvas/70 px-6 py-7 sm:flex-row">
              <div
                aria-hidden="true"
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-2xl font-bold text-brand"
              >
                {initials}
              </div>
              <div className="text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <p className="text-base font-semibold text-ink">{displayName}</p>
                  {artisan && <StatusBadge status={artisan.verification_status} size="sm" />}
                </div>
                {user?.email && <p className="mt-1 text-xs text-ink-muted">{user.email}</p>}
                {artisan && (
                  <div className="mt-2 flex items-center justify-center gap-3 text-xs text-ink-secondary sm:justify-start">
                    <span className="inline-flex items-center gap-1">
                      <StarIcon size={13} className="text-amber-500" />
                      <span>
                        {Number(artisan.average_rating).toFixed(1)} ({artisan.total_reviews}{' '}
                        {artisan.total_reviews === 1 ? 'review' : 'reviews'})
                      </span>
                    </span>
                    <span>·</span>
                    <span>{artisan.completed_jobs} completed jobs</span>
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-6 p-6 sm:p-7">
              {success && <Alert variant="success">{success}</Alert>}
              {error && <Alert variant="error">{error}</Alert>}

              {/* Personal info */}
              <div className="space-y-4">
                <h2 className="text-sm font-semibold text-ink">Personal Information</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="First name"
                    type="text"
                    required
                    value={base.first_name}
                    onChange={setB('first_name')}
                  />
                  <Input
                    label="Last name"
                    type="text"
                    required
                    value={base.last_name}
                    onChange={setB('last_name')}
                  />
                </div>
                <Input
                  label="Phone number"
                  type="tel"
                  value={base.phone}
                  onChange={setB('phone')}
                  hint="Optional — helps customers reach you after a request is accepted"
                />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input label="City" type="text" value={base.city} onChange={setB('city')} />
                  <Input label="State" type="text" value={base.state} onChange={setB('state')} />
                </div>
              </div>

              {/* Business info */}
              <div className="space-y-4 border-t border-line pt-6">
                <h2 className="text-sm font-semibold text-ink">Business Information</h2>
                <Input
                  label="Business / trading name"
                  type="text"
                  value={biz.business_name}
                  onChange={setA('business_name')}
                  hint="Leave blank to display your full name"
                />

                <div>
                  <Textarea
                    label="Bio"
                    rows={4}
                    maxLength={1000}
                    value={biz.bio}
                    onChange={setA('bio')}
                    placeholder="Describe your experience, skills, and what customers can expect…"
                  />
                  <p className="mt-1 text-right text-xs text-ink-muted">
                    {biz.bio.length}/1000
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Years of experience"
                    type="number"
                    min="0"
                    max="80"
                    value={biz.years_experience}
                    onChange={setA('years_experience')}
                    hint="e.g. 7"
                  />
                  <Input
                    label="Service radius (km)"
                    type="number"
                    min="1"
                    max="500"
                    value={biz.service_radius}
                    onChange={setA('service_radius')}
                    hint="How far you are willing to travel"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <Link
                  href="/artisan/dashboard"
                  className="text-sm font-medium text-ink-muted hover:text-ink transition-colors"
                >
                  Back to overview
                </Link>
                <Button type="submit" loading={saving} disabled={!token}>
                  Save changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Service Coverage Areas */}
          <Card id="service-areas" padding="md" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-base font-semibold text-ink">Service Coverage Areas</h2>
                <p className="text-xs text-ink-muted">
                  Specify neighbourhoods and cities where customers can book you.
                </p>
              </div>
              <span className="text-xs font-medium text-ink-secondary">
                {areas.length} active area{areas.length !== 1 ? 's' : ''}
              </span>
            </div>

            {areaFeedback && (
              <Alert variant="success" onClose={() => setAreaFeedback('')}>
                {areaFeedback}
              </Alert>
            )}

            {areas.length === 0 ? (
              <p className="rounded-xl border border-line bg-canvas p-4 text-xs text-ink-secondary">
                No coverage areas added yet. Add Jalingo neighbourhoods or nearby towns below.
              </p>
            ) : (
              <ul className="divide-y divide-line rounded-xl border border-line bg-canvas">
                {areas.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex items-center gap-2.5 text-sm text-ink">
                      <MapPinIcon size={16} className="shrink-0 text-brand" />
                      <span>
                        {[item.area, item.city, item.state].filter(Boolean).join(', ')}
                        {item.radius_km ? ` (±${item.radius_km} km)` : ''}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      loading={removingAreaId === item.id}
                      onClick={() => void handleRemoveArea(item.id)}
                      className="text-status-error hover:bg-status-error-bg"
                      leftIcon={<TrashIcon size={14} />}
                    >
                      Remove
                    </Button>
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={handleAddArea}
              className="grid grid-cols-1 gap-3 border-t border-line pt-4 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-3">
                <Input
                  label="City"
                  type="text"
                  required
                  value={newArea.city}
                  onChange={(e) => setNewArea((p) => ({ ...p, city: e.target.value }))}
                  placeholder="Jalingo"
                />
              </div>
              <div className="sm:col-span-3">
                <Input
                  label="State"
                  type="text"
                  required
                  value={newArea.state}
                  onChange={(e) => setNewArea((p) => ({ ...p, state: e.target.value }))}
                  placeholder="Taraba"
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  label="Area / Neighbourhood"
                  type="text"
                  value={newArea.area}
                  onChange={(e) => setNewArea((p) => ({ ...p, area: e.target.value }))}
                  placeholder="e.g. GRA & Sabon Gari"
                />
              </div>
              <div className="sm:col-span-2">
                <Button
                  type="submit"
                  fullWidth
                  loading={savingArea}
                  leftIcon={<PlusIcon size={15} />}
                >
                  Add
                </Button>
              </div>
            </form>
          </Card>

          {/* Portfolio / Work Samples */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-base font-semibold text-ink">Work Samples / Portfolio</h2>
                <p className="text-xs text-ink-muted">
                  Photos of completed trade projects displayed on your public artisan profile.
                </p>
              </div>
              {artisan && (
                <Link
                  href={`/artisans/${artisan.id}`}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  View public profile &rarr;
                </Link>
              )}
            </div>

            {portfolio.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {portfolio.map((sample) => (
                  <div key={sample.id} className="space-y-2 rounded-xl border border-line p-2.5">
                    <ImagePlaceholder
                      src={sample.image_url}
                      alt={sample.title}
                      aspectRatio="4:3"
                      rounded="lg"
                    />
                    <p className="text-sm font-medium text-ink">{sample.title}</p>
                    {sample.description && (
                      <p className="text-xs text-ink-muted line-clamp-2">{sample.description}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <Alert variant="info">
                Self-service portfolio photo uploads are awaiting backend storage endpoint
                integration. Any existing work samples stored on your profile appear automatically on
                your public listing.
              </Alert>
            )}
          </Card>

          {artisan && artisan.verification_status !== 'verified' && (
            <Card padding="md" className="border-status-warning-border bg-status-warning-bg/50">
              <div className="flex items-start gap-3">
                <ShieldCheckIcon size={20} className="mt-0.5 shrink-0 text-amber-700" />
                <div>
                  <p className="text-sm font-semibold text-ink">Get verified</p>
                  <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                    Verified service providers receive a verification badge on public listings.
                    Submit your government-issued ID to begin administrator review.
                  </p>
                  <Link
                    href="/artisan/verification"
                    className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                  >
                    <span>Submit verification documents</span>
                    <ArrowRightIcon size={13} />
                  </Link>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
