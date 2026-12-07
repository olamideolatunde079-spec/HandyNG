'use client';

import { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import {
  updateMyProfile,
  updateMyArtisanProfile,
  fetchMyArtisanProfile,
} from '@/services/profile';
import { ArtisanProfile } from '@/types/database';
import Input, { Textarea } from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Alert from '@/components/ui/Alert';
import Card from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { ArrowRightIcon, ShieldCheckIcon, StarIcon } from '@/components/ui/Icons';
import { getInitials } from '@/lib/categoryMedia';

export default function ArtisanProfilePage() {
  const { initialized } = useRequireAuth('artisan');
  const { user, profile, refreshProfile } = useAuth();
  const token = useAuthToken();

  const [artisan, setArtisan] = useState<ArtisanProfile | null>(null);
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

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchMyArtisanProfile(token)
      .then((ap) => {
        if (!active) return;
        setArtisan(ap);
        setBiz({
          business_name: ap.business_name ?? '',
          bio: ap.bio ?? '',
          years_experience: ap.years_experience?.toString() ?? '',
          service_radius: ap.service_radius?.toString() ?? '',
        });
      })
      .catch(() => {
        /* artisan profile might not exist yet */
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

  const displayName =
    biz.business_name.trim() ||
    (profile ? `${profile.first_name} ${profile.last_name}`.trim() : 'Artisan');
  const initials = getInitials(displayName);

  return (
    <ArtisanDashboardLayout
      title="Business Profile"
      subtitle="Keep your personal contact details and trade summary accurate for customers"
      headerActions={
        artisan ? <StatusBadge status={artisan.verification_status} /> : undefined
      }
    >
      {!initialized || loading || !profile ? (
        <LoadingState label="Loading your business profile…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          <Card padding="none" className="overflow-hidden">
            {/* Initials-based identity header */}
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
