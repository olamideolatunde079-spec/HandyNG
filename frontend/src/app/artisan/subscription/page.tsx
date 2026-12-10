'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  LoadingState,
  Modal,
  Select,
  StatCard,
  StatusBadge,
  formatNgn,
} from '@/components/ui';
import {
  AlertTriangleIcon,
  BanknoteIcon,
  CheckCircleIcon,
  CreditCardIcon,
  EyeIcon,
  MessageSquareIcon,
  SparklesIcon,
  TagIcon,
  WrenchIcon,
} from '@/components/ui/Icons';
import {
  applyPromoDiscount,
  cancelMySubscription,
  DEFAULT_MONETIZATION_CONFIG,
  fetchMonetizationConfig,
  fetchMyFeaturedPromotions,
  fetchMySubscriptionWorkspace,
  requestFeaturedPromotion,
  requestSubscriptionPlan,
  resolveArtisanSubscriptionState,
} from '@/services/monetization';
import { fetchMyServices } from '@/services/artisanServices';
import type { Service } from '@/types/database';
import type {
  BillingCycle,
  FeaturedPromoPackageConfig,
  FeaturedPromotionRecord,
  MonetizationConfig,
  PaymentMethod,
  PaymentTransaction,
  ProviderSubscriptionRecord,
  ProviderSubscriptionTierId,
  SubscriptionPlanConfig,
} from '@/types/marketplace';

