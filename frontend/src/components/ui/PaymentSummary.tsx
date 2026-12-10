import { StatusBadge } from './Badge';
import type { PaymentStatus } from '@/types/marketplace';

export interface PaymentSummaryProps {
  title: string;
  subtitle?: string;
  purposeLabel?: string;
  serviceAmountNgn: number;
  platformFeeNgn?: number;
  feeLabel?: string;
  discountAmountNgn?: number;
  totalLabel?: string;
  invoiceNumber?: string | null;
  status?: PaymentStatus;
  reference?: string;
  className?: string;
}

export function formatNgn(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PaymentSummary({
  title,
  subtitle,
  purposeLabel,
  serviceAmountNgn,
  platformFeeNgn = 0,
  feeLabel,
  discountAmountNgn = 0,
  totalLabel = 'Total Payable',
  invoiceNumber,
  status,
  reference,
  className = '',
}: PaymentSummaryProps) {
  const total = Math.max(0, serviceAmountNgn + platformFeeNgn - discountAmountNgn);

  return (
    <div className={`rounded-2xl border border-line bg-surface p-5 shadow-card space-y-4 ${className}`}>
      <div className="flex items-start justify-between gap-3 border-b border-line pb-3.5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            {purposeLabel ?? 'Billing Summary'}
          </p>
          <h3 className="mt-1 text-base font-semibold text-ink truncate">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-ink-secondary">{subtitle}</p>}
        </div>
        {status && <StatusBadge status={status} size="sm" />}
      </div>

      <dl className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-ink-secondary">Package / Fee Amount</dt>
          <dd className="font-medium text-ink tabular-nums">{formatNgn(serviceAmountNgn)}</dd>
        </div>

        {(platformFeeNgn > 0 || feeLabel) && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-secondary">{feeLabel ?? 'Platform Processing Fee'}</dt>
            <dd className="font-medium text-ink tabular-nums">
              {platformFeeNgn > 0 ? formatNgn(platformFeeNgn) : '₦0'}
            </dd>
          </div>
        )}

        {discountAmountNgn > 0 && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-status-success font-medium">Promo Discount</dt>
            <dd className="font-medium text-status-success tabular-nums">
              -{formatNgn(discountAmountNgn)}
            </dd>
          </div>
        )}

        {invoiceNumber && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-secondary">Invoice No.</dt>
            <dd className="font-mono text-xs text-ink-muted tabular-nums">{invoiceNumber}</dd>
          </div>
        )}

        {reference && (
          <div className="flex items-center justify-between gap-3">
            <dt className="text-ink-secondary">Reference</dt>
            <dd className="font-mono text-xs text-ink-muted tabular-nums">{reference}</dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <dt className="font-semibold text-ink">{totalLabel}</dt>
          <dd className="text-lg font-bold text-brand tabular-nums">{formatNgn(total)}</dd>
        </div>
      </dl>
    </div>
  );
}
