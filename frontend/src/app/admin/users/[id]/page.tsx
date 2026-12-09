'use client';

import { use } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  InitialsAvatar,
  StatusBadge,
} from '@/components/ui';
import { ArrowLeftIcon, ShieldCheckIcon, UsersIcon } from '@/components/ui/Icons';
import { getAdminUserById, submitAdminModerationAction } from '@/services/admin';
import { getCapabilityDefinition } from '@/types/capabilities';

export default function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const userRecord = getAdminUserById(id);

  const [actionNotice, setActionNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleModerationAction(label: string) {
    setBusy(true);
    try {
      const res = await submitAdminModerationAction(label);
      setActionNotice(res.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminDashboardLayout
      title="User Account Details"
      subtitle="Inspect account profile, capabilities, and moderation controls"
      headerActions={
        <Link
          href="/admin/users"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-canvas"
        >
          <ArrowLeftIcon size={14} />
          <span>Back to Users</span>
        </Link>
      }
    >
      {!userRecord ? (
        <EmptyState
          icon={<UsersIcon size={24} />}
          title="User account not found"
          description="This user record does not exist in the current directory."
          actionLabel="Back to Users"
          actionHref="/admin/users"
        />
      ) : (
        <div className="mx-auto max-w-4xl space-y-6">
          {actionNotice && (
            <Alert variant="warning" onClose={() => setActionNotice('')}>
              {actionNotice}
            </Alert>
          )}

          <Card padding="lg">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <InitialsAvatar
                  name={`${userRecord.first_name} ${userRecord.last_name}`}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-ink">
                      {userRecord.first_name} {userRecord.last_name}
                    </h2>
                    <StatusBadge status={userRecord.status} size="sm" />
                    <Badge variant="info" size="sm">
                      {userRecord.role}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-ink-secondary">{userRecord.email}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {[userRecord.city, userRecord.state].filter(Boolean).join(', ') ||
                      'Location not specified'}
                    {userRecord.phone ? ` · ${userRecord.phone}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  loading={busy}
                  onClick={() =>
                    void handleModerationAction(
                      `Suspend account ${userRecord.first_name} ${userRecord.last_name}`
                    )
                  }
                  className="border-status-error-border text-status-error hover:bg-status-error-bg"
                >
                  Suspend Account
                </Button>
              </div>
            </div>
          </Card>

          <Card padding="md" className="space-y-4">
            <div className="flex items-center gap-2 border-b border-line pb-3">
              <ShieldCheckIcon size={18} className="text-brand" />
              <h3 className="text-base font-semibold text-ink">Active Capabilities</h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {userRecord.capabilities.map((capId) => {
                const cap = getCapabilityDefinition(capId);
                return (
                  <div
                    key={capId}
                    className="rounded-xl border border-line bg-canvas p-3.5"
                  >
                    <p className="text-sm font-semibold text-ink">{cap.title}</p>
                    <p className="mt-1 text-xs text-ink-secondary">{cap.description}</p>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
