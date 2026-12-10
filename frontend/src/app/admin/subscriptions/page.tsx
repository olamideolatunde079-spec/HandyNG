'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  LoadingState,
  Modal,
  SearchBar,
  Select,
  StatCard,
  StatusBadge,
  Tabs,
  formatNgn,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import {
  CheckCircleIcon,
  ClockIcon,
  ExternalLinkIcon,
  SparklesIcon,
  UsersIcon,
} from '@/components/ui/Icons';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  DEFAULT_MONETIZATION_CONFIG,
  fetchAdminSubscriptions,
  moderateAdminSubscription,
  resolveArtisanSubscriptionState,
} from '@/services/monetization';
import type {
  PlatformMonetizationRules,
  ProviderSubscriptionRecord,
  ProviderSubscriptionTierId,
} from '@/types/marketplace';

const SUB_TABS = [
  { value: 'all', label: 'All' },
  { value: 'trial', label: 'Trials' },
  { value: 'active', label: 'Active Paid' },
  { value: 'expiring', label: 'Expiring Soon' },
  { value: 'pending', label: 'Awaiting Payment' },
  { value: 'expired', label: 'Expired / Hidden' },
];

export default function AdminSubscriptionsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_confirm_manual_payments',
  });
  const token = useAuthToken();

  const [subs, setSubs] = useState<ProviderSubscriptionRecord[]>([]);
  const [rules, setRules] = useState<PlatformMonetizationRules>(DEFAULT_MONETIZATION_CONFIG.rules);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ProviderSubscriptionRecord | null>(null);
  const [nextPlanId, setNextPlanId] = useState<ProviderSubscriptionTierId>('basic');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminSubscriptions(token);
      setSubs(res.subscriptions ?? []);
      if (res.rules) setRules(res.rules);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load provider subscriptions.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (authorized && token) {
      void loadData();
    }
  }, [authorized, token, loadData]);

  const enriched = useMemo(
    () =>
      subs.map((sub) => ({
        sub,
        state: resolveArtisanSubscriptionState(sub, rules.pre_expiry_warning_days),
      })),
    [subs, rules.pre_expiry_warning_days]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter(({ sub, state }) => {
      if (tab === 'trial' && !sub.is_trial) return false;
      if (tab === 'active' && (sub.is_trial || state.subscriptionStatus !== 'active')) return false;
      if (tab === 'expiring' && state.subscriptionStatus !== 'expiring_soon') return false;
      if (
        tab === 'pending' &&
        state.subscriptionStatus !== 'awaiting_payment' &&
        state.subscriptionStatus !== 'payment_verification_pending'
      ) {
        return false;
      }
      if (
        tab === 'expired' &&
        state.subscriptionStatus !== 'expired' &&
        state.subscriptionStatus !== 'cancelled'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        sub.subscriber_name.toLowerCase().includes(q) ||
        sub.plan_name.toLowerCase().includes(q) ||
        (sub.payment_reference ?? '').toLowerCase().includes(q)
      );
    });
  }, [enriched, tab, search]);

  const counts = useMemo(() => {
    let activePaid = 0;
    let trials = 0;
    let expiring = 0;
    let expired = 0;
    for (const { sub, state } of enriched) {
      if (state.subscriptionStatus === 'expiring_soon') expiring += 1;
      if (state.subscriptionStatus === 'expired' || state.subscriptionStatus === 'cancelled') {
        expired += 1;
      }
      if (state.isDiscoveryEligible && sub.is_trial) trials += 1;
      if (state.isDiscoveryEligible && !sub.is_trial) activePaid += 1;
    }
    return { activePaid, trials, expiring, expired };
  }, [enriched]);

  async function handleAction(
    action: 'activate' | 'extend_30' | 'expire' | 'set_plan',
    planOverride?: ProviderSubscriptionTierId
  ) {
    if (!token || !selected) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await moderateAdminSubscription(token, selected.id, {
        action,
        plan_id: planOverride,
      });
      setNotice(res.message);
      setSelected(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Subscription moderation failed.');
    } finally {
      setSubmitting(false);
    }
  }

  const columns: TableColumn<(typeof enriched)[number]>[] = [
    {
      key: 'provider',
      header: 'Provider / Subscriber',
      cell: ({ sub }) => (
        <div className="min-w-0">
          <p className="font-semibold text-ink">{sub.subscriber_name}</p>
          <p className="text-xs text-ink-muted">
            {sub.plan_name} · {sub.is_trial ? '30-Day Trial' : sub.billing_cycle}
          </p>
        </div>
      ),
    },
    {
      key: 'subStatus',
      header: 'Subscription Status',
      cell: ({ state }) => <StatusBadge status={state.subscriptionStatus} size="sm" />,
    },
    {
      key: 'visStatus',
      header: 'Discovery Visibility',
      cell: ({ state }) => <StatusBadge status={state.visibilityStatus} size="sm" />,
    },
    {
      key: 'dates',
      header: 'Window',
      cell: ({ sub, state }) => (
        <div className="text-xs tabular-nums">
          <p className="text-ink">
            Expires {new Date(sub.expires_at).toLocaleDateString('en-NG', { dateStyle: 'medium' })}
          </p>
          <p className="text-ink-muted">
            {state.daysRemaining !== null && state.daysRemaining > 0
              ? `${state.daysRemaining}d remaining`
              : 'Ended'}
          </p>
        </div>
      ),
    },
    {
      key: 'fee',
      header: 'Fee',
      align: 'right',
      cell: ({ sub }) => (
        <span className="text-xs font-bold text-ink tabular-nums">
          {sub.price_ngn === 0 ? 'Free' : formatNgn(sub.price_ngn)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: ({ sub }) => (
        <div className="flex items-center justify-end gap-2">
          {sub.artisan_id && (
            <Link
              href={`/artisans/${sub.artisan_id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary hover:text-brand"
            >
              <span>Profile</span>
              <ExternalLinkIcon size={12} />
            </Link>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSelected(sub);
              setNextPlanId(sub.plan_id);
            }}
          >
            Manage
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Provider Subscriptions"
      subtitle="Monitor trials, active plans, expirations, and discovery visibility"
    >
      {!authorized || loading ? (
        <LoadingState label="Loading provider subscriptions…" />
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

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              label="Active Paid Plans"
              value={counts.activePaid}
              helper="Basic & Featured providers"
              icon={<CheckCircleIcon size={19} />}
            />
            <StatCard
              label="Active Trials"
              value={counts.trials}
              helper="30-day free trial"
              icon={<SparklesIcon size={19} />}
            />
            <StatCard
              label="Expiring Soon"
              value={counts.expiring}
              helper={`Within ${rules.pre_expiry_warning_days} days`}
              icon={<ClockIcon size={19} />}
            />
            <StatCard
              label="Expired / Hidden"
              value={counts.expired}
              helper="Data preserved offline"
              icon={<UsersIcon size={19} />}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs variant="segmented" items={SUB_TABS} value={tab} onChange={setTab} />
            <div className="w-full sm:max-w-xs">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search provider, plan, or ref…"
              />
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filtered}
            keyExtractor={(row) => row.sub.id}
            emptyTitle="No subscriptions match this filter"
          />

          <Modal
            open={Boolean(selected)}
            onClose={() => setSelected(null)}
            title={selected?.subscriber_name ?? 'Manage Subscription'}
            description={selected ? `${selected.plan_name} · Ref: ${selected.payment_reference ?? 'N/A'}` : ''}
            size="md"
          >
            {selected && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    status={resolveArtisanSubscriptionState(selected, rules.pre_expiry_warning_days).subscriptionStatus}
                    size="sm"
                  />
                  <StatusBadge
                    status={resolveArtisanSubscriptionState(selected, rules.pre_expiry_warning_days).visibilityStatus}
                    size="sm"
                  />
                  <Badge variant="neutral" size="sm">
                    {selected.is_trial ? 'New Provider Trial' : `${selected.billing_cycle} billing`}
                  </Badge>
                </div>

                <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Start Date</span>
                    <span className="font-medium text-ink">
                      {new Date(selected.started_at).toLocaleDateString('en-NG')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Expiry Date</span>
                    <span className="font-semibold text-ink">
                      {new Date(selected.expires_at).toLocaleDateString('en-NG')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Plan Value</span>
                    <span className="font-bold text-brand tabular-nums">
                      {selected.price_ngn === 0 ? 'Free' : formatNgn(selected.price_ngn)}
                    </span>
                  </div>
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Select
                      label="Switch Subscription Tier"
                      value={nextPlanId}
                      onChange={(e) => setNextPlanId(e.target.value as ProviderSubscriptionTierId)}
                    >
                      <option value="trial">New Provider Trial (Free)</option>
                      <option value="basic">Basic Provider (₦1,000/mo)</option>
                      <option value="featured">Featured Provider (₦3,000/mo)</option>
                    </Select>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    loading={submitting}
                    onClick={() => void handleAction('set_plan', nextPlanId)}
                  >
                    Apply Tier
                  </Button>
                </div>

                <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={submitting}
                    onClick={() => void handleAction('expire')}
                  >
                    Mark Expired (Hide)
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={submitting}
                    onClick={() => void handleAction('extend_30')}
                  >
                    Extend +30 Days
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    loading={submitting}
                    onClick={() => void handleAction('activate')}
                  >
                    Activate Plan
                  </Button>
                </div>
              </div>
            )}
          </Modal>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
