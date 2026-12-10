'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuth } from '@/contexts/AuthContext';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Button,
  Card,
  EmptyState,
  LoadingState,
  Modal,
  PaymentSummary,
  StatusBadge,
  Tabs,
  TransactionCard,
  formatNgn,
} from '@/components/ui';
import {
  BanknoteIcon,
  CheckCircleIcon,
  CreditCardIcon,
  DownloadIcon,
  ReceiptIcon,
  RefreshCwIcon,
} from '@/components/ui/Icons';
import { getCustomerTransactions, initiatePaymentCheckout } from '@/services/payments';
import type { PaymentMethod, PaymentStatus, PaymentTransaction } from '@/types/marketplace';

const METHOD_OPTIONS: Array<{
  value: PaymentMethod;
  label: string;
  description: string;
}> = [
  {
    value: 'card',
    label: 'Debit / Credit Card',
    description: 'Instant settlement via Verve, Mastercard, or Visa.',
  },
  {
    value: 'bank_transfer',
    label: 'Direct Bank Transfer',
    description: 'Transfer to verified escrow account and await confirmation.',
  },
  {
    value: 'ussd',
    label: 'USSD Bank Code',
    description: 'Dial quick USSD code from your mobile bank line.',
  },
];

const OUTCOME_PREVIEW_OPTIONS: Array<{ value: PaymentStatus; label: string }> = [
  { value: 'paid', label: 'Paid & Confirmed' },
  { value: 'payment_verification_pending', label: 'Verification Pending (Bank Transfer)' },
  { value: 'processing', label: 'Processing' },
  { value: 'failed', label: 'Failed / Declined' },
];

