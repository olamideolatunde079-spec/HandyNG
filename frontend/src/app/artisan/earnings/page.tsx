'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { ArtisanDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  LoadingState,
  Modal,
  Select,
  StatCard,
  StatusBadge,
  Tabs,
  formatNgn,
} from '@/components/ui';
import type { DataTableColumn } from '@/components/ui';
import {
  ArrowRightIcon,
  BanknoteIcon,
  CheckCircleIcon,
  CreditCardIcon,
  LockIcon,
  MegaphoneIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TagIcon,
} from '@/components/ui/Icons';
import { getArtisanEarningsSummary, savePayoutBankAccount } from '@/services/payments';
import {
  applyPromoDiscount,
  DEFAULT_MONETIZATION_CONFIG,
  fetchArtisanEarningsWorkspace,
  fetchMonetizationConfig,
  fetchMyFeaturedPromotions,
  fetchMySubscriptionWorkspace,
  requestFeaturedPromotion,
  requestSubscriptionPlan,
} from '@/services/monetization';
import type {
  ArtisanPayoutRecord,
  FeaturedPromoPackageConfig,
  FeaturedPromotionRecord,
  MonetizationConfig,
  PaymentMethod,
  PaymentTransaction,
  ProviderSubscriptionRecord,
} from '@/types/marketplace';

const NIGERIAN_BANKS = [
  'Zenith Bank',
  'Access Bank',
  'First Bank of Nigeria',
  'GTBank (Guaranty Trust)',
  'United Bank for Africa (UBA)',
  'Fidelity Bank',
  'Union Bank',
  'Kuda Microfinance Bank',
  'OPay / Moniepoint MFB',
];

