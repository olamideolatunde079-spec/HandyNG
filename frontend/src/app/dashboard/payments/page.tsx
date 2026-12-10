'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { useAuthToken } from '@/hooks/useAuthToken';
import { CustomerDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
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
  ArrowLeftIcon,
  CheckCircleIcon,
  DownloadIcon,
  LockIcon,
  ReceiptIcon,
  RefreshCwIcon,
} from '@/components/ui/Icons';
import { getCustomerTransactions } from '@/services/payments';
import { fetchNegotiationThread } from '@/services/quotations';
import {
  calculateServiceCommission,
  fetchMonetizationConfig,
  fetchMyPaymentTransactions,
} from '@/services/monetization';
import UnifiedPaymentModal from '@/components/payments/UnifiedPaymentModal';
import type { PopulatedServiceRequest } from '@/services/requests';
import type { MonetizationConfig, PaymentTransaction, RequestFinalAgreement } from '@/types/marketplace';
import { formatFullName } from '@/lib/nameUtils';

function downloadTextReceipt(tx: PaymentTransaction) {
  const lines = [
    'HANDYNG PAYMENT RECEIPT',
    '========================================',
    `Invoice Number : ${tx.invoice_number || 'N/A'}`,
    `Receipt Number : ${tx.receipt_number}`,
    `Reference      : ${tx.reference}`,
    `Date           : ${new Date(tx.created_at).toLocaleString('en-NG')}`,
    `Item / Request : ${tx.request_title}`,
    `Purpose        : ${tx.purpose ? tx.purpose.replace(/_/g, ' ').toUpperCase() : 'SERVICE PAYMENT'}`,
    `Customer       : ${tx.customer_name}`,
    `Provider       : ${tx.artisan_name ?? 'HandyNG Marketplace'}`,
    `Method         : ${tx.gateway_label}`,
    `Status         : ${tx.status.replace(/_/g, ' ').toUpperCase()}`,
    '----------------------------------------',
    `Gross Amount   : ${formatNgn(tx.amount_ngn)}`,
    tx.platform_fee_ngn > 0 ? `Platform Fee   : ${formatNgn(tx.platform_fee_ngn)} (${tx.commission_rate_percent ?? 5}%)` : '',
    tx.net_artisan_ngn ? `Artisan Net    : ${formatNgn(tx.net_artisan_ngn)}` : '',
    tx.refunded_amount_ngn ? `Refunded       : ${formatNgn(tx.refunded_amount_ngn)}` : '',
    '========================================',
    tx.is_demonstration
      ? 'NOTE: Demonstration receipt record.'
      : 'Connecting You to Trusted Hands — HandyNG',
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

function PaymentsPageContent() {
  const { initialized } = useRequireAuth();
  const token = useAuthToken();
  const searchParams = useSearchParams();

  const requestIdParam = searchParams.get('request_id');
  const amountParam = searchParams.get('amount');
  const titleParam = searchParams.get('title');
  const refParam = searchParams.get('ref');

  const initialAmount = amountParam && !Number.isNaN(Number(amountParam)) ? Number(amountParam) : 0;

  const [transactions, setTransactions] = useState<PaymentTransaction[]>(() => getCustomerTransactions());
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentTransaction | null>(null);

  const [handoffRequest, setHandoffRequest] = useState<PopulatedServiceRequest | null>(null);
  const [handoffAgreement, setHandoffAgreement] = useState<RequestFinalAgreement | null>(null);
  const [loadingHandoff, setLoadingHandoff] = useState(Boolean(requestIdParam));
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [monetizationConfig, setMonetizationConfig] = useState<MonetizationConfig | null>(null);

  useEffect(() => {
    fetchMonetizationConfig().then(setMonetizationConfig).catch(() => {});
  }, []);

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

  useEffect(() => {
    if (!initialized || !token || !requestIdParam) {
      setLoadingHandoff(false);
      return;
    }
    let active = true;
    setLoadingHandoff(true);
    fetchNegotiationThread(token, requestIdParam)
      .then((thread) => {
        if (!active) return;
        setHandoffRequest(thread.request);
        setHandoffAgreement(thread.final_agreement);
      })
      .catch(() => {
        // Retain URL-passed handoff metadata if thread fetch is unavailable
      })
      .finally(() => {
        if (active) setLoadingHandoff(false);
      });
    return () => {
      active = false;
    };
  }, [initialized, token, requestIdParam]);

  const handoffAmount =
    handoffAgreement?.agreed_amount_ngn ?? (initialAmount > 0 ? initialAmount : 0);
  const handoffTitle = handoffRequest?.title ?? titleParam ?? 'Agreed Service Request';
  const handoffRef =
    handoffRequest?.reference_number ??
    refParam ??
    (requestIdParam ? `REQ-HNG-${requestIdParam.slice(-4).toUpperCase()}` : null);

  const artisanName = handoffRequest
    ? handoffRequest.artisan?.business_name ||
      (handoffRequest.artisan?.user
        ? formatFullName(handoffRequest.artisan.user.first_name, handoffRequest.artisan.user.last_name)
        : 'Verified HandyNG Provider')
    : 'Verified HandyNG Provider';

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

  return (
    <CustomerDashboardLayout
      title="Payments"
      subtitle="Agreed service payment handoff and historical receipts"
      headerActions={
        <Link
          href="/dashboard/requests"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas transition-colors"
        >
          <ArrowLeftIcon size={13} />
          My Service Requests
        </Link>
      }
    >
      {!initialized ? (
        <LoadingState label="Loading payments…" />
      ) : (
        <div className="space-y-6">
          {gatewayNotice && (
            <Alert variant="info" onClose={() => setGatewayNotice(null)}>
              {gatewayNotice}
            </Alert>
          )}

          {/* Summary Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card padding="md">
              <p className="text-xs font-medium text-ink-muted">Total Settled</p>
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

          {/* Payment Handoff Summary from Negotiation */}
          {(requestIdParam || handoffAmount > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-6">
              <Card padding="lg" className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {handoffRef && (
                        <span className="rounded-md border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                          {handoffRef}
                        </span>
                      )}
                      <Badge variant="primary" size="sm" icon={<LockIcon size={11} />}>
                        Final Agreement Locked
                      </Badge>
                    </div>
                    <h2 className="mt-1.5 text-base font-bold text-ink">{handoffTitle}</h2>
                    <p className="text-xs text-ink-secondary">Provider: {artisanName}</p>
                  </div>
                  <StatusBadge status="ready_for_payment" size="sm" />
                </div>

                {loadingHandoff ? (
                  <LoadingState label="Loading agreed price details…" />
                ) : (
                  <>
                    {handoffAgreement && (
                      <div className="rounded-xl border border-line bg-canvas p-4 space-y-2 text-xs">
                        <p className="font-semibold text-ink">Agreed Quotation Breakdown</p>
                        <dl className="space-y-1.5">
                          <div className="flex justify-between">
                            <dt className="text-ink-muted">Labour Cost</dt>
                            <dd className="font-medium text-ink tabular-nums">
                              {formatNgn(handoffAgreement.labour_cost_ngn)}
                            </dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-ink-muted">Material Cost</dt>
                            <dd className="font-medium text-ink tabular-nums">
                              {formatNgn(handoffAgreement.material_cost_ngn)}
                            </dd>
                          </div>
                          {handoffAgreement.transport_cost_ngn > 0 && (
                            <div className="flex justify-between">
                              <dt className="text-ink-muted">Transportation / Logistics</dt>
                              <dd className="font-medium text-ink tabular-nums">
                                {formatNgn(handoffAgreement.transport_cost_ngn)}
                              </dd>
                            </div>
                          )}
                          {handoffAgreement.other_charges_ngn > 0 && (
                            <div className="flex justify-between">
                              <dt className="text-ink-muted">Other Charges</dt>
                              <dd className="font-medium text-ink tabular-nums">
                                {formatNgn(handoffAgreement.other_charges_ngn)}
                              </dd>
                            </div>
                          )}
                          <div className="flex justify-between border-t border-line pt-1.5">
                            <dt className="text-ink-muted">Estimated Completion Time</dt>
                            <dd className="font-medium text-ink">
                              {handoffAgreement.estimated_duration}
                            </dd>
                          </div>
                        </dl>
                        <p className="pt-1 text-ink-secondary leading-relaxed">
                          {handoffAgreement.work_description}
                        </p>
                      </div>
                    )}

                    <Alert variant="info">
                      <strong>Escrow & Payment Ready:</strong> Your final agreed price of{' '}
                      <strong className="tabular-nums">{formatNgn(handoffAmount)}</strong> is locked.
                      You can pay directly via Zenith Bank transfer with receipt reference, or card/USSD gateway invoice.
                    </Alert>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <Link
                        href={
                          requestIdParam
                            ? `/dashboard/requests?request_id=${encodeURIComponent(requestIdParam)}`
                            : '/dashboard/requests'
                        }
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas"
                      >
                        <ArrowLeftIcon size={13} />
                        Return to Negotiation
                      </Link>
                      <Button
                        type="button"
                        size="sm"
                        leftIcon={<CheckCircleIcon size={14} />}
                        onClick={() => setShowCheckoutModal(true)}
                      >
                        Pay Now ({formatNgn(handoffAmount)})
                      </Button>
                    </div>
                  </>
                )}
              </Card>

              <div className="space-y-4">
                <PaymentSummary
                  title={handoffTitle}
                  subtitle={handoffRef ? `Reference: ${handoffRef}` : 'Agreed Service Settlement'}
                  serviceAmountNgn={handoffAmount}
                  platformFeeNgn={calculateServiceCommission(handoffAmount, handoffRequest?.category?.name, monetizationConfig?.commission).commissionNgn}
                  commissionRatePercent={calculateServiceCommission(handoffAmount, handoffRequest?.category?.name, monetizationConfig?.commission).ratePercent}
                  netProviderAmountNgn={calculateServiceCommission(handoffAmount, handoffRequest?.category?.name, monetizationConfig?.commission).netArtisanNgn}
                  feeLabel={`HandyNG Commission (${calculateServiceCommission(handoffAmount, handoffRequest?.category?.name, monetizationConfig?.commission).ratePercent}%)`}
                  status="awaiting_payment"
                  reference={handoffRef ?? undefined}
                />
                <Card padding="md" className="text-xs text-ink-secondary space-y-1.5">
                  <p className="font-semibold text-ink">Transparent Price &amp; Commission</p>
                  <p>
                    Commissions are strictly calculated from the mutually agreed final price.
                    Artisan receives net earnings upon verified completion.
                  </p>
                </Card>
              </div>
            </div>
          )}

          {showCheckoutModal && (
            <UnifiedPaymentModal
              open={showCheckoutModal}
              onClose={() => setShowCheckoutModal(false)}
              token={token}
              purpose="service_payment"
              title={handoffTitle}
              subtitle={handoffRef ? `Agreement Reference: ${handoffRef}` : 'Service Request Payment'}
              categoryLabel={handoffRequest?.category?.name ?? 'Home Services'}
              baseAmountNgn={handoffAmount}
              referenceId={requestIdParam ?? undefined}
              artisanId={handoffRequest?.artisan_id ?? undefined}
              artisanName={artisanName}
              allowDiscountCode={false}
              onSuccess={(newTx) => {
                setTransactions((prev) => [newTx, ...prev.filter((t) => t.id !== newTx.id)]);
                setGatewayNotice(
                  `Payment recorded! Reference: ${newTx.reference} (Invoice ${newTx.invoice_number ?? newTx.receipt_number}). HandyNG operations is verifying your settlement.`
                );
              }}
            />
          )}

          {/* Transaction History */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-ink">Payment Records &amp; Receipts</h2>
              <Link
                href="/dashboard/requests"
                className="text-xs font-semibold text-brand hover:underline"
              >
                Back to Service Requests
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
                description="Your completed service payments and receipts will appear here."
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
                      <dd className="text-ink tabular-nums">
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
          title="Payments"
          subtitle="Agreed service payment handoff and historical receipts"
        >
          <LoadingState label="Loading payments…" />
        </CustomerDashboardLayout>
      }
    >
      <PaymentsPageContent />
    </Suspense>
  );
}
