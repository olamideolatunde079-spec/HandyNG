'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  LoadingState,
  Modal,
  StatusBadge,
  Tabs,
  TransactionCard,
  formatNgn,
} from '@/components/ui';
import {
  ArrowLeftIcon,
  DownloadIcon,
  ReceiptIcon,
  RefreshCwIcon,
} from '@/components/ui/Icons';
import { getCustomerTransactions } from '@/services/payments';
import {
  fetchMyPaymentTransactions,
  PAYMENT_PURPOSE_LABELS,
} from '@/services/monetization';
import type { PaymentTransaction } from '@/types/marketplace';

function downloadTextReceipt(tx: PaymentTransaction) {
  const lines = [
    'HANDYNG PLATFORM BILLING RECEIPT',
    '========================================',
    `Invoice Number : ${tx.invoice_number || 'N/A'}`,
    `Receipt Number : ${tx.receipt_number}`,
    `Reference      : ${tx.reference}`,
    `Date           : ${new Date(tx.created_at).toLocaleString('en-NG')}`,
    `Item / Package : ${tx.request_title}`,
    `Purpose        : ${PAYMENT_PURPOSE_LABELS[tx.purpose] ?? tx.purpose.replace(/_/g, ' ')}`,
    `Account        : ${tx.customer_name}`,
    `Method         : ${tx.gateway_label}`,
    `Status         : ${tx.status.replace(/_/g, ' ').toUpperCase()}`,
    '----------------------------------------',
    `Amount         : ${formatNgn(tx.amount_ngn)}`,
    tx.discount_amount_ngn ? `Discount       : -${formatNgn(tx.discount_amount_ngn)}` : '',
    tx.refunded_amount_ngn ? `Refunded       : ${formatNgn(tx.refunded_amount_ngn)}` : '',
    '========================================',
    'Connecting You to Trusted Hands — HandyNG (Jalingo, Taraba State)',
  ].filter(Boolean);

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${tx.receipt_number || tx.reference}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function PlatformBillingContent() {
  const { initialized } = useRequireAuth();
  const token = useAuthToken();

  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() => getCustomerTransactions());
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentTransaction | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchMyPaymentTransactions(token)
      .then((txs) => {
        if (active && txs.length > 0) {
          setTransactions(txs);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token]);

  const filteredTransactions = useMemo(() => {
    if (statusFilter === 'all') return transactions;
    if (statusFilter === 'pending') {
      return transactions.filter(
        (t) =>
          t.status === 'awaiting_payment' ||
          t.status === 'payment_verification_pending' ||
          t.status === 'processing'
      );
    }
    if (statusFilter === 'issues') {
      return transactions.filter(
        (t) => t.status === 'failed' || t.status === 'refunded' || t.status === 'partially_refunded' || t.status === 'cancelled'
      );
    }
    return transactions.filter((t) => t.status === statusFilter);
  }, [transactions, statusFilter]);

  const totalPaidNgn = transactions
    .filter((t) => t.status === 'paid')
    .reduce((acc, t) => acc + t.amount_ngn, 0);

  return (
    <CustomerDashboardLayout
      title="Platform Billing & Invoices"
      subtitle="Invoices and receipts for subscriptions, promotions, job vacancies, and business ads"
      headerActions={
        <Link
          href="/dashboard"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
        >
          <ArrowLeftIcon size={13} />
          Overview
        </Link>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading billing records…" />
      ) : (
        <div className="space-y-6">
          <Alert variant="info">
            <p className="text-xs sm:text-sm">
              <strong>Direct Service Settlement:</strong> Customer-to-artisan job payments are settled
              directly between customers and providers outside HandyNG with <strong>0% commission</strong>.
              This section tracks platform invoices for artisan subscriptions, visibility boosts, job
              vacancies, and business advertising.
            </p>
          </Alert>

          {/* Summary Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">Confirmed Platform Billing</p>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
                {formatNgn(totalPaidNgn)}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">Awaiting Payment / Verification</p>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
                {
                  transactions.filter(
                    (t) =>
                      t.status === 'payment_verification_pending' ||
                      t.status === 'awaiting_payment'
                  ).length
                }
              </p>
            </Card>
            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">Invoices &amp; Receipts</p>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">{transactions.length}</p>
            </Card>
          </div>

          {/* Quick Workspace Billing Shortcuts */}
          <Card padding="md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-ink">Manage Active Packages</p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/artisan/subscription"
                  className="inline-flex min-h-[34px] items-center rounded-lg border border-line-strong bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-border"
                >
                  Artisan Subscriptions
                </Link>
                <Link
                  href="/dashboard/hire"
                  className="inline-flex min-h-[34px] items-center rounded-lg border border-line-strong bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-border"
                >
                  Employer Vacancies
                </Link>
                <Link
                  href="/dashboard/business"
                  className="inline-flex min-h-[34px] items-center rounded-lg border border-line-strong bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-border"
                >
                  Business Ads
                </Link>
                <Link
                  href="/dashboard/jobs"
                  className="inline-flex min-h-[34px] items-center rounded-lg border border-line-strong bg-canvas px-3 py-1.5 text-xs font-semibold text-ink hover:border-brand-border"
                >
                  Job-Seeker Boosts
                </Link>
              </div>
            </div>
          </Card>

          {/* Invoice & Receipt History */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-ink">Platform Billing History</h2>
              <Link
                href="/dashboard/requests"
                className="text-xs font-semibold text-brand hover:underline"
              >
                View Service Requests
              </Link>
            </div>

            <Tabs
              variant="segmented"
              value={statusFilter}
              onChange={setStatusFilter}
              items={[
                { value: 'all', label: 'All', count: transactions.length },
                {
                  value: 'paid',
                  label: 'Confirmed',
                  count: transactions.filter((t) => t.status === 'paid').length,
                },
                {
                  value: 'pending',
                  label: 'Pending / Verification',
                  count: transactions.filter(
                    (t) =>
                      t.status === 'awaiting_payment' ||
                      t.status === 'payment_verification_pending' ||
                      t.status === 'processing'
                  ).length,
                },
                {
                  value: 'issues',
                  label: 'Failed / Refunded',
                  count: transactions.filter(
                    (t) =>
                      t.status === 'failed' ||
                      t.status === 'refunded' ||
                      t.status === 'partially_refunded' ||
                      t.status === 'cancelled'
                  ).length,
                },
              ]}
            />

            {filteredTransactions.length === 0 ? (
              <EmptyState
                icon={<ReceiptIcon size={24} />}
                title="No billing records in this view"
                description="Invoices for subscriptions, promotions, job vacancies, and business ads will appear here."
              />
            ) : (
              <div className="space-y-3">
                {filteredTransactions.map((tx) => (
                  <TransactionCard
                    key={tx.id}
                    transaction={tx}
                    onViewReceipt={(item) => setSelectedReceipt(item)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Printable / Downloadable Receipt Modal */}
          <Modal
            open={Boolean(selectedReceipt)}
            onClose={() => setSelectedReceipt(null)}
            title="Platform Billing Receipt"
            description={selectedReceipt ? `Receipt ${selectedReceipt.receipt_number}` : undefined}
            size="md"
          >
            {selectedReceipt && (
              <div className="space-y-5">
                <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-brand">
                        HandyNG Platform Receipt
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {selectedReceipt.request_title}
                      </p>
                    </div>
                    <StatusBadge status={selectedReceipt.status} size="sm" />
                  </div>

                  <dl className="space-y-2 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">Billing Type</dt>
                      <dd className="font-medium text-ink">
                        {PAYMENT_PURPOSE_LABELS[selectedReceipt.purpose] ??
                          selectedReceipt.purpose.replace(/_/g, ' ')}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">Receipt No.</dt>
                      <dd className="font-mono font-semibold text-ink">
                        {selectedReceipt.receipt_number}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">Reference</dt>
                      <dd className="font-mono text-ink">{selectedReceipt.reference}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">Method</dt>
                      <dd className="font-medium text-ink">{selectedReceipt.gateway_label}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-ink-muted">Date</dt>
                      <dd className="text-ink tabular-nums">
                        {new Date(selectedReceipt.created_at).toLocaleString('en-NG')}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-line pt-2 text-sm font-bold text-ink">
                      <dt>Total Amount</dt>
                      <dd className="text-brand tabular-nums">
                        {formatNgn(selectedReceipt.amount_ngn)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {selectedReceipt.notes && (
                  <p className="text-xs text-ink-secondary leading-relaxed">
                    {selectedReceipt.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={<DownloadIcon size={14} />}
                      onClick={() => downloadTextReceipt(selectedReceipt)}
                    >
                      Download Receipt
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      leftIcon={<RefreshCwIcon size={14} />}
                      onClick={() => window.print()}
                    >
                      Print
                    </Button>
                  </div>
                  <Button type="button" size="sm" onClick={() => setSelectedReceipt(null)}>
                    Done
                  </Button>
                </div>
              </div>
            )}
          </Modal>
        </div>
      )}
    </CustomerDashboardLayout>
  );
}

export default function CustomerPaymentsPage() {
  return (
    <Suspense
      fallback={
        <CustomerDashboardLayout
          title="Platform Billing & Invoices"
          subtitle="Invoices and receipts for subscriptions, promotions, job vacancies, and business ads"
        >
          <LoadingState label="Loading billing records…" />
        </CustomerDashboardLayout>
      }
    >
      <PlatformBillingContent />
    </Suspense>
  );
}
