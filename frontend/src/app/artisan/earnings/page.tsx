'use client';

import { useState, FormEvent } from 'react';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { ArtisanDashboardLayout } from '@/components/layout';
import {
  Alert,
  Button,
  Card,
  DataTable,
  Input,
  LoadingState,
  Select,
  StatCard,
  StatusBadge,
  formatNgn,
} from '@/components/ui';
import type { DataTableColumn } from '@/components/ui';
import { BanknoteIcon, CheckCircleIcon, ReceiptIcon } from '@/components/ui/Icons';
import { getArtisanEarningsSummary, savePayoutBankAccount } from '@/services/payments';
import type { ArtisanPayoutRecord } from '@/types/marketplace';

const NIGERIAN_BANKS = [
  'Zenith Bank',
  'Access Bank',
  'First Bank of Nigeria',
  'GTBank (Guaranty Trust)',
  'United Bank for Africa (UBA)',
  'Fidelity Bank',
  'Union Bank',
  'Kuda Microfinance Bank',
  'OPay / Moniepoint MFB',
];

export default function ArtisanEarningsPage() {
  const { initialized } = useRequireAuth('artisan');
  const summary = getArtisanEarningsSummary();

  const [bankName, setBankName] = useState(summary.payoutAccount.bank_name);
  const [accountNumber, setAccountNumber] = useState(summary.payoutAccount.account_number);
  const [accountName, setAccountName] = useState(summary.payoutAccount.account_name);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSaveBank(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setNotice(null);

    if (!/^\d{10}$/.test(accountNumber.trim())) {
      setFormError('Nigerian bank account numbers must be exactly 10 digits.');
      return;
    }
    if (!accountName.trim()) {
      setFormError('Account holder name is required.');
      return;
    }

    setSaving(true);
    try {
      const res = await savePayoutBankAccount({
        bank_name: bankName,
        account_number: accountNumber.trim(),
        account_name: accountName.trim(),
      });
      setNotice(res.message);
    } finally {
      setSaving(false);
    }
  }

  const columns: DataTableColumn<ArtisanPayoutRecord>[] = [
    {
      key: 'reference',
      header: 'Reference',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-ink">{row.reference}</p>
          <p className="text-xs text-ink-muted">{row.period_label}</p>
        </div>
      ),
    },
    {
      key: 'bank',
      header: 'Destination',
      render: (row) => (
        <div>
          <p className="text-sm text-ink">{row.bank_summary}</p>
          <p className="text-xs text-ink-muted">{row.request_count} completed job(s)</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Net Payout',
      align: 'right',
      render: (row) => (
        <span className="text-sm font-bold text-ink tabular-nums">
          {formatNgn(row.amount_ngn)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} size="sm" />,
    },
  ];

  return (
    <ArtisanDashboardLayout
      title="Earnings & Payouts"
      subtitle="Track completed job settlements, pending payouts, and your Nigerian bank payout account"
    >
      {!initialized ? (
        <LoadingState label="Loading earnings & payouts…" />
      ) : (
        <div className="space-y-6">
          <Alert variant="info">
            Settlement figures below are demonstration previews showing how completed service request
            payouts and bank account verification appear once backend payout webhooks are connected.
          </Alert>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Total Settled Earnings"
              value={formatNgn(summary.completedEarningsNgn)}
              helper="Across completed jobs"
              icon={<BanknoteIcon size={20} />}
            />
            <StatCard
              label="Pending Settlement"
              value={formatNgn(summary.pendingSettlementNgn)}
              helper="Awaiting payout batch"
              icon={<ReceiptIcon size={20} />}
            />
            <StatCard
              label="Last Bank Payout"
              value={formatNgn(summary.lastPayoutNgn)}
              helper={summary.payoutAccount.bank_name}
              icon={<CheckCircleIcon size={20} />}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] gap-6">
            {/* Bank Account Setup */}
            <Card padding="lg" className="space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">Payout Bank Account</h2>
                  <p className="text-xs text-ink-muted">
                    Where verified job settlements are transferred.
                  </p>
                </div>
                <StatusBadge status={summary.payoutAccount.verification_status} size="sm" />
              </div>

              {formError && (
                <Alert variant="error" onClose={() => setFormError(null)}>
                  {formError}
                </Alert>
              )}
              {notice && (
                <Alert variant="warning" onClose={() => setNotice(null)}>
                  {notice}
                </Alert>
              )}

              <form onSubmit={handleSaveBank} className="space-y-4">
                <Select
                  label="Bank Name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                >
                  {NIGERIAN_BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </Select>

                <Input
                  label="10-Digit NUBAN Account Number"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                />

                <Input
                  label="Account Name"
                  type="text"
                  required
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                />

                <Button type="submit" fullWidth loading={saving}>
                  Save Payout Account
                </Button>
              </form>
            </Card>

            {/* Payout History */}
            <Card padding="md" className="space-y-4">
              <div className="border-b border-line pb-3">
                <h2 className="text-base font-semibold text-ink">Payout History</h2>
                <p className="text-xs text-ink-muted">
                  Scheduled and completed bank transfers for your services.
                </p>
              </div>

              <DataTable
                columns={columns}
                data={summary.payouts}
                rowKey={(row) => row.id}
                emptyTitle="No payouts yet"
                emptyDescription="Completed jobs settled via HandyNG will appear here."
                mobileRender={(row) => (
                  <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-ink">
                        {row.reference}
                      </span>
                      <StatusBadge status={row.status} size="sm" />
                    </div>
                    <p className="text-xs text-ink-secondary">{row.period_label}</p>
                    <div className="flex items-center justify-between text-xs pt-1 border-t border-line">
                      <span className="text-ink-muted">{row.bank_summary}</span>
                      <span className="font-bold text-ink tabular-nums">
                        {formatNgn(row.amount_ngn)}
                      </span>
                    </div>
                  </div>
                )}
              />
            </Card>
          </div>
        </div>
      )}
    </ArtisanDashboardLayout>
  );
}
