'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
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
  SearchBar,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
  formatNgn,
} from '@/components/ui';
import { ArtisanCard } from '@/components/discovery';
import {
  ArrowRightIcon,
  BanknoteIcon,
  BriefcaseIcon,
  CreditCardIcon,
  MapPinIcon,
  PhoneIcon,
  PlusIcon,
  SparklesIcon,
  TagIcon,
  UsersIcon,
} from '@/components/ui/Icons';
import { ArtisanListItem, fetchArtisans } from '@/services/artisans';
import { DEMO_JOB_REQUESTS } from '@/services/opportunities';
import { fetchDiscoverableJobSeekers } from '@/services/jobSeeker';
import {
  applyPromoDiscount,
  DEFAULT_MONETIZATION_CONFIG,
  fetchEmployerVacanciesWorkspace,
  fetchMonetizationConfig,
  promoteOrRenewEmployerVacancy,
  submitEmployerVacancy,
} from '@/services/monetization';
import type {
  JobPackageConfig,
  MonetizationConfig,
  PaymentMethod,
  PaymentTransaction,
} from '@/types/marketplace';
import type { EmploymentType, JobPublicationRequest, JobSeekerProfile } from '@/types/opportunities';

export default function HireWorkersPage() {
  const { initialized } = useRequireAuth();
  const { user, profile } = useAuth();
  const token = useAuthToken();

  const [artisans, setArtisans] = useState<ArtisanListItem[]>([]);
  const [loadingArtisans, setLoadingArtisans] = useState(true);
  const [candidates, setCandidates] = useState<JobSeekerProfile[]>([]);
  const [candidateSearch, setCandidateSearch] = useState('');
  const [candidateTrade, setCandidateTrade] = useState('');
  const [requests, setRequests] = useState<JobPublicationRequest[]>(DEMO_JOB_REQUESTS);
  const [invoices, setInvoices] = useState<PaymentTransaction[]>([]);
  const [monetizationConfig, setMonetizationConfig] = useState<MonetizationConfig>(
    DEFAULT_MONETIZATION_CONFIG
  );

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedbackNotice, setFeedbackNotice] = useState('');
  const [formError, setFormError] = useState('');

  // Package & Payment Form State
  const [selectedPackageId, setSelectedPackageId] = useState<
    'basic' | 'standard' | 'featured' | 'premium'
  >('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [transferRef, setTransferRef] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Upgrade modal state
  const [upgradeTarget, setUpgradeTarget] = useState<JobPublicationRequest | null>(null);
  const [upgradePackageId, setUpgradePackageId] = useState<
    'basic' | 'standard' | 'featured' | 'premium'
  >('featured');
  const [upgradeSubmitting, setUpgradeSubmitting] = useState(false);
  const [upgradeTransferRef, setUpgradeTransferRef] = useState('');

  const [form, setForm] = useState({
    employer_name: '',
    title: '',
    category: 'Electrical & Solar',
    location: 'Jalingo, Taraba State',
    employment_type: 'Full-time' as EmploymentType,
    salary_range: '',
    expires_at: '',
    description: '',
    requirements: '',
    contact_phone: '',
    contact_email: '',
    contact_instructions: '',
  });

  const packages: JobPackageConfig[] = monetizationConfig.job_packages;
  const currentPackage = packages.find((p) => p.id === selectedPackageId) ?? packages[1];

  const discountCalc = appliedCoupon
    ? applyPromoDiscount(
        currentPackage.price_ngn,
        appliedCoupon,
        selectedPackageId === 'featured' || selectedPackageId === 'premium'
          ? 'featured_job'
          : 'job_publication',
        monetizationConfig.discounts
      )
    : { valid: false, discountNgn: 0, finalAmountNgn: currentPackage.price_ngn, message: '' };

  const payableNgn = currentPackage.price_ngn - (discountCalc.valid ? discountCalc.discountNgn : 0);

  useEffect(() => {
    fetchMonetizationConfig().then(setMonetizationConfig).catch(() => {});
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchEmployerVacanciesWorkspace(token)
      .then((data) => {
        if (!active) return;
        if (data.requests.length > 0) {
          setRequests(data.requests);
        }
        if (data.packages?.length > 0) {
          setMonetizationConfig((prev) => ({ ...prev, job_packages: data.packages }));
        }
        if (data.invoices) {
          setInvoices(data.invoices);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchDiscoverableJobSeekers(token, {
      search: candidateSearch || undefined,
      trade: candidateTrade || undefined,
    })
      .then((list) => {
        if (active) setCandidates(list);
      })
      .catch(() => {
        if (active) setCandidates([]);
      });
    return () => {
      active = false;
    };
  }, [token, candidateSearch, candidateTrade]);

  useEffect(() => {
    let active = true;
    fetchArtisans({ verified: true, limit: 4 })
      .then((res) => {
        if (active) setArtisans(res.items);
      })
      .catch(() => {
        if (active) setArtisans([]);
      })
      .finally(() => {
        if (active) setLoadingArtisans(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    const res = applyPromoDiscount(
      currentPackage.price_ngn,
      couponCode.trim(),
      selectedPackageId === 'featured' || selectedPackageId === 'premium'
        ? 'featured_job'
        : 'job_publication',
      monetizationConfig.discounts
    );
    if (res.valid) {
      setAppliedCoupon(couponCode.trim().toUpperCase());
      setCouponFeedback({ ok: true, text: res.message });
    } else {
      setAppliedCoupon('');
      setCouponFeedback({ ok: false, text: res.message });
    }
  }

  async function handleSubmitVacancy(e: FormEvent) {
    e.preventDefault();
    setFormError('');
    setFeedbackNotice('');

    if (!form.employer_name.trim() || !form.title.trim() || !form.contact_phone.trim()) {
      setFormError('Employer name, vacancy title, and direct phone number are required.');
      return;
    }

    if (payableNgn > 0 && paymentMethod === 'bank_transfer' && !transferRef.trim()) {
      setFormError('Please enter your transfer reference / receipt number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        employer_name: form.employer_name.trim(),
        title: form.title.trim(),
        category: form.category,
        location: form.location.trim(),
        employment_type: form.employment_type,
        salary_range: form.salary_range.trim() || 'Negotiable',
        expires_at: form.expires_at || null,
        description: form.description.trim(),
        requirements: form.requirements
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        contact_phone: form.contact_phone.trim(),
        contact_email: form.contact_email.trim() || null,
        contact_instructions:
          form.contact_instructions.trim() || 'Call directly during working hours.',
        package_id: selectedPackageId,
        method: paymentMethod,
        payment_reference: transferRef.trim() || undefined,
        discount_code: appliedCoupon || undefined,
      };

      if (token) {
        const result = await submitEmployerVacancy(token, payload);
        setRequests((prev) => [result.request, ...prev.filter((r) => r.id !== result.request.id)]);
        if (result.transaction) {
          setInvoices((prev) => [result.transaction!, ...prev]);
        }
        setFeedbackNotice(result.message);
      } else {
        setRequests((prev) => [
          {
            id: `job-req-preview-${Date.now()}`,
            requester_name: profile ? `${profile.first_name} ${profile.last_name}`.trim() : 'Account User',
            requester_email: user?.email ?? '',
            ...payload,
            package_name: currentPackage.name,
            fee_ngn: currentPackage.price_ngn,
            is_featured: currentPackage.is_featured,
            status: 'pending_review',
            payment_status: payableNgn === 0 ? 'confirmed' : 'payment_verification_pending',
            admin_notes: null,
            submitted_at: new Date().toISOString(),
            is_demonstration: true,
          },
          ...prev,
        ]);
        setFeedbackNotice('Vacancy publication request submitted for admin review.');
      }

      setShowModal(false);
      setTransferRef('');
      setCouponCode('');
      setAppliedCoupon('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to submit vacancy.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpgradeVacancy(e: FormEvent) {
    e.preventDefault();
    if (!upgradeTarget || !token) return;
    setUpgradeSubmitting(true);
    try {
      const res = await promoteOrRenewEmployerVacancy(token, upgradeTarget.id, {
        package_id: upgradePackageId,
        method: paymentMethod,
        payment_reference: upgradeTransferRef.trim() || undefined,
      });
      setRequests((prev) =>
        prev.map((r) => (r.id === upgradeTarget.id ? res.request : r))
      );
      setFeedbackNotice(res.message);
      setUpgradeTarget(null);
      setUpgradeTransferRef('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Upgrade request failed.');
    } finally {
      setUpgradeSubmitting(false);
    }
  }

  const [activeTab, setActiveTab] = useState<'vacancies' | 'candidates' | 'artisans' | 'invoices'>('vacancies');

  return (
    <CustomerDashboardLayout
      title="Hire Workers"
      subtitle="Post job vacancies, discover job seekers, or contact verified artisans directly"
      headerActions={
        <Button size="sm" leftIcon={<PlusIcon size={15} />} onClick={() => setShowModal(true)}>
          Post Vacancy
        </Button>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading hiring workspace…" />
      ) : (
        <div className="space-y-5">
          {feedbackNotice && (
            <Alert variant="info" onClose={() => setFeedbackNotice('')}>
              {feedbackNotice}
            </Alert>
          )}

          <Tabs
            variant="segmented"
            value={activeTab}
            onChange={(val) => setActiveTab(val as 'vacancies' | 'candidates' | 'artisans' | 'invoices')}
            items={[
              { value: 'vacancies', label: 'My Vacancies', count: requests.length },
              { value: 'candidates', label: 'Discover Candidates', count: candidates.length },
              { value: 'artisans', label: 'Verified Artisans', count: artisans.length },
              { value: 'invoices', label: 'Invoices & Receipts', count: invoices.length },
            ]}
          />

          {activeTab === 'vacancies' && (
            <Card padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">Vacancy Submissions &amp; Packages</h2>
                  <p className="text-xs text-ink-muted">
                    Vacancies go live only after BOTH payment confirmation and admin content review.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={<BriefcaseIcon size={14} />}
                  onClick={() => setShowModal(true)}
                >
                  Submit Vacancy
                </Button>
              </div>

              <div className="space-y-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${
                      req.is_featured
                        ? 'border-brand-border bg-brand-light/30'
                        : 'border-line bg-canvas'
                    }`}
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">{req.title}</p>
                        <StatusBadge status={req.status} size="sm" />
                        <StatusBadge status={req.payment_status} size="sm" />
                        {req.is_featured && (
                          <Badge variant="featured" size="sm" icon={<SparklesIcon size={12} />}>
                            Featured Job
                          </Badge>
                        )}
                        <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink">
                          {req.package_name ?? 'Standard'} · {formatNgn(req.fee_ngn ?? 5000)}
                        </span>
                      </div>
                      <p className="text-xs text-ink-secondary">
                        {req.employer_name} &middot; {req.location} &middot; {req.employment_type} &middot; {req.salary_range}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Contact: {req.contact_phone}
                        {req.expires_at ? ` · Closes ${new Date(req.expires_at).toLocaleDateString('en-NG')}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        leftIcon={<SparklesIcon size={13} />}
                        onClick={() => {
                          setUpgradeTarget(req);
                          setUpgradePackageId(req.is_featured ? 'premium' : 'featured');
                        }}
                      >
                        Boost / Renew
                      </Button>
                      <span className="text-xs text-ink-muted shrink-0 pl-1">
                        {new Date(req.submitted_at).toLocaleDateString('en-NG', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === 'candidates' && (
            <Card padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">Discoverable Job Seekers</h2>
                  <p className="text-xs text-ink-muted">
                    Candidates who opted in to employer discovery. Contact candidates directly to arrange interviews.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SearchBar
                  value={candidateSearch}
                  onChange={setCandidateSearch}
                  placeholder="Search skill, name, or location…"
                />
                <Select
                  label="Filter by Trade"
                  value={candidateTrade}
                  onChange={(e) => setCandidateTrade(e.target.value)}
                >
                  <option value="">All Trades</option>
                  <option value="Electrical & Solar">Electrical &amp; Solar</option>
                  <option value="Plumbing">Plumbing</option>
                  <option value="Carpentry & Furniture">Carpentry &amp; Furniture</option>
                  <option value="AC & Refrigeration">AC &amp; Refrigeration</option>
                  <option value="Mechanic & Auto">Mechanic &amp; Auto</option>
                  <option value="Tailoring">Tailoring</option>
                </Select>
              </div>

              {candidates.length === 0 ? (
                <EmptyState
                  icon={<UsersIcon size={22} />}
                  title="No matching candidates found"
                  description="Try clearing your search filter to see all discoverable job seekers in Taraba."
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {candidates.map((cand) => (
                    <div
                      key={cand.id}
                      className={`rounded-xl border p-4 space-y-2.5 ${
                        cand.visibility_tier === 'featured'
                          ? 'border-brand-border bg-brand-subtle/20'
                          : 'border-line bg-canvas'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-ink">{cand.full_name}</p>
                          <p className="text-xs font-medium text-brand">{cand.headline}</p>
                        </div>
                        {cand.visibility_tier === 'featured' && (
                          <Badge variant="featured" size="sm" icon={<SparklesIcon size={11} />}>
                            Featured Candidate
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-ink-secondary line-clamp-2">{cand.bio}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="neutral" size="sm">
                          {cand.experience_level} ({cand.experience_years}y)
                        </Badge>
                        {cand.skills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] text-ink-secondary"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-xs">
                        <span className="inline-flex items-center gap-1 text-ink-muted">
                          <MapPinIcon size={12} className="text-brand" />
                          {cand.location}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-ink">
                          <PhoneIcon size={12} className="text-brand" />
                          {cand.contact_phone}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'invoices' && (
            <Card padding="md" className="space-y-4">
              <div className="border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">Vacancy Invoices &amp; Receipts</h2>
                <p className="text-xs text-ink-muted">
                  Official employer payment records for job publications and featured boosts.
                </p>
              </div>

              {invoices.length === 0 ? (
                <div className="py-8 text-center text-xs text-ink-secondary">
                  No publication invoices recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-line bg-canvas p-4 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-ink">
                            {inv.invoice_number ?? inv.reference}
                          </span>
                          <StatusBadge status={inv.status} size="sm" />
                          <Badge variant="neutral" size="sm">
                            {inv.gateway_label}
                          </Badge>
                        </div>
                        <p className="text-sm font-semibold text-ink">{inv.request_title}</p>
                        <p className="text-ink-muted">
                          Reference: {inv.reference} · Date: {new Date(inv.created_at).toLocaleDateString('en-NG')}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-bold text-ink tabular-nums">
                          {formatNgn(inv.amount_ngn)}
                        </p>
                        {inv.discount_amount_ngn ? (
                          <p className="text-[11px] text-status-success tabular-nums">
                            Saved {formatNgn(inv.discount_amount_ngn)} ({inv.discount_code})
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'artisans' && (
            <Card padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div className="flex items-center gap-2">
                  <UsersIcon size={17} className="text-brand" />
                  <h2 className="text-base font-semibold text-ink">Verified Providers</h2>
                </div>
                <Link
                  href="/artisans"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                >
                  <span>Full Directory</span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>

              {loadingArtisans ? (
                <LoadingState label="Loading verified providers…" />
              ) : artisans.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {artisans.slice(0, 4).map((artisan) => (
                    <ArtisanCard key={artisan.id} artisan={artisan} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-secondary">
                  Visit the{' '}
                  <Link href="/artisans" className="font-semibold text-brand hover:underline">
                    Artisan Directory
                  </Link>{' '}
                  to search verified tradespeople.
                </p>
              )}
            </Card>
          )}

          {/* Post Vacancy Modal with Package Selector & Payment */}
          <Modal
            open={showModal}
            onClose={() => setShowModal(false)}
            title="Post Job Vacancy"
            description="Choose a publication package, enter details, and submit for admin review."
            size="lg"
          >
            <form onSubmit={handleSubmitVacancy} className="space-y-4">
              {formError && <Alert variant="error">{formError}</Alert>}

              {/* Package Selection Strip */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  1. Select Publication Tier
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {packages.map((pkg) => {
                    const active = pkg.id === selectedPackageId;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setSelectedPackageId(pkg.id as any)}
                        className={`rounded-xl border p-3 text-left transition-all ${
                          active
                            ? 'border-brand bg-brand-light/70 shadow-sm'
                            : 'border-line bg-canvas hover:border-brand-border'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-ink">{pkg.name}</p>
                          {pkg.is_featured && <SparklesIcon size={13} className="text-brand shrink-0" />}
                        </div>
                        <p className="mt-1 text-base font-extrabold text-brand tabular-nums">
                          {pkg.price_ngn === 0 ? 'FREE' : formatNgn(pkg.price_ngn)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-secondary">
                          {pkg.duration_days} days &middot; {pkg.is_featured ? 'Featured' : 'Standard'}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-ink-secondary">
                  {currentPackage.tagline} &middot;{' '}
                  <span className="font-medium text-ink">{currentPackage.visibility_label}</span>
                </p>
              </div>

              {/* Vacancy Details */}
              <div className="border-t border-line pt-3 space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  2. Vacancy Information
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Employer or workshop name"
                    required
                    value={form.employer_name}
                    onChange={(e) => setForm((p) => ({ ...p, employer_name: e.target.value }))}
                    placeholder="e.g. Jalingo Solar Workshop"
                  />
                  <Input
                    label="Job title"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Apprentice Electrician"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <Select
                    label="Category"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    <option>Electrical &amp; Solar</option>
                    <option>Plumbing</option>
                    <option>Carpentry &amp; Furniture</option>
                    <option>AC &amp; Refrigeration</option>
                    <option>Mechanic &amp; Auto</option>
                    <option>Tailoring</option>
                    <option>Retail &amp; Supply</option>
                  </Select>

                  <Select
                    label="Employment type"
                    value={form.employment_type}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, employment_type: e.target.value as EmploymentType }))
                    }
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Apprenticeship">Apprenticeship</option>
                  </Select>

                  <Input
                    label="Pay / Stipend range"
                    value={form.salary_range}
                    onChange={(e) => setForm((p) => ({ ...p, salary_range: e.target.value }))}
                    placeholder="e.g. ₦65,000 / month"
                  />

                  <Input
                    label="Closing Date"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={form.expires_at}
                    onChange={(e) => setForm((p) => ({ ...p, expires_at: e.target.value }))}
                  />
                </div>

                <Input
                  label="Location"
                  required
                  value={form.location}
                  onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                />

                <Textarea
                  label="Job description"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe daily duties and expectations…"
                />

                <Textarea
                  label="Requirements (one per line)"
                  rows={2}
                  value={form.requirements}
                  onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
                  placeholder="2+ years experience&#10;Resides in Jalingo"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Direct contact phone"
                    type="tel"
                    required
                    value={form.contact_phone}
                    onChange={(e) => setForm((p) => ({ ...p, contact_phone: e.target.value }))}
                    placeholder="+234 803 000 0000"
                  />
                  <Input
                    label="Contact email (optional)"
                    type="email"
                    value={form.contact_email}
                    onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))}
                  />
                </div>

                <Input
                  label="Contact instructions"
                  value={form.contact_instructions}
                  onChange={(e) => setForm((p) => ({ ...p, contact_instructions: e.target.value }))}
                  placeholder="e.g. Call between 9 AM and 5 PM"
                />
              </div>

              {/* Payment & Promo Section if Paid Package */}
              {currentPackage.price_ngn > 0 && (
                <div className="border-t border-line pt-3 space-y-3">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    3. Fee &amp; Payment Settlement
                  </label>

                  <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">{currentPackage.name} Fee</span>
                      <span className="font-semibold text-ink tabular-nums">
                        {formatNgn(currentPackage.price_ngn)}
                      </span>
                    </div>
                    {discountCalc.valid && (
                      <div className="flex justify-between text-status-success">
                        <span>Promo Code ({appliedCoupon})</span>
                        <span className="font-medium tabular-nums">
                          -{formatNgn(discountCalc.discountNgn)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-line pt-1.5 text-sm font-bold text-ink">
                      <span>Total Payable</span>
                      <span className="text-brand tabular-nums">{formatNgn(payableNgn)}</span>
                    </div>
                  </div>

                  {/* Promo Code Input */}
                  <div className="flex gap-2">
                    <Input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Discount code (e.g. TARABA10)"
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
                  {couponFeedback && (
                    <p
                      className={`text-xs ${
                        couponFeedback.ok ? 'text-status-success' : 'text-status-error'
                      }`}
                    >
                      {couponFeedback.text}
                    </p>
                  )}

                  {payableNgn > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-ink">Payment Method</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('bank_transfer')}
                          className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-medium ${
                            paymentMethod === 'bank_transfer'
                              ? 'border-brand bg-brand-subtle text-brand'
                              : 'border-line bg-surface text-ink'
                          }`}
                        >
                          <BanknoteIcon size={15} />
                          <span>Bank Transfer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('card')}
                          className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-medium ${
                            paymentMethod === 'card'
                              ? 'border-brand bg-brand-subtle text-brand'
                              : 'border-line bg-surface text-ink'
                          }`}
                        >
                          <CreditCardIcon size={15} />
                          <span>Card / USSD Gateway</span>
                        </button>
                      </div>

                      {paymentMethod === 'bank_transfer' ? (
                        <div className="rounded-xl border border-line bg-canvas p-3 space-y-2 text-xs">
                          <p className="font-semibold text-ink">
                            Transfer to {monetizationConfig.gateway.manual_bank_name}
                          </p>
                          <p className="text-ink-secondary">
                            Bank:{' '}
                            <span className="font-medium text-ink">
                              {monetizationConfig.gateway.manual_bank_name}
                            </span>{' '}
                            · Acct:{' '}
                            <span className="font-mono font-semibold text-ink">
                              {monetizationConfig.gateway.manual_account_number}
                            </span>{' '}
                            · Name:{' '}
                            <span className="font-medium text-ink">
                              {monetizationConfig.gateway.manual_account_name}
                            </span>
                          </p>
                          <Input
                            label="Transfer Reference / Receipt No."
                            required
                            value={transferRef}
                            onChange={(e) => setTransferRef(e.target.value)}
                            placeholder="e.g. ZB-TRF-994821"
                          />
                        </div>
                      ) : (
                        <p className="text-xs text-ink-secondary">
                          {monetizationConfig.gateway.gateway_provider_label}. Creates a pending
                          gateway invoice until webhook confirmation.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={submitting}>
                  {payableNgn === 0 ? 'Submit Community Vacancy (Free)' : `Submit & Pay ${formatNgn(payableNgn)}`}
                </Button>
              </div>
            </form>
          </Modal>

          {/* Upgrade / Boost Existing Vacancy Modal */}
          {upgradeTarget && (
            <Modal
              open={Boolean(upgradeTarget)}
              onClose={() => setUpgradeTarget(null)}
              title="Promote or Renew Vacancy"
              description={`Upgrade ${upgradeTarget.title} to Featured placement for priority visibility.`}
              size="md"
            >
              <form onSubmit={handleUpgradeVacancy} className="space-y-4">
                <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs space-y-1">
                  <p className="font-semibold text-ink">{upgradeTarget.title}</p>
                  <p className="text-ink-secondary">
                    {upgradeTarget.employer_name} · {upgradeTarget.location}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-ink">Select Upgrade Package</label>
                  <div className="grid grid-cols-2 gap-2">
                    {packages
                      .filter((p) => p.id === 'featured' || p.id === 'premium')
                      .map((p) => {
                        const active = upgradePackageId === p.id;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setUpgradePackageId(p.id as any)}
                            className={`rounded-xl border p-3 text-left transition-colors ${
                              active
                                ? 'border-brand bg-brand-light text-brand'
                                : 'border-line bg-canvas hover:border-brand-border'
                            }`}
                          >
                            <p className="text-xs font-bold text-ink">{p.name}</p>
                            <p className="mt-1 text-base font-extrabold text-brand tabular-nums">
                              {formatNgn(p.price_ngn)}
                            </p>
                            <p className="text-[11px] text-ink-secondary">{p.duration_days} days boost</p>
                          </button>
                        );
                      })}
                  </div>
                </div>

                <div className="rounded-xl border border-line bg-canvas p-3 space-y-2 text-xs">
                  <p className="font-semibold text-ink">
                    Transfer to {monetizationConfig.gateway.manual_bank_name}
                  </p>
                  <p className="text-ink-secondary">
                    Acct:{' '}
                    <span className="font-mono font-semibold text-ink">
                      {monetizationConfig.gateway.manual_account_number}
                    </span>{' '}
                    · {monetizationConfig.gateway.manual_account_name}
                  </p>
                  <Input
                    label="Bank Transfer Reference"
                    required
                    value={upgradeTransferRef}
                    onChange={(e) => setUpgradeTransferRef(e.target.value)}
                    placeholder="e.g. HNG-BOOST-84192"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-line pt-3">
                  <Button type="button" variant="outline" size="sm" onClick={() => setUpgradeTarget(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" loading={upgradeSubmitting}>
                    Confirm Upgrade
                  </Button>
                </div>
              </form>
            </Modal>
          )}
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
