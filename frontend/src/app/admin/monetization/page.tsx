'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  Select,
  Tabs,
  Textarea,
  formatNgn,
} from '@/components/ui';
import { CheckCircleIcon, PlusIcon } from '@/components/ui/Icons';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  DEFAULT_MONETIZATION_CONFIG,
  fetchMonetizationConfig,
  PAYMENT_PURPOSE_LABELS,
  updateMonetizationConfig,
} from '@/services/monetization';
import type { MonetizationConfig, PaymentPurpose, PromoDiscountConfig } from '@/types/marketplace';

const SETTINGS_TABS = [
  { value: 'artisan_plans', label: 'Artisan Plans & Trial' },
  { value: 'promotions', label: 'Artisan Promotions' },
  { value: 'jobs', label: 'Employer Job Fees' },
  { value: 'job_seekers', label: 'Job-Seeker Boosts' },
  { value: 'ads', label: 'Business Ads' },
  { value: 'discounts', label: 'Promo Codes' },
  { value: 'gateway', label: 'Gateway & Bank' },
];

export default function AdminMonetizationSettingsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_manage_monetization_settings',
  });
  const token = useAuthToken();

  const [config, setConfig] = useState<MonetizationConfig>(DEFAULT_MONETIZATION_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('artisan_plans');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // New promo code inputs
  const [newCode, setNewCode] = useState('');
  const [newCodeLabel, setNewCodeLabel] = useState('');
  const [newCodeType, setNewCodeType] = useState<'percent' | 'fixed'>('percent');
  const [newCodeValue, setNewCodeValue] = useState('10');
  const [newCodeValidTo, setNewCodeValidTo] = useState('2026-12-31');

  useEffect(() => {
    if (!authorized) return;
    let active = true;
    setLoading(true);
    fetchMonetizationConfig()
      .then((res) => {
        if (active) setConfig(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authorized]);

  async function saveAll(nextConfig: MonetizationConfig = config) {
    if (!token) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const res = await updateMonetizationConfig(token, nextConfig);
      setConfig(res.config);
      setNotice(`${res.message} Change logged to Audit Logs.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save monetization settings.');
    } finally {
      setSaving(false);
    }
  }

  function handleAddPromoCode(e: FormEvent) {
    e.preventDefault();
    const code = newCode.trim().toUpperCase();
    const value = Math.max(1, Number(newCodeValue) || 0);
    if (!code) return;

    const created: PromoDiscountConfig = {
      id: `disc-${Date.now()}`,
      code,
      label: newCodeLabel.trim() || `${code} Promotional Discount`,
      discount_type: newCodeType,
      value,
      valid_from: new Date().toISOString().slice(0, 10),
      valid_to: newCodeValidTo || '2026-12-31',
      max_uses: 250,
      used_count: 0,
      applies_to: [
        'provider_subscription',
        'featured_promotion',
        'job_publication',
        'featured_job',
        'job_seeker_visibility',
        'business_advertising',
      ],
      active: true,
    };

    setConfig((prev) => ({
      ...prev,
      discounts: [created, ...prev.discounts],
    }));
    setNewCode('');
    setNewCodeLabel('');
    setNewCodeValue('10');
  }

  function togglePromoPurpose(discountId: string, purpose: PaymentPurpose) {
    setConfig((prev) => ({
      ...prev,
      discounts: prev.discounts.map((d) => {
        if (d.id !== discountId) return d;
        const exists = d.applies_to.includes(purpose);
        return {
          ...d,
          applies_to: exists
            ? d.applies_to.filter((p) => p !== purpose)
            : [...d.applies_to, purpose],
        };
      }),
    }));
  }

  return (
    <AdminDashboardLayout
      title="Monetization & Pricing Centre"
      subtitle="Super Admin configuration for artisan plans, trials, promotions, employer vacancies, seeker boosts, business ads & gateways"
      headerActions={
        <Button
          type="button"
          size="sm"
          loading={saving}
          leftIcon={<CheckCircleIcon size={14} />}
          onClick={() => void saveAll(config)}
        >
          Save All Changes
        </Button>
      }
    >
      {!authorized || loading ? (
        <LoadingState label="Loading monetization configuration…" />
      ) : (
        <div className="space-y-6">
          {notice && (
            <Alert variant="success" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}
          {error && (
            <Alert variant="error" onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          <Tabs variant="segmented" items={SETTINGS_TABS} value={tab} onChange={setTab} />

          {/* 1. Artisan Plans & Trial Rules */}
          {tab === 'artisan_plans' && (
            <div className="space-y-5">
              <Card padding="md" className="space-y-4">
                <div className="border-b border-line pb-3">
                  <h2 className="text-base font-semibold text-ink">
                    New Provider Trial &amp; Expiry Visibility Rules
                  </h2>
                  <p className="text-xs text-ink-muted">
                    HandyNG charges 0% commission on customer-to-artisan jobs. Artisan access runs on
                    trials and monthly subscriptions.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Trial Duration (Days)"
                    type="number"
                    min={1}
                    max={90}
                    value={String(config.rules.trial_duration_days)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        rules: {
                          ...prev.rules,
                          trial_duration_days: Math.max(1, Number(e.target.value) || 30),
                        },
                      }))
                    }
                  />
                  <Input
                    label="Pre-Expiry Warning (Days)"
                    type="number"
                    min={1}
                    max={30}
                    value={String(config.rules.pre_expiry_warning_days)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        rules: {
                          ...prev.rules,
                          pre_expiry_warning_days: Math.max(1, Number(e.target.value) || 5),
                        },
                      }))
                    }
                  />
                  <div className="space-y-2 pt-1 text-xs font-medium text-ink">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.rules.trial_enabled}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            rules: { ...prev.rules, trial_enabled: e.target.checked },
                          }))
                        }
                      />
                      <span>Enable New Provider Trial</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.rules.hide_expired_artisan_listings}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            rules: {
                              ...prev.rules,
                              hide_expired_artisan_listings: e.target.checked,
                            },
                          }))
                        }
                      />
                      <span>Hide Expired Listings (Preserve Account Data)</span>
                    </label>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {config.subscription_plans.map((plan, index) => (
                  <Card key={plan.id} padding="md" className="space-y-3">
                    <div className="flex items-center justify-between border-b border-line pb-2.5">
                      <Badge variant={plan.is_trial ? 'info' : 'primary'} size="sm">
                        {plan.id.toUpperCase()} · {plan.visibility_level.toUpperCase()}
                      </Badge>
                      <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={plan.active}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              subscription_plans: prev.subscription_plans.map((item, i) =>
                                i === index ? { ...item, active: e.target.checked } : item
                              ),
                            }))
                          }
                        />
                        Active
                      </label>
                    </div>
                    <Input
                      label="Plan Name"
                      value={plan.name}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          subscription_plans: prev.subscription_plans.map((item, i) =>
                            i === index ? { ...item, name: e.target.value } : item
                          ),
                        }))
                      }
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Monthly (₦)"
                        type="number"
                        min={0}
                        disabled={plan.is_trial}
                        value={String(plan.monthly_price_ngn)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            subscription_plans: prev.subscription_plans.map((item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    monthly_price_ngn: Math.max(0, Number(e.target.value) || 0),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Annual (₦)"
                        type="number"
                        min={0}
                        disabled={plan.is_trial}
                        value={String(plan.annual_price_ngn)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            subscription_plans: prev.subscription_plans.map((item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    annual_price_ngn: Math.max(0, Number(e.target.value) || 0),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                    </div>
                    <Textarea
                      label="Tagline"
                      rows={2}
                      value={plan.tagline}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          subscription_plans: prev.subscription_plans.map((item, i) =>
                            i === index ? { ...item, tagline: e.target.value } : item
                          ),
                        }))
                      }
                    />
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 2. Artisan Promotions */}
          {tab === 'promotions' && (
            <div className="space-y-4">
              <Card padding="md" className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    Require Verified ID for Paid Promotions
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Promoted listings show transparent Sponsored/Promoted labels without outcome
                    guarantees.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={config.rules.require_verified_for_featured}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        rules: { ...prev.rules, require_verified_for_featured: e.target.checked },
                      }))
                    }
                  />
                  Require Verification
                </label>
              </Card>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {config.featured_promotions.map((promo, index) => (
                  <Card key={promo.id} padding="md" className="space-y-3">
                    <div className="flex items-center justify-between border-b border-line pb-2.5">
                      <Badge variant="neutral" size="sm">
                        {promo.promo_type.replace(/_/g, ' ')}
                      </Badge>
                      <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={promo.active}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              featured_promotions: prev.featured_promotions.map((item, i) =>
                                i === index ? { ...item, active: e.target.checked } : item
                              ),
                            }))
                          }
                        />
                        Active
                      </label>
                    </div>
                    <Input
                      label="Package Name"
                      value={promo.name}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          featured_promotions: prev.featured_promotions.map((item, i) =>
                            i === index ? { ...item, name: e.target.value } : item
                          ),
                        }))
                      }
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Price (₦)"
                        type="number"
                        min={0}
                        value={String(promo.price_ngn)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            featured_promotions: prev.featured_promotions.map((item, i) =>
                              i === index
                                ? { ...item, price_ngn: Math.max(0, Number(e.target.value) || 0) }
                                : item
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Duration (Days)"
                        type="number"
                        min={1}
                        value={String(promo.duration_days)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            featured_promotions: prev.featured_promotions.map((item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    duration_days: Math.max(1, Number(e.target.value) || 1),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 3. Employer Job Packages */}
          {tab === 'jobs' && (
            <div className="space-y-4">
              <Alert variant="info">
                Dual-Gate Policy: Employer vacancies are never published until BOTH payment is
                confirmed AND admin content review approves the job listing.
              </Alert>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {config.job_packages.map((pkg, index) => (
                  <Card key={pkg.id} padding="md" className="space-y-3">
                    <div className="flex items-center justify-between border-b border-line pb-2.5">
                      <div className="flex items-center gap-2">
                        <Badge variant={pkg.is_featured ? 'featured' : 'neutral'} size="sm">
                          {pkg.id.toUpperCase()}
                        </Badge>
                        <span className="text-sm font-semibold text-ink">{pkg.name}</span>
                      </div>
                      <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={pkg.active}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              job_packages: prev.job_packages.map((item, i) =>
                                i === index ? { ...item, active: e.target.checked } : item
                              ),
                            }))
                          }
                        />
                        Active
                      </label>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        label="Package Name"
                        value={pkg.name}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            job_packages: prev.job_packages.map((item, i) =>
                              i === index ? { ...item, name: e.target.value } : item
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Price (₦)"
                        type="number"
                        min={0}
                        value={String(pkg.price_ngn)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            job_packages: prev.job_packages.map((item, i) =>
                              i === index
                                ? { ...item, price_ngn: Math.max(0, Number(e.target.value) || 0) }
                                : item
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Duration (Days)"
                        type="number"
                        min={1}
                        value={String(pkg.duration_days)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            job_packages: prev.job_packages.map((item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    duration_days: Math.max(1, Number(e.target.value) || 1),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                      <div className="flex items-end pb-2">
                        <label className="flex items-center gap-2 text-xs font-medium text-ink">
                          <input
                            type="checkbox"
                            checked={pkg.is_featured}
                            onChange={(e) =>
                              setConfig((prev) => ({
                                ...prev,
                                job_packages: prev.job_packages.map((item, i) =>
                                  i === index ? { ...item, is_featured: e.target.checked } : item
                                ),
                              }))
                            }
                          />
                          Featured Placement Boost
                        </label>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 4. Job-Seeker Visibility Packages */}
          {tab === 'job_seekers' && (
            <div className="space-y-4">
              <Alert variant="info">
                Core vacancy browsing and direct employer contact remain 100% free for all job
                seekers. Optional Featured Candidate boosts never imply guaranteed jobs.
              </Alert>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {config.job_seeker_packages.map((pkg, index) => (
                  <Card key={pkg.id} padding="md" className="space-y-3">
                    <div className="flex items-center justify-between border-b border-line pb-2.5">
                      <Badge variant={pkg.visibility_level === 'featured' ? 'featured' : 'neutral'} size="sm">
                        {pkg.visibility_level.toUpperCase()}
                      </Badge>
                      <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={pkg.active}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              job_seeker_packages: prev.job_seeker_packages.map((item, i) =>
                                i === index ? { ...item, active: e.target.checked } : item
                              ),
                            }))
                          }
                        />
                        Active
                      </label>
                    </div>
                    <Input
                      label="Package Name"
                      value={pkg.name}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          job_seeker_packages: prev.job_seeker_packages.map((item, i) =>
                            i === index ? { ...item, name: e.target.value } : item
                          ),
                        }))
                      }
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Price (₦)"
                        type="number"
                        min={0}
                        disabled={pkg.id === 'js_standard_free'}
                        value={String(pkg.price_ngn)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            job_seeker_packages: prev.job_seeker_packages.map((item, i) =>
                              i === index
                                ? { ...item, price_ngn: Math.max(0, Number(e.target.value) || 0) }
                                : item
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Duration (Days)"
                        type="number"
                        min={1}
                        value={String(pkg.duration_days)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            job_seeker_packages: prev.job_seeker_packages.map((item, i) =>
                              i === index
                                ? {
                                    ...item,
                                    duration_days: Math.max(1, Number(e.target.value) || 1),
                                  }
                                : item
                            ),
                          }))
                        }
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 5. Business Advertising Packages */}
          {tab === 'ads' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {config.ad_packages.map((pkg, index) => (
                <Card key={pkg.id} padding="md" className="space-y-3">
                  <div className="flex items-center justify-between border-b border-line pb-2.5">
                    <Badge variant="primary" size="sm">
                      Rank #{pkg.visibility_rank} · {pkg.visibility_tier}
                    </Badge>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                      <input
                        type="checkbox"
                        checked={pkg.active}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            ad_packages: prev.ad_packages.map((item, i) =>
                              i === index ? { ...item, active: e.target.checked } : item
                            ),
                          }))
                        }
                      />
                      Active
                    </label>
                  </div>
                  <Input
                    label="Plan Name"
                    value={pkg.name}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        ad_packages: prev.ad_packages.map((item, i) =>
                          i === index ? { ...item, name: e.target.value } : item
                        ),
                      }))
                    }
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Price (₦)"
                      type="number"
                      min={0}
                      value={String(pkg.price_ngn)}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ad_packages: prev.ad_packages.map((item, i) =>
                            i === index
                              ? { ...item, price_ngn: Math.max(0, Number(e.target.value) || 0) }
                              : item
                          ),
                        }))
                      }
                    />
                    <Input
                      label="Post Limit"
                      type="number"
                      min={1}
                      value={String(pkg.post_limit)}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          ad_packages: prev.ad_packages.map((item, i) =>
                            i === index
                              ? { ...item, post_limit: Math.max(1, Number(e.target.value) || 1) }
                              : item
                          ),
                        }))
                      }
                    />
                  </div>
                  <Input
                    label="Duration (Days)"
                    type="number"
                    min={1}
                    value={String(pkg.duration_days)}
                    onChange={(e) => {
                      const days = Math.max(1, Number(e.target.value) || 1);
                      setConfig((prev) => ({
                        ...prev,
                        ad_packages: prev.ad_packages.map((item, i) =>
                          i === index
                            ? { ...item, duration_days: days, duration_label: `${days} days` }
                            : item
                        ),
                      }));
                    }}
                  />
                </Card>
              ))}
            </div>
          )}

          {/* 6. Promo Codes */}
          {tab === 'discounts' && (
            <div className="space-y-4">
              <Card padding="md" className="space-y-3">
                <h3 className="text-sm font-semibold text-ink">Create Promotional Discount Code</h3>
                <form
                  onSubmit={handleAddPromoCode}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end"
                >
                  <Input
                    label="Promo Code"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="e.g. JALINGO15"
                    required
                  />
                  <Input
                    label="Label"
                    value={newCodeLabel}
                    onChange={(e) => setNewCodeLabel(e.target.value)}
                    placeholder="15% Launch Campaign"
                  />
                  <Select
                    label="Type"
                    value={newCodeType}
                    onChange={(e) => setNewCodeType(e.target.value as 'percent' | 'fixed')}
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₦)</option>
                  </Select>
                  <Input
                    label={newCodeType === 'percent' ? 'Percent (%)' : 'Amount (₦)'}
                    type="number"
                    min={1}
                    value={newCodeValue}
                    onChange={(e) => setNewCodeValue(e.target.value)}
                    required
                  />
                  <div className="flex gap-2">
                    <Input
                      label="Valid Until"
                      type="date"
                      value={newCodeValidTo}
                      onChange={(e) => setNewCodeValidTo(e.target.value)}
                    />
                    <Button type="submit" size="sm" leftIcon={<PlusIcon size={14} />}>
                      Add
                    </Button>
                  </div>
                </form>
              </Card>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {config.discounts.map((disc) => (
                  <Card key={disc.id} padding="md" className="space-y-3">
                    <div className="flex items-center justify-between border-b border-line pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-brand-subtle px-2.5 py-1 font-mono text-xs font-bold text-brand">
                          {disc.code}
                        </span>
                        <span className="text-xs font-semibold text-ink tabular-nums">
                          {disc.discount_type === 'percent'
                            ? `${disc.value}% off`
                            : `${formatNgn(disc.value)} off`}
                        </span>
                      </div>
                      <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={disc.active}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              discounts: prev.discounts.map((d) =>
                                d.id === disc.id ? { ...d, active: e.target.checked } : d
                              ),
                            }))
                          }
                        />
                        Active
                      </label>
                    </div>
                    <p className="text-xs text-ink-secondary">{disc.label}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(Object.keys(PAYMENT_PURPOSE_LABELS) as PaymentPurpose[]).map((purpose) => {
                        const checked = disc.applies_to.includes(purpose);
                        return (
                          <button
                            key={purpose}
                            type="button"
                            onClick={() => togglePromoPurpose(disc.id, purpose)}
                            className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
                              checked
                                ? 'border-brand bg-brand-subtle text-brand'
                                : 'border-line bg-canvas text-ink-muted'
                            }`}
                          >
                            {PAYMENT_PURPOSE_LABELS[purpose]}
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 7. Gateway & Manual Bank Account Settings */}
          {tab === 'gateway' && (
            <Card padding="lg" className="max-w-3xl space-y-5">
              <div className="border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">
                  Platform Payment Gateways &amp; Bank Details
                </h2>
                <p className="text-xs text-ink-muted">
                  Applies strictly to platform fees (subscriptions, promotions, vacancies, seeker
                  boosts, and ads). HandyNG never collects customer-to-artisan job payments.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Online Gateway Label"
                  value={config.gateway.gateway_provider_label}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      gateway: { ...prev.gateway, gateway_provider_label: e.target.value },
                    }))
                  }
                />
                <Select
                  label="Refund Policy"
                  value={config.gateway.refund_policy}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      gateway: {
                        ...prev.gateway,
                        refund_policy: e.target.value as 'proportional' | 'full_or_credit',
                      },
                    }))
                  }
                >
                  <option value="proportional">Proportional refund adjustment</option>
                  <option value="full_or_credit">Full refund or account credit</option>
                </Select>
                <Input
                  label="Manual Transfer Bank Name"
                  value={config.gateway.manual_bank_name}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      gateway: { ...prev.gateway, manual_bank_name: e.target.value },
                    }))
                  }
                />
                <Input
                  label="Manual Account Number"
                  value={config.gateway.manual_account_number}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      gateway: { ...prev.gateway, manual_account_number: e.target.value },
                    }))
                  }
                />
                <Input
                  label="Manual Account Name"
                  value={config.gateway.manual_account_name}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      gateway: { ...prev.gateway, manual_account_name: e.target.value },
                    }))
                  }
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="Gateway Fee (%)"
                    type="number"
                    step={0.1}
                    value={String(config.gateway.gateway_fee_percent)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        gateway: {
                          ...prev.gateway,
                          gateway_fee_percent: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                  />
                  <Input
                    label="Fixed Fee (₦)"
                    type="number"
                    value={String(config.gateway.gateway_fixed_fee_ngn)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        gateway: {
                          ...prev.gateway,
                          gateway_fixed_fee_ngn: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                  />
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </AdminDashboardLayout>
  );
}
