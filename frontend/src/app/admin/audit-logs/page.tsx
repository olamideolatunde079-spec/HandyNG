'use client';

import { useMemo, useState } from 'react';
import { AdminDashboardLayout } from '@/components/layout';
import {
  Badge,
  Button,
  Card,
  DataTable,
  LoadingState,
  Modal,
  PageHeader,
  SearchBar,
  Select,
} from '@/components/ui';
import type { TableColumn } from '@/components/ui';
import { HistoryIcon, LockIcon } from '@/components/ui/Icons';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import { getAdminAuditLogs } from '@/services/admin';
import type { AuditLogCategory, AuditLogEntry } from '@/types/marketplace';

export default function AdminAuditLogsPage() {
  const { authorized } = useRequireAuth({ role: 'admin', adminTier: 'super_admin' });

  const logs = useMemo(() => getAdminAuditLogs(), []);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<AuditLogCategory | ''>('');
  const [selected, setSelected] = useState<AuditLogEntry | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((entry) => {
      if (categoryFilter && entry.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        entry.actor_name.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.target_label.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q)
      );
    });
  }, [logs, search, categoryFilter]);

  const columns: TableColumn<AuditLogEntry>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      cell: (l) => (
        <span className="text-xs text-ink-muted tabular-nums whitespace-nowrap">
          {new Date(l.created_at).toLocaleString('en-NG', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </span>
      ),
    },
    {
      key: 'actor',
      header: 'Administrator',
      cell: (l) => (
        <div>
          <p className="text-xs font-semibold text-ink">{l.actor_name}</p>
          <p className="text-[11px] text-ink-muted">
            {l.actor_tier === 'super_admin' ? 'Super Admin' : 'Assigned Admin'}
          </p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action & Target',
      cell: (l) => (
        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink">{l.action}</p>
          <p className="text-xs text-ink-secondary truncate">{l.target_label}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Domain',
      cell: (l) => (
        <Badge variant="neutral" size="sm">
          {l.category.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'inspect',
      header: '',
      align: 'right',
      cell: (l) => (
        <Button type="button" variant="outline" size="sm" onClick={() => setSelected(l)}>
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <AdminDashboardLayout
      title="Audit Logs"
      subtitle="Immutable read-only governance history of administrative decisions"
    >
      {!authorized ? (
        <LoadingState label="Verifying Super Admin clearance…" />
      ) : (
        <div className="space-y-6">
          <PageHeader
            title="Immutable Audit Trail"
            description="Read-only record of verifications, payment confirmations, moderation rulings, and permission assignments."
            badge={
              <Badge variant="primary" icon={<LockIcon size={12} />}>
                Read-Only · Super Admin
              </Badge>
            }
          />

          <Card padding="md">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-8">
                <SearchBar
                  value={search}
                  onChange={setSearch}
                  placeholder="Search administrator, action, target, or details…"
                />
              </div>
              <div className="sm:col-span-4">
                <Select
                  label="Action Domain"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as AuditLogCategory | '')}
                >
                  <option value="">All domains</option>
                  <option value="verification">Verification</option>
                  <option value="payments">Payments</option>
                  <option value="moderation">Moderation</option>
                  <option value="disputes">Disputes</option>
                  <option value="jobs_ads">Jobs &amp; Ads</option>
                  <option value="admin_team">Admin Team</option>
                  <option value="settings">Settings</option>
                </Select>
              </div>
            </div>
          </Card>

          <DataTable
            columns={columns}
            data={filtered}
            keyExtractor={(l) => l.id}
            emptyTitle="No matching audit events"
            emptyDescription="Adjust your search term or domain filter."
          />

          <Modal
            open={Boolean(selected)}
            onClose={() => setSelected(null)}
            title="Audit Event Record"
            description={selected ? `Immutable Event ID: ${selected.id}` : undefined}
            size="md"
          >
            {selected && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs text-ink-muted">
                  <HistoryIcon size={14} className="text-brand" />
                  <span>{new Date(selected.created_at).toLocaleString('en-NG')}</span>
                </div>

                <div className="rounded-xl border border-line bg-canvas p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-ink-muted">Actor</span>
                    <span className="font-semibold text-ink">
                      {selected.actor_name} ({selected.actor_email})
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-ink-muted">Action</span>
                    <span className="font-semibold text-ink">{selected.action}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-ink-muted">Target</span>
                    <span className="text-ink">
                      {selected.target_type} · {selected.target_label}
                    </span>
                  </div>
                  <div className="border-t border-line pt-2.5">
                    <p className="text-ink-muted mb-1">Recorded Details</p>
                    <p className="text-sm text-ink leading-relaxed">{selected.details}</p>
                  </div>
                </div>

                <div className="flex justify-end border-t border-line pt-4">
                  <Button type="button" size="sm" onClick={() => setSelected(null)}>
                    Close
                  </Button>
                </div>
              </div>
            )}
          </Modal>
        </div>
      )}
    </AdminDashboardLayout>
  );
}
