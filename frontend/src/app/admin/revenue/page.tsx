'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  DataTable,
  Input,
  LoadingState,
  Modal,
  SearchBar,
  Select,
  StatCard,
  StatusBadge,
  formatNgn,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import {
  BanknoteIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  CreditCardIcon,
  DownloadIcon,
  MegaphoneIcon,
  PercentIcon,
  ReceiptIcon,
  SparklesIcon,
  TrendingUpIcon,
  UsersIcon,
} from '@/components/ui/Icons';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import {
  computeRevenueSummary,
  downloadCsvFile,
  fetchAdminRevenueWorkspace,
  PAYMENT_PURPOSE_LABELS,
  REVENUE_STREAM_LABELS,
} from '@/services/monetization';
import type {
  PaymentStatus,
  PaymentTransaction,
  RevenueStreamId,
} from '@/types/marketplace';

type DatePreset = 'all' | 'today' | '7d' | '30d' | '90d' | 'year' | 'custom';

function getDateRange(preset: DatePreset, customFrom: string, customTo: string) {
  if (preset === 'all') return { fromDate: undefined, toDate: undefined };
  if (preset === 'custom') {
    return {
      fromDate: customFrom || undefined,
      toDate: customTo || undefined,
    };
  }
  const now = new Date();
  const toDate = now.toISOString().slice(0, 10);
  if (preset === 'today') return { fromDate: toDate, toDate };
  if (preset === 'year') {
    return { fromDate: `${now.getFullYear()}-01-01`, toDate };
  }
  const days = preset === '7d' ? 7 : preset === '30d' ? 30 : 90;
  const from = new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10);
  return { fromDate: from, toDate };
}