function downloadTextReceipt(tx: PaymentTransaction) {
  const lines = [
    'HANDYNG PAYMENT RECEIPT',
    '========================================',
    `Receipt Number : ${tx.receipt_number}`,
    `Reference      : ${tx.reference}`,
    `Date           : ${new Date(tx.created_at).toLocaleString('en-NG')}`,
    `Item / Request : ${tx.request_title}`,
    `Customer       : ${tx.customer_name}`,
    `Provider       : ${tx.artisan_name ?? 'HandyNG Marketplace'}`,
    `Method         : ${tx.gateway_label}`,
    `Status         : ${tx.status.replace(/_/g, ' ').toUpperCase()}`,
    '----------------------------------------',
    `Service Amount : ${formatNgn(tx.net_artisan_ngn || tx.amount_ngn)}`,
    `Platform Fee   : ${formatNgn(tx.platform_fee_ngn)}`,
    `Total Paid     : ${formatNgn(tx.amount_ngn)}`,
    '========================================',
    tx.is_demonstration
      ? 'NOTE: Demonstration preview receipt (no live charge).'
      : 'Connecting You to Trusted Hands — HandyNG',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${tx.receipt_number}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function PaymentsPageContent() {
  const { initialized } = useRequireAuth();
  const { profile } = useAuth();
  const searchParams = useSearchParams();

  const requestIdParam = searchParams.get('request_id');
  const amountParam = searchParams.get('amount');
  const titleParam = searchParams.get('title');

  const initialAmount = amountParam && !Number.isNaN(Number(amountParam)) ? Number(amountParam) : 0;

  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() =>
    getCustomerTransactions()
  );
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentTransaction | null>(null);

  // Checkout state
  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(
    Boolean(requestIdParam || initialAmount > 0)
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [simulatedOutcome, setSimulatedOutcome] = useState<PaymentStatus>('paid');
  const [processing, setProcessing] = useState(false);
  const [checkoutBanner, setCheckoutBanner] = useState<string | null>(null);

  const checkoutAmount = initialAmount > 0 ? initialAmount : 18500;
  const checkoutFee = Math.round(checkoutAmount * 0.05);
  const checkoutTitle = titleParam || 'Service Request Settlement';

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
        (t) => t.status === 'failed' || t.status === 'refunded' || t.status === 'partially_refunded'
      );
    }
    return transactions.filter((t) => t.status === statusFilter);
  }, [transactions, statusFilter]);

  const totalPaidNgn = transactions
    .filter((t) => t.status === 'paid')
    .reduce((acc, t) => acc + t.amount_ngn, 0);

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProcessing(true);
    setCheckoutBanner(null);

    try {
      const fullName = profile
        ? `${profile.first_name} ${profile.last_name}`.trim() || 'HandyNG Customer'
        : 'HandyNG Customer';

      const res = await initiatePaymentCheckout({
        request_id: requestIdParam,
        request_title: checkoutTitle,
        customer_name: fullName,
        artisan_name: 'Verified HandyNG Provider',
        amount_ngn: checkoutAmount,
        method: paymentMethod,
        simulatedOutcome,
      });

      setTransactions((prev) => [res.previewTransaction, ...prev]);
      setSelectedReceipt(res.previewTransaction);
      setCheckoutOpen(false);
      setCheckoutBanner(res.message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <CustomerDashboardLayout
      title="Payments & Receipts"
      subtitle="Pay for approved quotations, verify manual bank transfers, and download receipts"
      headerActions={
        <Button
          type="button"
          size="sm"
          leftIcon={<CreditCardIcon size={14} />}
          onClick={() => setCheckoutOpen((prev) => !prev)}
        >
          {checkoutOpen ? 'Hide Checkout' : 'Checkout Preview'}
        </Button>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading payments workspace…" />
      ) : (
        <div className="space-y-6">
          <Alert variant="info">
            Payment gateway integration (Paystack / Flutterwave / Manual Transfer verification API) is
            ready for backend adapter connection. Records marked <strong>Demo record</strong> below
            illustrate the end-to-end transaction &amp; receipt lifecycle without charging real cards.
          </Alert>

          {checkoutBanner && (
            <Alert variant="warning" onClose={() => setCheckoutBanner(null)}>
              {checkoutBanner}
            </Alert>
          )}

          {/* Summary Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">Total Paid (Preview)</p>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
                {formatNgn(totalPaidNgn)}
              </p>
            </Card>
            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">Pending Verification</p>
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
              <p className="text-xs font-medium text-ink-muted">Receipts Available</p>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">{transactions.length}</p>
            </Card>
          </div>

          {/* Checkout Flow Panel */}
          {checkoutOpen && (
            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-6">
              <Card padding="lg">
                <form onSubmit={handleCheckoutSubmit} className="space-y-5">
                  <div>
                    <h2 className="text-base font-semibold text-ink">
                      Provider-Agnostic Checkout
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      Select a Nigerian payment method to initiate settlement for{' '}
                      <strong>{checkoutTitle}</strong>.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Payment Method
                    </p>
                    <div className="grid grid-cols-1 gap-2.5">
                      {METHOD_OPTIONS.map((opt) => {
                        const selected = paymentMethod === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setPaymentMethod(opt.value);
                              if (opt.value === 'bank_transfer') {
                                setSimulatedOutcome('payment_verification_pending');
                              } else {
                                setSimulatedOutcome('paid');
                              }
                            }}
                            className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                              selected
                                ? 'border-brand bg-brand-subtle/60'
                                : 'border-line bg-surface hover:border-line-strong'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                selected ? 'bg-brand text-white' : 'bg-canvas text-brand'
                              }`}
                            >
                              {opt.value === 'bank_transfer' ? (
                                <BanknoteIcon size={16} />
                              ) : (
                                <CreditCardIcon size={16} />
                              )}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-ink">{opt.label}</p>
                              <p className="text-xs text-ink-secondary mt-0.5">{opt.description}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {paymentMethod === 'bank_transfer' && (
                    <div className="rounded-xl border border-brand-border bg-brand-light/40 p-3.5 text-xs text-ink-secondary space-y-1">
                      <p className="font-semibold text-ink">Manual Bank Transfer Instructions</p>
                      <p>Bank: Zenith Bank PLC · Account: 1018492014 (HandyNG Escrow)</p>
                      <p>
                        After transferring, your transaction remains in{' '}
                        <strong>Verification Pending</strong> until an administrator confirms credit.
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                      Preview Outcome State
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {OUTCOME_PREVIEW_OPTIONS.map((out) => (
                        <button
                          key={out.value}
                          type="button"
                          onClick={() => setSimulatedOutcome(out.value)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            simulatedOutcome === out.value
                              ? 'border-brand bg-brand text-white'
                              : 'border-line bg-canvas text-ink-secondary hover:text-ink'
                          }`}
                        >
                          {out.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setCheckoutOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" loading={processing} leftIcon={<CheckCircleIcon size={15} />}>
                      Complete Payment ({formatNgn(checkoutAmount + checkoutFee)})
                    </Button>
                  </div>
                </form>
              </Card>

              <div className="space-y-4">
                <PaymentSummary
                  title={checkoutTitle}
                  subtitle={requestIdParam ? `Request ID: ${requestIdParam}` : 'Standard Escrow Checkout'}
                  serviceAmountNgn={checkoutAmount}
                  platformFeeNgn={checkoutFee}
                  status={simulatedOutcome}
                />
                <Card padding="md" className="text-xs text-ink-secondary space-y-1.5">
                  <p className="font-semibold text-ink">Escrow &amp; Dispute Protection</p>
                  <p>
                    If a dispute is opened on a paid job, settlement to the provider is paused while
                    HandyNG administrators review evidence and determine full or partial refund eligibility.
                  </p>
                </Card>
              </div>
            </div>
          )}

          {/* Transaction History */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-ink">Transaction History</h2>
              <Link
                href="/dashboard/requests"
                className="text-xs font-semibold text-brand hover:underline"
              >
                Back to Service Requests
              </Link>
            </div>

            <Tabs
              value={statusFilter}
              onChange={setStatusFilter}
              items={[
                { value: 'all', label: 'All', count: transactions.length },
                {
                  value: 'paid',
                  label: 'Paid',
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
                  label: 'Refunds & Failed',
                  count: transactions.filter(
                    (t) =>
                      t.status === 'failed' ||
                      t.status === 'refunded' ||
                      t.status === 'partially_refunded'
                  ).length,
                },
              ]}
            />

            {filteredTransactions.length === 0 ? (
              <EmptyState
                icon={<ReceiptIcon size={24} />}
                title="No transactions in this view"
                description="Your completed service payments, ad settlements, and receipts will appear here."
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
            title="Payment Receipt"
            description={selectedReceipt ? `Receipt ${selectedReceipt.receipt_number}` : undefined}
            size="md"
          >
            {selectedReceipt && (
              <div className="space-y-5">
                <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-brand">
                        HandyNG Receipt
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-ink">
                        {selectedReceipt.request_title}
                      </p>
                    </div>
                    <StatusBadge status={selectedReceipt.status} size="sm" />
                  </div>

                  <dl className="space-y-2 text-xs">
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
                      <dd className="text-ink">
                        {new Date(selectedReceipt.created_at).toLocaleString('en-NG')}
                      </dd>
                    </div>
                    {selectedReceipt.artisan_name && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-ink-muted">Service Provider</dt>
                        <dd className="font-medium text-ink">{selectedReceipt.artisan_name}</dd>
                      </div>
                    )}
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
          title="Payments & Receipts"
          subtitle="Pay for approved quotations and download receipts"
        >
          <LoadingState label="Loading payments…" />
        </CustomerDashboardLayout>
      }
    >
      <PaymentsPageContent />
    </Suspense>
  );
}
