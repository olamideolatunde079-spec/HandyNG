'use client';

import { useEffect, useMemo, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Input,
  LoadingState,
  Modal,
  SearchBar,
  StatCard,
  StatusBadge,
  Tabs,
  Textarea,
  formatNgn,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { BanknoteIcon, CheckCircleIcon, CreditCardIcon, ReceiptIcon } from '@/components/ui/Icons';
import { useAuthToken } from '@/hooks/useAuthToken';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminTransactions } from '@/services/admin';
import {
  fetchAdminRevenueWorkspace,
  moderateAdminPaymentTransaction,
  REVENUE_STREAM_LABELS,
} from '@/services/monetization';
import type { PaymentStatus, PaymentTransaction } from '@/types/marketplace';

const PAYMENT_TABS = [
  { value: 'all', label: 'All Transactions' },
  { value: 'pending_verification', label: 'Verification Queue' },
  { value: 'paid', label: 'Paid & Confirmed' },
  { value: 'refunds', label: 'Refunds & Failed' },
];

export default function AdminPaymentsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_confirm_manual_payments',
  });
  const token = useAuthToken();

  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() =>
    getAdminTransactions()
  );
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PaymentTransaction | null>(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [partialRefundNgn, setPartialRefundNgn] = useState('');
  const [confirmAction, setConfirmAction] = useState<
    'paid' | 'refunded' | 'partially_refunded' | 'failed' | null
  >(null);
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authorized || !token) return;
    let active = true;
    setLoading(true);
    fetchAdminRevenueWorkspace(token)
      .then((res) => {
        if (active) setTransactions(res.transactions);
      })
      .catch(() => {
        if (active) setTransactions(getAdminTransactions());
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authorized, token]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (
        tab === 'pending_verification' &&
        t.status !== 'payment_verification_pending' &&
        t.status !== 'awaiting_payment'
      ) {
        return false;
      }
      if (tab === 'paid' && t.status !== 'paid') return false;
      if (
        tab === 'refunds' &&
        t.status !== 'refunded' &&
        t.status !== 'partially_refunded' &&
        t.status !== 'failed'
      ) {
        return false;
      }
      if (!q) return true;
      return (
        t.reference.toLowerCase().includes(q) ||
        (t.invoice_number ?? '').toLowerCase().includes(q) ||
        t.request_title.toLowerCase().includes(q) ||
        t.customer_name.toLowerCase().includes(q) ||
        (t.artisan_name ?? '').toLowerCase().includes(q)
      );
    });
  }, [transactions, tab, search]);

  const totalConfirmedVolume = transactions
    .filter((t) => t.status === 'paid')
    .reduce((acc, t) => acc + t.amount_ngn, 0);
  const pendingCount = transactions.filter(
    (t) => t.status === 'payment_verification_pending' || t.status === 'awaiting_payment'
  ).length;

  async function applyPaymentDecision(nextStatus: PaymentStatus) {
    if (!selected || !token) return;
    setSubmitting(true);
    try {
      const refundedAmount =
        nextStatus === 'partially_refunded'
          ? Math.max(0, Number(partialRefundNgn) || Math.round(selected.amount_ngn * 0.25))
          : undefined;

      const { transaction: updated, message } = await moderateAdminPaymentTransaction(
        token,
        selected.id,
        {
          status: nextStatus,
          refunded_amount_ngn: refundedAmount,
          notes: verificationNotes.trim() || undefined,
        }
      );

      setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setNotice(
        message ||
          `Transaction ${updated.reference} updated to ${updated.status.replace(/_/g, ' ')} and logged to audit trail.`
      );
      setConfirmAction(null);
      setSelected(null);
      setVerificationNotes('');
      setPartialRefundNgn('');
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to update payment record.');
    } finally {
      setSubmitting(false);
    }
  }

  const columns: TableColumn<PaymentTransaction>[] = [
    {
      key: 'ref',
      header: 'Reference / Item',
      cell: (t) => (
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold text-ink tabular-nums">
            {t.reference}
          </p>
          <p className="text-xs text-ink-secondary line-clamp-1">{t.request_title}</p>
        </div>
      ),
    },
    {
      key: 'stream',
      header: 'Revenue Stream',
      cell: (t) => (
        <Badge variant="neutral" size="sm">
          {REVENUE_STREAM_LABELS[t.revenue_stream] ?? t.category_label}
        </Badge>
      ),
    },
    {
      key: 'payer',
      header: 'Customer / Provider',
      cell: (t) => (
        <div className="text-xs space-y-0.5">
          <p className="font-medium text-ink">{t.customer_name}</p>
          <p className="text-ink-muted">{t.artisan_name ?? t.category_label}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Platform Billing',
      align: 'right',
      cell: (t) => (
        <div className="text-right tabular-nums">
          <p className="text-sm font-bold text-ink">{formatNgn(t.amount_ngn)}</p>
          <p className="text-[11px] text-ink-muted">
            {t.payment_channel === 'online_gateway' ? 'Online Gateway' : 'Manual Transfer'}
          </p>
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
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setSelected(t);
            setVerificationNotes(t.notes ?? '');
            setPartialRefundNgn(String(Math.round(t.amount_ngn * 0.25)));
          }}
        >
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Payments & Transfers"
      subtitle="Confirm bank transfers, settlements, and refunds"
    >
      {!authorized || loading ? (
        <LoadingState label="Loading payment transactions…" />
      ) : (
        <div className="space-y-5">
          {notice && (
            <Alert variant="success" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Confirmed Volume"
              value={formatNgn(totalConfirmedVolume)}
              helper="Settled gross payments"
              icon={<BanknoteIcon size={20} />}
            />
            <StatCard
              label="Awaiting Verification"
              value={pendingCount}
              helper="Pending transfers & invoices"
              icon={<CreditCardIcon size={20} />}
            />
            <StatCard
              label="Total Transactions"
              value={transactions.length}
              helper="Across all 6 platform streams"
              icon={<ReceiptIcon size={20} />}
            />
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Tabs variant="segmented" items={PAYMENT_TABS} value={tab} onChange={setTab} />
            <div className="w-full sm:max-w-xs">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Search reference, customer, or title…"
              />
            </div>
          </div>

          <DataTable
            columns={columns}
            data={filtered}
            keyExtractor={(t) => t.id}
            emptyTitle="No transactions in this queue"
            emptyDescription="Manual transfers and settled payments will appear here."
          />

          <Modal
            open={Boolean(selected)}
            onClose={() => setSelected(null)}
            title={selected?.reference ?? 'Transaction Details'}
            description={selected?.request_title}
            size="md"
          >
            {selected && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={selected.status} size="sm" />
                  <span className="text-lg font-bold text-brand tabular-nums">
                    {formatNgn(selected.amount_ngn)}
                  </span>
                </div>

                <div className="rounded-xl border border-line bg-canvas p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Customer / Business</span>
                    <span className="font-semibold text-ink">{selected.customer_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Revenue Stream</span>
                    <span className="font-medium text-ink">
                      {REVENUE_STREAM_LABELS[selected.revenue_stream]}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Platform Fee</span>
                    <span className="font-semibold text-brand tabular-nums">
                      {formatNgn(selected.platform_fee_ngn)}
                    </span>
                  </div>
                  {(selected.refunded_amount_ngn ?? 0) > 0 && (
                    <div className="flex justify-between text-status-error">
                      <span>Refunded Amount</span>
                      <span className="font-semibold tabular-nums">
                        -{formatNgn(selected.refunded_amount_ngn ?? 0)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Method</span>
                    <span className="text-ink">{selected.gateway_label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Invoice / Receipt</span>
                    <span className="font-mono text-ink tabular-nums">
                      {selected.invoice_number ?? '—'} · {selected.receipt_number}
                    </span>
                  </div>
                </div>

                <Input
                  label="Partial Refund Amount (₦) — if issuing partial refund"
                  type="number"
                  min={0}
                  max={selected.amount_ngn}
                  value={partialRefundNgn}
                  onChange={(e) => setPartialRefundNgn(e.target.value)}
                />

                <Textarea
                  label="Bank Reconciliation / Audit Note"
                  rows={2}
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  placeholder="Enter bank statement reference or refund reason…"
                />

                <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmAction('partially_refunded')}
                  >
                    Partial Refund
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmAction('refunded')}
                  >
                    Full Refund
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setConfirmAction('failed')}
                  >
                    Reject
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<CheckCircleIcon size={14} />}
                    onClick={() => setConfirmAction('paid')}
                  >
                    Confirm Paid
                  </Button>
                </div>
              </div>
            )}
          </Modal>

          <ConfirmDialog
            open={Boolean(confirmAction)}
            onClose={() => setConfirmAction(null)}
            onConfirm={() => {
              if (confirmAction) void applyPaymentDecision(confirmAction);
            }}
            loading={submitting}
            title={
              confirmAction === 'paid'
                ? 'Confirm payment received?'
                : confirmAction === 'partially_refunded'
                  ? `Issue partial refund (${formatNgn(Number(partialRefundNgn) || 0)})?`
                  : confirmAction === 'refunded'
                    ? 'Mark transaction fully refunded?'
                    : 'Reject payment transfer?'
            }
            description="This action updates Revenue Centre totals, activates any linked subscription or promotion, and logs an entry in Audit Logs."
            confirmLabel="Confirm Action"
            destructive={confirmAction === 'failed' || confirmAction === 'refunded'}
          />
        </div>
      )}
    </AdminDashboardLayout>
  );
}
