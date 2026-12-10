import { getMockDb } from '@/lib/mockStore';
import { mapPurposeToRevenueStream } from '@/services/monetization';
import type {
  PaymentMethod,
  PaymentPurpose,
  PaymentStatus,
  PaymentTransaction,
} from '@/types/marketplace';

export const DEMO_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'tx-demo-sub-1',
    reference: 'HNG-SUB-2026-3012',
    invoice_number: 'INV-HNG-3012',
    receipt_number: 'RCP-HNG-3012',
    purpose: 'provider_subscription',
    revenue_stream: 'artisan_subscription',
    request_id: null,
    request_title: 'Featured Provider (Monthly) — ChidiFlow Plumbing & Waterworks',
    customer_id: 'user-art-1',
    customer_name: 'Chidi Okafor',
    artisan_id: 'art-1',
    artisan_name: 'ChidiFlow Plumbing & Waterworks',
    category_label: 'Featured Provider',
    package_id: 'featured',
    duration_days: 30,
    amount_ngn: 3000,
    platform_fee_ngn: 3000,
    gateway_charge_ngn: 145,
    refunded_amount_ngn: 0,
    method: 'card',
    payment_channel: 'online_gateway',
    gateway_label: 'Online Checkout',
    status: 'paid',
    created_at: '2026-02-01T08:00:00.000Z',
    paid_at: '2026-02-01T08:02:00.000Z',
    verified_at: '2026-02-01T08:02:00.000Z',
    notes: 'Confirmed monthly Featured Provider subscription.',
    is_demonstration: true,
  },
  {
    id: 'tx-demo-ad-1',
    reference: 'HNG-AD-2026-1014',
    invoice_number: 'INV-HNG-1014',
    receipt_number: 'RCP-HNG-1014',
    purpose: 'business_advertising',
    revenue_stream: 'business_advertising',
    request_id: null,
    request_title: 'Basic Business Ad — Jalingo Paints & Interiors',
    customer_id: 'biz-3',
    customer_name: 'Emeka Obi (Jalingo Paints & Interiors)',
    artisan_id: null,
    artisan_name: null,
    category_label: 'Basic Business Ad',
    package_id: 'starter',
    duration_days: 30,
    amount_ngn: 7000,
    platform_fee_ngn: 7000,
    gateway_charge_ngn: 0,
    refunded_amount_ngn: 0,
    method: 'bank_transfer',
    payment_channel: 'manual_transfer',
    gateway_label: 'Manual Bank Transfer',
    status: 'payment_verification_pending',
    created_at: '2026-02-14T08:30:00.000Z',
    paid_at: null,
    verified_at: null,
    notes: 'Manual transfer verification pending administrator confirmation.',
    is_demonstration: true,
  },
];

export interface CheckoutInitResult {
  ok: false;
  persisted: false;
  unavailable: true;
  message: string;
  previewTransaction: PaymentTransaction;
}

export function getCustomerTransactions(): PaymentTransaction[] {
  const db = getMockDb();
  if (db.transactions.length > 0) {
    return db.transactions
      .slice()
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((tx) => ({ ...tx }));
  }
  return DEMO_TRANSACTIONS.map((tx) => ({ ...tx }));
}

export async function initiatePaymentCheckout(input: {
  request_id: string | null;
  request_title: string;
  customer_name: string;
  category_label?: string;
  purpose: PaymentPurpose;
  amount_ngn: number;
  method: PaymentMethod;
  simulatedOutcome?: PaymentStatus;
}): Promise<CheckoutInitResult> {
  const now = new Date().toISOString();
  const suffix = Date.now().toString().slice(-6);
  const channel = input.method === 'bank_transfer' ? 'manual_transfer' : 'online_gateway';
  const status: PaymentStatus =
    input.simulatedOutcome ??
    (input.method === 'bank_transfer' ? 'payment_verification_pending' : 'awaiting_payment');

  const previewTransaction: PaymentTransaction = {
    id: `tx-preview-${Date.now()}`,
    reference: `HNG-BIL-${suffix}`,
    invoice_number: `INV-HNG-${suffix}`,
    receipt_number: `RCP-HNG-${suffix.slice(-4)}`,
    purpose: input.purpose,
    revenue_stream: mapPurposeToRevenueStream(input.purpose),
    request_id: input.request_id,
    request_title: input.request_title,
    customer_id: 'current-user',
    customer_name: input.customer_name,
    artisan_id: null,
    artisan_name: null,
    category_label: input.category_label ?? 'Platform Billing',
    amount_ngn: input.amount_ngn,
    platform_fee_ngn: input.amount_ngn,
    gateway_charge_ngn: 0,
    refunded_amount_ngn: 0,
    method: input.method,
    payment_channel: channel,
    gateway_label:
      input.method === 'card'
        ? 'Online Gateway (Card — Awaiting Webhook)'
        : input.method === 'ussd'
          ? 'Online Gateway (USSD — Awaiting Webhook)'
          : 'Manual Bank Transfer',
    status,
    created_at: now,
    paid_at: status === 'paid' ? now : null,
    verified_at: status === 'paid' ? now : null,
    notes:
      input.method === 'bank_transfer'
        ? 'Transfer submitted for administrator payment verification.'
        : 'Payment intent prepared; awaits gateway webhook verification before confirmed settlement.',
    is_demonstration: true,
  };

  return {
    ok: false,
    persisted: false,
    unavailable: true,
    previewTransaction,
    message:
      input.method === 'bank_transfer'
        ? 'Bank transfer invoice generated for manual administrator verification.'
        : 'Online checkout intent created cleanly. Confirmed settlement completes once payment gateway webhook verifies.',
  };
}
