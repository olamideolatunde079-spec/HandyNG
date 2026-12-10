'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Input, Modal } from '@/components/ui';
import { BanknoteIcon, CheckCircleIcon, CreditCardIcon, PhoneIcon, TagIcon } from '@/components/ui/Icons';
import { formatNgn } from '@/components/ui/PaymentSummary';
import {
  applyPromoDiscount,
  calculateServiceCommission,
  createCheckoutIntent,
  DEFAULT_MONETIZATION_CONFIG,
  fetchMonetizationConfig,
  PAYMENT_PURPOSE_LABELS,
} from '@/services/monetization';
import type {
  MonetizationConfig,
  PaymentMethod,
  PaymentPurpose,
  PaymentTransaction,
} from '@/types/marketplace';

export interface UnifiedPaymentModalProps {
  open: boolean;
  onClose: () => void;
  token: string | null;
  purpose: PaymentPurpose;
  title: string;
  subtitle?: string;
  categoryLabel?: string;
  baseAmountNgn: number;
  referenceId?: string | null;
  artisanId?: string | null;
  artisanName?: string | null;
  allowDiscountCode?: boolean;
  onSuccess?: (transaction: PaymentTransaction) => void;
}

export default function UnifiedPaymentModal({
  open,
  onClose,
  token,
  purpose,
  title,
  subtitle,
  categoryLabel = 'Marketplace',
  baseAmountNgn,
  referenceId = null,
  artisanId = null,
  artisanName = null,
  allowDiscountCode = true,
  onSuccess,
}: UnifiedPaymentModalProps) {
  const [config, setConfig] = useState<MonetizationConfig>(DEFAULT_MONETIZATION_CONFIG);
  const [method, setMethod] = useState<PaymentMethod>('bank_transfer');
  const [transferRef, setTransferRef] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    let mounted = true;
    fetchMonetizationConfig()
      .then((res) => {
        if (mounted) setConfig(res);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [open]);

  const discountResult = useMemo(() => {
    if (!appliedCoupon || purpose === 'service_payment' || !allowDiscountCode) {
      return { valid: false, discountNgn: 0, finalAmountNgn: baseAmountNgn, message: '' };
    }
    return applyPromoDiscount(baseAmountNgn, appliedCoupon, purpose, config.discounts);
  }, [appliedCoupon, purpose, allowDiscountCode, baseAmountNgn, config.discounts]);

  const payableAmountNgn = Math.max(0, baseAmountNgn - (discountResult.valid ? discountResult.discountNgn : 0));

  const commissionBreakdown = useMemo(() => {
    if (purpose !== 'service_payment') return null;
    return calculateServiceCommission(payableAmountNgn, categoryLabel, config.commission);
  }, [purpose, payableAmountNgn, categoryLabel, config.commission]);

  function handleApplyCoupon() {
    if (!couponInput.trim()) return;
    const res = applyPromoDiscount(baseAmountNgn, couponInput.trim(), purpose, config.discounts);
    if (res.valid) {
      setAppliedCoupon(couponInput.trim().toUpperCase());
      setCouponFeedback({ ok: true, text: res.message });
    } else {
      setAppliedCoupon('');
      setCouponFeedback({ ok: false, text: res.message });
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Please sign in to generate a payment invoice.');
      return;
    }

    if (payableAmountNgn > 0 && method === 'bank_transfer' && !transferRef.trim()) {
      setError('Enter your bank transfer reference / receipt number so our admin team can verify it.');
      return;
    }

    setSubmitting(true);
    try {
      const { transaction } = await createCheckoutIntent(token, {
        purpose,
        title,
        category_label: categoryLabel,
        base_amount_ngn: baseAmountNgn,
        method,
        reference_id: referenceId,
        artisan_id: artisanId,
        artisan_name: artisanName,
        discount_code: discountResult.valid ? appliedCoupon : undefined,
        payment_reference_note: transferRef.trim() || undefined,
      });
      onSuccess?.(transaction);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate payment invoice.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={PAYMENT_PURPOSE_LABELS[purpose]}
      description={subtitle ?? title}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2 text-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-ink truncate">{title}</p>
              <p className="text-xs text-ink-muted">{categoryLabel}</p>
            </div>
            <Badge variant="neutral" size="sm">
              NGN (₦)
            </Badge>
          </div>

          <div className="border-t border-line pt-2.5 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-secondary">Base Amount</span>
              <span className="font-medium text-ink tabular-nums">{formatNgn(baseAmountNgn)}</span>
            </div>
            {discountResult.valid && discountResult.discountNgn > 0 && (
              <div className="flex justify-between text-status-success">
                <span>Promo Code ({appliedCoupon})</span>
                <span className="font-medium tabular-nums">-{formatNgn(discountResult.discountNgn)}</span>
              </div>
            )}
            {commissionBreakdown && (
              <div className="flex justify-between text-ink-muted">
                <span>
                  Includes {commissionBreakdown.ratePercent}% platform service fee (
                  {formatNgn(commissionBreakdown.commissionNgn)})
                </span>
                <span className="tabular-nums">
                  Artisan Net: {formatNgn(commissionBreakdown.netArtisanNgn)}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-2 text-sm font-bold text-ink">
              <span>Total Payable</span>
              <span className="text-brand tabular-nums">{formatNgn(payableAmountNgn)}</span>
            </div>
          </div>
        </div>

        {allowDiscountCode && purpose !== 'service_payment' && baseAmountNgn > 0 && (
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">
              Promo / Discount Code (Optional)
            </label>
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="e.g. TARABA10"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<TagIcon size={14} />}
                onClick={handleApplyCoupon}
              >
                Apply
              </Button>
            </div>
            {couponFeedback && (
              <p
                className={`text-xs ${
                  couponFeedback.ok ? 'text-status-success' : 'text-status-error'
                }`}
              >
                {couponFeedback.text}
              </p>
            )}
          </div>
        )}

        {payableAmountNgn > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
              Select Payment Method
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'bank_transfer' as const, label: 'Bank Transfer', icon: BanknoteIcon },
                { id: 'card' as const, label: 'Gateway Card', icon: CreditCardIcon },
                { id: 'ussd' as const, label: 'Gateway USSD', icon: PhoneIcon },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMethod(opt.id)}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-brand bg-brand-subtle text-brand'
                        : 'border-line bg-surface text-ink-secondary hover:border-line-strong'
                    }`}
                  >
                    <Icon size={15} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {method === 'bank_transfer' ? (
              <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2.5 text-xs">
                <p className="font-semibold text-ink">HandyNG Official Settlement Account</p>
                <p className="text-ink-secondary">
                  Bank: <span className="font-medium text-ink">Zenith Bank</span> · Account:{' '}
                  <span className="font-mono font-semibold text-ink tabular-nums">1017482910</span> ·
                  Name: <span className="font-medium text-ink">HandyNG Services Ltd</span>
                </p>
                <Input
                  label="Transfer Reference / Receipt No."
                  value={transferRef}
                  onChange={(e) => setTransferRef(e.target.value)}
                  placeholder="e.g. ZB-TRF-882910"
                  required
                />
              </div>
            ) : (
              <div className="rounded-xl border border-line bg-canvas p-3.5 text-xs text-ink-secondary">
                Clicking below creates a gateway-ready invoice reference (`awaiting_payment`). Live
                card/USSD redirects happen securely on the approved payment provider checkout —
                HandyNG never collects or stores card numbers directly.
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            loading={submitting}
            leftIcon={<CheckCircleIcon size={14} />}
          >
            {payableAmountNgn === 0
              ? 'Confirm Free Allowance'
              : method === 'bank_transfer'
                ? 'Submit Transfer Reference'
                : 'Generate Payment Invoice'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
