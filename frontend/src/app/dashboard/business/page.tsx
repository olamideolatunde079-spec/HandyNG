'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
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
  Select,
  StatusBadge,
  Tabs,
  Textarea,
  formatNgn,
} from '@/components/ui';
import {
  BanknoteIcon,
  CheckCircleIcon,
  CreditCardIcon,
  ImageIcon,
  LockIcon,
  MapPinIcon,
  MegaphoneIcon,
  PhoneIcon,
  PlusIcon,
  StoreIcon,
  TagIcon,
} from '@/components/ui/Icons';
import {
  BUSINESS_SUBSCRIPTION_PLANS,
  BusinessWorkspaceData,
  createBusinessAd,
  fetchMyBusinessWorkspace,
  saveBusinessProfile,
  subscribeBusinessPlan,
} from '@/services/opportunities';
import {
  applyPromoDiscount,
  DEFAULT_MONETIZATION_CONFIG,
  fetchMonetizationConfig,
} from '@/services/monetization';
import type { MonetizationConfig } from '@/types/marketplace';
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
  const [activeTab, setActiveTab] = useState<'ads' | 'plans' | 'profile'>('ads');
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');
  const [noticeVariant, setNoticeVariant] = useState<'success' | 'info' | 'warning'>('info');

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

  const [showSubscribeModal, setShowSubscribeModal] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<BusinessPlanId>('growth');
  const [paymentChannel, setPaymentChannel] = useState<'manual_transfer' | 'online_gateway'>(
    'manual_transfer'
  );
  const [paymentReference, setPaymentReference] = useState('');
  const [submittingSub, setSubmittingSub] = useState(false);
  const [subError, setSubError] = useState('');
  const [monetizationConfig, setMonetizationConfig] = useState<MonetizationConfig>(
    DEFAULT_MONETIZATION_CONFIG
  );
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetchMonetizationConfig().then(setMonetizationConfig).catch(() => {});
  }, []);

  const [showAdModal, setShowAdModal] = useState(false);
  const [submittingAd, setSubmittingAd] = useState(false);
  const [adError, setAdError] = useState('');
  const [adPaymentChannel, setAdPaymentChannel] = useState<'manual_transfer' | 'online_gateway'>(
    'manual_transfer'
  );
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
      setNotice('Store profile saved.');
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
      setSubError('Enter Business Name, Location, and Contact Phone.');
      return;
    }
    if (paymentChannel === 'manual_transfer' && !paymentReference.trim()) {
      setSubError('Enter your bank transfer reference or receipt number.');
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
        payment_method: paymentChannel,
        payment_reference:
          paymentReference.trim() || `GW-BIZ-${Date.now().toString(36).toUpperCase()}`,
      });
      await loadWorkspace();
      setShowSubscribeModal(false);
      setPaymentReference('');
      setNoticeVariant('info');
      setNotice(res.message);
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Subscription failed.');
    } finally {
      setSubmittingSub(false);
    }
  }

  async function handleSubmitAd(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setAdError('');

    if (!adForm.title.trim()) {
      setAdError('Listing title is required.');
      return;
    }

    setSubmittingAd(true);
    try {
      const res = await createBusinessAd(token, {
        ad_type: adForm.ad_type,
        title: adForm.title.trim(),
        headline: adForm.headline.trim() || adForm.title.trim(),
        description: adForm.description.trim(),
        target_location: adForm.target_location.trim(),
        scheduled_start: adForm.scheduled_start || null,
        contact_phone: storeForm.contact_phone,
        contact_email: storeForm.contact_email || null,
        banner_url: bannerPreview,
        payment_method: adPaymentChannel,
      });
      await loadWorkspace();
      setShowAdModal(false);
      setActiveTab('ads');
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
      setNotice(res.message);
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
      title="Business & Ads"
      subtitle="Subscriptions, store profile, and sponsored listings"
      headerActions={
        canPost ? (
          <Button size="sm" leftIcon={<PlusIcon size={15} />} onClick={() => setShowAdModal(true)}>
            Post Ad ({postLimit - postsUsed} left)
          </Button>
        ) : (
          <Button
            size="sm"
            leftIcon={<CreditCardIcon size={15} />}
            onClick={() => openSubscribeModal()}
          >
            Subscribe to Post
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

          {/* Compact Subscription & Quota Strip */}
          <Card padding="md" className={canPost ? 'border-brand-border' : ''}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    canPost
                      ? 'border-brand-border bg-brand-light text-brand'
                      : 'border-line bg-canvas text-ink-secondary'
                  }`}
                >
                  {canPost ? <MegaphoneIcon size={18} /> : <LockIcon size={18} />}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-ink">
                      {canPost
                        ? `${biz?.plan_name ?? 'Active Plan'}`
                        : 'Subscription & Admin Approval Required'}
                    </p>
                    {biz && <StatusBadge status={biz.status} size="sm" />}
                    {biz?.payment_status && (
                      <StatusBadge status={biz.payment_status} size="sm" />
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary tabular-nums">
                    {canPost
                      ? `${biz?.visibility_tier?.toUpperCase() ?? 'STANDARD'} tier · ${postsUsed}/${postLimit} ads used${
                          biz?.period_ends_at
                            ? ` · Ends ${new Date(biz.period_ends_at).toLocaleDateString('en-NG', {
                                month: 'short',
                                day: 'numeric',
                              })}`
                            : ''
                        }`
                      : workspace?.lock_reason}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {canPost ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('plans')}
                  >
                    Upgrade Visibility
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => openSubscribeModal()}
                  >
                    {biz?.status === 'pending_review' ? 'Update Payment' : 'Choose Plan'}
                  </Button>
                )}
              </div>
            </div>

            {biz && postLimit > 0 && (
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
                <div
                  className="h-full bg-brand transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round((postsUsed / Math.max(1, postLimit)) * 100))}%`,
                  }}
                />
              </div>
            )}
          </Card>

          <Tabs
            variant="segmented"
            value={activeTab}
            onChange={(val) => setActiveTab(val as 'ads' | 'plans' | 'profile')}
            items={[
              { value: 'ads', label: 'My Ads', count: workspace?.ads.length ?? 0 },
              { value: 'plans', label: 'Plans & Visibility' },
              { value: 'profile', label: 'Store Profile' },
            ]}
          />

          {/* Tab 1: My Ads */}
          {activeTab === 'ads' && (
            <div className="space-y-4">
              {workspace?.ads.length ? (
                <div className="space-y-3">
                  {workspace.ads.map((ad) => (
                    <Card key={ad.id} padding="md">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-ink">{ad.title}</p>
                            <StatusBadge status={ad.status} size="sm" />
                          </div>
                          <p className="text-xs text-ink-secondary">
                            {ad.target_location} · {ad.duration_label} ·{' '}
                            <span className="capitalize font-medium">
                              {ad.visibility_tier ?? 'standard'} visibility
                            </span>
                          </p>
                          {ad.admin_notes && (
                            <p className="text-xs text-ink-muted">Note: {ad.admin_notes}</p>
                          )}
                        </div>
                        <span className="text-xs text-ink-muted shrink-0">
                          {new Date(ad.submitted_at).toLocaleDateString('en-NG', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<MegaphoneIcon size={22} />}
                  title={canPost ? 'No advertisements yet' : 'Ad posting locked'}
                  description={
                    canPost
                      ? `Your ${biz?.plan_name} plan includes ${postLimit} ad posts this period.`
                      : 'Subscribe to a plan and await admin payment approval to post ads.'
                  }
                  actionLabel={canPost ? 'Post New Ad' : 'View Plans'}
                  onAction={() => (canPost ? setShowAdModal(true) : setActiveTab('plans'))}
                />
              )}
            </div>
          )}

          {/* Tab 2: Plans & Visibility */}
          {activeTab === 'plans' && (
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
                      <div>
                        <p className="text-xs font-semibold text-brand">{plan.visibility_label}</p>
                        <h3 className="mt-0.5 text-base font-bold text-ink">{plan.name}</h3>
                      </div>

                      <div className="flex items-baseline gap-1.5">
                        <span className="text-2xl font-bold text-ink tabular-nums">
                          {formatNgn(plan.price_ngn)}
                        </span>
                        <span className="text-xs text-ink-muted">/ {plan.duration_label}</span>
                      </div>

                      <div className="border-t border-line pt-3 space-y-2 text-xs text-ink-secondary">
                        <p className="font-semibold text-ink tabular-nums">
                          {plan.post_limit} ads / {plan.duration_label}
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
                      {isCurrent ? 'Renew Plan' : `Select ${plan.name}`}
                    </Button>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Tab 3: Store Profile */}
          {activeTab === 'profile' && (
            <Card padding="lg" className="max-w-3xl">
              <form onSubmit={handleSaveBusinessProfile} className="space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-2">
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
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas">
                    <ImageIcon size={14} className="text-brand" />
                    <span>{logoPreview ? 'Change Logo' : 'Upload Logo'}</span>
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
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Store / Business Name"
                    required
                    value={storeForm.name}
                    onChange={(e) => setStoreForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Taraba Solar Depot"
                  />
                  <Input
                    label="Category"
                    value={storeForm.category}
                    onChange={(e) => setStoreForm((p) => ({ ...p, category: e.target.value }))}
                  />
                  <Input
                    label="Address & City"
                    required
                    value={storeForm.location}
                    onChange={(e) => setStoreForm((p) => ({ ...p, location: e.target.value }))}
                  />
                  <Input
                    label="Business Phone"
                    required
                    value={storeForm.contact_phone}
                    onChange={(e) => setStoreForm((p) => ({ ...p, contact_phone: e.target.value }))}
                  />
                </div>

                <Textarea
                  label="About Your Business"
                  rows={3}
                  value={storeForm.description}
                  onChange={(e) => setStoreForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Tools, parts, or trade supplies offered…"
                />

                <div className="flex justify-end pt-2">
                  <Button type="submit" size="sm" loading={savingProfile}>
                    Save Store Profile
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Subscribe & Payment Submission Modal */}
          <Modal
            open={showSubscribeModal}
            onClose={() => setShowSubscribeModal(false)}
            title="Subscribe & Submit Payment"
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

              <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs text-ink-secondary space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-ink">
                    {selectedPlan.name} ({selectedPlan.post_limit} ads / {selectedPlan.duration_label})
                  </span>
                  <span className="font-bold text-ink tabular-nums">
                    {formatNgn(selectedPlan.price_ngn)}
                  </span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-status-success font-medium">
                    <span>Promo Discount ({appliedCoupon})</span>
                    <span className="tabular-nums">
                      -
                      {formatNgn(
                        applyPromoDiscount(
                          selectedPlan.price_ngn,
                          appliedCoupon,
                          'business_advertising',
                          monetizationConfig.discounts
                        ).discountNgn
                      )}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-1 text-sm font-bold text-ink">
                  <span>Total Payable</span>
                  <span className="text-brand tabular-nums">
                    {formatNgn(
                      Math.max(
                        0,
                        selectedPlan.price_ngn -
                          (appliedCoupon
                            ? applyPromoDiscount(
                                selectedPlan.price_ngn,
                                appliedCoupon,
                                'business_advertising',
                                monetizationConfig.discounts
                              ).discountNgn
                            : 0)
                      )
                    )}
                  </span>
                </div>
                <p className="text-ink-muted pt-0.5">
                  Official Account:{' '}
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
              </div>

              {/* Promo code input */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-ink">
                  Promo / Launch Discount (Optional)
                </label>
                <div className="flex gap-2">
                  <Input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="e.g. TARABA10"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leftIcon={<TagIcon size={14} />}
                    onClick={() => {
                      if (!couponCode.trim()) return;
                      const res = applyPromoDiscount(
                        selectedPlan.price_ngn,
                        couponCode.trim(),
                        'business_advertising',
                        monetizationConfig.discounts
                      );
                      if (res.valid) {
                        setAppliedCoupon(couponCode.trim().toUpperCase());
                        setCouponFeedback({ ok: true, text: res.message });
                      } else {
                        setAppliedCoupon('');
                        setCouponFeedback({ ok: false, text: res.message });
                      }
                    }}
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
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Store Name"
                  required
                  value={storeForm.name}
                  onChange={(e) => setStoreForm((p) => ({ ...p, name: e.target.value }))}
                />
                <Input
                  label="Contact Phone"
                  required
                  value={storeForm.contact_phone}
                  onChange={(e) => setStoreForm((p) => ({ ...p, contact_phone: e.target.value }))}
                />
              </div>

              <Input
                label="Business Location"
                required
                value={storeForm.location}
                onChange={(e) => setStoreForm((p) => ({ ...p, location: e.target.value }))}
              />

              <div className="space-y-3">
                <p className="text-xs font-medium text-ink">Payment Method</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentChannel('manual_transfer')}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                      paymentChannel === 'manual_transfer'
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-line bg-surface text-ink'
                    }`}
                  >
                    <BanknoteIcon size={15} />
                    <span>Manual Bank Transfer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentChannel('online_gateway')}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                      paymentChannel === 'online_gateway'
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-line bg-surface text-ink'
                    }`}
                  >
                    <CreditCardIcon size={15} />
                    <span>Online Gateway</span>
                  </button>
                </div>

                {paymentChannel === 'manual_transfer' ? (
                  <Input
                    label="Transfer Reference / Receipt No."
                    required
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="e.g. HNG-TRF-88412"
                  />
                ) : (
                  <Alert variant="info">
                    {monetizationConfig.gateway.gateway_provider_label}. Submitting creates a pending
                    gateway invoice until webhook confirmation; your ads still require admin
                    content approval before publishing.
                  </Alert>
                )}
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
                  Submit for Approval
                </Button>
              </div>
            </form>
          </Modal>

          {/* Post Advertisement Modal */}
          <Modal
            open={showAdModal}
            onClose={() => setShowAdModal(false)}
            title="Post Advertisement"
            description={`${postLimit - postsUsed} of ${postLimit} slots left · ${biz?.visibility_tier ?? 'standard'} visibility`}
            size="lg"
          >
            <form onSubmit={handleSubmitAd} className="space-y-4">
              {adError && <Alert variant="error">{adError}</Alert>}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Select
                  label="Placement"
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
                  label="Start Date"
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
                placeholder="e.g. 10% trade discount for HandyNG artisans"
              />

              <Textarea
                label="Description"
                rows={3}
                value={adForm.description}
                onChange={(e) => setAdForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Products, store address, and opening hours…"
              />

              <div className="space-y-2">
                <span className="text-sm font-medium text-ink">Banner Image (Optional)</span>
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
                      Remove Image
                    </Button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-canvas/50 px-4 py-4 text-xs text-ink-secondary hover:border-brand-border">
                    <ImageIcon size={16} className="text-brand" />
                    <span>Upload banner (16:9)</span>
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

              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                  Billing Verification Channel
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdPaymentChannel('manual_transfer')}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                      adPaymentChannel === 'manual_transfer'
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-line bg-surface text-ink'
                    }`}
                  >
                    <BanknoteIcon size={14} />
                    <span>Bank Transfer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdPaymentChannel('online_gateway')}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                      adPaymentChannel === 'online_gateway'
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-line bg-surface text-ink'
                    }`}
                  >
                    <CreditCardIcon size={14} />
                    <span>Online Gateway</span>
                  </button>
                </div>
              </div>

              {/* Live Ad Preview */}
              <div className="rounded-xl border border-brand-border bg-brand-subtle/15 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    Live Directory Ad Preview
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="info" size="sm">
                      Sponsored
                    </Badge>
                    {biz?.visibility_tier && biz.visibility_tier !== 'standard' && (
                      <Badge variant="featured" size="sm">
                        {biz.visibility_tier === 'spotlight' ? 'Top Spotlight' : 'Featured Ad'}
                      </Badge>
                    )}
                  </div>
                </div>

                {bannerPreview && (
                  <img
                    src={bannerPreview}
                    alt="Live banner preview"
                    className="h-28 w-full rounded-lg object-cover border border-line"
                  />
                )}

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-brand">
                    {storeForm.name.trim() || biz?.name || 'Your Business Name'} ·{' '}
                    {AD_TYPE_LABELS[adForm.ad_type]}
                  </p>
                  <h4 className="text-sm font-bold text-ink">
                    {adForm.title.trim() || 'Your Ad Listing Title'}
                  </h4>
                  <p className="text-xs font-medium text-ink-secondary">
                    {adForm.headline.trim() || 'Your promotional headline appears here'}
                  </p>
                  {adForm.description.trim() && (
                    <p className="text-xs text-ink-muted line-clamp-2">{adForm.description}</p>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon size={12} className="text-brand" />
                      {adForm.target_location || 'Jalingo & Taraba State'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-ink">
                      <PhoneIcon size={12} className="text-brand" />
                      {storeForm.contact_phone || 'Business phone'}
                    </span>
                  </div>
                </div>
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
