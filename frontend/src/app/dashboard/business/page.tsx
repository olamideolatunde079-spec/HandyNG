'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Button,
  Card,
  Input,
  LoadingState,
  Modal,
  Select,
  StatusBadge,
  Textarea,
  formatNgn,
} from '@/components/ui';
import {
  CheckCircleIcon,
  CreditCardIcon,
  ImageIcon,
  LockIcon,
  MegaphoneIcon,
  PlusIcon,
  StoreIcon,
} from '@/components/ui/Icons';
import {
  BUSINESS_SUBSCRIPTION_PLANS,
  BusinessWorkspaceData,
  createBusinessAd,
  fetchMyBusinessWorkspace,
  saveBusinessProfile,
  subscribeBusinessPlan,
} from '@/services/opportunities';
import type {
  AdPlacementType,
  BusinessPlanId,
  BusinessSubscriptionPlan,
} from '@/types/opportunities';

const AD_TYPE_LABELS: Record<AdPlacementType, string> = {
  shop_spotlight: 'Shop / Store Spotlight',
  equipment_tools: 'Equipment, Parts & Tools Ad',
  sponsored_service: 'Sponsored Service Promotion',
};

export default function BusinessAdvertisingPage() {
  const { initialized } = useRequireAuth();
  const { profile } = useAuth();
  const token = useAuthToken();

  const [workspace, setWorkspace] = useState<BusinessWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');
  const [noticeVariant, setNoticeVariant] = useState<'success' | 'info' | 'warning'>('info');

  // Business Store Profile state
  const [storeForm, setStoreForm] = useState({
    name: '',
    category: 'Building Materials & Solar',
    location: 'Jalingo, Taraba State',
    description: '',
    contact_phone: '',
    contact_email: '',
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Subscription & Payment Modal
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<BusinessPlanId>('growth');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentReference, setPaymentReference] = useState('');
  const [submittingSub, setSubmittingSub] = useState(false);
  const [subError, setSubError] = useState('');

  // Ad Creation Modal
  const [showAdModal, setShowAdModal] = useState(false);
  const [submittingAd, setSubmittingAd] = useState(false);
  const [adError, setAdError] = useState('');
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [adForm, setAdForm] = useState({
    ad_type: 'shop_spotlight' as AdPlacementType,
    title: '',
    headline: '',
    description: '',
    target_location: 'Jalingo & Taraba State',
    scheduled_start: '',
  });

  const loadWorkspace = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchMyBusinessWorkspace(token);
      setWorkspace(data);
      if (data.business) {
        setStoreForm({
          name: data.business.name,
          category: data.business.category,
          location: data.business.location,
          description: data.business.description,
          contact_phone: data.business.contact_phone,
          contact_email: data.business.contact_email ?? '',
        });
        if (data.business.plan_id) {
          setSelectedPlanId(data.business.plan_id);
        }
      } else if (profile) {
        setStoreForm((prev) => ({
          ...prev,
          contact_phone: prev.contact_phone || profile.phone || '',
          location:
            prev.location ||
            [profile.city, profile.state].filter(Boolean).join(', ') ||
            'Jalingo, Taraba State',
        }));
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load business workspace.');
    } finally {
      setLoading(false);
    }
  }, [token, profile]);

  useEffect(() => {
    if (initialized && token) {
      void loadWorkspace();
    }
  }, [initialized, token, loadWorkspace]);

  async function handleSaveBusinessProfile(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSavingProfile(true);
    setErrorMsg('');
    try {
      await saveBusinessProfile(token, {
        name: storeForm.name,
        category: storeForm.category,
        location: storeForm.location,
        description: storeForm.description,
        contact_phone: storeForm.contact_phone,
        contact_email: storeForm.contact_email || null,
        logo_url: logoPreview,
      });
      await loadWorkspace();
      setNoticeVariant('success');
      setNotice(
        'Business store details saved. Choose and pay for a subscription plan below to unlock ad posting once approved by an administrator.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save business details.');
    } finally {
      setSavingProfile(false);
    }
  }

  function openSubscribeModal(planId?: BusinessPlanId) {
    if (planId) setSelectedPlanId(planId);
    setSubError('');
    setShowSubscribeModal(true);
  }

  async function handleSubmitSubscription(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubError('');

    if (!storeForm.name.trim() || !storeForm.location.trim() || !storeForm.contact_phone.trim()) {
      setSubError('Please enter your Business / Store Name, Address, and Contact Phone.');
      return;
    }
    if (!paymentReference.trim()) {
      setSubError('Please enter your bank transfer or payment reference number.');
      return;
    }

    setSubmittingSub(true);
    try {
      const res = await subscribeBusinessPlan(token, {
        plan_id: selectedPlanId,
        name: storeForm.name.trim(),
        category: storeForm.category.trim(),
        location: storeForm.location.trim(),
        description: storeForm.description.trim(),
        contact_phone: storeForm.contact_phone.trim(),
        contact_email: storeForm.contact_email.trim() || null,
        payment_method: paymentMethod,
        payment_reference: paymentReference.trim(),
      });
      await loadWorkspace();
      setShowSubscribeModal(false);
      setPaymentReference('');
      setNoticeVariant('info');
      setNotice(res.message);
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Subscription submission failed.');
    } finally {
      setSubmittingSub(false);
    }
  }

  async function handleSubmitAd(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setAdError('');

    if (!adForm.title.trim()) {
      setAdError('Advertisement title is required.');
      return;
    }

    setSubmittingAd(true);
    try {
      await createBusinessAd(token, {
        ad_type: adForm.ad_type,
        title: adForm.title.trim(),
        headline: adForm.headline.trim() || adForm.title.trim(),
        description: adForm.description.trim(),
        target_location: adForm.target_location.trim(),
        scheduled_start: adForm.scheduled_start || null,
        contact_phone: storeForm.contact_phone,
        contact_email: storeForm.contact_email || null,
        banner_url: bannerPreview,
      });
      await loadWorkspace();
      setShowAdModal(false);
      setAdForm({
        ad_type: 'shop_spotlight',
        title: '',
        headline: '',
        description: '',
        target_location: 'Jalingo & Taraba State',
        scheduled_start: '',
      });
      setBannerPreview(null);
      setNoticeVariant('success');
      setNotice(
        'Advertisement posted and sent to administrator moderation for final live publication.'
      );
    } catch (err) {
      setAdError(err instanceof Error ? err.message : 'Failed to post advertisement.');
    } finally {
      setSubmittingAd(false);
    }
  }

  const plans: BusinessSubscriptionPlan[] = workspace?.plans ?? BUSINESS_SUBSCRIPTION_PLANS;
  const biz = workspace?.business ?? null;
  const canPost = Boolean(workspace?.can_post);
  const postsUsed = workspace?.posts_used ?? 0;
  const postLimit = workspace?.post_limit ?? 0;
  const selectedPlan = plans.find((p) => p.id === selectedPlanId) ?? plans[1];

  return (
    <CustomerDashboardLayout
      title="Business & Advertising"
      subtitle="Subscribe, verify payment through admin approval, and post ads up to your plan period limit"
      headerActions={
        canPost ? (
          <Button size="sm" leftIcon={<PlusIcon size={15} />} onClick={() => setShowAdModal(true)}>
            Post New Ad
          </Button>
        ) : (
          <Button
            size="sm"
            leftIcon={<CreditCardIcon size={15} />}
            onClick={() => openSubscribeModal()}
          >
            Subscribe &amp; Pay to Post
          </Button>
        )
      }
    >
      {!initialized || loading ? (
        <LoadingState label="Loading business workspace…" />
      ) : (
        <div className="space-y-6">
          {errorMsg && (
            <Alert variant="error" onClose={() => setErrorMsg('')}>
              {errorMsg}
            </Alert>
          )}
          {notice && (
            <Alert variant={noticeVariant} onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          {/* Subscription, Admin Approval & Quota Gate Banner */}
          <Card padding="md" className={canPost ? 'border-brand-border bg-brand-subtle/35' : ''}>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3.5">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                    canPost
                      ? 'border-brand-border bg-brand-light text-brand'
                      : 'border-line bg-canvas text-ink-secondary'
                  }`}
                >
                  {canPost ? <MegaphoneIcon size={20} /> : <LockIcon size={20} />}
                </span>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">
                      {canPost
                        ? `${biz?.plan_name ?? 'Active Subscription'} — Ad Posting Unlocked`
                        : 'Ad Posting Locked — Paid & Approved Subscription Required'}
                    </h2>
                    {biz && <StatusBadge status={biz.status} size="sm" />}
                    {biz?.payment_status && (
                      <StatusBadge status={biz.payment_status} size="sm" />
                    )}
                  </div>
                  <p className="text-sm text-ink-secondary leading-relaxed">
                    {canPost
                      ? `Visibility Tier: ${biz?.visibility_tier?.toUpperCase() ?? 'STANDARD'} · ${postsUsed} of ${postLimit} ad posts used this period${
                          biz?.period_ends_at
                            ? ` · Expires ${new Date(biz.period_ends_at).toLocaleDateString('en-NG', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}`
                            : ''
                        }`
                      : workspace?.lock_reason}
                  </p>
                  {biz?.admin_notes && (
                    <p className="text-xs text-ink-muted">Admin note: {biz.admin_notes}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {canPost ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openSubscribeModal('spotlight')}
                    >
                      Upgrade Visibility
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      leftIcon={<PlusIcon size={15} />}
                      onClick={() => setShowAdModal(true)}
                    >
                      Post Ad ({postLimit - postsUsed} left)
                    </Button>
                  </>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<CreditCardIcon size={15} />}
                    onClick={() => openSubscribeModal()}
                  >
                    {biz?.status === 'pending_review' &&
                    biz.payment_status === 'payment_verification_pending'
                      ? 'Update Plan / Payment Ref'
                      : 'Choose Plan & Submit Payment'}
                  </Button>
                )}
              </div>
            </div>

            {biz && postLimit > 0 && (
              <div className="mt-4 pt-3 border-t border-line">
                <div className="flex items-center justify-between text-xs text-ink-secondary mb-1.5 tabular-nums">
                  <span>Period Posting Allowance</span>
                  <span className="font-semibold text-ink">
                    {postsUsed} / {postLimit} ads used
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-canvas border border-line">
                  <div
                    className="h-full bg-brand transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((postsUsed / Math.max(1, postLimit)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </Card>

          {/* Tiered Visibility & Period Limit Plans */}
          <section className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Visibility Tiers &amp; Subscription Plans
              </h2>
              <p className="text-xs text-ink-muted">
                Pay higher for priority placement across the marketplace, longer active duration, and higher ad post limits per period.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {plans.map((plan) => {
                const isCurrent = biz?.plan_id === plan.id && biz.status === 'active';
                const isSpotlight = plan.id === 'spotlight';
                return (
                  <Card
                    key={plan.id}
                    padding="md"
                    className={`flex flex-col justify-between gap-4 ${
                      isSpotlight ? 'border-brand-border bg-brand-subtle/20' : ''
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-brand">
                            {plan.visibility_label}
                          </p>
                          <h3 className="mt-0.5 text-base font-bold text-ink">{plan.name}</h3>
                        </div>
                      </div>

                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-bold text-ink tabular-nums">
                          {formatNgn(plan.price_ngn)}
                        </span>
                        <span className="text-xs text-ink-muted">/ {plan.duration_label}</span>
                      </div>

                      <p className="text-xs text-ink-secondary">{plan.tagline}</p>

                      <div className="border-t border-line pt-3 space-y-2 text-xs text-ink-secondary">
                        <p className="font-semibold text-ink tabular-nums">
                          {plan.post_limit} ads per {plan.duration_label} period
                        </p>
                        {plan.highlights.map((item) => (
                          <div key={item} className="flex items-start gap-2">
                            <CheckCircleIcon size={14} className="mt-0.5 shrink-0 text-brand" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant={isCurrent ? 'outline' : isSpotlight ? 'primary' : 'secondary'}
                      onClick={() => openSubscribeModal(plan.id)}
                    >
                      {isCurrent ? 'Current Plan (Renew)' : `Select ${plan.name}`}
                    </Button>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* Business Profile & Logo Card */}
          <Card padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-base font-semibold text-ink">Business Store Profile</h2>
                <p className="text-xs text-ink-muted">
                  Store details reviewed by HandyNG administrators and displayed alongside your approved ads.
                </p>
              </div>
              {biz && <StatusBadge status={biz.status} size="sm" />}
            </div>

            <form onSubmit={handleSaveBusinessProfile} className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-canvas">
                  {logoPreview || biz?.logo_url ? (
                    <img
                      src={logoPreview || biz?.logo_url || ''}
                      alt="Store logo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <StoreIcon size={24} className="text-brand" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas">
                    <ImageIcon size={14} className="text-brand" />
                    <span>{logoPreview ? 'Change Business Logo' : 'Upload Business Logo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setLogoPreview(URL.createObjectURL(f));
                      }}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] text-ink-muted">Square PNG or JPEG recommended.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Registered / Store Name"
                  required
                  value={storeForm.name}
                  onChange={(e) => setStoreForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Taraba Solar & Hardware Depot"
                />
                <Input
                  label="Trade / Supply Category"
                  value={storeForm.category}
                  onChange={(e) => setStoreForm((p) => ({ ...p, category: e.target.value }))}
                />
                <Input
                  label="Shop Address & City"
                  required
                  value={storeForm.location}
                  onChange={(e) => setStoreForm((p) => ({ ...p, location: e.target.value }))}
                  placeholder="e.g. No. 42 Hammaruwa Way, Jalingo"
                />
                <Input
                  label="Business Phone"
                  required
                  value={storeForm.contact_phone}
                  onChange={(e) => setStoreForm((p) => ({ ...p, contact_phone: e.target.value }))}
                  placeholder="+234 803 000 0000"
                />
              </div>

              <Textarea
                label="About Your Business"
                rows={2}
                value={storeForm.description}
                onChange={(e) => setStoreForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe tools, materials, or trade supplies offered…"
              />

              <div className="flex justify-end">
                <Button type="submit" variant="outline" size="sm" loading={savingProfile}>
                  Save Store Profile
                </Button>
              </div>
            </form>
          </Card>

          {/* Business Advertisements History */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Your Posted Advertisements
                </h2>
                <p className="text-xs text-ink-muted">
                  Only businesses with confirmed payment, active admin approval, and remaining period quota can post new ads.
                </p>
              </div>
              <Button
                type="button"
                variant={canPost ? 'primary' : 'outline'}
                size="sm"
                disabled={!canPost}
                onClick={() => setShowAdModal(true)}
              >
                {canPost ? 'Post New Ad' : 'Locked Until Approved'}
              </Button>
            </div>

            {workspace?.ads.length ? (
              <div className="space-y-3">
                {workspace.ads.map((ad) => (
                  <div
                    key={ad.id}
                    className="flex flex-col gap-3 rounded-xl border border-line bg-canvas p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">{ad.title}</p>
                        <StatusBadge status={ad.status} size="sm" />
                      </div>
                      <p className="text-xs text-ink-secondary">
                        {ad.target_location} · {ad.duration_label} · Visibility:{' '}
                        <span className="font-semibold capitalize">
                          {ad.visibility_tier ?? 'standard'}
                        </span>
                      </p>
                      {ad.admin_notes && (
                        <p className="text-xs text-ink-muted">Admin note: {ad.admin_notes}</p>
                      )}
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-xs text-ink-muted">
                        {new Date(ad.submitted_at).toLocaleDateString('en-NG', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-line bg-canvas p-6 text-center text-sm text-ink-secondary">
                {canPost
                  ? `You have not posted any advertisements yet. Your ${biz?.plan_name} plan allows up to ${postLimit} posts during this period.`
                  : 'No advertisements posted yet. Subscribe and complete administrator payment approval above to unlock posting.'}
              </div>
            )}
          </Card>

          {/* Subscribe & Payment Submission Modal */}
          <Modal
            open={showSubscribeModal}
            onClose={() => setShowSubscribeModal(false)}
            title="Subscribe & Submit Payment for Admin Approval"
            description="Higher tiers unlock higher ad visibility priority and more ad posts per period."
            size="lg"
          >
            <form onSubmit={handleSubmitSubscription} className="space-y-4">
              {subError && <Alert variant="error">{subError}</Alert>}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {plans.map((p) => {
                  const active = p.id === selectedPlanId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPlanId(p.id)}
                      className={`rounded-xl border p-3 text-left transition-colors ${
                        active
                          ? 'border-brand bg-brand-light/60'
                          : 'border-line bg-canvas hover:border-brand-border'
                      }`}
                    >
                      <p className="text-xs font-semibold text-brand">{p.name}</p>
                      <p className="mt-1 text-base font-bold text-ink tabular-nums">
                        {formatNgn(p.price_ngn)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ink-secondary tabular-nums">
                        {p.post_limit} ads · {p.duration_label}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs space-y-1.5">
                <p className="font-semibold text-ink">
                  Selected Plan: {selectedPlan.name} ({formatNgn(selectedPlan.price_ngn)})
                </p>
                <p className="text-ink-secondary">
                  Includes {selectedPlan.post_limit} ad posts valid for{' '}
                  {selectedPlan.duration_label} · {selectedPlan.visibility_label}.
                </p>
                <p className="pt-1 text-ink-muted">
                  Transfer {formatNgn(selectedPlan.price_ngn)} to HandyNG Operations Account (0123456789 · Zenith Bank) and enter your transfer reference below for admin confirmation.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Business / Store Name"
                  required
                  value={storeForm.name}
                  onChange={(e) => setStoreForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Taraba Solar Depot"
                />
                <Input
                  label="Contact Phone"
                  required
                  value={storeForm.contact_phone}
                  onChange={(e) => setStoreForm((p) => ({ ...p, contact_phone: e.target.value }))}
                />
              </div>

              <Input
                label="Shop / Business Location"
                required
                value={storeForm.location}
                onChange={(e) => setStoreForm((p) => ({ ...p, location: e.target.value }))}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Payment Method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card / Instant Transfer">Card / Instant Transfer</option>
                  <option value="POS / Deposit Slip">POS / Deposit Slip</option>
                </Select>
                <Input
                  label="Payment / Transfer Reference"
                  required
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. HNG-TRF-88412"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowSubscribeModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={submittingSub}>
                  Submit Subscription &amp; Payment
                </Button>
              </div>
            </form>
          </Modal>

          {/* Post Advertisement Modal (Strictly Gated) */}
          <Modal
            open={showAdModal}
            onClose={() => setShowAdModal(false)}
            title="Post Business Advertisement"
            description={`Uses 1 of your ${postLimit} period slots (${postLimit - postsUsed} remaining). Visibility tier: ${biz?.visibility_tier ?? 'standard'}.`}
            size="lg"
          >
            <form onSubmit={handleSubmitAd} className="space-y-4">
              {adError && <Alert variant="error">{adError}</Alert>}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Select
                  label="Placement Category"
                  value={adForm.ad_type}
                  onChange={(e) =>
                    setAdForm((p) => ({ ...p, ad_type: e.target.value as AdPlacementType }))
                  }
                >
                  {(Object.keys(AD_TYPE_LABELS) as AdPlacementType[]).map((key) => (
                    <option key={key} value={key}>
                      {AD_TYPE_LABELS[key]}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Target Location"
                  value={adForm.target_location}
                  onChange={(e) => setAdForm((p) => ({ ...p, target_location: e.target.value }))}
                />
                <Input
                  label="Preferred Start Date"
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={adForm.scheduled_start}
                  onChange={(e) => setAdForm((p) => ({ ...p, scheduled_start: e.target.value }))}
                />
              </div>

              <Input
                label="Listing Title"
                required
                value={adForm.title}
                onChange={(e) => setAdForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Wholesale Solar Panels & Inverter Depot"
              />

              <Input
                label="Promotional Headline"
                value={adForm.headline}
                onChange={(e) => setAdForm((p) => ({ ...p, headline: e.target.value }))}
                placeholder="e.g. 10% trade discount for verified HandyNG artisans"
              />

              <Textarea
                label="Offer & Product Description"
                rows={3}
                value={adForm.description}
                onChange={(e) => setAdForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe products, tools, store address, and opening hours…"
              />

              <div className="space-y-2">
                <span className="text-sm font-medium text-ink">
                  Ad Banner Creative (Optional)
                </span>
                {bannerPreview ? (
                  <div className="space-y-2">
                    <img
                      src={bannerPreview}
                      alt="Ad banner preview"
                      className="h-32 w-full rounded-xl object-cover border border-line"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setBannerPreview(null)}
                    >
                      Remove Banner
                    </Button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-canvas/50 px-4 py-4 text-xs text-ink-secondary hover:border-brand-border">
                    <ImageIcon size={16} className="text-brand" />
                    <span>Upload banner creative (16:9 recommended)</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setBannerPreview(URL.createObjectURL(f));
                      }}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowAdModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm" loading={submittingAd}>
                  Submit Advertisement
                </Button>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}
