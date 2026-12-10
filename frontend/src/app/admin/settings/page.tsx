'use client';

import { FormEvent, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  PageHeader,
  Select,
} from '@/components/ui';
import { ShieldCheckIcon } from '@/components/ui/Icons';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { submitAdminModerationAction } from '@/services/admin';

export default function AdminSettingsPage() {
  const { authorized } = useRequireAuth({ role: 'admin', adminTier: 'super_admin' });
  const [launchCity, setLaunchCity] = useState('Jalingo, Taraba State');
  const [verificationPolicy, setVerificationPolicy] = useState('manual_id_required');
  const [jobFee, setJobFee] = useState('5000');
  const [spotlightAdFee, setSpotlightAdFee] = useState('20000');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await submitAdminModerationAction('Update platform configuration settings');
      setNotice(res.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminDashboardLayout
      title="Platform Settings"
      subtitle="Review HandyNG regional defaults, verification rules, and publication fees"
    >
      {!authorized ? (
        <LoadingState label="Verifying Super Admin clearance…" />
      ) : (
        <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader
          title="Marketplace Configuration"
          description="Operational configuration controls for HandyNG regional focus, verification review, and moderated listings."
          badge={<Badge variant="neutral">Read / Draft UI</Badge>}
        />

        {notice && (
          <Alert variant="warning" onClose={() => setNotice('')}>
            {notice}
          </Alert>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <Card padding="md" className="space-y-4">
            <h2 className="text-base font-semibold text-ink border-b border-line pb-3">
              Regional &amp; Verification Policy
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Primary launch region"
                value={launchCity}
                onChange={(e) => setLaunchCity(e.target.value)}
              />
              <Select
                label="Artisan verification workflow"
                value={verificationPolicy}
                onChange={(e) => setVerificationPolicy(e.target.value)}
              >
                <option value="manual_id_required">Manual ID review required for Verified badge</option>
                <option value="strict_id_plus_address">Manual ID + address check</option>
              </Select>
            </div>
          </Card>

          <Card padding="md" className="space-y-4">
            <h2 className="text-base font-semibold text-ink border-b border-line pb-3">
              Publication &amp; Sponsored Listing Reference Fees (₦)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Job vacancy publication fee (₦)"
                type="number"
                value={jobFee}
                onChange={(e) => setJobFee(e.target.value)}
                hint="Confirmed manually before publication approval"
              />
              <Input
                label="Shop spotlight 30-day fee (₦)"
                type="number"
                value={spotlightAdFee}
                onChange={(e) => setSpotlightAdFee(e.target.value)}
              />
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-brand-border bg-brand-subtle/60 p-3.5 text-xs text-ink-secondary">
              <ShieldCheckIcon size={16} className="mt-0.5 shrink-0 text-brand" />
              <span>
                Administrator accounts are provisioned strictly on the backend and cannot be created
                or promoted through client UI settings.
              </span>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Save Platform Configuration
            </Button>
          </div>
        </form>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
