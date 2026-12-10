'use client';

import { useMemo, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  LoadingState,
  Modal,
  PageHeader,
  SearchBar,
  StatCard,
  StatusBadge,
  Tabs,
  Textarea,
  formatNgn,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { BanknoteIcon, CheckCircleIcon, CreditCardIcon, ReceiptIcon } from '@/components/ui/Icons';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminTransactions, submitAdminModerationAction } from '@/services/admin';
import type { PaymentStatus, PaymentTransaction } from '@/types/marketplace';

const PAYMENT_TABS = [
  { value: 'all', label: 'All Transactions' },
  { value: 'pending_verification', label: 'Manual Verification Queue' },
  { value: 'paid', label: 'Paid & Confirmed' },
  { value: 'refunds', label: 'Refunds & Failed' },
];

export default function AdminPaymentsPage() {
  const { authorized } = useRequireAuth({
    role: 'admin',
    adminPermission: 'can_confirm_manual_payments',
  });

  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() =>
    getAdminTransactions()
  );
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PaymentTransaction | null>(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [confirmAction, setConfirmAction] = useState<'paid' | 'refunded' | 'failed' | null>(null);
  const [notice, setNotice] = useState('');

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
    if (!selected) return;
    const res = await submitAdminModerationAction(
      `Set payment ${selected.reference} to ${nextStatus}`
    );

    setTransactions((prev) =>
      prev.map((t) =>
        t.id === selected.id
          ? {
              ...t,
              status: nextStatus,
              verified_at: nextStatus === 'paid' ? new Date().toISOString() : t.verified_at,
              notes: verificationNotes.trim() || t.notes,
            }
          : t
      )
    );
    setNotice(res.message);
    setConfirmAction(null);
    setSelected(null);
    setVerificationNotes('');
  }

  const columns: TableColumn<PaymentTransaction>[] = [
    {
      key: 'ref',
      header: 'Reference / Item',
      cell: (t) => (
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold text-ink">{t.reference}</p>
          <p className="text-xs text-ink-secondary line-clamp-1">{t.request_title}</p>
        </div>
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
      key: 'method',
      header: 'Method',
      cell: (t) => <span className="text-xs text-ink-secondary">{t.gateway_label}</span>,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      cell: (t) => (
        <span className="text-sm font-bold text-ink tabular-nums">
          {formatNgn(t.amount_ngn)}
        </span>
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
          }}
        >
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Payments & Manual Transfers"
      subtitle="Verify manual bank transfers, monitor transaction settlements, and record refunds"
    >
      {!authorized ? (
        <LoadingState label="Verifying payment confirmation permissions…" />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Financial Oversight & Manual Verification"
            description="Confirm offline bank transfers for service bookings, vacancy fees, and sponsored advertisements."
            badge={<Badge variant="neutral">RBAC Protected</Badge>}
          />

          {notice && (
            <Alert variant="warning" onClose={() => setNotice('')}>
              {notice}
            </Alert>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Confirmed Volume (Demo)"
              value={formatNgn(totalConfirmedVolume)}
              helper="Settled customer & ad payments"
              icon={<BanknoteIcon size={20} />}
            />
            <StatCard
              label="Awaiting Verification"
              value={pendingCount}
              helper="Manual transfers requiring check"
              icon={<CreditCardIcon size={20} />}
            />
            <StatCard
              label="Total Transactions"
              value={transactions.length}
              helper="Across requests & ads"
              icon={<ReceiptIcon size={20} />}
            />
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Tabs items={PAYMENT_TABS} value={tab} onChange={setTab} />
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
            emptyDescription="Manual transfers and settled card payments will appear here."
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
                    <span className="text-ink-muted">Method</span>
                    <span className="text-ink">{selected.gateway_label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Receipt No.</span>
                    <span className="font-mono text-ink">{selected.receipt_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Created</span>
                    <span className="text-ink">
                      {new Date(selected.created_at).toLocaleString('en-NG')}
                    </span>
                  </div>
                </div>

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
                    onClick={() => setConfirmAction('refunded')}
                  >
                    Mark Refunded
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setConfirmAction('failed')}
                  >
                    Reject Transfer
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<CheckCircleIcon size={14} />}
                    onClick={() => setConfirmAction('paid')}
                  >
                    Confirm Payment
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
            title={
              confirmAction === 'paid'
                ? 'Confirm payment received?'
                : confirmAction === 'refunded'
                  ? 'Mark transaction refunded?'
                  : 'Reject bank transfer?'
            }
            description="This action updates transaction settlement status and writes to the administrator audit trail once connected to the backend."
            confirmLabel="Confirm Action"
            destructive={confirmAction === 'failed'}
          />
        </div>
      )}
    </AdminDashboardLayout>
  );
}