export default function ArtisanSubscriptionPage() {
  const { initialized } = useRequireAuth('artisan');
  const token = useAuthToken();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [currentSub, setCurrentSub] = useState<ProviderSubscriptionRecord | null>(null);
  const [history, setHistory] = useState<ProviderSubscriptionRecord[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlanConfig[]>(
    DEFAULT_MONETIZATION_CONFIG.subscription_plans
  );
  const [rules, setRules] = useState(DEFAULT_MONETIZATION_CONFIG.rules);
  const [trialEligible, setTrialEligible] = useState(false);
  const [payments, setPayments] = useState<PaymentTransaction[]>([]);
  const [analytics, setAnalytics] = useState({
    listing_views: 0,
    customer_enquiries: 0,
    active_services_count: 0,
  });
  const [config, setConfig] = useState<MonetizationConfig>(DEFAULT_MONETIZATION_CONFIG);

  const [promotions, setPromotions] = useState<FeaturedPromotionRecord[]>([]);
  const [promoPackages, setPromoPackages] = useState<FeaturedPromoPackageConfig[]>(
    DEFAULT_MONETIZATION_CONFIG.featured_promotions
  );
  const [artisanVerified, setArtisanVerified] = useState(false);
  const [myServices, setMyServices] = useState<Service[]>([]);

  // Plan checkout modal state
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlanConfig | null>(null);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bank_transfer');
  const [transferRef, setTransferRef] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [submittingPlan, setSubmittingPlan] = useState(false);

  // Cancel confirmation
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Boost / promotion modal state
  const [promoModalPkg, setPromoModalPkg] = useState<FeaturedPromoPackageConfig | null>(null);
  const [promoTargetServiceId, setPromoTargetServiceId] = useState('');
  const [promoLocation, setPromoLocation] = useState('Jalingo, Taraba State');
  const [promoMethod, setPromoMethod] = useState<PaymentMethod>('bank_transfer');
  const [promoRef, setPromoRef] = useState('');
  const [submittingPromo, setSubmittingPromo] = useState(false);

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const [subData, promoData, cfg, svcs] = await Promise.all([
        fetchMySubscriptionWorkspace(token),
        fetchMyFeaturedPromotions(token).catch(() => ({
          promotions: [] as FeaturedPromotionRecord[],
          packages: DEFAULT_MONETIZATION_CONFIG.featured_promotions,
          artisan_verified: false,
        })),
        fetchMonetizationConfig(),
        fetchMyServices(token).catch(() => [] as Service[]),
      ]);
      setCurrentSub(subData.current);
      setHistory(subData.history ?? []);
      if (subData.plans?.length) setPlans(subData.plans);
      if (subData.rules) setRules(subData.rules);
      setTrialEligible(Boolean(subData.trial_eligible));
      setPayments(subData.payments ?? []);
      setAnalytics(
        subData.analytics ?? { listing_views: 0, customer_enquiries: 0, active_services_count: 0 }
      );
      setPromotions(promoData.promotions ?? []);
      if (promoData.packages?.length) setPromoPackages(promoData.packages);
      setArtisanVerified(Boolean(promoData.artisan_verified));
      setConfig(cfg);
      setMyServices(svcs);
      if (svcs.length > 0 && !promoTargetServiceId) {
        setPromoTargetServiceId(svcs[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load subscription workspace.');
    } finally {
      setLoading(false);
    }
  }, [token, promoTargetServiceId]);

  useEffect(() => {
    if (initialized && token) {
      void loadAll();
    }
  }, [initialized, token, loadAll]);

  const subState = resolveArtisanSubscriptionState(currentSub, rules.pre_expiry_warning_days);

  async function handleActivateTrial() {
    if (!token) return;
    setSubmittingPlan(true);
    setError('');
    setNotice('');
    try {
      const res = await requestSubscriptionPlan(token, {
        plan_id: 'trial',
        billing_cycle: 'monthly',
        subscriber_type: 'artisan',
        method: 'bank_transfer',
      });
      setNotice(res.message);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to activate free trial.');
    } finally {
      setSubmittingPlan(false);
    }
  }

  function openPlanCheckout(plan: SubscriptionPlanConfig) {
    if (plan.id === 'trial') {
      void handleActivateTrial();
      return;
    }
    setCheckoutPlan(plan);
    setTransferRef('');
    setCouponCode('');
    setAppliedCoupon('');
    setCouponMsg(null);
    setError('');
  }

  function handleApplyCoupon() {
    if (!checkoutPlan || !couponCode.trim()) return;
    const base =
      billingCycle === 'annual' ? checkoutPlan.annual_price_ngn : checkoutPlan.monthly_price_ngn;
    const res = applyPromoDiscount(base, couponCode, 'provider_subscription', config.discounts);
    if (res.valid) {
      setAppliedCoupon(couponCode.trim().toUpperCase());
      setCouponMsg({ ok: true, text: res.message });
    } else {
      setAppliedCoupon('');
      setCouponMsg({ ok: false, text: res.message });
    }
  }

  async function handlePlanSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token || !checkoutPlan) return;
    if (paymentMethod === 'bank_transfer' && !transferRef.trim()) {
      setError('Please enter your bank transfer reference or receipt number.');
      return;
    }

    setSubmittingPlan(true);
    setError('');
    try {
      const res = await requestSubscriptionPlan(token, {
        plan_id: checkoutPlan.id as ProviderSubscriptionTierId,
        billing_cycle: billingCycle,
        subscriber_type: 'artisan',
        method: paymentMethod,
        payment_reference: transferRef.trim() || undefined,
        discount_code: appliedCoupon || undefined,
      });
      setCheckoutPlan(null);
      setNotice(res.message);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Subscription request failed.');
    } finally {
      setSubmittingPlan(false);
    }
  }

  async function handleCancelSub() {
    if (!token) return;
    setCancelling(true);
    try {
      const res = await cancelMySubscription(token);
      setNotice(res.message);
      setShowCancelConfirm(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel auto-renewal.');
    } finally {
      setCancelling(false);
    }
  }

  async function handleSubmitPromotion(e: FormEvent) {
    e.preventDefault();
    if (!token || !promoModalPkg) return;
    if (promoMethod === 'bank_transfer' && !promoRef.trim()) {
      setError('Enter your transfer reference to submit a promotion request.');
      return;
    }

    const chosenSvc = myServices.find((s) => s.id === promoTargetServiceId) ?? null;
    setSubmittingPromo(true);
    setError('');
    try {
      const res = await requestFeaturedPromotion(token, {
        package_id: promoModalPkg.id,
        promo_type: promoModalPkg.promo_type,
        target_service_id: chosenSvc?.id ?? null,
        target_service_name: chosenSvc?.name ?? null,
        target_location: promoLocation.trim() || 'Jalingo, Taraba State',
        method: promoMethod,
        payment_reference: promoRef.trim() || undefined,
      });
      setPromoModalPkg(null);
      setPromoRef('');
      setNotice(res.message);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Promotion submission failed.');
    } finally {
      setSubmittingPromo(false);
    }
  }

  const checkoutBaseNgn = checkoutPlan
    ? billingCycle === 'annual'
      ? checkoutPlan.annual_price_ngn
      : checkoutPlan.monthly_price_ngn
    : 0;
  const checkoutDiscount =
    checkoutPlan && appliedCoupon
      ? applyPromoDiscount(
          checkoutBaseNgn,
          appliedCoupon,
          'provider_subscription',
          config.discounts
        ).discountNgn
      : 0;
  const checkoutTotalNgn = Math.max(0, checkoutBaseNgn - checkoutDiscount);

  return (
    <ArtisanDashboardLayout
      title="Subscriptions & Visibility"
      subtitle="Manage your provider plan, trial window, and service promotions — 0% job commissions"
      headerActions={
        <Link
          href="/artisan/services"
          className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
        >
          Manage Listings
        </Link>
      }
    >
      {!initialized || loading ? (
        <LoadingState label="Loading subscription & visibility settings…" />
      ) : (
        <div className="space-y-6">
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

          {/* Eligible Free Trial Banner */}
          {trialEligible && rules.trial_enabled && !currentSub && (
            <Card padding="md" className="border-brand-border bg-brand-subtle/40">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="featured" size="sm">
                      New Provider Offer
                    </Badge>
                    <h2 className="text-sm font-bold text-ink">
                      Start Your {rules.trial_duration_days}-Day Free Trial
                    </h2>
                  </div>
                  <p className="text-xs text-ink-secondary">
                    Publish eligible service listings free for {rules.trial_duration_days} days
                    with direct customer contact and 0% HandyNG job commissions.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  loading={submittingPlan}
                  onClick={() => void handleActivateTrial()}
                >
                  Activate 1-Month Free Trial
                </Button>
              </div>
            </Card>
          )}

          {/* Expiry / Hidden Discovery Warning */}
          {subState.subscriptionStatus === 'expiring_soon' && (
            <Alert variant="warning">
              Your {currentSub?.is_trial ? 'free trial' : 'subscription'} expires in{' '}
              <strong>
                {subState.daysRemaining} day{subState.daysRemaining === 1 ? '' : 's'}
              </strong>{' '}
              ({currentSub?.expires_at ? new Date(currentSub.expires_at).toLocaleDateString('en-NG') : ''}
              ). Renew below to keep your services visible in customer discovery.
            </Alert>
          )}

          {!subState.isDiscoveryEligible && currentSub && (
            <Card padding="md" className="border-status-error-border bg-status-error-bg/40">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <AlertTriangleIcon size={20} className="text-status-error shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-ink">
                      Public Discovery Paused — Your Data Is Safe
                    </p>
                    <p className="text-xs text-ink-secondary">
                      Because your subscription is{' '}
                      <strong className="text-ink">
                        {subState.subscriptionStatus.replace(/_/g, ' ')}
                      </strong>
                      , your service listings are temporarily hidden from customer searches and
                      featured slots. All your profile details, services, and reviews remain intact
                      and return immediately when renewed.
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    const basic = plans.find((p) => p.id === 'basic');
                    if (basic) openPlanCheckout(basic);
                  }}
                >
                  Renew Now
                </Button>
              </div>
            </Card>
          )}

          {/* Current Subscription Status + Visibility Status + Analytics */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card padding="md" className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                    Current Provider Plan
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-ink">
                    {currentSub?.plan_name ?? 'No Active Plan'}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={subState.subscriptionStatus} size="sm" />
                  <StatusBadge status={subState.visibilityStatus} size="sm" />
                </div>
              </div>

              {currentSub ? (
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-ink-muted">Start Date</dt>
                    <dd className="font-semibold text-ink mt-0.5">
                      {new Date(currentSub.started_at).toLocaleDateString('en-NG', {
                        dateStyle: 'medium',
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Expiry / Renewal Date</dt>
                    <dd className="font-semibold text-ink mt-0.5">
                      {new Date(currentSub.expires_at).toLocaleDateString('en-NG', {
                        dateStyle: 'medium',
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Billing Cycle</dt>
                    <dd className="font-semibold text-ink capitalize mt-0.5">
                      {currentSub.is_trial ? '30-Day Free Trial' : currentSub.billing_cycle}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Auto-Renew</dt>
                    <dd className="font-semibold text-ink mt-0.5">
                      {currentSub.auto_renew ? 'Enabled' : 'Disabled'}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-xs text-ink-secondary">
                  Choose a provider subscription plan below so customers in Jalingo and across
                  Taraba can discover and contact you.
                </p>
              )}

              {currentSub && currentSub.auto_renew && subState.isDiscoveryEligible && (
                <div className="flex justify-end border-t border-line pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCancelConfirm(true)}
                  >
                    Cancel Auto-Renewal
                  </Button>
                </div>
              )}
            </Card>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Listing Views"
                value={analytics.listing_views}
                helper="Last 30 days"
                icon={<EyeIcon size={19} />}
              />
              <StatCard
                label="Enquiries"
                value={analytics.customer_enquiries}
                helper="Direct client leads"
                icon={<MessageSquareIcon size={19} />}
              />
              <StatCard
                label="Active Services"
                value={analytics.active_services_count}
                helper={
                  subState.isDiscoveryEligible
                    ? 'Visible in search'
                    : 'Paused until subscribed'
                }
                icon={<WrenchIcon size={19} />}
              />
            </div>
          </div>

          {/* 3-Tier Artisan Subscription Plans */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-ink">Provider Subscription Plans</h2>
                <p className="text-xs text-ink-muted">
                  Customers negotiate and pay you directly — HandyNG takes 0% of your job earnings.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-line bg-surface p-1 text-xs">
                {(['monthly', 'annual'] as const).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setBillingCycle(cycle)}
                    className={`rounded-lg px-3 py-1.5 font-semibold capitalize transition-colors ${
                      billingCycle === cycle
                        ? 'bg-brand text-white'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {cycle}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {plans
                .filter((p) => p.active)
                .map((plan) => {
                  const isCurrent =
                    currentSub?.plan_id === plan.id && subState.isDiscoveryEligible;
                  const price =
                    billingCycle === 'annual' ? plan.annual_price_ngn : plan.monthly_price_ngn;
                  const trialBlocked = plan.id === 'trial' && !trialEligible;

                  return (
                    <Card
                      key={plan.id}
                      padding="md"
                      className={`flex flex-col justify-between gap-4 ${
                        plan.id === 'featured'
                          ? 'border-brand-border bg-brand-subtle/20'
                          : ''
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-ink">{plan.name}</h3>
                          {plan.promotional_label ? (
                            <Badge variant="featured" size="sm">
                              {plan.promotional_label}
                            </Badge>
                          ) : plan.is_trial ? (
                            <Badge variant="info" size="sm">
                              30 Days Free
                            </Badge>
                          ) : null}
                        </div>

                        <p className="text-xs text-ink-secondary">{plan.tagline}</p>

                        <div className="flex items-baseline gap-1.5">
                          <span className="text-2xl font-bold text-ink tabular-nums">
                            {price === 0 ? 'Free' : formatNgn(price)}
                          </span>
                          <span className="text-xs text-ink-muted">
                            {plan.is_trial
                              ? `/ ${plan.duration_days} days`
                              : `/ ${billingCycle === 'annual' ? 'year' : 'month'}`}
                          </span>
                        </div>

                        <ul className="space-y-2 border-t border-line pt-3 text-xs text-ink-secondary">
                          {plan.benefits.map((b) => (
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
                        variant={
                          isCurrent ? 'outline' : plan.id === 'featured' ? 'primary' : 'secondary'
                        }
                        disabled={trialBlocked || (isCurrent && plan.is_trial)}
                        onClick={() => openPlanCheckout(plan)}
                      >
                        {isCurrent
                          ? plan.is_trial
                            ? 'Trial Active'
                            : 'Renew / Extend'
                          : trialBlocked
                            ? 'Already Used / Ineligible'
                            : plan.is_trial
                              ? 'Activate Free Trial'
                              : `Choose ${plan.name}`}
                      </Button>
                    </Card>
                  );
                })}
            </div>
          </div>

          {/* Visibility Boosts & Promotions */}
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-ink">
                Service Visibility &amp; Promotions
              </h2>
              <p className="text-xs text-ink-muted">
                Optional category spotlights tagged transparently as Promoted. Increases exposure
                only — does not guarantee bookings, enquiries, or sales.
              </p>
            </div>

            {!artisanVerified && rules.require_verified_for_featured && (
              <Alert variant="warning">
                Featured promotions require an approved ID verification badge.{' '}
                <Link href="/artisan/verification" className="font-semibold underline">
                  Complete verification
                </Link>
                .
              </Alert>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {promoPackages
                .filter((p) => p.active)
                .map((pkg) => {
                  const locked = pkg.requires_verified_artisan && !artisanVerified;
                  return (
                    <Card key={pkg.id} padding="md" className="flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="primary" size="sm" icon={<SparklesIcon size={12} />}>
                            {pkg.duration_days} Days
                          </Badge>
                          <span className="text-base font-bold text-ink tabular-nums">
                            {formatNgn(pkg.price_ngn)}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-ink">{pkg.name}</h3>
                        <p className="text-xs font-medium text-brand">{pkg.placement_label}</p>
                        <p className="text-xs text-ink-secondary leading-relaxed">
                          {pkg.description}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={locked}
                        onClick={() => {
                          setPromoModalPkg(pkg);
                          setPromoRef('');
                        }}
                      >
                        {locked ? 'Verification Required' : 'Boost Visibility'}
                      </Button>
                    </Card>
                  );
                })}
            </div>

            {promotions.length > 0 && (
              <Card padding="md" className="space-y-3">
                <h3 className="text-sm font-semibold text-ink">Your Promotion Campaigns</h3>
                <div className="divide-y divide-line">
                  {promotions.map((pr) => (
                    <div
                      key={pr.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">
                          {pr.package_name}
                          {pr.target_service_name ? ` — ${pr.target_service_name}` : ''}
                        </p>
                        <p className="text-ink-muted">
                          {pr.target_location} · {formatNgn(pr.fee_ngn)} · Ref:{' '}
                          {pr.payment_reference ?? 'Pending'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="neutral" size="sm">
                          {pr.badge_label}
                        </Badge>
                        <StatusBadge status={pr.status} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Subscription History & Billing */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card padding="md" className="space-y-3">
              <h3 className="text-sm font-semibold text-ink">Subscription History</h3>
              {history.length === 0 ? (
                <EmptyState
                  icon={<CreditCardIcon size={20} />}
                  title="No subscription history yet"
                  description="Your trials, renewals, and plan changes will appear here."
                />
              ) : (
                <div className="divide-y divide-line">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-ink">{item.plan_name}</p>
                        <p className="text-ink-muted">
                          {new Date(item.started_at).toLocaleDateString('en-NG')} &rarr;{' '}
                          {new Date(item.expires_at).toLocaleDateString('en-NG')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-ink tabular-nums">
                          {item.price_ngn === 0 ? 'Free' : formatNgn(item.price_ngn)}
                        </span>
                        <StatusBadge status={item.status} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card padding="md" className="space-y-3">
              <h3 className="text-sm font-semibold text-ink">Platform Billing Invoices</h3>
              {payments.length === 0 ? (
                <EmptyState
                  icon={<BanknoteIcon size={20} />}
                  title="No billing invoices yet"
                  description="Paid subscriptions and visibility promotion receipts appear here."
                />
              ) : (
                <div className="divide-y divide-line">
                  {payments.map((tx) => (
                    <div
                      key={tx.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-ink">{tx.request_title}</p>
                        <p className="font-mono text-[11px] text-ink-muted">
                          {tx.invoice_number ?? tx.reference} · {tx.gateway_label}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-ink tabular-nums">
                          {formatNgn(tx.amount_ngn)}
                        </span>
                        <StatusBadge status={tx.status} size="sm" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Plan Checkout Modal */}
          <Modal
            open={Boolean(checkoutPlan)}
            onClose={() => setCheckoutPlan(null)}
            title={checkoutPlan ? `Subscribe to ${checkoutPlan.name}` : 'Subscription Checkout'}
            description="Platform billing only — HandyNG takes 0% commission from your customer jobs."
            size="md"
          >
            {checkoutPlan && (
              <form onSubmit={handlePlanSubmit} className="space-y-4">
                <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">
                      {checkoutPlan.name} ({billingCycle})
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatNgn(checkoutBaseNgn)}
                    </span>
                  </div>
                  {checkoutDiscount > 0 && (
                    <div className="flex justify-between text-status-success">
                      <span>Discount ({appliedCoupon})</span>
                      <span className="tabular-nums">-{formatNgn(checkoutDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-line pt-1.5 text-sm font-bold text-ink">
                    <span>Total Payable</span>
                    <span className="text-brand tabular-nums">{formatNgn(checkoutTotalNgn)}</span>
                  </div>
                </div>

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
                  <p className={`text-xs ${couponMsg.ok ? 'text-status-success' : 'text-status-error'}`}>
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
                      label="Transfer Reference / Receipt No."
                      required
                      value={transferRef}
                      onChange={(e) => setTransferRef(e.target.value)}
                      placeholder="e.g. HNG-SUB-48219"
                    />
                  </div>
                ) : (
                  <Alert variant="info">
                    {config.gateway.gateway_provider_label}. Submitting creates a pending gateway
                    invoice until Paystack/Flutterwave webhook confirmation.
                  </Alert>
                )}

                <div className="flex justify-end gap-2 border-t border-line pt-3">
                  <Button type="button" variant="outline" size="sm" onClick={() => setCheckoutPlan(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" loading={submittingPlan}>
                    Submit Subscription ({formatNgn(checkoutTotalNgn)})
                  </Button>
                </div>
              </form>
            )}
          </Modal>

          {/* Promotion Request Modal */}
          <Modal
            open={Boolean(promoModalPkg)}
            onClose={() => setPromoModalPkg(null)}
            title={promoModalPkg ? `Boost: ${promoModalPkg.name}` : 'Promote Listing'}
            description="Listing will carry a Promoted label. Exposure is increased without outcome guarantees."
            size="md"
          >
            {promoModalPkg && (
              <form onSubmit={handleSubmitPromotion} className="space-y-4">
                {myServices.length > 0 && (
                  <Select
                    label="Target Service Listing (Optional)"
                    value={promoTargetServiceId}
                    onChange={(e) => setPromoTargetServiceId(e.target.value)}
                  >
                    {myServices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                )}

                <Input
                  label="Target Area / LGA"
                  value={promoLocation}
                  onChange={(e) => setPromoLocation(e.target.value)}
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPromoMethod('bank_transfer')}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                      promoMethod === 'bank_transfer'
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-line bg-surface text-ink'
                    }`}
                  >
                    <BanknoteIcon size={15} />
                    <span>Bank Transfer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPromoMethod('card')}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold ${
                      promoMethod === 'card'
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-line bg-surface text-ink'
                    }`}
                  >
                    <CreditCardIcon size={15} />
                    <span>Online Gateway</span>
                  </button>
                </div>

                {promoMethod === 'bank_transfer' ? (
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
                      value={promoRef}
                      onChange={(e) => setPromoRef(e.target.value)}
                      placeholder="e.g. HNG-PROMO-1192"
                    />
                  </div>
                ) : (
                  <Alert variant="info">
                    Creates a pending online gateway invoice until confirmed by payment webhook.
                  </Alert>
                )}

                <div className="flex justify-end gap-2 border-t border-line pt-3">
                  <Button type="button" variant="outline" size="sm" onClick={() => setPromoModalPkg(null)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" loading={submittingPromo}>
                    Submit Promotion ({formatNgn(promoModalPkg.price_ngn)})
                  </Button>
                </div>
              </form>
            )}
          </Modal>

          <ConfirmDialog
            open={showCancelConfirm}
            onClose={() => setShowCancelConfirm(false)}
            onConfirm={() => void handleCancelSub()}
            loading={cancelling}
            title="Cancel automatic subscription renewal?"
            description="Your current plan remains active until its expiry date. Your listings and reviews stay saved even if the plan expires later."
            confirmLabel="Disable Auto-Renewal"
            destructive
          />
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
