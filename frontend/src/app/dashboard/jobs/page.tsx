'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  LoadingState,
  Modal,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
  formatNgn,
} from '@/components/ui';
import { ReportListingButton, SaveJobButton } from '@/components/discovery';
import { readSavedJobIds } from '@/components/discovery/SaveJobButton';
import {
  ArrowRightIcon,
  BanknoteIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  CreditCardIcon,
  MapPinIcon,
  PhoneIcon,
  SparklesIcon,
  TagIcon,
} from '@/components/ui/Icons';
import { getPublishedJobs } from '@/services/opportunities';
import {
  fetchMyJobSeekerWorkspace,
  purchaseJobSeekerVisibility,
  updateMyJobSeekerProfile,
} from '@/services/jobSeeker';
import {
  applyPromoDiscount,
  DEFAULT_MONETIZATION_CONFIG,
  fetchMonetizationConfig,
} from '@/services/monetization';
import type {
  JobSeekerPackageConfig,
  MonetizationConfig,
  PaymentMethod,
} from '@/types/marketplace';
import type {
  EmploymentType,
  JobSeekerProfile,
  JobSeekerVisibilityRecord,
} from '@/types/opportunities';

export default function DashboardJobsPage() {
  const { initialized } = useRequireAuth();
  const token = useAuthToken();

  const { items: jobs } = getPublishedJobs();
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [loadingWs, setLoadingWs] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Job-Seeker Workspace Data
  const [seekerProfile, setSeekerProfile] = useState<JobSeekerProfile | null>(null);
  const [packages, setPackages] = useState<JobSeekerPackageConfig[]>(
    DEFAULT_MONETIZATION_CONFIG.job_seeker_packages
  );
  const [visibilityHistory, setVisibilityHistory] = useState<JobSeekerVisibilityRecord[]>([]);
  const [config, setConfig] = useState<MonetizationConfig>(DEFAULT_MONETIZATION_CONFIG);

  // Editable Profile Form
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    headline: '',
    trade_focus: 'Electrical & Solar',
    skills_text: '',
    experience_years: '2',
    experience_level: 'Junior' as JobSeekerProfile['experience_level'],
    qualifications: '',
    location: 'Jalingo, Taraba State',
    lgas_text: 'Jalingo',
    bio: '',
    contact_phone: '',
    contact_email: '',
    availability: 'immediately' as JobSeekerProfile['availability'],
    discoverable_to_employers: false,
    preferred_employment_types: ['Full-time'] as EmploymentType[],
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Visibility Checkout Modal
  const [selectedPkg, setSelectedPkg] = useState<JobSeekerPackageConfig | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [transferRef, setTransferRef] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  const loadWorkspace = useCallback(async () => {
    if (!token) return;
    setLoadingWs(true);
    try {
      const [ws, cfg] = await Promise.all([
        fetchMyJobSeekerWorkspace(token),
        fetchMonetizationConfig(),
      ]);
      setSeekerProfile(ws.profile);
      if (ws.packages?.length) setPackages(ws.packages);
      setVisibilityHistory(ws.subscriptions ?? []);
      setConfig(cfg);
      if (ws.profile) {
        setProfileForm({
          full_name: ws.profile.full_name,
          headline: ws.profile.headline,
          trade_focus: ws.profile.trade_focus,
          skills_text: ws.profile.skills.join(', '),
          experience_years: String(ws.profile.experience_years),
          experience_level: ws.profile.experience_level,
          qualifications: ws.profile.qualifications,
          location: ws.profile.location,
          lgas_text: ws.profile.lgas.join(', '),
          bio: ws.profile.bio,
          contact_phone: ws.profile.contact_phone,
          contact_email: ws.profile.contact_email ?? '',
          availability: ws.profile.availability,
          discoverable_to_employers: ws.profile.discoverable_to_employers,
          preferred_employment_types: ws.profile.preferred_employment_types,
        });
      }
    } catch {
      // keep fallback state cleanly
    } finally {
      setLoadingWs(false);
    }
  }, [token]);

  useEffect(() => {
    setSavedIds(readSavedJobIds());
    function handleStorage() {
      setSavedIds(readSavedJobIds());
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    if (initialized && token) {
      void loadWorkspace();
    }
  }, [initialized, token, loadWorkspace]);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSavingProfile(true);
    setError('');
    setNotice('');
    try {
      const res = await updateMyJobSeekerProfile(token, {
        full_name: profileForm.full_name.trim(),
        headline: profileForm.headline.trim(),
        trade_focus: profileForm.trade_focus.trim(),
        skills: profileForm.skills_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        experience_years: Math.max(0, Number(profileForm.experience_years) || 0),
        experience_level: profileForm.experience_level,
        qualifications: profileForm.qualifications.trim(),
        location: profileForm.location.trim(),
        lgas: profileForm.lgas_text
          .split(',')
          .map((l) => l.trim())
          .filter(Boolean),
        bio: profileForm.bio.trim(),
        contact_phone: profileForm.contact_phone.trim(),
        contact_email: profileForm.contact_email.trim() || null,
        availability: profileForm.availability,
        discoverable_to_employers: profileForm.discoverable_to_employers,
        preferred_employment_types: profileForm.preferred_employment_types,
      });
      setSeekerProfile(res.profile);
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save skills profile.');
    } finally {
      setSavingProfile(false);
    }
  }

  function handleApplyCoupon() {
    if (!selectedPkg || !couponCode.trim()) return;
    const res = applyPromoDiscount(
      selectedPkg.price_ngn,
      couponCode,
      'job_seeker_visibility',
      config.discounts
    );
    if (res.valid) {
      setAppliedCoupon(couponCode.trim().toUpperCase());
      setCouponMsg({ ok: true, text: res.message });
    } else {
      setAppliedCoupon('');
      setCouponMsg({ ok: false, text: res.message });
    }
  }

  async function handlePurchaseBoost(e: FormEvent) {
    e.preventDefault();
    if (!token || !selectedPkg) return;
    if (selectedPkg.price_ngn > 0 && paymentMethod === 'bank_transfer' && !transferRef.trim()) {
      setError('Please enter your transfer reference or receipt number.');
      return;
    }

    setPurchasing(true);
    setError('');
    try {
      const res = await purchaseJobSeekerVisibility(token, {
        package_id: selectedPkg.id,
        method: paymentMethod,
        payment_reference: transferRef.trim() || undefined,
        discount_code: appliedCoupon || undefined,
      });
      setSelectedPkg(null);
      setTransferRef('');
      setAppliedCoupon('');
      setCouponCode('');
      setCouponMsg(null);
      setNotice(res.message);
      await loadWorkspace();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Visibility package request failed.');
    } finally {
      setPurchasing(false);
    }
  }

  const displayedJobs =
    activeTab === 'saved' ? jobs.filter((job) => savedIds.includes(job.id)) : jobs;

  const pkgDiscount =
    selectedPkg && appliedCoupon
      ? applyPromoDiscount(
          selectedPkg.price_ngn,
          appliedCoupon,
          'job_seeker_visibility',
          config.discounts
        ).discountNgn
      : 0;
  const pkgPayable = selectedPkg ? Math.max(0, selectedPkg.price_ngn - pkgDiscount) : 0;

  return (
    <CustomerDashboardLayout
      title="Employment & Career"
      subtitle="Browse local vacancies free, manage your skills profile, and opt in to employer discovery"
      headerActions={
        <Link
          href="/jobs"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors whitespace-nowrap"
        >
          Job Board
        </Link>
      }
    >
      {!initialized || loadingWs ? (
        <LoadingState label="Loading employment workspace…" />
      ) : (
        <div className="space-y-5">
          {error && (
            <Alert variant="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}
          {notice && (
            <Alert variant="success" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          {/* Free Job-Seeker Policy Banner */}
          <Card padding="md" className="border-brand-border bg-brand-subtle/20">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">
                    Browsing &amp; Contacting Employers Is Always Free
                  </p>
                  {seekerProfile?.visibility_tier === 'featured' ? (
                    <Badge variant="featured" size="sm" icon={<SparklesIcon size={12} />}>
                      Featured Candidate
                    </Badge>
                  ) : (
                    <Badge variant="neutral" size="sm">
                      Standard Visibility
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-ink-secondary">
                  {seekerProfile?.discoverable_to_employers
                    ? 'Your skills profile is discoverable to verified HandyNG employers.'
                    : 'Your skills profile is currently private. Turn on employer discovery under My Skills Profile.'}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveTab('profile')}
              >
                Edit Skills Profile
              </Button>
            </div>
          </Card>

          <Tabs
            variant="segmented"
            value={activeTab}
            onChange={(next) => {
              setSavedIds(readSavedJobIds());
              setActiveTab(next);
            }}
            items={[
              { value: 'all', label: 'Browse Vacancies', count: jobs.length },
              { value: 'profile', label: 'My Skills Profile' },
              { value: 'visibility', label: 'Visibility Boosts' },
              {
                value: 'saved',
                label: 'Saved',
                count: jobs.filter((j) => savedIds.includes(j.id)).length,
              },
            ]}
          />

          {/* Tab 1 & 4: Browse Vacancies / Saved Jobs */}
          {(activeTab === 'all' || activeTab === 'saved') && (
            <>
              {displayedJobs.length === 0 ? (
                <EmptyState
                  icon={<BriefcaseIcon size={24} />}
                  title="No saved jobs yet"
                  description="Save any vacancy to track it here."
                  actionLabel="Browse Jobs"
                  onAction={() => setActiveTab('all')}
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {displayedJobs.map((job) => (
                    <Card
                      key={job.id}
                      padding="md"
                      className={`flex flex-col gap-3 ${
                        job.is_featured ? 'border-brand-border bg-brand-subtle/15' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {job.is_featured && (
                            <Badge variant="featured" size="sm" icon={<SparklesIcon size={11} />}>
                              Featured Job
                            </Badge>
                          )}
                          <Badge variant="primary" size="sm">
                            {job.employment_type}
                          </Badge>
                          <Badge variant="neutral" size="sm">
                            {job.category}
                          </Badge>
                        </div>
                        <SaveJobButton jobId={job.id} jobTitle={job.title} />
                      </div>

                      <div>
                        <h2 className="text-base font-semibold text-ink">{job.title}</h2>
                        <p className="text-xs font-medium text-ink-secondary">{job.employer_name}</p>
                      </div>

                      <p className="text-xs text-ink-secondary line-clamp-2">{job.description}</p>

                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-ink-muted">
                          <MapPinIcon size={13} className="text-brand" />
                          <span>{job.location}</span>
                        </span>
                        <span className="font-semibold text-ink tabular-nums">{job.salary_range}</span>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                          <PhoneIcon size={13} className="text-brand" />
                          <span>{job.contact_phone}</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <ReportListingButton
                            targetType="job"
                            targetId={job.id}
                            targetLabel={job.title}
                            label="Report"
                          />
                          <Link
                            href={`/jobs/${job.id}`}
                            className="inline-flex items-center gap-1 font-semibold text-brand hover:underline"
                          >
                            <span>Details</span>
                            <ArrowRightIcon size={13} />
                          </Link>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Tab 2: My Skills Profile */}
          {activeTab === 'profile' && (
            <Card padding="lg" className="max-w-3xl">
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-ink">Job-Seeker Skills Profile</h2>
                    <p className="text-xs text-ink-muted">
                      Share your trade, qualifications, and preferred LGAs with employers in Taraba.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-subtle/40 px-3 py-2 text-xs font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profileForm.discoverable_to_employers}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          discoverable_to_employers: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 rounded border-line-strong text-brand"
                    />
                    <span>Discoverable to Employers</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name"
                    required
                    value={profileForm.full_name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, full_name: e.target.value }))}
                  />
                  <Input
                    label="Professional Headline"
                    required
                    value={profileForm.headline}
                    onChange={(e) => setProfileForm((p) => ({ ...p, headline: e.target.value }))}
                    placeholder="e.g. Certified Solar & Inverter Technician"
                  />
                  <Select
                    label="Primary Trade / Focus"
                    value={profileForm.trade_focus}
                    onChange={(e) => setProfileForm((p) => ({ ...p, trade_focus: e.target.value }))}
                  >
                    <option>Electrical &amp; Solar</option>
                    <option>Plumbing</option>
                    <option>Carpentry &amp; Furniture</option>
                    <option>AC &amp; Refrigeration</option>
                    <option>Mechanic &amp; Auto</option>
                    <option>Tailoring</option>
                    <option>Retail &amp; Supply</option>
                    <option>Administration &amp; Office</option>
                  </Select>
                  <Select
                    label="Experience Level"
                    value={profileForm.experience_level}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        experience_level: e.target.value as JobSeekerProfile['experience_level'],
                      }))
                    }
                  >
                    <option value="Apprentice">Apprentice</option>
                    <option value="Junior">Junior</option>
                    <option value="Mid-Level">Mid-Level</option>
                    <option value="Senior / Master">Senior / Master</option>
                  </Select>
                  <Input
                    label="Years of Experience"
                    type="number"
                    min={0}
                    max={50}
                    value={profileForm.experience_years}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, experience_years: e.target.value }))
                    }
                  />
                  <Select
                    label="Availability"
                    value={profileForm.availability}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        availability: e.target.value as JobSeekerProfile['availability'],
                      }))
                    }
                  >
                    <option value="immediately">Available Immediately</option>
                    <option value="two_weeks">2 Weeks Notice</option>
                    <option value="open_to_offers">Open to Offers</option>
                  </Select>
                </div>

                <Input
                  label="Core Skills (comma-separated)"
                  value={profileForm.skills_text}
                  onChange={(e) => setProfileForm((p) => ({ ...p, skills_text: e.target.value }))}
                  placeholder="e.g. Hybrid inverters, house wiring, fault diagnostics"
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Qualifications / Trade Certificates"
                    value={profileForm.qualifications}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, qualifications: e.target.value }))
                    }
                    placeholder="e.g. Trade Test II, NABTEB"
                  />
                  <Input
                    label="Preferred LGAs (comma-separated)"
                    value={profileForm.lgas_text}
                    onChange={(e) => setProfileForm((p) => ({ ...p, lgas_text: e.target.value }))}
                    placeholder="e.g. Jalingo, Ardo Kola, Wukari"
                  />
                  <Input
                    label="Direct Contact Phone"
                    required
                    type="tel"
                    value={profileForm.contact_phone}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, contact_phone: e.target.value }))
                    }
                  />
                  <Input
                    label="Contact Email (Optional)"
                    type="email"
                    value={profileForm.contact_email}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, contact_email: e.target.value }))
                    }
                  />
                </div>

                <Input
                  label="Current Location"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm((p) => ({ ...p, location: e.target.value }))}
                />

                <Textarea
                  label="Short Bio &amp; Work Summary"
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Briefly describe your practical work background…"
                />

                <div className="flex justify-end border-t border-line pt-3">
                  <Button type="submit" size="sm" loading={savingProfile}>
                    Save Skills Profile
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Tab 3: Optional Job-Seeker Visibility Boosts */}
          {activeTab === 'visibility' && (
            <div className="space-y-5">
              <Alert variant="info">
                <strong>Optional Visibility Boosts:</strong> Browsing vacancies and contacting
                employers on HandyNG is completely free. Featured Candidate boosts highlight your
                skills profile in employer searches — they do{' '}
                <strong>not guarantee interviews or employment</strong>.
              </Alert>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {packages
                  .filter((p) => p.active)
                  .map((pkg) => {
                    const isCurrentFree =
                      pkg.price_ngn === 0 && seekerProfile?.visibility_tier !== 'featured';
                    const isFeatured = pkg.visibility_level === 'featured';
                    return (
                      <Card
                        key={pkg.id}
                        padding="md"
                        className={`flex flex-col justify-between gap-4 ${
                          isFeatured ? 'border-brand-border bg-brand-subtle/20' : ''
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base font-bold text-ink">{pkg.name}</h3>
                            {pkg.badge_label && (
                              <Badge variant="featured" size="sm">
                                {pkg.badge_label}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-ink-secondary">{pkg.tagline}</p>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl font-bold text-ink tabular-nums">
                              {pkg.price_ngn === 0 ? 'Free' : formatNgn(pkg.price_ngn)}
                            </span>
                            {pkg.price_ngn > 0 && (
                              <span className="text-xs text-ink-muted">/ {pkg.duration_days} days</span>
                            )}
                          </div>
                          <ul className="space-y-2 border-t border-line pt-3 text-xs text-ink-secondary">
                            {pkg.benefits.map((b) => (
                              <li key={b} className="flex items-start gap-2">
                                <CheckCircleIcon size={14} className="mt-0.5 shrink-0 text-brand" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant={isFeatured ? 'primary' : 'outline'}
                          disabled={isCurrentFree}
                          onClick={() => {
                            setSelectedPkg(pkg);
                            setTransferRef('');
                            setAppliedCoupon('');
                            setCouponCode('');
                            setCouponMsg(null);
                          }}
                        >
                          {isCurrentFree
                            ? 'Active Free Plan'
                            : pkg.price_ngn === 0
                              ? 'Use Standard Free'
                              : `Boost for ${formatNgn(pkg.price_ngn)}`}
                        </Button>
                      </Card>
                    );
                  })}
              </div>

              {visibilityHistory.length > 0 && (
                <Card padding="md" className="space-y-3">
                  <h3 className="text-sm font-semibold text-ink">Visibility Boost History</h3>
                  <div className="divide-y divide-line">
                    {visibilityHistory.map((rec) => (
                      <div
                        key={rec.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-ink">{rec.package_name}</p>
                          <p className="text-ink-muted">
                            {formatNgn(rec.fee_ngn)} · Ref: {rec.payment_reference ?? 'Pending'}
                          </p>
                        </div>
                        <StatusBadge status={rec.status} size="sm" />
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Visibility Boost Checkout Modal */}
          <Modal
            open={Boolean(selectedPkg)}
            onClose={() => setSelectedPkg(null)}
            title={selectedPkg ? selectedPkg.name : 'Visibility Package'}
            description="Optional visibility boost — does not guarantee job placement or interviews."
            size="md"
          >
            {selectedPkg && (
              <form onSubmit={handlePurchaseBoost} className="space-y-4">
                <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">{selectedPkg.name}</span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatNgn(selectedPkg.price_ngn)}
                    </span>
                  </div>
                  {pkgDiscount > 0 && (
                    <div className="flex justify-between text-status-success">
                      <span>Discount ({appliedCoupon})</span>
                      <span className="tabular-nums">-{formatNgn(pkgDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-line pt-1.5 text-sm font-bold text-ink">
                    <span>Total Payable</span>
                    <span className="text-brand tabular-nums">{formatNgn(pkgPayable)}</span>
                  </div>
                </div>

                {selectedPkg.price_ngn > 0 && (
                  <>
                    <div className="flex gap-2">
                      <Input
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Promo code (e.g. TARABA10)"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        leftIcon={<TagIcon size={14} />}
                        onClick={handleApplyCoupon}
                      >
                        Apply
                      </Button>
                    </div>
                    {couponMsg && (
                      <p
                        className={`text-xs ${
                          couponMsg.ok ? 'text-status-success' : 'text-status-error'
                        }`}
                      >
                        {couponMsg.text}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bank_transfer')}
                        className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                          paymentMethod === 'bank_transfer'
                            ? 'border-brand bg-brand-light text-brand'
                            : 'border-line bg-surface text-ink'
                        }`}
                      >
                        <BanknoteIcon size={15} />
                        <span>Bank Transfer</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('card')}
                        className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                          paymentMethod === 'card'
                            ? 'border-brand bg-brand-light text-brand'
                            : 'border-line bg-surface text-ink'
                        }`}
                      >
                        <CreditCardIcon size={15} />
                        <span>Online Gateway</span>
                      </button>
                    </div>

                    {paymentMethod === 'bank_transfer' ? (
                      <div className="rounded-xl border border-line bg-canvas p-3 space-y-2 text-xs">
                        <p className="font-semibold text-ink">{config.gateway.manual_bank_name}</p>
                        <p className="text-ink-secondary">
                          Acct:{' '}
                          <span className="font-mono font-bold text-ink">
                            {config.gateway.manual_account_number}
                          </span>{' '}
                          · {config.gateway.manual_account_name}
                        </p>
                        <Input
                          label="Transfer Reference"
                          required
                          value={transferRef}
                          onChange={(e) => setTransferRef(e.target.value)}
                          placeholder="e.g. HNG-JS-51029"
                        />
                      </div>
                    ) : (
                      <Alert variant="info">
                        Creates a pending gateway invoice until Paystack/Flutterwave webhook
                        confirmation.
                      </Alert>
                    )}
                  </>
                )}

                <div className="flex justify-end gap-2 border-t border-line pt-3">
                  <Button type="button" variant="outline" size="sm" onClick={() => setSelectedPkg(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" loading={purchasing}>
                    {pkgPayable === 0 ? 'Switch to Free Standard' : `Submit Boost (${formatNgn(pkgPayable)})`}
                  </Button>
                </div>
              </form>
            )}
          </Modal>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