export default function AdminRevenueCentrePage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_view_revenue_centre',
  });
  const token = useAuthToken();

  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [subStats, setSubStats] = useState({
    total: 0,
    active: 0,
    trial: 0,
    expiring_soon: 0,
    expired: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [preset, setPreset] = useState<DatePreset>('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [streamFilter, setStreamFilter] = useState<RevenueStreamId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | 'all'>('all');
  const [channelFilter, setChannelFilter] = useState<'all' | 'online_gateway' | 'manual_transfer'>(
    'all'
  );
  const [search, setSearch] = useState('');
  const [selectedTx, setSelectedTx] = useState<PaymentTransaction | null>(null);

  useEffect(() => {
    if (!authorized || !token) return;
    let active = true;
    setLoading(true);
    setError('');
    fetchAdminRevenueWorkspace(token)
      .then((res) => {
        if (!active) return;
        setTransactions(res.transactions);
        if (res.subscription_stats) setSubStats(res.subscription_stats);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load revenue data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authorized, token]);

  const dateRange = useMemo(
    () => getDateRange(preset, customFrom, customTo),
    [preset, customFrom, customTo]
  );

  const summary = useMemo(
    () =>
      computeRevenueSummary(transactions, {
        streamFilter,
        statusFilter,
        channelFilter,
        fromDate: dateRange.fromDate,
        toDate: dateRange.toDate,
      }),
    [transactions, streamFilter, statusFilter, channelFilter, dateRange]
  );

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (streamFilter !== 'all' && tx.revenue_stream !== streamFilter) return false;
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (channelFilter !== 'all' && tx.payment_channel !== channelFilter) return false;
      const txDay = (tx.paid_at ?? tx.created_at).slice(0, 10);
      if (dateRange.fromDate && txDay < dateRange.fromDate) return false;
      if (dateRange.toDate && txDay > dateRange.toDate) return false;
      if (!q) return true;
      return (
        tx.reference.toLowerCase().includes(q) ||
        (tx.invoice_number ?? '').toLowerCase().includes(q) ||
        tx.request_title.toLowerCase().includes(q) ||
        tx.customer_name.toLowerCase().includes(q) ||
        (tx.artisan_name ?? '').toLowerCase().includes(q) ||
        tx.category_label.toLowerCase().includes(q)
      );
    });
  }, [transactions, streamFilter, statusFilter, channelFilter, dateRange, search]);

  const maxTimeRevenue = useMemo(
    () => Math.max(1, ...summary.timeSeries.map((d) => d.platformRevenueNgn)),
    [summary.timeSeries]
  );

  function handleExportCsv() {
    downloadCsvFile(
      `handyng-platform-revenue-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Reference',
        'Invoice',
        'Date',
        'Revenue Stream',
        'Purpose',
        'Channel',
        'Item',
        'Payer',
        'Provider / Business',
        'Gross Billed (NGN)',
        'Platform Revenue (NGN)',
        'Gateway Charge (NGN)',
        'Refunded (NGN)',
        'Status',
      ],
      filteredTransactions.map((t) => [
        t.reference,
        t.invoice_number ?? '',
        (t.paid_at ?? t.created_at).slice(0, 10),
        REVENUE_STREAM_LABELS[t.revenue_stream],
        PAYMENT_PURPOSE_LABELS[t.purpose],
        t.payment_channel === 'online_gateway' ? 'Online Gateway' : 'Manual Transfer',
        t.request_title,
        t.customer_name,
        t.artisan_name ?? '',
        t.amount_ngn,
        t.platform_fee_ngn,
        t.gateway_charge_ngn ?? 0,
        t.refunded_amount_ngn ?? 0,
        t.status,
      ])
    );
  }

  const columns: TableColumn<PaymentTransaction>[] = [
    {
      key: 'date',
      header: 'Date & Ref',
      cell: (t) => (
        <div className="min-w-0 tabular-nums">
          <p className="font-mono text-xs font-semibold text-ink">{t.reference}</p>
          <p className="text-[11px] text-ink-muted">
            {new Date(t.paid_at ?? t.created_at).toLocaleDateString('en-NG', {
              dateStyle: 'medium',
            })}
          </p>
        </div>
      ),
    },
    {
      key: 'stream',
      header: 'Stream & Item',
      cell: (t) => (
        <div className="min-w-0 space-y-0.5">
          <Badge variant="neutral" size="sm">
            {REVENUE_STREAM_LABELS[t.revenue_stream]}
          </Badge>
          <p className="text-xs font-medium text-ink line-clamp-1">{t.request_title}</p>
        </div>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      cell: (t) => (
        <span className="text-xs font-medium text-ink-secondary">
          {t.payment_channel === 'online_gateway' ? 'Online Gateway' : 'Manual Transfer'}
        </span>
      ),
    },
    {
      key: 'party',
      header: 'Payer',
      cell: (t) => (
        <div className="text-xs">
          <p className="font-medium text-ink">{t.customer_name}</p>
          <p className="text-ink-muted">{t.artisan_name ?? t.category_label}</p>
        </div>
      ),
    },
    {
      key: 'revenue',
      header: 'Platform Rev.',
      align: 'right',
      cell: (t) => (
        <div className="text-right tabular-nums">
          <span className="text-sm font-bold text-brand">{formatNgn(t.platform_fee_ngn)}</span>
          {t.refunded_amount_ngn ? (
            <p className="text-[10px] text-status-error">-{formatNgn(t.refunded_amount_ngn)} ref</p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (t) => <StatusBadge status={t.status} size="sm" />,
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (t) => (
        <Button type="button" variant="outline" size="sm" onClick={() => setSelectedTx(t)}>
          Details
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Revenue Centre"
      subtitle="Confirmed revenue across all 6 HandyNG platform streams — 0% job commissions"
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<DownloadIcon size={14} />}
            onClick={handleExportCsv}
            disabled={filteredTransactions.length === 0}
          >
            Export CSV
          </Button>
          <Link
            href="/admin/subscriptions"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
          >
            <SparklesIcon size={14} className="text-brand" />
            <span>Subscriptions</span>
          </Link>
          <Link
            href="/admin/monetization"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
          >
            <PercentIcon size={14} />
            <span>Pricing Rules</span>
          </Link>
        </div>
      }
    >
      {!authorized || loading ? (
        <LoadingState label="Calculating platform revenue ledger…" />
      ) : (
        <div className="space-y-6">
          {error && <Alert variant="error">{error}</Alert>}

          {/* Filter Toolbar */}
          <Card padding="md" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All Time' },
                    { id: 'today', label: 'Today' },
                    { id: '7d', label: 'Last 7d' },
                    { id: '30d', label: 'Last 30d' },
                    { id: '90d', label: 'Last 90d' },
                    { id: 'year', label: 'This Year' },
                    { id: 'custom', label: 'Custom' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPreset(item.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                      preset === item.id
                        ? 'bg-brand text-white'
                        : 'bg-canvas text-ink-secondary hover:text-ink border border-line'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-ink-muted tabular-nums">
                Showing {filteredTransactions.length} of {transactions.length} records
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search invoice, payer, item…"
              />
              <Select
                label="Revenue Stream"
                value={streamFilter}
                onChange={(e) => setStreamFilter(e.target.value as RevenueStreamId | 'all')}
              >
                <option value="all">All 6 Revenue Streams</option>
                <option value="artisan_subscription">Artisan Subscriptions</option>
                <option value="artisan_promotion">Service Promotions</option>
                <option value="employer_vacancy">Employer Vacancy Fees</option>
                <option value="featured_job">Featured Job Listings</option>
                <option value="job_seeker_visibility">Job-Seeker Visibility</option>
                <option value="business_advertising">Business Advertising</option>
              </Select>
              <Select
                label="Channel"
                value={channelFilter}
                onChange={(e) =>
                  setChannelFilter(e.target.value as 'all' | 'online_gateway' | 'manual_transfer')
                }
              >
                <option value="all">All Channels</option>
                <option value="online_gateway">Online Gateway</option>
                <option value="manual_transfer">Manual Bank Transfer</option>
              </Select>
              <Select
                label="Payment Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as PaymentStatus | 'all')}
              >
                <option value="all">All Statuses</option>
                <option value="paid">Confirmed &amp; Paid</option>
                <option value="payment_verification_pending">Pending Verification</option>
                <option value="awaiting_payment">Awaiting Payment</option>
                <option value="partially_refunded">Partially Refunded</option>
                <option value="refunded">Refunded</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </Select>
              {preset === 'custom' ? (
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    label="From"
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                  />
                  <Input
                    label="To"
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                  />
                </div>
              ) : (
                <div className="flex items-end">
                  <Link
                    href="/admin/payments"
                    className="inline-flex min-h-[38px] w-full items-center justify-center rounded-xl border border-line bg-canvas px-3 text-xs font-semibold text-ink hover:border-line-strong transition-colors"
                  >
                    Transfer Queue
                  </Link>
                </div>
              )}
            </div>
          </Card>

          {/* Primary Confirmed vs Pending KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Confirmed Platform Revenue"
              value={formatNgn(summary.totalPlatformRevenueNgn)}
              helper={`${summary.paidCount} confirmed · ${summary.refundedCount} adjusted`}
              icon={<TrendingUpIcon size={20} />}
            />
            <StatCard
              label="Net After Gateway Fees"
              value={formatNgn(summary.netPlatformRevenueNgn)}
              helper={`Gateway fees: ${formatNgn(summary.gatewayChargesNgn)}`}
              icon={<CheckCircleIcon size={20} />}
            />
            <StatCard
              label="Pending Verification"
              value={formatNgn(summary.pendingPaymentsNgn)}
              helper={`${summary.pendingPaymentsCount} excluded until confirmed`}
              icon={<CreditCardIcon size={20} />}
            />
            <StatCard
              label="Channel Mix (Confirmed)"
              value={`${formatNgn(summary.onlineRevenueNgn)} / ${formatNgn(summary.manualRevenueNgn)}`}
              helper="Online Gateway / Manual Transfer"
              icon={<BanknoteIcon size={20} />}
            />
          </div>

          {/* 6 Platform Revenue Streams + Refunds */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            <Card padding="sm" className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <ReceiptIcon size={13} className="text-brand" />
                <span>Artisan Plans</span>
              </div>
              <p className="text-sm font-bold text-ink tabular-nums">
                {formatNgn(summary.artisanSubscriptionRevenueNgn)}
              </p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <SparklesIcon size={13} className="text-brand" />
                <span>Promotions</span>
              </div>
              <p className="text-sm font-bold text-ink tabular-nums">
                {formatNgn(summary.artisanPromotionRevenueNgn)}
              </p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <BriefcaseIcon size={13} className="text-brand" />
                <span>Vacancy Fees</span>
              </div>
              <p className="text-sm font-bold text-ink tabular-nums">
                {formatNgn(summary.employerVacancyRevenueNgn)}
              </p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <BriefcaseIcon size={13} className="text-brand" />
                <span>Featured Jobs</span>
              </div>
              <p className="text-sm font-bold text-ink tabular-nums">
                {formatNgn(summary.featuredJobRevenueNgn)}
              </p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <UsersIcon size={13} className="text-brand" />
                <span>Seeker Boosts</span>
              </div>
              <p className="text-sm font-bold text-ink tabular-nums">
                {formatNgn(summary.jobSeekerVisibilityRevenueNgn)}
              </p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <MegaphoneIcon size={13} className="text-brand" />
                <span>Business Ads</span>
              </div>
              <p className="text-sm font-bold text-ink tabular-nums">
                {formatNgn(summary.businessAdvertisingRevenueNgn)}
              </p>
            </Card>
            <Card padding="sm" className="space-y-1">
              <p className="text-[11px] font-medium text-ink-muted">Refunds / Adj.</p>
              <p className="text-sm font-bold text-status-error tabular-nums">
                -{formatNgn(summary.refundsNgn)}
              </p>
            </Card>
          </div>

          {/* Subscription Health Strip */}
          <Card padding="md" className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-ink">Provider Subscription Health</h2>
              <p className="text-xs text-ink-muted">
                Live breakdown of trial, paid, expiring, and paused/expired artisan accounts
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
              <span className="rounded-lg border border-line bg-canvas px-3 py-1.5">
                Active Paid: <strong className="text-status-success">{subStats.active}</strong>
              </span>
              <span className="rounded-lg border border-line bg-canvas px-3 py-1.5">
                Active Trials: <strong className="text-brand">{subStats.trial}</strong>
              </span>
              <span className="rounded-lg border border-line bg-canvas px-3 py-1.5">
                Expiring Soon: <strong className="text-amber-700">{subStats.expiring_soon}</strong>
              </span>
              <span className="rounded-lg border border-line bg-canvas px-3 py-1.5">
                Expired (Hidden): <strong className="text-status-error">{subStats.expired}</strong>
              </span>
            </div>
          </Card>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Revenue Over Time SVG Chart */}
            <Card padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="text-sm font-semibold text-ink">Platform Revenue by Channel</h2>
                  <p className="text-xs text-ink-muted">
                    Online Gateway vs Manual Bank Transfer over time
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-ink-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-brand" />
                    Manual Transfer
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#7AA690]" />
                    Online Gateway
                  </span>
                </div>
              </div>

              {summary.timeSeries.length === 0 ? (
                <p className="py-10 text-center text-xs text-ink-muted">
                  No confirmed revenue data in the selected window.
                </p>
              ) : (
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${Math.max(360, summary.timeSeries.length * 88)} 190`}
                    className="h-48 w-full min-w-[320px]"
                    role="img"
                    aria-label="Platform revenue over time chart"
                  >
                    {[0.25, 0.5, 0.75, 1].map((step) => (
                      <line
                        key={step}
                        x1="8"
                        x2={Math.max(352, summary.timeSeries.length * 88 - 8)}
                        y1={150 - step * 124}
                        y2={150 - step * 124}
                        stroke="#E4E7E2"
                        strokeDasharray="3 3"
                      />
                    ))}
                    {summary.timeSeries.map((pt, idx) => {
                      const x = 24 + idx * 84;
                      const manualH = Math.round((pt.manualRevenueNgn / maxTimeRevenue) * 124);
                      const onlineH = Math.round((pt.onlineRevenueNgn / maxTimeRevenue) * 124);
                      return (
                        <g key={pt.dateKey}>
                          <rect
                            x={x}
                            y={150 - manualH}
                            width={22}
                            height={Math.max(2, manualH)}
                            rx={4}
                            fill="#245C43"
                          />
                          <rect
                            x={x + 26}
                            y={150 - onlineH}
                            width={22}
                            height={Math.max(2, onlineH)}
                            rx={4}
                            fill="#7AA690"
                          />
                          <text
                            x={x + 24}
                            y={168}
                            textAnchor="middle"
                            className="fill-[#5E6560] text-[10px] font-medium"
                          >
                            {pt.label}
                          </text>
                          <text
                            x={x + 24}
                            y={Math.max(12, 144 - Math.max(manualH, onlineH))}
                            textAnchor="middle"
                            className="fill-[#252B28] text-[9px] font-semibold"
                          >
                            ₦{Math.round(pt.platformRevenueNgn / 1000)}k
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}
            </Card>

            {/* Revenue by 6 Sources */}
            <Card padding="md" className="space-y-4">
              <div className="border-b border-line pb-3">
                <h2 className="text-sm font-semibold text-ink">Revenue by Source (6 Streams)</h2>
                <p className="text-xs text-ink-muted">
                  Share of confirmed HandyNG platform revenue
                </p>
              </div>
              <div className="space-y-3">
                {summary.byStream.map((row) => (
                  <div key={row.stream} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">
                        {row.label}{' '}
                        <span className="text-ink-muted">({row.count} confirmed)</span>
                      </span>
                      <span className="font-semibold text-ink tabular-nums">
                        {formatNgn(row.revenueNgn)}{' '}
                        <span className="text-ink-muted">({row.sharePercent}%)</span>
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-canvas">
                      <div
                        className="h-full rounded-full bg-brand transition-all"
                        style={{ width: `${Math.max(row.sharePercent, row.revenueNgn > 0 ? 3 : 0)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Payment Status Distribution */}
            <Card padding="md" className="space-y-3">
              <div className="border-b border-line pb-3">
                <h2 className="text-sm font-semibold text-ink">Payment Status Distribution</h2>
                <p className="text-xs text-ink-muted">
                  Pending, failed, cancelled, and fully refunded items are excluded from earnings
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {summary.byStatus.map((bucket) => (
                  <div
                    key={bucket.status}
                    className="rounded-xl border border-line bg-canvas p-3 space-y-1"
                  >
                    <p className="text-xs font-medium text-ink-secondary">{bucket.label}</p>
                    <p className="text-base font-bold text-ink tabular-nums">
                      {formatNgn(bucket.amountNgn)}
                    </p>
                    <p className="text-[11px] text-ink-muted tabular-nums">
                      {bucket.count} {bucket.count === 1 ? 'transaction' : 'transactions'}
                    </p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Top Categories & Package Tiers */}
            <Card padding="md" className="space-y-3">
              <div className="border-b border-line pb-3">
                <h2 className="text-sm font-semibold text-ink">Top Performing Packages &amp; Plans</h2>
                <p className="text-xs text-ink-muted">
                  Confirmed platform earnings grouped by package type
                </p>
              </div>
              {summary.byCategory.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-muted">
                  No confirmed package records match this filter.
                </p>
              ) : (
                <div className="divide-y divide-line">
                  {summary.byCategory.slice(0, 6).map((cat) => (
                    <div
                      key={cat.category}
                      className="flex items-center justify-between gap-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-ink truncate">{cat.category}</p>
                        <p className="text-[11px] text-ink-muted tabular-nums">
                          {cat.transactionCount} confirmed payment
                          {cat.transactionCount === 1 ? '' : 's'}
                        </p>
                      </div>
                      <span className="font-bold text-brand tabular-nums shrink-0">
                        {formatNgn(cat.platformRevenueNgn)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Platform Billing Ledger */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink">Platform Billing Ledger</h2>
              <span className="text-xs text-ink-muted">
                Subscriptions, promotions, vacancies, seeker boosts &amp; business ads
              </span>
            </div>
            <DataTable
              columns={columns}
              data={filteredTransactions}
              keyExtractor={(t) => t.id}
              emptyTitle="No matching billing records"
              emptyDescription="Try widening the date range or clearing stream filters."
            />
          </div>

          <Modal
            open={Boolean(selectedTx)}
            onClose={() => setSelectedTx(null)}
            title={selectedTx?.invoice_number ?? selectedTx?.reference ?? 'Transaction Details'}
            description={selectedTx?.request_title}
            size="md"
          >
            {selectedTx && (
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <StatusBadge status={selectedTx.status} size="sm" />
                  <Badge variant="neutral" size="sm">
                    {REVENUE_STREAM_LABELS[selectedTx.revenue_stream]}
                  </Badge>
                </div>

                <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Reference / Receipt</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">
                      {selectedTx.reference} · {selectedTx.receipt_number}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Purpose</span>
                    <span className="text-ink">{PAYMENT_PURPOSE_LABELS[selectedTx.purpose]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Channel</span>
                    <span className="text-ink">
                      {selectedTx.payment_channel === 'online_gateway'
                        ? 'Online Gateway'
                        : 'Manual Bank Transfer'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Payer</span>
                    <span className="font-medium text-ink">{selectedTx.customer_name}</span>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2">
                    <span className="text-ink-muted">Amount Billed</span>
                    <span className="font-bold text-brand tabular-nums">
                      {formatNgn(selectedTx.amount_ngn)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Gateway Fee</span>
                    <span className="text-ink tabular-nums">
                      {formatNgn(selectedTx.gateway_charge_ngn ?? 0)}
                    </span>
                  </div>
                  {(selectedTx.refunded_amount_ngn ?? 0) > 0 && (
                    <div className="flex justify-between text-status-error">
                      <span>Refunded Amount</span>
                      <span className="font-semibold tabular-nums">
                        -{formatNgn(selectedTx.refunded_amount_ngn ?? 0)}
                      </span>
                    </div>
                  )}
                  {selectedTx.discount_code && (
                    <div className="flex justify-between text-status-success">
                      <span>Discount Applied ({selectedTx.discount_code})</span>
                      <span className="tabular-nums">
                        -{formatNgn(selectedTx.discount_amount_ngn ?? 0)}
                      </span>
                    </div>
                  )}
                </div>

                {selectedTx.notes && (
                  <p className="rounded-xl border border-line bg-surface p-3 text-ink-secondary">
                    {selectedTx.notes}
                  </p>
                )}

                <div className="flex justify-end gap-2 border-t border-line pt-3">
                  <Link
                    href="/admin/payments"
                    className="inline-flex min-h-[34px] items-center rounded-xl border border-line bg-canvas px-3 text-xs font-semibold text-ink hover:border-line-strong"
                  >
                    Moderate in Payments Queue
                  </Link>
                  <Button type="button" size="sm" onClick={() => setSelectedTx(null)}>
                    Close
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
