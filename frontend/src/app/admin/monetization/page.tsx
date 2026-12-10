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
import { CheckCircleIcon, PlusIcon, TrashIcon } from '@/components/ui/Icons';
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
  { value: 'commissions', label: 'Service Commissions' },
  { value: 'jobs', label: 'Job Packages' },
  { value: 'ads', label: 'Business Ads' },
  { value: 'subscriptions', label: 'Subscriptions' },
  { value: 'promotions', label: 'Featured Boosts' },
  { value: 'discounts', label: 'Promo Codes' },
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
  const [tab, setTab] = useState('commissions');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // New category override inputs
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryRate, setNewCategoryRate] = useState('5');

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

  function handleAddCategoryOverride(e: FormEvent) {
    e.preventDefault();
    const cat = newCategoryName.trim();
    const rate = Math.max(0, Math.min(30, Number(newCategoryRate) || 0));
    if (!cat) return;
    setConfig((prev) => ({
      ...prev,
      commission: {
        ...prev.commission,
        category_overrides: {
          ...prev.commission.category_overrides,
          [cat]: rate,
        },
      },
    }));
    setNewCategoryName('');
    setNewCategoryRate('5');
  }

  function handleRemoveCategoryOverride(key: string) {
    setConfig((prev) => {
      const nextOverrides = { ...prev.commission.category_overrides };
      delete nextOverrides[key];
      return {
        ...prev,
        commission: {
          ...prev.commission,
          category_overrides: nextOverrides,
        },
      };
    });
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
      applies_to: ['job_publication', 'featured_job', 'business_advertising', 'featured_promotion'],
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
      title="Monetization Settings"
      subtitle="Super Admin controls for service commissions, job packages, ad plans, subscriptions & promo codes"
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

          {/* 1. Service Commissions */}
          {tab === 'commissions' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card padding="md" className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Service Transaction Commission Rules
                    </h2>
                    <p className="text-xs text-ink-muted">
                      Applied strictly on mutually agreed &amp; paid service jobs
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.commission.active}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          commission: { ...prev.commission, active: e.target.checked },
                        }))
                      }
                      className="h-4 w-4 rounded border-line-strong text-brand"
                    />
                    <span>Active</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Default Rate (%)"
                    type="number"
                    min={0}
                    max={30}
                    step={0.5}
                    value={String(config.commission.default_rate_percent)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        commission: {
                          ...prev.commission,
                          default_rate_percent: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                  />
                  <Input
                    label="Minimum Commission (₦)"
                    type="number"
                    min={0}
                    value={String(config.commission.min_commission_ngn)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        commission: {
                          ...prev.commission,
                          min_commission_ngn: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                  />
                  <Input
                    label="Maximum Cap (₦)"
                    type="number"
                    min={0}
                    value={String(config.commission.max_commission_ngn ?? '')}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        commission: {
                          ...prev.commission,
                          max_commission_ngn: e.target.value
                            ? Math.max(0, Number(e.target.value))
                            : null,
                        },
                      }))
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Input
                    label="Gateway Fee (%)"
                    type="number"
                    min={0}
                    step={0.1}
                    value={String(config.commission.gateway_fee_percent)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        commission: {
                          ...prev.commission,
                          gateway_fee_percent: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                  />
                  <Input
                    label="Gateway Fixed Fee (₦)"
                    type="number"
                    min={0}
                    value={String(config.commission.gateway_fixed_fee_ngn)}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        commission: {
                          ...prev.commission,
                          gateway_fixed_fee_ngn: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                  />
                  <Select
                    label="Refund Commission Policy"
                    value={config.commission.refund_policy}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        commission: {
                          ...prev.commission,
                          refund_policy: e.target.value as 'proportional' | 'reverse_full_only',
                        },
                      }))
                    }
                  >
                    <option value="proportional">Proportional adjustment on partial refunds</option>
                    <option value="reverse_full_only">Reverse on full refunds only</option>
                  </Select>
                </div>
              </Card>

              <Card padding="md" className="lg:col-span-5 space-y-4">
                <div className="border-b border-line pb-3">
                  <h3 className="text-sm font-semibold text-ink">Category Rate Overrides</h3>
                  <p className="text-xs text-ink-muted">
                    Override default rate for specific trades
                  </p>
                </div>

                <form onSubmit={handleAddCategoryOverride} className="flex items-end gap-2">
                  <Input
                    label="Category Name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g. Carpentry"
                  />
                  <div className="w-24">
                    <Input
                      label="Rate %"
                      type="number"
                      min={0}
                      max={30}
                      step={0.5}
                      value={newCategoryRate}
                      onChange={(e) => setNewCategoryRate(e.target.value)}
                    />
                  </div>
                  <Button type="submit" size="sm" leftIcon={<PlusIcon size={14} />}>
                    Add
                  </Button>
                </form>

                <div className="divide-y divide-line">
                  {Object.entries(config.commission.category_overrides).map(([cat, rate]) => (
                    <div key={cat} className="flex items-center justify-between gap-2 py-2 text-xs">
                      <span className="font-medium text-ink">{cat}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={30}
                          step={0.5}
                          value={rate}
                          onChange={(e) =>
                            setConfig((prev) => ({
                              ...prev,
                              commission: {
                                ...prev.commission,
                                category_overrides: {
                                  ...prev.commission.category_overrides,
                                  [cat]: Math.max(0, Number(e.target.value) || 0),
                                },
                              },
                            }))
                          }
                          className="w-16 rounded-lg border border-line bg-canvas px-2 py-1 text-right font-semibold text-ink tabular-nums"
                        />
                        <span className="text-ink-muted">%</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCategoryOverride(cat)}
                          className="text-status-error hover:opacity-80 p-1"
                          aria-label={`Remove ${cat}`}
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* 2. Job Publication Packages */}
          {tab === 'jobs' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {config.job_packages.map((pkg, index) => (
                <Card key={pkg.id} padding="md" className="space-y-3">
                  <div className="flex items-center justify-between border-b border-line pb-2.5">
                    <div className="flex items-center gap-2">
                      <Badge variant={pkg.is_featured ? 'primary' : 'neutral'} size="sm">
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
                              ? { ...item, duration_days: Math.max(1, Number(e.target.value) || 1) }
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
                  <Textarea
                    label="Tagline"
                    rows={2}
                    value={pkg.tagline}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        job_packages: prev.job_packages.map((item, i) =>
                          i === index ? { ...item, tagline: e.target.value } : item
                        ),
                      }))
                    }
                  />
                </Card>
              ))}
            </div>
          )}

          {/* 3. Business Advertising Packages */}
          {tab === 'ads' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {config.ad_packages.map((pkg, index) => (
                <Card key={pkg.id} padding="md" className="space-y-3">
                  <div className="flex items-center justify-between border-b border-line pb-2.5">
                    <Badge variant="primary" size="sm">
                      Rank #{pkg.visibility_rank}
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

          {/* 4. Optional Premium Subscriptions */}
          {tab === 'subscriptions' && (
            <div className="space-y-4">
              <Alert variant="info">
                Platform Policy: Subscriptions are strictly optional workflow upgrades. The Free Plan
                stays permanently available, and service transaction commissions still apply to all
                completed jobs regardless of subscription tier.
              </Alert>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {config.subscription_plans.map((plan, index) => (
                  <Card key={plan.id} padding="md" className="space-y-3">
                    <div className="flex items-center justify-between border-b border-line pb-2.5">
                      <Badge variant={plan.id === 'free' ? 'neutral' : 'primary'} size="sm">
                        {plan.audience.toUpperCase()}
                      </Badge>
                      <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                        <input
                          type="checkbox"
                          checked={plan.active}
                          disabled={plan.id === 'free'}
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
                        disabled={plan.id === 'free'}
                        value={String(plan.monthly_price_ngn)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            subscription_plans: prev.subscription_plans.map((item, i) =>
                              i === index
                                ? { ...item, monthly_price_ngn: Math.max(0, Number(e.target.value) || 0) }
                                : item
                            ),
                          }))
                        }
                      />
                      <Input
                        label="Annual (₦)"
                        type="number"
                        min={0}
                        disabled={plan.id === 'free'}
                        value={String(plan.annual_price_ngn)}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            subscription_plans: prev.subscription_plans.map((item, i) =>
                              i === index
                                ? { ...item, annual_price_ngn: Math.max(0, Number(e.target.value) || 0) }
                                : item
                            ),
                          }))
                        }
                      />
                    </div>
                    <p className="text-[11px] text-ink-muted">
                      Commission waiver: <span className="font-semibold">Disabled (Always applies)</span>
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 5. Featured Promotions */}
          {tab === 'promotions' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {config.featured_promotions.map((promo, index) => (
                <Card key={promo.id} padding="md" className="space-y-3">
                  <div className="flex items-center justify-between border-b border-line pb-2.5">
                    <Badge variant="neutral" size="sm">
                      {promo.promo_type.replace('_', ' ')}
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
                    label="Campaign Name"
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
                              ? { ...item, duration_days: Math.max(1, Number(e.target.value) || 1) }
                              : item
                          ),
                        }))
                      }
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={promo.requires_verified_artisan}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          featured_promotions: prev.featured_promotions.map((item, i) =>
                            i === index
                              ? { ...item, requires_verified_artisan: e.target.checked }
                              : item
                          ),
                        }))
                      }
                    />
                    Require Admin ID Verification
                  </label>
                </Card>
              ))}
            </div>
          )}

          {/* 6. Discounts & Promo Codes */}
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
                    <p className="text-[11px] text-ink-muted tabular-nums">
                      Valid {disc.valid_from} to {disc.valid_to} · Used {disc.used_count} /{' '}
                      {disc.max_uses}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(
                        [
                          'job_publication',
                          'featured_job',
                          'business_advertising',
                          'provider_subscription',
                          'featured_promotion',
                        ] as PaymentPurpose[]
                      ).map((purpose) => {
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
        </div>
      )}
    </AdminDashboardLayout>
  );
}
