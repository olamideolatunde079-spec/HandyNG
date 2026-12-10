import { StatusBadge } from './Badge';
import Button from './Button';
import { ReceiptIcon } from './Icons';
import { formatNgn } from './PaymentSummary';
import type { PaymentTransaction } from '@/types/marketplace';

export interface TransactionCardProps {
  transaction: PaymentTransaction;
  onViewReceipt?: (tx: PaymentTransaction) => void;
}

const METHOD_LABELS: Record<PaymentTransaction['method'], string> = {
  card: 'Debit / Credit Card',
  bank_transfer: 'Bank Transfer',
  ussd: 'USSD Transfer',
};

export default function TransactionCard({ transaction, onViewReceipt }: TransactionCardProps) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{transaction.request_title}</p>
          <p className="mt-0.5 text-xs text-ink-muted">
            {transaction.artisan_name ? `Provider: ${transaction.artisan_name} · ` : ''}
            Ref: <span className="font-mono">{transaction.reference}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <StatusBadge status={transaction.status} size="sm" />
          <span className="text-base font-bold text-ink tabular-nums">
            {formatNgn(transaction.amount_ngn)}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-ink-secondary">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Method: {METHOD_LABELS[transaction.method]}</span>
          <span>
            Date:{' '}
            {new Date(transaction.created_at).toLocaleDateString('en-NG', {
              dateStyle: 'medium',
            })}
          </span>
          {transaction.is_demonstration && (
            <span className="rounded-md bg-canvas px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
              Demo record
            </span>
          )}
        </div>
        {onViewReceipt && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<ReceiptIcon size={14} />}
            onClick={() => onViewReceipt(transaction)}
          >
            View Receipt
          </Button>
        )}
      </div>
    </div>
  );
}