export default function ArtisanEarningsPage() {
  const { initialized } = useRequireAuth('artisan');
  const token = useAuthToken();
  const summary = getArtisanEarningsSummary();

  const [activeTab, setActiveTab] = useState<'earnings' | 'promotions' | 'subscription'>('earnings');

  // Bank Form State
  const [bankName, setBankName] = useState(summary.payoutAccount.bank_name);
  const [accountNumber, setAccountNumber] = useState(summary.payoutAccount.account_number);
  const [accountName, setAccountName] = useState(summary.payoutAccount.account_name);
  const [savingBank, setSavingBank] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Live Workspace State
  const [earningsWorkspace, setEarningsWorkspace] = useState<{
    completedJobsCount: number;
    grossServiceValueNgn: number;
    commissionDeductionsNgn: number;
    netSettledEarningsNgn: number;
    pendingSettlementNgn: number;
    defaultCommissionRate: number;
    transactions: PaymentTransaction[];
  } | null>(null);

  const [promotions, setPromotions] = useState<FeaturedPromotionRecord[]>([]);
  const [isArtisanVerified, setIsArtisanVerified] = useState(true);
  const [monetizationConfig, setMonetizationConfig] = useState<MonetizationConfig>(
    DEFAULT_MONETIZATION_CONFIG
  );
  const [currentSubscription, setCurrentSubscription] = useState<ProviderSubscriptionRecord | null>(null);

  // Promotion Request Modal State
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [selectedPromoPkgId, setSelectedPromoPkgId] = useState<string>('promo-svc-7');
  const [promoLocation, setPromoLocation] = useState('Jalingo, Taraba State');
  const [promoMethod, setPromoMethod] = useState<PaymentMethod>('bank_transfer');
  const [promoTransferRef, setPromoTransferRef] = useState('');
  const [promoCoupon, setPromoCoupon] = useState('');
  const [appliedPromoCoupon, setAppliedPromoCoupon] = useState('');
  const [promoCouponFeedback, setPromoCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [submittingPromo, setSubmittingPromo] = useState(false);
  const [promoError, setPromoError] = useState('');

  // Subscription Modal State
  const [showSubModal, setShowSubModal] = useState(false);
  const [subCycle, setSubCycle] = useState<'monthly' | 'annual'>('monthly');
  const [subMethod, setSubMethod] = useState<PaymentMethod>('bank_transfer');
  const [subTransferRef, setSubTransferRef] = useState('');
  const [submittingSub, setSubmittingSub] = useState(false);
  const [subError, setSubError] = useState('');

  useEffect(() => {
    fetchMonetizationConfig().then(setMonetizationConfig).catch(() => {});
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;

    fetchArtisanEarningsWorkspace(token)
      .then((data) => {
        if (active) setEarningsWorkspace(data);
      })
      .catch(() => {});

    fetchMyFeaturedPromotions(token)
      .then((data) => {
        if (!active) return;
        setPromotions(data.promotions);
        setIsArtisanVerified(data.artisan_verified);
      })
      .catch(() => {});

    fetchMySubscriptionWorkspace(token)
      .then((data) => {
        if (active && data.current) {
          setCurrentSubscription(data.current);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [token]);

  const promoPackages: FeaturedPromoPackageConfig[] = monetizationConfig.featured_promotions;
  const currentPromoPkg = promoPackages.find((p) => p.id === selectedPromoPkgId) ?? promoPackages[0];

  const promoDiscountCalc = appliedPromoCoupon
    ? applyPromoDiscount(
        currentPromoPkg.price_ngn,
        appliedPromoCoupon,
        'featured_promotion',
        monetizationConfig.discounts
      )
    : { valid: false, discountNgn: 0, finalAmountNgn: currentPromoPkg.price_ngn, message: '' };

  const payablePromoNgn = Math.max(
    0,
    currentPromoPkg.price_ngn - (promoDiscountCalc.valid ? promoDiscountCalc.discountNgn : 0)
  );

  function handleApplyPromoCoupon() {
    if (!promoCoupon.trim()) return;
    const res = applyPromoDiscount(
      currentPromoPkg.price_ngn,
      promoCoupon.trim(),
      'featured_promotion',
      monetizationConfig.discounts
    );
    if (res.valid) {
      setAppliedPromoCoupon(promoCoupon.trim().toUpperCase());
      setPromoCouponFeedback({ ok: true, text: res.message });
    } else {
      setAppliedPromoCoupon('');
      setPromoCouponFeedback({ ok: false, text: res.message });
    }
  }

  async function handleSaveBank(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setNotice(null);

    if (!/^\d{10}$/.test(accountNumber.trim())) {
      setFormError('Nigerian bank account numbers must be exactly 10 digits.');
      return;
    }
    if (!accountName.trim()) {
      setFormError('Account holder name is required.');
      return;
    }

    setSavingBank(true);
    try {
      const res = await savePayoutBankAccount({
        bank_name: bankName,
        account_number: accountNumber.trim(),
        account_name: accountName.trim(),
      });
      setNotice(res.message);
    } finally {
      setSavingBank(false);
    }
  }

  async function handleSubmitPromotion(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setPromoError('');

    if (promoMethod === 'bank_transfer' && !promoTransferRef.trim()) {
      setPromoError('Enter your bank transfer reference or receipt number.');
      return;
    }

    setSubmittingPromo(true);
    try {
      const res = await requestFeaturedPromotion(token, {
        package_id: currentPromoPkg.id,
        promo_type: currentPromoPkg.promo_type,
        target_location: promoLocation.trim() || 'Jalingo, Taraba State',
        method: promoMethod,
        payment_reference: promoTransferRef.trim() || undefined,
        discount_code: appliedPromoCoupon || undefined,
      });
      setPromotions((prev) => [res.promotion, ...prev]);
      setShowPromoModal(false);
      setPromoTransferRef('');
      setPromoCoupon('');
      setAppliedPromoCoupon('');
      setNotice(res.message);
    } catch (err) {
      setPromoError(err instanceof Error ? err.message : 'Could not request promotion.');
    } finally {
      setSubmittingPromo(false);
    }
  }

  async function handleSubmitSubscription(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubError('');

    if (subMethod === 'bank_transfer' && !subTransferRef.trim()) {
      setSubError('Enter your transfer reference number.');
      return;
    }

    setSubmittingSub(true);
    try {
      const res = await requestSubscriptionPlan(token, {
        plan_id: 'artisan_pro',
        billing_cycle: subCycle,
        subscriber_type: 'artisan',
        method: subMethod,
        payment_reference: subTransferRef.trim() || undefined,
      });
      setCurrentSubscription(res.subscription);
      setShowSubModal(false);
      setSubTransferRef('');
      setNotice(res.message);
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Subscription update failed.');
    } finally {
      setSubmittingSub(false);
    }
  }

  const columns: DataTableColumn<ArtisanPayoutRecord>[] = [
    {
      key: 'reference',
      header: 'Reference',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-ink">{row.reference}</p>
          <p className="text-xs text-ink-muted">{row.period_label}</p>
        </div>
      ),
    },
    {
      key: 'bank',
      header: 'Destination',
      render: (row) => (
        <div>
          <p className="text-sm text-ink">{row.bank_summary}</p>
          <p className="text-xs text-ink-muted">{row.request_count} completed job(s)</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Net Payout',
      align: 'right',
      render: (row) => (
        <span className="text-sm font-bold text-ink tabular-nums">
          {formatNgn(row.amount_ngn)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
  ];

  const grossEarnings = earningsWorkspace?.grossServiceValueNgn ?? summary.completedEarningsNgn;
  const commissionDeductions =
    earningsWorkspace?.commissionDeductionsNgn ??
    Math.round(grossEarnings * (monetizationConfig.commission.default_rate_percent / 100));
  const netEarnings =
    earningsWorkspace?.netSettledEarningsNgn ?? Math.max(0, grossEarnings - commissionDeductions);
  const pendingSettlement =
    earningsWorkspace?.pendingSettlementNgn ?? summary.pendingSettlementNgn;
  const commissionRate =
    earningsWorkspace?.defaultCommissionRate ?? monetizationConfig.commission.default_rate_percent;

  return (
    <ArtisanDashboardLayout
      title="Earnings &amp; Monetization"
      subtitle="Settlements, transparent commission breakdown, boosts, and subscription tiers"
      headerActions={
        <Button
          size="sm"
          leftIcon={<SparklesIcon size={14} />}
          onClick={() => {
            setPromoError('');
            setShowPromoModal(true);
          }}
        >
          Boost Directory Visibility
        </Button>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading provider earnings &amp; monetization…" />
      ) : (
        <div className="space-y-6">
          {notice && (
            <Alert variant="info" onClose={() => setNotice(null)}>
              {notice}
            </Alert>
          )}

          <Tabs
            variant="segmented"
            value={activeTab}
            onChange={(val) => setActiveTab(val as any)}
            items={[
              {
                value: 'earnings',
                label: 'Earnings & Payouts',
                count: earningsWorkspace?.completedJobsCount,
              },
              {
                value: 'promotions',
                label: 'Directory Boosts & Spotlight',
                count: promotions.length,
              },
              {
                value: 'subscription',
                label: 'Provider Subscription',
              },
            ]}
          />

          {/* TAB 1: EARNINGS & PAYOUTS */}
          {activeTab === 'earnings' && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Gross Service Volume"
                  value={formatNgn(grossEarnings)}
                  helper="Total agreed value of completed jobs"
                  icon={<ReceiptIcon size={20} />}
                />
                <StatCard
                  label="Platform Commission (5%)"
                  value={formatNgn(commissionDeductions)}
                  helper={`Deducted only upon verified completion`}
                  icon={<TagIcon size={20} />}
                />
                <StatCard
                  label="Net Settled Earnings"
                  value={formatNgn(netEarnings)}
                  helper="Transferred directly to your bank"
                  icon={<BanknoteIcon size={20} />}
                />
                <StatCard
                  label="Pending Settlement"
                  value={formatNgn(pendingSettlement)}
                  helper="In current payout verification cycle"
                  icon={<CheckCircleIcon size={20} />}
                />
              </div>

              {/* Commission Transparency Explanation */}
              <Card padding="md" className="border-brand-border bg-brand-light/30 space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheckIcon size={16} className="text-brand shrink-0" />
                  <p className="font-semibold text-ink">
                    HandyNG Fair Commission Policy ({commissionRate}% Standard Rate)
                  </p>
                </div>
                <p className="text-ink-secondary leading-relaxed">
                  HandyNG charges a fair platform commission of only{' '}
                  <strong className="text-ink font-semibold">{commissionRate}%</strong> on mutually
                  agreed and successfully delivered jobs. No deductions are ever made on draft
                  quotations, pending negotiations, or cancelled orders. When a customer pays, your
                  net payout of{' '}
                  <strong className="text-ink font-semibold">
                    {100 - commissionRate}%
                  </strong>{' '}
                  is securely protected until completion.
                </p>
              </Card>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-6">
                {/* Bank Account Setup */}
                <Card padding="lg" className="space-y-4">
                  <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                    <div>
                      <h2 className="text-base font-semibold text-ink">Payout Bank Account</h2>
                      <p className="text-xs text-ink-muted">
                        Verified Nigerian bank account for direct job settlements.
                      </p>
                    </div>
                    <StatusBadge status={summary.payoutAccount.verification_status} size="sm" />
                  </div>

                  {formError && (
                    <Alert variant="error" onClose={() => setFormError(null)}>
                      {formError}
                    </Alert>
                  )}

                  <form onSubmit={handleSaveBank} className="space-y-4">
                    <Select
                      label="Bank Name"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                    >
                      {NIGERIAN_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </Select>

                    <Input
                      label="10-Digit NUBAN Account Number"
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                    />

                    <Input
                      label="Account Name"
                      type="text"
                      required
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                    />

                    <Button type="submit" fullWidth loading={savingBank}>
                      Save Payout Account
                    </Button>
                  </form>
                </Card>

                {/* Payout History */}
                <Card padding="md" className="space-y-4">
                  <div className="border-b border-line pb-3">
                    <h2 className="text-base font-semibold text-ink">Payout History</h2>
                    <p className="text-xs text-ink-muted">
                      Scheduled and completed bank transfers for your services.
                    </p>
                  </div>

                  <DataTable
                    columns={columns}
                    data={summary.payouts}
                    rowKey={(row) => row.id}
                    emptyTitle="No payouts yet"
                    emptyDescription="Completed jobs settled via HandyNG will appear here."
                    mobileRender={(row) => (
                      <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-ink">
                            {row.reference}
                          </span>
                          <StatusBadge status={row.status} size="sm" />
                        </div>
                        <p className="text-xs text-ink-secondary">{row.period_label}</p>
                        <div className="flex items-center justify-between text-xs pt-1 border-t border-line">
                          <span className="text-ink-muted">{row.bank_summary}</span>
                          <span className="font-bold text-ink tabular-nums">
                            {formatNgn(row.amount_ngn)}
                          </span>
                        </div>
                      </div>
                    )}
                  />
                </Card>
              </div>
            </div>
          )}

          {/* TAB 2: PROMOTIONS & DIRECTORY BOOSTS */}
          {activeTab === 'promotions' && (
            <div className="space-y-6">
              {/* Promotion Package Tiers */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {promoPackages.map((pkg) => (
                  <Card key={pkg.id} padding="md" className="flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="primary" size="sm" icon={<SparklesIcon size={12} />}>
                          {pkg.duration_days} Days
                        </Badge>
                        <span className="text-xs font-medium text-ink-muted">Directory Boost</span>
                      </div>
                      <h3 className="text-base font-bold text-ink">{pkg.name}</h3>
                      <p className="text-2xl font-extrabold text-brand tabular-nums">
                        {formatNgn(pkg.price_ngn)}
                      </p>
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {pkg.description}
                      </p>
                      <div className="rounded-xl border border-line bg-canvas p-2.5 text-[11px] text-ink-secondary">
                        <span className="font-medium text-ink">Placement:</span> {pkg.placement_label}
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setSelectedPromoPkgId(pkg.id);
                        setPromoError('');
                        setShowPromoModal(true);
                      }}
                    >
                      Request {pkg.name}
                    </Button>
                  </Card>
                ))}
              </div>

              {/* Active & Past Promotions List */}
              <Card padding="md" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-ink">My Directory Promotions</h2>
                    <p className="text-xs text-ink-muted">
                      Featured placements give your profile or services a Promoted badge.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leftIcon={<SparklesIcon size={14} />}
                    onClick={() => {
                      setPromoError('');
                      setShowPromoModal(true);
                    }}
                  >
                    New Promotion
                  </Button>
                </div>

                {promotions.length === 0 ? (
                  <div className="py-8 text-center text-xs text-ink-secondary space-y-2">
                    <p>You have no active directory promotions.</p>
                    <p className="text-ink-muted">
                      Promote your verified services to appear near the top of Jalingo and regional search results.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {promotions.map((p) => (
                      <div
                        key={p.id}
                        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-line bg-canvas p-4 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-ink">{p.package_name}</p>
                            <StatusBadge status={p.status} size="sm" />
                            <Badge variant={p.payment_status === 'paid' ? 'primary' : 'warning'} size="sm">
                              {p.payment_status.replace(/_/g, ' ')}
                            </Badge>
                          </div>
                          <p className="text-ink-secondary">
                            Location: {p.target_location} &middot; Placement: {p.placement_label}
                          </p>
                          <p className="text-ink-muted">
                            Started: {new Date(p.starts_at).toLocaleDateString('en-NG')} &middot; Ends:{' '}
                            {new Date(p.ends_at).toLocaleDateString('en-NG')}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-ink tabular-nums">
                            {formatNgn(p.amount_ngn)}
                          </p>
                          <p className="text-[11px] text-ink-muted">{p.payment_reference ?? 'Gateway'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* TAB 3: PROVIDER SUBSCRIPTION PLANS */}
          {activeTab === 'subscription' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                {/* Permanent Free Plan */}
                <Card padding="lg" className="border-line bg-surface space-y-4">
                  <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                    <div>
                      <Badge variant="primary" size="sm">
                        Standard Account Tier
                      </Badge>
                      <h3 className="mt-1 text-lg font-bold text-ink">Free Plan</h3>
                      <p className="text-xs text-brand font-medium">Permanently Available</p>
                    </div>
                    <span className="text-2xl font-extrabold text-ink tabular-nums">₦0</span>
                  </div>

                  <p className="text-xs text-ink-secondary leading-relaxed">
                    Essential marketplace tools at zero recurring cost. All artisans can register,
                    publish services, chat with customers, and negotiate quotations freely.
                  </p>

                  <ul className="space-y-2 text-xs text-ink-secondary border-t border-line pt-3">
                    <li className="flex items-start gap-2">
                      <CheckCircleIcon size={14} className="mt-0.5 text-brand shrink-0" />
                      <span>Receive unlimited incoming customer requests</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircleIcon size={14} className="mt-0.5 text-brand shrink-0" />
                      <span>Negotiate quotations, prices, and work specifications</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircleIcon size={14} className="mt-0.5 text-brand shrink-0" />
                      <span>Eligible for verified Admin ID Verification badge</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircleIcon size={14} className="mt-0.5 text-brand shrink-0" />
                      <span>Standard 5% commission applies on completed jobs</span>
                    </li>
                  </ul>

                  <div className="pt-2">
                    <div className="rounded-xl border border-line bg-canvas p-3 text-center text-xs font-semibold text-brand">
                      ✓ Active on Your Account
                    </div>
                  </div>
                </Card>

                {/* Optional Provider Pro Tier */}
                <Card
                  padding="lg"
                  className="border-brand-border bg-brand-light/30 space-y-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-brand-border pb-3">
                    <div>
                      <Badge variant="primary" size="sm" icon={<SparklesIcon size={12} />}>
                        Optional Upgrade
                      </Badge>
                      <h3 className="mt-1 text-lg font-bold text-ink">Provider Pro</h3>
                      <p className="text-xs text-brand font-medium">For Active Tradespeople</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-extrabold text-brand tabular-nums">₦3,500</span>
                      <span className="text-xs text-ink-muted"> / month</span>
                    </div>
                  </div>

                  <p className="text-xs text-ink-secondary leading-relaxed">
                    Expanded portfolio showcase, detailed financial statements, and 20% discount
                    credit on Featured directory promotions.
                  </p>

                  <ul className="space-y-2 text-xs text-ink-secondary border-t border-brand-border pt-3">
                    <li className="flex items-start gap-2">
                      <CheckCircleIcon size={14} className="mt-0.5 text-brand shrink-0" />
                      <span>Up to 20 portfolio showcase photos &amp; extended coverage</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircleIcon size={14} className="mt-0.5 text-brand shrink-0" />
                      <span>20% discount credit on Directory Spotlight boosts</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircleIcon size={14} className="mt-0.5 text-brand shrink-0" />
                      <span>Downloadable monthly bookkeeping &amp; tax statements</span>
                    </li>
                    <li className="flex items-start gap-2 text-ink-muted">
                      <span>* Note: Standard 5% commission still applies per completed job</span>
                    </li>
                  </ul>

                  <div className="pt-2">
                    <Button
                      type="button"
                      fullWidth
                      onClick={() => {
                        setSubError('');
                        setShowSubModal(true);
                      }}
                    >
                      {currentSubscription?.plan_id === 'artisan_pro'
                        ? 'Manage Pro Subscription'
                        : 'Upgrade to Provider Pro (₦3,500/mo)'}
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* Promotion Request Modal */}
          {showPromoModal && (
            <Modal
              open={showPromoModal}
              onClose={() => setShowPromoModal(false)}
              title="Request Directory Promotion"
              description="Boost your visibility in search results across Jalingo & Taraba State."
              size="md"
            >
              <form onSubmit={handleSubmitPromotion} className="space-y-4">
                {promoError && <Alert variant="error">{promoError}</Alert>}

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-ink">Choose Boost Duration</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {promoPackages.map((pkg) => {
                      const active = selectedPromoPkgId === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedPromoPkgId(pkg.id)}
                          className={`rounded-xl border p-2.5 text-left transition-colors ${
                            active
                              ? 'border-brand bg-brand-light text-brand'
                              : 'border-line bg-canvas hover:border-brand-border'
                          }`}
                        >
                          <p className="text-xs font-bold text-ink">{pkg.duration_days} Days</p>
                          <p className="mt-0.5 text-sm font-extrabold text-brand tabular-nums">
                            {formatNgn(pkg.price_ngn)}
                          </p>
                          <p className="text-[10px] text-ink-secondary">{pkg.placement_label}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Input
                  label="Target Location"
                  value={promoLocation}
                  onChange={(e) => setPromoLocation(e.target.value)}
                  placeholder="e.g. Jalingo & Taraba State"
                  required
                />

                {/* Promo Code Input */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-ink">Promo Code (Optional)</label>
                  <div className="flex gap-2">
                    <Input
                      value={promoCoupon}
                      onChange={(e) => setPromoCoupon(e.target.value)}
                      placeholder="e.g. TARABA10"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={<TagIcon size={14} />}
                      onClick={handleApplyPromoCoupon}
                    >
                      Apply
                    </Button>
                  </div>
                  {promoCouponFeedback && (
                    <p
                      className={`text-xs ${
                        promoCouponFeedback.ok ? 'text-status-success' : 'text-status-error'
                      }`}
                    >
                      {promoCouponFeedback.text}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-line bg-canvas p-3 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Boost Package Fee</span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatNgn(currentPromoPkg.price_ngn)}
                    </span>
                  </div>
                  {promoDiscountCalc.valid && (
                    <div className="flex justify-between text-status-success">
                      <span>Promo Discount ({appliedPromoCoupon})</span>
                      <span className="tabular-nums">-{formatNgn(promoDiscountCalc.discountNgn)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-line pt-1 text-sm font-bold text-ink">
                    <span>Total Payable</span>
                    <span className="text-brand tabular-nums">{formatNgn(payablePromoNgn)}</span>
                  </div>
                </div>

                {/* Payment method */}
                <div className="space-y-2 text-xs">
                  <p className="font-medium text-ink">Payment Method</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPromoMethod('bank_transfer')}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 font-medium ${
                        promoMethod === 'bank_transfer'
                          ? 'border-brand bg-brand-subtle text-brand'
                          : 'border-line bg-surface text-ink'
                      }`}
                    >
                      <BanknoteIcon size={15} />
                      <span>Bank Transfer</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPromoMethod('card')}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 font-medium ${
                        promoMethod === 'card'
                          ? 'border-brand bg-brand-subtle text-brand'
                          : 'border-line bg-surface text-ink'
                      }`}
                    >
                      <CreditCardIcon size={15} />
                      <span>Card / USSD</span>
                    </button>
                  </div>

                  {promoMethod === 'bank_transfer' ? (
                    <div className="rounded-xl border border-line bg-canvas p-3 space-y-2">
                      <p className="font-semibold text-ink">HandyNG Settlement Account</p>
                      <p className="text-ink-secondary">
                        Bank: <span className="font-medium text-ink">Zenith Bank</span> · Acct:{' '}
                        <span className="font-mono font-semibold text-ink">1017482910</span> · Name:{' '}
                        <span className="font-medium text-ink">HandyNG Services Ltd</span>
                      </p>
                      <Input
                        label="Transfer Reference / Receipt No."
                        required
                        value={promoTransferRef}
                        onChange={(e) => setPromoTransferRef(e.target.value)}
                        placeholder="e.g. ZB-PROMO-9481"
                      />
                    </div>
                  ) : (
                    <p className="text-ink-secondary">
                      Creates a pending gateway invoice. Live card settlement will be verified by the admin team.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-line pt-3">
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowPromoModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" loading={submittingPromo}>
                    Submit Request ({formatNgn(payablePromoNgn)})
                  </Button>
                </div>
              </form>
            </Modal>
          )}

          {/* Provider Pro Upgrade Modal */}
          {showSubModal && (
            <Modal
              open={showSubModal}
              onClose={() => setShowSubModal(false)}
              title="Provider Pro Subscription"
              description="Subscribe to Provider Pro for expanded portfolio showcase and promotion credits."
              size="md"
            >
              <form onSubmit={handleSubmitSubscription} className="space-y-4">
                {subError && <Alert variant="error">{subError}</Alert>}

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSubCycle('monthly')}
                    className={`rounded-xl border p-3 text-left ${
                      subCycle === 'monthly'
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-line bg-canvas text-ink'
                    }`}
                  >
                    <p className="font-bold">Monthly Plan</p>
                    <p className="mt-1 text-base font-extrabold tabular-nums">₦3,500</p>
                    <p className="text-[11px] text-ink-muted">Per month</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubCycle('annual')}
                    className={`rounded-xl border p-3 text-left ${
                      subCycle === 'annual'
                        ? 'border-brand bg-brand-light text-brand'
                        : 'border-line bg-canvas text-ink'
                    }`}
                  >
                    <p className="font-bold">Annual (Save 17%)</p>
                    <p className="mt-1 text-base font-extrabold tabular-nums">₦35,000</p>
                    <p className="text-[11px] text-ink-muted">Per year</p>
                  </button>
                </div>

                <div className="rounded-xl border border-line bg-canvas p-3 space-y-2 text-xs">
                  <p className="font-semibold text-ink">Transfer to HandyNG Zenith Bank Account</p>
                  <p className="text-ink-secondary">
                    Zenith Bank · Acct: <span className="font-mono font-semibold text-ink">1017482910</span>
                  </p>
                  <Input
                    label="Bank Transfer Reference"
                    required
                    value={subTransferRef}
                    onChange={(e) => setSubTransferRef(e.target.value)}
                    placeholder="e.g. ZB-PRO-SUB-410"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-line pt-3">
                  <Button type="button" variant="outline" size="sm" onClick={() => setShowSubModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" loading={submittingSub}>
                    Confirm Subscription ({formatNgn(subCycle === 'monthly' ? 3500 : 35000)})
                  </Button>
                </div>
              </form>
            </Modal>
          )}
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
