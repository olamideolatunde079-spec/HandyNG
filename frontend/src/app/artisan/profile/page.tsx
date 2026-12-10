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
import { fetchCategories } from '@/services/categories';
import {
  DEFAULT_WORKING_HOURS,
  SUGGESTED_TRADE_SKILLS,
  savePortfolioItemPreview,
} from '@/services/portfolio';
import { ArtisanProfile, ServiceArea, ServiceCategory } from '@/types/database';
import type { WorkingHoursDay } from '@/types/marketplace';
import {
  Alert,
  Button,
  Card,
  ConfirmDialog,
  ImageGallery,
  Input,
  LoadingState,
  Modal,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
} from '@/components/ui';
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  ImageIcon,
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
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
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
  const [availabilityStatus, setAvailabilityStatus] = useState<'available' | 'busy' | 'unavailable'>(
    'available'
  );
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    'Fault Diagnostics',
    'Emergency Repairs',
  ]);
  const [customSkill, setCustomSkill] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [workingHours, setWorkingHours] = useState<WorkingHoursDay[]>(DEFAULT_WORKING_HOURS);

  const [newArea, setNewArea] = useState({
    city: 'Jalingo',
    state: 'Taraba',
    area: '',
    radius_km: '20',
  });

  // Portfolio add/remove/reorder modal
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [sampleTitle, setSampleTitle] = useState('');
  const [sampleDesc, setSampleDesc] = useState('');
  const [samplePreviewUrl, setSamplePreviewUrl] = useState<string | null>(null);
  const [deleteSampleTarget, setDeleteSampleTarget] = useState<PortfolioSample | null>(null);

  const [saving, setSaving] = useState(false);
  const [savingArea, setSavingArea] = useState(false);
  const [removingAreaId, setRemovingAreaId] = useState<string | null>(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [areaFeedback, setAreaFeedback] = useState('');
  const [portfolioNotice, setPortfolioNotice] = useState('');
  const [activeTab, setActiveTab] = useState<'profile' | 'skills' | 'areas' | 'portfolio'>('profile');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#service-areas') {
      setActiveTab('areas');
    }
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([
      fetchMyArtisanProfile(token).catch(() => null),
      fetchMyServiceAreas(token).catch(() => [] as ServiceArea[]),
      fetchCategories().catch(() => [] as ServiceCategory[]),
    ])
      .then(async ([ap, areaRows, catRows]) => {
        if (!active) return;
        setArtisan(ap);
        setAreas(areaRows);
        setCategories(catRows);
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
            // optional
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

  function toggleSkill(skill: string) {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((item) => item !== skill) : [...prev, skill]
    );
  }

  function handleAddCustomSkill() {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!selectedSkills.includes(trimmed)) {
      setSelectedSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkill('');
  }

  function toggleCategory(catName: string) {
    setSelectedCategories((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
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
      setSuccess(
        'Personal & business profile saved. Availability, skills, and working hours are updated in this session preview (connect extended provider fields on the backend to persist them).'
      );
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

  async function handleAddPortfolioSample(e: FormEvent) {
    e.preventDefault();
    if (!sampleTitle.trim() || !samplePreviewUrl) return;
    const res = await savePortfolioItemPreview({
      title: sampleTitle.trim(),
      description: sampleDesc.trim() || null,
      image_url: samplePreviewUrl,
      updated_at: new Date().toISOString(),
    });
    setPortfolio((prev) => [
      ...prev,
      {
        id: `sample-${Date.now()}`,
        artisan_id: 'current',
        title: sampleTitle.trim(),
        description: sampleDesc.trim() || null,
        image_url: samplePreviewUrl,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);
    setPortfolioNotice(res.message);
    setSampleTitle('');
    setSampleDesc('');
    setSamplePreviewUrl(null);
    setPortfolioModalOpen(false);
  }

  function movePortfolioItem(index: number, direction: -1 | 1) {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= portfolio.length) return;
    setPortfolio((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
    setPortfolioNotice(
      'Portfolio order updated in this session preview. Reorder persistence awaits backend portfolio API.'
    );
  }

  function confirmDeletePortfolio() {
    if (!deleteSampleTarget) return;
    setPortfolio((prev) => prev.filter((item) => item.id !== deleteSampleTarget.id));
    setDeleteSampleTarget(null);
    setPortfolioNotice('Work sample removed from session preview.');
  }

  const displayName =
    biz.business_name.trim() ||
    (profile ? `${profile.first_name} ${profile.last_name}`.trim() : 'Artisan');
  const initials = getInitials(displayName);

  return (
    <ArtisanDashboardLayout
      title="Profile & Portfolio"
      subtitle="Business details, availability, coverage areas, and work samples"
      headerActions={
        <div className="flex items-center gap-2">
          <StatusBadge status={availabilityStatus} size="sm" />
          {artisan ? <StatusBadge status={artisan.verification_status} size="sm" /> : null}
        </div>
      }
    >
      {!initialized || loading || !profile ? (
        <LoadingState label="Loading your business profile…" />
      ) : (
        <div className="mx-auto max-w-3xl space-y-5">
          {/* Compact Provider Header Strip */}
          <Card padding="md">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div
                  aria-hidden="true"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-light text-lg font-bold text-brand"
                >
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold text-ink truncate">{displayName}</p>
                    {artisan && <StatusBadge status={artisan.verification_status} size="sm" />}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                    {user?.email && <span className="truncate">{user.email}</span>}
                    {artisan && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-ink-secondary">
                          <StarIcon size={12} className="text-amber-500" />
                          {Number(artisan.average_rating).toFixed(1)} ({artisan.total_reviews})
                        </span>
                        <span>·</span>
                        <span>{artisan.completed_jobs} jobs</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {artisan && artisan.verification_status !== 'verified' && (
                <Link
                  href="/artisan/verification"
                  className="inline-flex items-center gap-1 rounded-xl border border-status-warning-border bg-status-warning-bg/50 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-status-warning-bg transition-colors"
                >
                  <ShieldCheckIcon size={14} className="text-amber-700" />
                  <span>Verify ID</span>
                  <ArrowRightIcon size={12} />
                </Link>
              )}
            </div>
          </Card>

          <Tabs
            variant="segmented"
            value={activeTab}
            onChange={(val) =>
              setActiveTab(val as 'profile' | 'skills' | 'areas' | 'portfolio')
            }
            items={[
              { value: 'profile', label: 'Profile & Bio' },
              { value: 'skills', label: 'Skills & Hours' },
              { value: 'areas', label: 'Service Areas', count: areas.length },
              { value: 'portfolio', label: 'Portfolio', count: portfolio.length },
            ]}
          />

          {success && (
            <Alert variant="success" onClose={() => setSuccess('')}>
              {success}
            </Alert>
          )}
          {error && (
            <Alert variant="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Tab 1: Profile & Bio */}
          {activeTab === 'profile' && (
            <Card padding="md">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-4">
                  <h2 className="text-sm font-semibold text-ink">Personal Details</h2>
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
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <Input
                      label="Phone number"
                      type="tel"
                      value={base.phone}
                      onChange={setB('phone')}
                    />
                    <Input label="City" type="text" value={base.city} onChange={setB('city')} />
                    <Input label="State" type="text" value={base.state} onChange={setB('state')} />
                  </div>
                </div>

                <div className="space-y-4 border-t border-line pt-5">
                  <h2 className="text-sm font-semibold text-ink">Business &amp; Availability</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Business / trading name"
                      type="text"
                      value={biz.business_name}
                      onChange={setA('business_name')}
                      placeholder="Optional"
                    />
                    <Select
                      label="Booking Availability"
                      value={availabilityStatus}
                      onChange={(e) =>
                        setAvailabilityStatus(
                          e.target.value as 'available' | 'busy' | 'unavailable'
                        )
                      }
                    >
                      <option value="available">Available for New Requests</option>
                      <option value="busy">Limited / Busy</option>
                      <option value="unavailable">Temporarily Unavailable</option>
                    </Select>
                  </div>

                  <div>
                    <Textarea
                      label="Trade Bio"
                      rows={3}
                      maxLength={1000}
                      value={biz.bio}
                      onChange={setA('bio')}
                      placeholder="Describe your experience and workmanship…"
                    />
                    <p className="mt-1 text-right text-xs text-ink-muted">{biz.bio.length}/1000</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Years of experience"
                      type="number"
                      min="0"
                      max="80"
                      value={biz.years_experience}
                      onChange={setA('years_experience')}
                    />
                    <Input
                      label="Service radius (km)"
                      type="number"
                      min="1"
                      max="500"
                      value={biz.service_radius}
                      onChange={setA('service_radius')}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end border-t border-line pt-4">
                  <Button type="submit" loading={saving} disabled={!token}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Tab 2: Skills & Working Hours */}
          {activeTab === 'skills' && (
            <Card padding="md">
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="space-y-4">
                  <h2 className="text-sm font-semibold text-ink">Categories &amp; Specialties</h2>

                  {categories.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-ink-secondary">Primary Categories</p>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => {
                          const active = selectedCategories.includes(cat.name);
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => toggleCategory(cat.name)}
                              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                                active
                                  ? 'border-brand bg-brand text-white'
                                  : 'border-line bg-canvas text-ink-secondary hover:text-ink'
                              }`}
                            >
                              {cat.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-ink-secondary">Skills</p>
                    <div className="flex flex-wrap gap-2">
                      {Array.from(new Set([...SUGGESTED_TRADE_SKILLS, ...selectedSkills])).map(
                        (skill) => {
                          const active = selectedSkills.includes(skill);
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => toggleSkill(skill)}
                              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                                active
                                  ? 'border-brand-border bg-brand-light text-brand'
                                  : 'border-line bg-canvas text-ink-muted hover:text-ink'
                              }`}
                            >
                              {skill}
                            </button>
                          );
                        }
                      )}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Input
                        type="text"
                        value={customSkill}
                        onChange={(e) => setCustomSkill(e.target.value)}
                        placeholder="Add another trade skill…"
                      />
                      <Button type="button" variant="outline" size="sm" onClick={handleAddCustomSkill}>
                        Add Skill
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 border-t border-line pt-5">
                  <h2 className="text-sm font-semibold text-ink">Weekly Working Hours</h2>
                  <div className="space-y-2">
                    {workingHours.map((row, idx) => (
                      <div
                        key={row.day}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2 text-xs"
                      >
                        <label className="flex items-center gap-2 font-medium text-ink min-w-[110px]">
                          <input
                            type="checkbox"
                            checked={row.enabled}
                            onChange={(e) =>
                              setWorkingHours((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, enabled: e.target.checked } : item
                                )
                              )
                            }
                            className="h-4 w-4 rounded border-line-strong text-brand focus:ring-brand"
                          />
                          <span>{row.day}</span>
                        </label>

                        {row.enabled ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="time"
                              value={row.open}
                              onChange={(e) =>
                                setWorkingHours((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, open: e.target.value } : item
                                  )
                                )
                              }
                              className="rounded-lg border border-line-strong bg-surface px-2 py-1 text-xs text-ink"
                            />
                            <span className="text-ink-muted">to</span>
                            <input
                              type="time"
                              value={row.close}
                              onChange={(e) =>
                                setWorkingHours((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, close: e.target.value } : item
                                  )
                                )
                              }
                              className="rounded-lg border border-line-strong bg-surface px-2 py-1 text-xs text-ink"
                            />
                          </div>
                        ) : (
                          <span className="text-ink-muted italic">Closed</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end border-t border-line pt-4">
                  <Button type="submit" loading={saving} disabled={!token}>
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Tab 3: Service Coverage Areas */}
          {activeTab === 'areas' && (
            <Card id="service-areas" padding="md" className="space-y-5">
              <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">Service Coverage Areas</h2>
                <span className="text-xs font-medium text-ink-secondary">
                  {areas.length} active
                </span>
              </div>

              {areaFeedback && (
                <Alert variant="success" onClose={() => setAreaFeedback('')}>
                  {areaFeedback}
                </Alert>
              )}

              {areas.length === 0 ? (
                <p className="rounded-xl border border-line bg-canvas p-4 text-xs text-ink-secondary">
                  No coverage areas added yet.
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
                    label="Neighbourhood"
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
          )}

          {/* Tab 4: Portfolio Management */}
          {activeTab === 'portfolio' && (
            <Card padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">Work Samples</h2>
                <Button
                  type="button"
                  size="sm"
                  leftIcon={<PlusIcon size={14} />}
                  onClick={() => setPortfolioModalOpen(true)}
                >
                  Add Sample
                </Button>
              </div>

              {portfolioNotice && (
                <Alert variant="info" onClose={() => setPortfolioNotice('')}>
                  {portfolioNotice}
                </Alert>
              )}

              {portfolio.length > 0 ? (
                <div className="space-y-4">
                  <ImageGallery
                    columns={3}
                    items={portfolio.map((s) => ({
                      id: s.id,
                      image_url: s.image_url,
                      caption: s.title,
                      description: s.description,
                    }))}
                  />

                  <div className="space-y-2 pt-2 border-t border-line">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Reorder or Remove
                    </p>
                    {portfolio.map((sample, idx) => (
                      <div
                        key={sample.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={sample.image_url}
                            alt={sample.title}
                            className="h-10 w-12 shrink-0 rounded-lg object-cover border border-line"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-ink truncate">{sample.title}</p>
                            {sample.description && (
                              <p className="text-[11px] text-ink-muted truncate max-w-xs">
                                {sample.description}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={idx === 0}
                            aria-label={`Move ${sample.title} up`}
                            onClick={() => movePortfolioItem(idx, -1)}
                          >
                            <ArrowUpIcon size={13} />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={idx === portfolio.length - 1}
                            aria-label={`Move ${sample.title} down`}
                            onClick={() => movePortfolioItem(idx, 1)}
                          >
                            <ArrowDownIcon size={13} />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${sample.title}`}
                            onClick={() => setDeleteSampleTarget(sample)}
                            className="text-status-error hover:bg-status-error-bg"
                          >
                            <TrashIcon size={13} />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-line-strong bg-canvas/60 p-6 text-center space-y-1.5">
                  <p className="text-sm font-medium text-ink">No portfolio samples yet</p>
                  <p className="text-xs text-ink-secondary">
                    Upload photos of completed work to display on your public profile.
                  </p>
                </div>
              )}
            </Card>
          )}

          <Modal
            open={portfolioModalOpen}
            onClose={() => setPortfolioModalOpen(false)}
            title="Add Work Sample"
            description="Showcase a completed project on your public profile."
            size="md"
          >
            <form onSubmit={handleAddPortfolioSample} className="space-y-4">
              <Input
                label="Project Caption / Title"
                required
                value={sampleTitle}
                onChange={(e) => setSampleTitle(e.target.value)}
                placeholder="e.g. 5kVA Solar Inverter Installation in GRA"
              />
              <Textarea
                label="Work Summary (Optional)"
                rows={2}
                value={sampleDesc}
                onChange={(e) => setSampleDesc(e.target.value)}
                placeholder="Briefly describe scope, materials used, and completion result."
              />

              <div className="space-y-2">
                <span className="text-sm font-medium text-ink">
                  Project Photo <span className="text-status-error">*</span>
                </span>
                {samplePreviewUrl ? (
                  <div className="space-y-2">
                    <img
                      src={samplePreviewUrl}
                      alt="Preview"
                      className="h-44 w-full rounded-xl object-cover border border-line"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSamplePreviewUrl(null)}
                    >
                      Choose Another Image
                    </Button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line-strong bg-canvas/50 px-4 py-6 text-center hover:border-brand-border">
                    <ImageIcon size={20} className="text-brand" />
                    <span className="text-xs font-medium text-ink">
                      Click to upload JPEG, PNG, or WEBP
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      required
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setSamplePreviewUrl(URL.createObjectURL(f));
                      }}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPortfolioModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={!sampleTitle.trim() || !samplePreviewUrl}>
                  Add to Portfolio
                </Button>
              </div>
            </form>
          </Modal>

          <ConfirmDialog
            open={Boolean(deleteSampleTarget)}
            onClose={() => setDeleteSampleTarget(null)}
            onConfirm={confirmDeletePortfolio}
            destructive
            title="Remove work sample?"
            description={
              deleteSampleTarget
                ? `Remove "${deleteSampleTarget.title}" from your portfolio gallery?`
                : ''
            }
            confirmLabel="Remove"
          />
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
