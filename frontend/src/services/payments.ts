import type {
  ArtisanPayoutRecord,
  PaymentMethod,
  PaymentStatus,
  PaymentTransaction,
  PayoutBankAccount,
} from '@/types/marketplace';

export const DEMO_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'tx-demo-1',
    reference: 'HNG-PAY-2026-1042',
    receipt_number: 'RCP-HNG-1042',
    request_id: 'req-1',
    request_title: 'Kitchen sink pipe leaking',
    customer_id: 'cust-1',
    customer_name: 'Tunde Bakare',
    artisan_id: 'art-1',
    artisan_name: 'Usman Musa Plumbing',
    category_label: 'Plumbing',
    amount_ngn: 18500,
    platform_fee_ngn: 925,
    net_artisan_ngn: 17575,
    method: 'bank_transfer',
    gateway_label: 'Bank Transfer Settlement',
    status: 'paid',
    created_at: '2026-02-19T14:20:00.000Z',
    paid_at: '2026-02-19T14:30:00.000Z',
    verified_at: '2026-02-19T14:30:00.000Z',
    notes: 'Confirmed settlement for completed kitchen sink piping repair.',
    is_demonstration: true,
  },
  {
    id: 'tx-demo-2',
    reference: 'HNG-PAY-2026-1088',
    receipt_number: 'RCP-HNG-1088',
    request_id: 'req-demo-dispute',
    request_title: 'Solar inverter battery wiring check',
    customer_id: 'cust-1',
    customer_name: 'Tunde Bakare',
    artisan_id: 'art-2',
    artisan_name: 'BelloPower Electrical & Solar',
    category_label: 'Electrical & Solar',
    amount_ngn: 25000,
    platform_fee_ngn: 1250,
    net_artisan_ngn: 23750,
    method: 'card',
    gateway_label: 'Card Checkout',
    status: 'payment_verification_pending',
    created_at: '2026-02-20T09:10:00.000Z',
    paid_at: '2026-02-20T09:12:00.000Z',
    verified_at: null,
    notes: 'Held pending dispute scope confirmation.',
    is_demonstration: true,
  },
  {
    id: 'tx-demo-3',
    reference: 'HNG-PAY-2026-0991',
    receipt_number: 'RCP-HNG-0991',
    request_id: null,
    request_title: 'Sponsored Ad — Weather-Guard Exterior Paint Promo',
    customer_id: 'biz-3',
    customer_name: 'Emeka Obi (Jalingo Paints & Interiors)',
    artisan_id: null,
    artisan_name: null,
    category_label: 'Sponsored Advertisement',
    amount_ngn: 10000,
    platform_fee_ngn: 0,
    net_artisan_ngn: 0,
    method: 'bank_transfer',
    gateway_label: 'Manual Bank Transfer',
    status: 'awaiting_payment',
    created_at: '2026-02-14T08:30:00.000Z',
    paid_at: null,
    verified_at: null,
    notes: 'Manual transfer verification pending administrator confirmation.',
    is_demonstration: true,
  },
];

export const DEMO_PAYOUT_ACCOUNT: PayoutBankAccount = {
  bank_name: 'Zenith Bank',
  account_number: '2004819204',
  account_name: 'Usman Musa Plumbing Services',
  verification_status: 'verified',
  updated_at: '2026-02-01T12:00:00.000Z',
};

export const DEMO_ARTISAN_PAYOUTS: ArtisanPayoutRecord[] = [
  {
    id: 'po-1',
    reference: 'HNG-PO-2026-021',
    period_label: 'Feb 1 – Feb 15, 2026',
    amount_ngn: 42500,
    request_count: 3,
    bank_summary: 'Zenith Bank · ****9204',
    status: 'paid',
    paid_at: '2026-02-16T15:00:00.000Z',
    created_at: '2026-02-16T09:00:00.000Z',
    is_demonstration: true,
  },
  {
    id: 'po-2',
    reference: 'HNG-PO-2026-028',
    period_label: 'Feb 16 – Feb 28, 2026',
    amount_ngn: 17575,
    request_count: 1,
    bank_summary: 'Zenith Bank · ****9204',
    status: 'pending',
    paid_at: null,
    created_at: '2026-02-20T08:00:00.000Z',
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
  return DEMO_TRANSACTIONS.map((tx) => ({ ...tx }));
}

export function getArtisanEarningsSummary() {
  return {
    completedEarningsNgn: 60075,
    pendingSettlementNgn: 17575,
    lastPayoutNgn: 42500,
    payoutAccount: { ...DEMO_PAYOUT_ACCOUNT },
    payouts: DEMO_ARTISAN_PAYOUTS.map((p) => ({ ...p })),
    isDemonstration: true,
  };
}

export async function initiatePaymentCheckout(input: {
  request_id: string | null;
  request_title: string;
  customer_name: string;
  artisan_name: string | null;
  amount_ngn: number;
  method: PaymentMethod;
  simulatedOutcome?: PaymentStatus;
}): Promise<CheckoutInitResult> {
  const fee = Math.round(input.amount_ngn * 0.05);
  const now = new Date().toISOString();
  const status: PaymentStatus =
    input.simulatedOutcome ??
    (input.method === 'bank_transfer' ? 'payment_verification_pending' : 'processing');

  const previewTransaction: PaymentTransaction = {
    id: `tx-preview-${Date.now()}`,
    reference: `HNG-PAY-${Date.now().toString().slice(-6)}`,
    receipt_number: `RCP-HNG-${Date.now().toString().slice(-4)}`,
    request_id: input.request_id,
    request_title: input.request_title,
    customer_id: 'current-user',
    customer_name: input.customer_name,
    artisan_id: null,
    artisan_name: input.artisan_name,
    category_label: 'Service Request',
    amount_ngn: input.amount_ngn + fee,
    platform_fee_ngn: fee,
    net_artisan_ngn: input.amount_ngn,
    method: input.method,
    gateway_label:
      input.method === 'card'
        ? 'Card Checkout (Provider-Agnostic)'
        : input.method === 'ussd'
          ? 'USSD Transfer'
          : 'Direct Bank Transfer',
    status,
    created_at: now,
    paid_at: status === 'paid' ? now : null,
    verified_at: status === 'paid' ? now : null,
    notes:
      'Checkout preview generated on the frontend. Connect a payment gateway adapter (Paystack/Flutterwave/bank transfer webhook) on the backend to process live charges.',
    is_demonstration: true,
  };

  return {
    ok: false,
    persisted: false,
    unavailable: true,
    previewTransaction,
    message:
      'Live payment gateway processing is not connected yet on the backend. This checkout preview demonstrates the end-to-end payment flow without charging any account.',
  };
}

export async function savePayoutBankAccount(
  _account: Omit<PayoutBankAccount, 'verification_status' | 'updated_at'>
): Promise<{ ok: false; persisted: false; unavailable: true; message: string }> {
  return {
    ok: false,
    persisted: false,
    unavailable: true,
    message:
      'Saving payout bank details requires the backend payout endpoint integration. Your changes were validated locally and not persisted.',
  };
}
